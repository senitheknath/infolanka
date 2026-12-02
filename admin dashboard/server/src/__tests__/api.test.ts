import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';

const tempDirs: string[] = [];

async function setupTestApp() {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'infolanka-api-'));
  tempDirs.push(dataDir);
  return { dataDir, ...createApp({ dataRoot: dataDir }) };
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    await fs.rm(dir, { recursive: true, force: true });
  }
});

describe('API & Storage integration', () => {
  it('initializes folders, seed data, and index.json on first run', async () => {
    const { app, dataDir } = await setupTestApp();
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.ok).toBe(true);
    expect(health.body.counts).toEqual({
      guides: 1,
      contacts: 3,
      agencies: 2,
      documents: 3,
      sources: 1,
    });

    const indexRaw = await fs.readFile(path.join(dataDir, 'index.json'), 'utf8');
    const index = JSON.parse(indexRaw) as Array<{ slug: string }>;
    expect(index[0].slug).toBe('replace-lost-national-id');
  });

  it('prevents deleting shared items in use and rejects self-approval / locked slug changes', async () => {
    const { app } = await setupTestApp();

    const contactsRes = await request(app).get('/api/contacts');
    const firstContact = contactsRes.body.items[0];
    expect(firstContact.used_in_count).toBeGreaterThan(0);

    const delRes = await request(app).delete(`/api/contacts/${firstContact.id}`);
    expect(delRes.status).toBe(409);
    expect(delRes.body.error).toBe('ITEM_IN_USE');

    // Attempt self-approval as Sample Seeder (reviewer) -> 403
    const approveSelf = await request(app)
      .post('/api/guides/replace-lost-national-id/approve')
      .set('x-actor-name', 'Sample Seeder')
      .set('x-actor-role', 'reviewer');
    expect(approveSelf.status).toBe(403);

    // Super Admin can approve even their own guide -> 200
    const approveSuper = await request(app)
      .post('/api/guides/replace-lost-national-id/approve')
      .set('x-actor-name', 'Sample Seeder')
      .set('x-actor-role', 'super_admin');
    expect(approveSuper.status).toBe(200);
    expect(approveSuper.body.guide.lifecycle.status).toBe('approved');
    expect(Array.isArray(approveSuper.body.versions)).toBe(true);

    // Approve as different reviewer -> 200
    const approveOther = await request(app)
      .post('/api/guides/replace-lost-national-id/approve')
      .set('x-actor-name', 'Reviewer B')
      .set('x-actor-role', 'reviewer');
    expect(approveOther.status).toBe(200);
    expect(approveOther.body.guide.lifecycle.status).toBe('approved');

    // Publish as publisher -> 200 and writes _versions snapshot
    const publishRes = await request(app)
      .post('/api/guides/replace-lost-national-id/publish')
      .set('x-actor-name', 'Publisher C')
      .set('x-actor-role', 'publisher');
    expect(publishRes.status).toBe(200);
    expect(publishRes.body.guide.lifecycle.status).toBe('published');
    expect(publishRes.body.versions.length).toBeGreaterThanOrEqual(1);

    // Try mutating slug of published guide -> 400 SLUG_LOCKED
    const badRename = await request(app)
      .put('/api/guides/replace-lost-national-id')
      .send({
        guide: { ...publishRes.body.guide, slug: 'different-slug' },
        expected_revision: publishRes.body.revision,
      });
    expect(badRename.status).toBe(400);
    expect(badRename.body.error).toBe('SLUG_LOCKED');

    // Stale revision triggers 409 conflict
    const conflict = await request(app).put('/api/guides/replace-lost-national-id').send({
      guide: publishRes.body.guide,
      expected_revision: 'stale-rev',
    });
    expect(conflict.status).toBe(409);
    expect(conflict.body.error).toBe('EDIT_CONFLICT');
  });

  it('supports search across Unicode locales, reports generation, and safe PNG media upload', async () => {
    const { app } = await setupTestApp();

    const searchSi = await request(app).get(`/api/search?q=${encodeURIComponent('හැඳුනුම්පත')}`);
    expect(searchSi.status).toBe(200);
    expect(searchSi.body.results.guides.length).toBe(1);

    const reportsRes = await request(app).get('/api/reports');
    expect(reportsRes.status).toBe(200);
    expect(reportsRes.body.unverified_guides.length).toBe(1);
    expect(reportsRes.body.uploads_activity).toEqual([]);

    // Reject spoofed non-image PNG upload
    const badUpload = await request(app)
      .post('/api/media')
      .attach('file', Buffer.from('not-a-real-png'), {
        filename: 'evil.png',
        contentType: 'image/png',
      });
    expect(badUpload.status).toBe(400);
    expect(badUpload.body.error).toBe('INVALID_IMAGE_CONTENT');

    // Accept valid 1x1 PNG upload and verify upload activity report entry
    const validPng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000020001e221bc330000000049454e44ae426082',
      'hex',
    );
    const okUpload = await request(app)
      .post('/api/media')
      .set('x-actor-name', 'Officer Media')
      .set('x-actor-role', 'publisher')
      .attach('file', validPng, {
        filename: 'Sample Photo!!.png',
        contentType: 'image/png',
      });
    expect(okUpload.status).toBe(201);
    expect(okUpload.body.asset).toMatch(/^media\/sample-photo-.*\.png$/);

    const reportsAfter = await request(app).get('/api/reports');
    expect(reportsAfter.status).toBe(200);
    expect(reportsAfter.body.uploads_activity).toHaveLength(1);
    expect(reportsAfter.body.uploads_activity[0]).toMatchObject({
      action: 'uploaded',
      entity_type: 'media',
      title: 'Sample Photo!!.png',
      uploaded_by: 'Officer Media',
      role: 'publisher',
    });
  });

  it('permanently deletes items when ?permanent=true, unlinks guide references, and logs deleted activity', async () => {
    const { app, dataDir } = await setupTestApp();

    const docsRes = await request(app).get('/api/documents');
    const firstDoc = docsRes.body.items[0];
    expect(firstDoc.used_in_count).toBeGreaterThan(0);

    // Default DELETE still blocks referenced items with 409
    const blockedDel = await request(app).delete(`/api/documents/${firstDoc.id}`);
    expect(blockedDel.status).toBe(409);

    // Permanent DELETE removes JSON permanently and unlinks guide references
    const permDocDel = await request(app)
      .delete(`/api/documents/${firstDoc.id}?permanent=true`)
      .set('x-actor-name', 'Officer Clean')
      .set('x-actor-role', 'admin');
    expect(permDocDel.status).toBe(200);
    expect(permDocDel.body.permanently_deleted).toBe(`documents/${firstDoc.id}.json`);

    await expect(
      fs.access(path.join(dataDir, 'documents', `${firstDoc.id}.json`)),
    ).rejects.toThrow();

    const trashDocsDir = path.join(dataDir, '_trash', 'documents');
    const trashDocEntries = await fs.readdir(trashDocsDir).catch(() => []);
    expect(trashDocEntries).toEqual([]);

    const guideAfterDocDel = await request(app).get('/api/guides/replace-lost-national-id');
    expect(guideAfterDocDel.status).toBe(200);
    expect(
      guideAfterDocDel.body.guide.documents.some(
        (d: { document_id: string }) => d.document_id === firstDoc.id,
      ),
    ).toBe(false);

    // Permanent guide delete removes guide JSON, _versions dir, and index entry
    const permGuideDel = await request(app)
      .delete('/api/guides/replace-lost-national-id?permanent=true')
      .set('x-actor-name', 'Officer Clean')
      .set('x-actor-role', 'admin');
    expect(permGuideDel.status).toBe(200);
    expect(permGuideDel.body.permanently_deleted).toBe('replace-lost-national-id');

    await expect(
      fs.access(path.join(dataDir, 'guides', 'replace-lost-national-id.json')),
    ).rejects.toThrow();
    await expect(
      fs.access(path.join(dataDir, '_versions', guideAfterDocDel.body.guide.id)),
    ).rejects.toThrow();

    const guidesAfter = await request(app).get('/api/guides');
    expect(guidesAfter.body.items).toEqual([]);

    const reportsRes = await request(app).get('/api/reports');
    const deletedEntries = reportsRes.body.uploads_activity.filter(
      (entry: { action: string }) => entry.action === 'deleted',
    );
    expect(deletedEntries).toHaveLength(2);
  });
});
