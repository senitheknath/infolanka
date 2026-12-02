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

    // Attempt self-approval as Sample Seeder (author) -> 403
    const approveSelf = await request(app)
      .post('/api/guides/replace-lost-national-id/approve')
      .set('x-actor-name', 'Sample Seeder')
      .set('x-actor-role', 'reviewer');
    expect(approveSelf.status).toBe(403);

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

    // Reject spoofed non-image PNG upload
    const badUpload = await request(app)
      .post('/api/media')
      .attach('file', Buffer.from('not-a-real-png'), {
        filename: 'evil.png',
        contentType: 'image/png',
      });
    expect(badUpload.status).toBe(400);
    expect(badUpload.body.error).toBe('INVALID_IMAGE_CONTENT');

    // Accept valid 1x1 PNG upload
    const validPng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000020001e221bc330000000049454e44ae426082',
      'hex',
    );
    const okUpload = await request(app).post('/api/media').attach('file', validPng, {
      filename: 'Sample Photo!!.png',
      contentType: 'image/png',
    });
    expect(okUpload.status).toBe(201);
    expect(okUpload.body.asset).toMatch(/^media\/sample-photo-.*\.png$/);
  });
});
