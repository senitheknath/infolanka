import fs from 'node:fs/promises';
import {
  AgencySchema,
  ContactSchema,
  DocumentSchema,
  GuideSchema,
  SourceSchema,
  createId,
  fuzzyMatchScore,
  isSafeIdentifier,
  isSafeSlug,
  normalizeNfcDeep,
  validateGuideReadiness,
  type Agency,
  type Contact,
  type Guide,
  type GuideIndexItem,
  type RequiredDocument,
  type SourceRef,
  type UserRole,
} from '../../shared/src/index';
import { moveFileToTrash, readJsonFile, resolveInsideRoot, writeJsonAtomic } from './atomicFs';
import { buildDataPaths, type DataPaths } from './paths';
import { buildSeedBundle } from './seed';

export type CollectionName = 'contacts' | 'agencies' | 'documents' | 'sources';

export type EntityTypeMap = {
  contacts: Contact;
  agencies: Agency;
  documents: RequiredDocument;
  sources: SourceRef;
};

export interface UsageEntry {
  id: string;
  slug: string;
  title: string;
  status: string;
}

export interface StoredRecord<T> {
  item: T;
  revision: string;
}

export interface VersionSummary {
  version: number;
  filename: string;
  updated_at: string;
  updated_by: string;
  status: string;
}

export interface MediaAssetInfo {
  filename: string;
  asset: string;
  url: string;
  size: number;
  updated_at: string;
  used_in_count: number;
  used_in_guides: UsageEntry[];
}

export interface ActivityLogEntry {
  id: string;
  action:
    | 'uploaded'
    | 'created'
    | 'updated'
    | 'approved'
    | 'published'
    | 'restored'
    | 'archived'
    | 'deleted';
  entity_type: 'guide' | 'media' | 'contact' | 'agency' | 'document' | 'source';
  entity_id: string;
  title: string;
  detail: string;
  uploaded_by: string;
  role: UserRole;
  timestamp: string;
}

export interface ReportsPayload {
  generated_at: string;
  uploads_activity: ActivityLogEntry[];
  past_review_due: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    next_review_due: string;
    days_overdue: number;
  }>;
  missing_translations: Array<{
    id: string;
    slug: string;
    title: string;
    si_status: string;
    ta_status: string;
  }>;
  stale_contacts: Array<{
    id: string;
    label: string;
    type: string;
    value: string;
    last_verified: string;
    days_since_verified: number | null;
  }>;
  unverified_guides: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    confidence: string;
  }>;
  orphaned_items: {
    documents: Array<{ id: string; name: string }>;
    contacts: Array<{ id: string; label: string; type: string }>;
    agencies: Array<{ id: string; name: string }>;
    sources: Array<{ id: string; title: string }>;
  };
}

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class FileStorage {
  readonly paths: DataPaths;
  private initialized = false;

  constructor(dataRoot: string) {
    this.paths = buildDataPaths(dataRoot);
  }

  async ensureInitialized(): Promise<void> {
    if (this.initialized) return;

    await Promise.all([
      fs.mkdir(this.paths.root, { recursive: true }),
      fs.mkdir(this.paths.guides, { recursive: true }),
      fs.mkdir(this.paths.contacts, { recursive: true }),
      fs.mkdir(this.paths.agencies, { recursive: true }),
      fs.mkdir(this.paths.documents, { recursive: true }),
      fs.mkdir(this.paths.sources, { recursive: true }),
      fs.mkdir(this.paths.media, { recursive: true }),
      fs.mkdir(this.paths.versions, { recursive: true }),
      fs.mkdir(this.paths.trash, { recursive: true }),
    ]);

    const existingDirs = await Promise.all([
      fs.readdir(this.paths.guides),
      fs.readdir(this.paths.contacts),
      fs.readdir(this.paths.agencies),
      fs.readdir(this.paths.documents),
      fs.readdir(this.paths.sources),
      fs.readdir(this.paths.trash),
    ]);

    const isEmpty = existingDirs.every((entries) => entries.every((name) => name.startsWith('.')));

    if (isEmpty) {
      await this.writeSeedData();
    }

    await this.rebuildIndex();
    this.initialized = true;
  }

  async listActivity(): Promise<ActivityLogEntry[]> {
    await this.ensureInitialized();
    const loaded = await readJsonFile<ActivityLogEntry[]>(this.paths.activityFile);
    return loaded ? loaded.data : [];
  }

  async recordActivity(
    entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>,
  ): Promise<ActivityLogEntry> {
    await this.ensureInitialized();
    const loaded = await readJsonFile<ActivityLogEntry[]>(this.paths.activityFile);
    const existing = loaded ? loaded.data : [];
    const now = new Date().toISOString();
    const nowMs = Date.parse(now);

    // Coalesce rapid consecutive draft autosaves by the same user on the same item
    const first = existing[0];
    if (
      first &&
      entry.action === 'updated' &&
      first.action === 'updated' &&
      first.entity_id === entry.entity_id &&
      first.uploaded_by === entry.uploaded_by &&
      nowMs - Date.parse(first.timestamp) < 60_000
    ) {
      const updatedFirst: ActivityLogEntry = {
        ...first,
        title: entry.title,
        detail: entry.detail,
        role: entry.role,
        timestamp: now,
      };
      const next = [updatedFirst, ...existing.slice(1)];
      await writeJsonAtomic(this.paths.activityFile, next);
      return updatedFirst;
    }

    const created: ActivityLogEntry = {
      id: createId('activity'),
      ...entry,
      timestamp: now,
    };
    const next = [created, ...existing].slice(0, 500);
    await writeJsonAtomic(this.paths.activityFile, next);
    return created;
  }

  private getEntityDisplayTitle(
    collection: CollectionName,
    item: EntityTypeMap[CollectionName],
  ): string {
    if (collection === 'sources') {
      return (item as SourceRef).title;
    }
    if (collection === 'contacts') {
      return (item as Contact).label.en;
    }
    if (collection === 'agencies') {
      return (item as Agency).name.en;
    }
    return (item as RequiredDocument).name.en;
  }

  private async writeSeedData(): Promise<void> {
    const seed = buildSeedBundle();
    for (const agency of seed.agencies) {
      await writeJsonAtomic(resolveInsideRoot(this.paths.agencies, `${agency.id}.json`), agency);
    }
    for (const contact of seed.contacts) {
      await writeJsonAtomic(resolveInsideRoot(this.paths.contacts, `${contact.id}.json`), contact);
    }
    for (const doc of seed.documents) {
      await writeJsonAtomic(resolveInsideRoot(this.paths.documents, `${doc.id}.json`), doc);
    }
    for (const src of seed.sources) {
      await writeJsonAtomic(resolveInsideRoot(this.paths.sources, `${src.id}.json`), src);
    }
    for (const guide of seed.guides) {
      await writeJsonAtomic(resolveInsideRoot(this.paths.guides, `${guide.slug}.json`), guide);
    }
  }

  private async listJsonDir<T>(
    dirPath: string,
    parseFn: (raw: unknown) => T,
  ): Promise<Array<StoredRecord<T> & { filename: string }>> {
    await fs.mkdir(dirPath, { recursive: true });
    const entries = await fs.readdir(dirPath);
    const jsonFiles = entries.filter((f) => f.endsWith('.json') && !f.startsWith('.')).sort();
    const out: Array<StoredRecord<T> & { filename: string }> = [];

    for (const filename of jsonFiles) {
      const fullPath = resolveInsideRoot(dirPath, filename);
      const loaded = await readJsonFile<unknown>(fullPath);
      if (!loaded) continue;
      const item = parseFn(loaded.data);
      out.push({ item, revision: loaded.revision, filename });
    }
    return out;
  }

  async listGuides(): Promise<Array<StoredRecord<Guide>>> {
    await this.ensureInitialized();
    const records = await this.listJsonDir(this.paths.guides, (raw) => GuideSchema.parse(raw));
    return records.map(({ item, revision }) => ({ item, revision }));
  }

  async getIndex(): Promise<GuideIndexItem[]> {
    await this.ensureInitialized();
    const loaded = await readJsonFile<GuideIndexItem[]>(this.paths.indexFile);
    if (loaded) return loaded.data;
    return this.rebuildIndex();
  }

  async rebuildIndex(): Promise<GuideIndexItem[]> {
    const records = await this.listJsonDir(this.paths.guides, (raw) => GuideSchema.parse(raw));
    const items: GuideIndexItem[] = records
      .map(({ item: g }) => ({
        id: g.id,
        slug: g.slug,
        title: g.locales['en-LK'].title || g.service_name || g.slug,
        status: g.lifecycle.status,
        category: g.category,
        type: g.type,
        service_name: g.service_name,
        updated_at: g.lifecycle.updated_at || g.lifecycle.created_at,
        next_review_due: g.lifecycle.next_review_due,
        confidence: g.lifecycle.confidence,
        locale_statuses: {
          'en-LK': g.locales['en-LK'].status,
          'si-LK': g.locales['si-LK'].status,
          'ta-LK': g.locales['ta-LK'].status,
        },
      }))
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));

    await writeJsonAtomic(this.paths.indexFile, items);
    return items;
  }

  async hasPublishedHistory(guideId: string): Promise<boolean> {
    if (!isSafeIdentifier(guideId)) return false;
    try {
      const dir = resolveInsideRoot(this.paths.versions, guideId);
      const files = await fs.readdir(dir);
      return files.some((f) => f.endsWith('.json'));
    } catch {
      return false;
    }
  }

  async getGuideBySlug(
    slug: string,
  ): Promise<{ guide: Guide; revision: string; has_published: boolean } | null> {
    await this.ensureInitialized();
    if (!isSafeSlug(slug)) {
      throw new HttpError(400, 'INVALID_SLUG', 'Guide slug may only contain [a-z0-9-]');
    }
    const targetPath = resolveInsideRoot(this.paths.guides, `${slug}.json`);
    const loaded = await readJsonFile<unknown>(targetPath);
    if (!loaded) return null;
    const guide = GuideSchema.parse(loaded.data);
    const hasHistory = await this.hasPublishedHistory(guide.id);
    const hasPublished =
      guide.lifecycle.status === 'published' ||
      Boolean(guide.lifecycle.first_published_at) ||
      hasHistory;
    return { guide, revision: loaded.revision, has_published: hasPublished };
  }

  async findGuideByIdOrSlug(
    idOrSlug: string,
  ): Promise<{ guide: Guide; revision: string; filePath: string; has_published: boolean } | null> {
    await this.ensureInitialized();
    if (!isSafeIdentifier(idOrSlug)) {
      throw new HttpError(400, 'INVALID_IDENTIFIER', 'Identifier may only contain [a-z0-9_-]');
    }
    if (!idOrSlug.startsWith('gd_') && isSafeSlug(idOrSlug)) {
      const bySlug = await this.getGuideBySlug(idOrSlug);
      if (bySlug) {
        return {
          ...bySlug,
          filePath: resolveInsideRoot(this.paths.guides, `${bySlug.guide.slug}.json`),
        };
      }
    }
    const all = await this.listGuides();
    const match = all.find((r) => r.item.id === idOrSlug || r.item.slug === idOrSlug);
    if (!match) return null;
    const hasHistory = await this.hasPublishedHistory(match.item.id);
    const hasPublished =
      match.item.lifecycle.status === 'published' ||
      Boolean(match.item.lifecycle.first_published_at) ||
      hasHistory;
    return {
      guide: match.item,
      revision: match.revision,
      filePath: resolveInsideRoot(this.paths.guides, `${match.item.slug}.json`),
      has_published: hasPublished,
    };
  }

  async createGuide(
    input: unknown,
    actorName = 'Officer',
    actorRole: UserRole = 'admin',
  ): Promise<{ guide: Guide; revision: string }> {
    await this.ensureInitialized();
    const parsed = GuideSchema.parse(normalizeNfcDeep(input));
    const now = new Date().toISOString();

    if (!isSafeIdentifier(parsed.id) || !parsed.id.startsWith('gd_')) {
      throw new HttpError(400, 'INVALID_ID', 'Guide ID must start with gd_ and contain [a-z0-9_-]');
    }
    if (!isSafeSlug(parsed.slug)) {
      throw new HttpError(400, 'INVALID_SLUG', 'Slug may only contain lowercase [a-z0-9-]');
    }

    const existingSlug = await this.getGuideBySlug(parsed.slug);
    if (existingSlug) {
      throw new HttpError(409, 'SLUG_EXISTS', `A guide with slug "${parsed.slug}" already exists.`);
    }

    const all = await this.listGuides();
    if (all.some((g) => g.item.id === parsed.id)) {
      throw new HttpError(409, 'ID_EXISTS', `A guide with ID "${parsed.id}" already exists.`);
    }

    const toSave: Guide = {
      ...parsed,
      lifecycle: {
        ...parsed.lifecycle,
        created_by: parsed.lifecycle.created_by || actorName,
        updated_by: actorName,
        created_at: parsed.lifecycle.created_at || now,
        updated_at: now,
      },
    };

    const targetPath = resolveInsideRoot(this.paths.guides, `${toSave.slug}.json`);
    const revision = await writeJsonAtomic(targetPath, toSave);
    await this.rebuildIndex();
    await this.recordActivity({
      action: 'created',
      entity_type: 'guide',
      entity_id: toSave.id,
      title: toSave.locales['en-LK'].title || toSave.service_name || toSave.slug,
      detail: toSave.slug,
      uploaded_by: actorName,
      role: actorRole,
    });
    return { guide: toSave, revision };
  }

  async updateGuide(
    routeSlug: string,
    input: unknown,
    options: {
      expectedRevision?: string;
      force?: boolean;
      actorName?: string;
      actorRole?: UserRole;
    } = {},
  ): Promise<{ guide: Guide; revision: string; has_published: boolean }> {
    await this.ensureInitialized();
    if (!isSafeSlug(routeSlug)) {
      throw new HttpError(400, 'INVALID_SLUG', 'Invalid route slug');
    }

    const current = await this.getGuideBySlug(routeSlug);
    if (!current) {
      throw new HttpError(404, 'NOT_FOUND', `Guide "${routeSlug}" was not found`);
    }

    if (
      options.expectedRevision &&
      !options.force &&
      options.expectedRevision !== current.revision
    ) {
      throw new HttpError(
        409,
        'EDIT_CONFLICT',
        'This guide was modified on disk since you loaded it.',
        {
          disk_guide: current.guide,
          disk_revision: current.revision,
        },
      );
    }

    const parsed = GuideSchema.parse(normalizeNfcDeep(input));
    if (parsed.id !== current.guide.id) {
      throw new HttpError(400, 'IMMUTABLE_ID', 'Guide ID cannot be changed after creation.');
    }

    const wasPublished = current.has_published;
    if (wasPublished && parsed.slug !== current.guide.slug) {
      throw new HttpError(
        400,
        'SLUG_LOCKED',
        'Slug cannot be changed once a guide has been published.',
      );
    }

    // Enforce anti-self-approval if transitioning to approved
    if (parsed.lifecycle.status === 'approved' && current.guide.lifecycle.status !== 'approved') {
      this.assertCanApprove(current.guide, options.actorName ?? '', options.actorRole ?? 'author');
    }

    if (parsed.slug !== routeSlug) {
      const collision = await this.getGuideBySlug(parsed.slug);
      if (collision) {
        throw new HttpError(
          409,
          'SLUG_EXISTS',
          `Slug "${parsed.slug}" is already used by another guide.`,
        );
      }
    }

    const now = new Date().toISOString();
    const actor = options.actorName || parsed.lifecycle.updated_by || 'Officer';
    const isCurrentlyPublished = parsed.lifecycle.status === 'published';

    let nextVersion = current.guide.lifecycle.version;
    if (isCurrentlyPublished) {
      nextVersion = current.guide.lifecycle.version + 1;
    }

    const nextGuide: Guide = {
      ...parsed,
      lifecycle: {
        ...parsed.lifecycle,
        version: nextVersion,
        created_by: current.guide.lifecycle.created_by || parsed.lifecycle.created_by || actor,
        created_at: current.guide.lifecycle.created_at || parsed.lifecycle.created_at || now,
        updated_by: actor,
        updated_at: now,
        first_published_at:
          current.guide.lifecycle.first_published_at || (isCurrentlyPublished ? now : undefined),
        approved_by:
          parsed.lifecycle.status === 'approved' && current.guide.lifecycle.status !== 'approved'
            ? actor
            : current.guide.lifecycle.approved_by,
        submitted_by:
          parsed.lifecycle.status === 'in_review' && current.guide.lifecycle.status !== 'in_review'
            ? actor
            : current.guide.lifecycle.submitted_by,
      },
    };

    const newPath = resolveInsideRoot(this.paths.guides, `${nextGuide.slug}.json`);
    const oldPath = resolveInsideRoot(this.paths.guides, `${routeSlug}.json`);
    const revision = await writeJsonAtomic(newPath, nextGuide);

    if (nextGuide.slug !== routeSlug) {
      await moveFileToTrash(this.paths.trash, 'guides-renamed', `${routeSlug}.json`, oldPath);
    }

    if (isCurrentlyPublished) {
      await this.writeVersionSnapshot(nextGuide);
    }

    await this.rebuildIndex();
    const wasApprovedNow =
      nextGuide.lifecycle.status === 'approved' && current.guide.lifecycle.status !== 'approved';
    await this.recordActivity({
      action: wasApprovedNow ? 'approved' : 'updated',
      entity_type: 'guide',
      entity_id: nextGuide.id,
      title: nextGuide.locales['en-LK'].title || nextGuide.service_name || nextGuide.slug,
      detail: nextGuide.slug,
      uploaded_by: actor,
      role: options.actorRole ?? 'admin',
    });
    return {
      guide: nextGuide,
      revision,
      has_published: wasPublished || isCurrentlyPublished,
    };
  }

  private assertCanApprove(guide: Guide, actorName: string, actorRole: UserRole): void {
    if (actorRole === 'super_admin') {
      return;
    }
    if (actorRole === 'author') {
      throw new HttpError(
        403,
        'ROLE_FORBIDDEN',
        'Authors cannot approve guides. Switch to a Reviewer, Publisher, Admin, or Super Admin role in Settings.',
      );
    }
    const creator = (guide.lifecycle.created_by || '').trim().toLowerCase();
    const actor = actorName.trim().toLowerCase();
    if (creator && actor && creator === actor) {
      throw new HttpError(
        403,
        'SELF_APPROVAL_FORBIDDEN',
        `The author ("${guide.lifecycle.created_by}") cannot approve their own guide.`,
      );
    }
  }

  async writeVersionSnapshot(guide: Guide): Promise<string> {
    const dir = resolveInsideRoot(this.paths.versions, guide.id);
    await fs.mkdir(dir, { recursive: true });
    const versionFile = resolveInsideRoot(dir, `${guide.lifecycle.version}.json`);
    return writeJsonAtomic(versionFile, guide);
  }

  async publishGuide(
    idOrSlug: string,
    options: { actorName?: string; actorRole?: UserRole } = {},
  ): Promise<{ guide: Guide; revision: string }> {
    const found = await this.findGuideByIdOrSlug(idOrSlug);
    if (!found) {
      throw new HttpError(404, 'NOT_FOUND', `Guide "${idOrSlug}" not found`);
    }

    const role = options.actorRole ?? 'publisher';
    if (role !== 'publisher' && role !== 'admin' && role !== 'super_admin') {
      throw new HttpError(
        403,
        'ROLE_FORBIDDEN',
        'Only a Publisher, Admin, or Super Admin can publish guides.',
      );
    }

    const actor = options.actorName || 'Publisher';
    if (
      found.guide.lifecycle.status !== 'approved' &&
      found.guide.lifecycle.status !== 'published'
    ) {
      this.assertCanApprove(found.guide, actor, role);
    }

    const [contacts, agencies, documents, sources] = await Promise.all([
      this.listCollection('contacts'),
      this.listCollection('agencies'),
      this.listCollection('documents'),
      this.listCollection('sources'),
    ]);

    const readiness = validateGuideReadiness(found.guide, {
      contacts: contacts.map((c) => c.item),
      agencies: agencies.map((a) => a.item),
      documents: documents.map((d) => d.item),
      sources: sources.map((s) => s.item),
    });

    if (!readiness.readyToPublish) {
      throw new HttpError(
        400,
        'PUBLISH_VALIDATION_FAILED',
        'Guide has validation errors that must be fixed before publishing.',
        readiness,
      );
    }

    const now = new Date().toISOString();
    const hasHistory = await this.hasPublishedHistory(found.guide.id);
    const nextVersion =
      found.guide.lifecycle.status === 'published' || hasHistory
        ? found.guide.lifecycle.version + 1
        : found.guide.lifecycle.version;

    const publishedGuide: Guide = {
      ...found.guide,
      lifecycle: {
        ...found.guide.lifecycle,
        status: 'published',
        version: nextVersion,
        updated_by: actor,
        updated_at: now,
        first_published_at: found.guide.lifecycle.first_published_at || now,
        approved_by: found.guide.lifecycle.approved_by || actor,
      },
      locales: {
        ...found.guide.locales,
        'en-LK': {
          ...found.guide.locales['en-LK'],
          status: 'published',
        },
        'si-LK':
          found.guide.locales['si-LK'].status !== 'missing' &&
          found.guide.locales['si-LK'].title.trim()
            ? { ...found.guide.locales['si-LK'], status: 'published' }
            : found.guide.locales['si-LK'],
        'ta-LK':
          found.guide.locales['ta-LK'].status !== 'missing' &&
          found.guide.locales['ta-LK'].title.trim()
            ? { ...found.guide.locales['ta-LK'], status: 'published' }
            : found.guide.locales['ta-LK'],
      },
    };

    const targetPath = resolveInsideRoot(this.paths.guides, `${publishedGuide.slug}.json`);
    const revision = await writeJsonAtomic(targetPath, publishedGuide);
    await this.writeVersionSnapshot(publishedGuide);
    await this.rebuildIndex();
    await this.recordActivity({
      action: 'published',
      entity_type: 'guide',
      entity_id: publishedGuide.id,
      title:
        publishedGuide.locales['en-LK'].title || publishedGuide.service_name || publishedGuide.slug,
      detail: `${publishedGuide.slug} (v${publishedGuide.lifecycle.version})`,
      uploaded_by: actor,
      role,
    });
    return { guide: publishedGuide, revision };
  }

  async listVersions(idOrSlug: string): Promise<VersionSummary[]> {
    const found = await this.findGuideByIdOrSlug(idOrSlug);
    if (!found) {
      throw new HttpError(404, 'NOT_FOUND', `Guide "${idOrSlug}" not found`);
    }
    const dir = resolveInsideRoot(this.paths.versions, found.guide.id);
    try {
      const files = await fs.readdir(dir);
      const versions: VersionSummary[] = [];
      for (const file of files) {
        if (!file.endsWith('.json')) continue;
        const loaded = await readJsonFile<Guide>(resolveInsideRoot(dir, file));
        if (!loaded) continue;
        versions.push({
          version: loaded.data.lifecycle.version,
          filename: file,
          updated_at: loaded.data.lifecycle.updated_at,
          updated_by: loaded.data.lifecycle.updated_by,
          status: loaded.data.lifecycle.status,
        });
      }
      return versions.sort((a, b) => b.version - a.version);
    } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') return [];
      throw err;
    }
  }

  async getVersion(idOrSlug: string, version: number): Promise<Guide | null> {
    const found = await this.findGuideByIdOrSlug(idOrSlug);
    if (!found) {
      throw new HttpError(404, 'NOT_FOUND', `Guide "${idOrSlug}" not found`);
    }
    const versionFile = resolveInsideRoot(this.paths.versions, found.guide.id, `${version}.json`);
    const loaded = await readJsonFile<unknown>(versionFile);
    if (!loaded) return null;
    return GuideSchema.parse(loaded.data);
  }

  async restoreVersion(
    idOrSlug: string,
    version: number,
    actorName = 'Officer',
    actorRole: UserRole = 'admin',
  ): Promise<{ guide: Guide; revision: string }> {
    const found = await this.findGuideByIdOrSlug(idOrSlug);
    if (!found) {
      throw new HttpError(404, 'NOT_FOUND', `Guide "${idOrSlug}" not found`);
    }
    const snapshot = await this.getVersion(found.guide.id, version);
    if (!snapshot) {
      throw new HttpError(404, 'VERSION_NOT_FOUND', `Version ${version} not found`);
    }

    const now = new Date().toISOString();
    const restored: Guide = {
      ...snapshot,
      slug: found.guide.slug,
      id: found.guide.id,
      lifecycle: {
        ...snapshot.lifecycle,
        status: 'draft',
        version: found.guide.lifecycle.version + 1,
        updated_by: actorName,
        updated_at: now,
        created_by: found.guide.lifecycle.created_by,
        created_at: found.guide.lifecycle.created_at,
        first_published_at: found.guide.lifecycle.first_published_at,
      },
    };

    const targetPath = resolveInsideRoot(this.paths.guides, `${restored.slug}.json`);
    const revision = await writeJsonAtomic(targetPath, restored);
    await this.writeVersionSnapshot(restored);
    await this.rebuildIndex();
    await this.recordActivity({
      action: 'restored',
      entity_type: 'guide',
      entity_id: restored.id,
      title: restored.locales['en-LK'].title || restored.service_name || restored.slug,
      detail: `${restored.slug} (from v${version})`,
      uploaded_by: actorName,
      role: actorRole,
    });
    return { guide: restored, revision };
  }

  private async unlinkCollectionEntityReferences(
    collection: CollectionName,
    id: string,
  ): Promise<boolean> {
    const guides = await this.listGuides();
    let guidesModified = false;

    for (const { item: g } of guides) {
      let modified = false;
      let agency_ids = g.agency_ids;
      let sources = g.sources;
      let documents = g.documents;
      let contact_ids = g.contact_ids ?? [];
      let steps = g.steps;
      let block_order = g.block_order;

      if (collection === 'agencies' && agency_ids.includes(id)) {
        agency_ids = agency_ids.filter((item) => item !== id);
        modified = true;
      }
      if (collection === 'sources' && sources.includes(id)) {
        sources = sources.filter((item) => item !== id);
        modified = true;
      }
      if (collection === 'documents' && documents.some((d) => d.document_id === id)) {
        documents = documents.filter((d) => d.document_id !== id);
        if (block_order) {
          block_order = block_order.filter((b) => !(b.kind === 'document' && b.ref_id === id));
        }
        modified = true;
      }
      if (collection === 'contacts') {
        if (contact_ids.includes(id)) {
          contact_ids = contact_ids.filter((item) => item !== id);
          modified = true;
        }
        if (steps.some((s) => s.contact_ids.includes(id))) {
          steps = steps.map((s) =>
            s.contact_ids.includes(id)
              ? { ...s, contact_ids: s.contact_ids.filter((cid) => cid !== id) }
              : s,
          );
          modified = true;
        }
        if (block_order && modified) {
          block_order = block_order.filter((b) => !(b.kind === 'contact' && b.ref_id === id));
        }
      }

      if (modified) {
        const updated: Guide = {
          ...g,
          agency_ids,
          sources,
          documents,
          contact_ids,
          steps,
          block_order,
        };
        const guidePath = resolveInsideRoot(this.paths.guides, `${g.slug}.json`);
        await writeJsonAtomic(guidePath, updated);
        guidesModified = true;
      }
    }

    if (collection === 'agencies') {
      const contacts = await this.listCollection('contacts');
      for (const { item: c } of contacts) {
        if (c.agency_id === id) {
          const contactPath = resolveInsideRoot(this.paths.contacts, `${c.id}.json`);
          await writeJsonAtomic(contactPath, { ...c, agency_id: null });
        }
      }
    }

    return guidesModified;
  }

  private async unlinkGuideReferences(guideId: string): Promise<void> {
    const guides = await this.listGuides();
    for (const { item: g } of guides) {
      if (g.id === guideId) continue;
      if (g.related.some((r) => r.guide_id === guideId)) {
        const guidePath = resolveInsideRoot(this.paths.guides, `${g.slug}.json`);
        await writeJsonAtomic(guidePath, {
          ...g,
          related: g.related.filter((r) => r.guide_id !== guideId),
        });
      }
    }

    const documents = await this.listCollection('documents');
    for (const { item: d } of documents) {
      if (d.get_it_guide_id === guideId) {
        const docPath = resolveInsideRoot(this.paths.documents, `${d.id}.json`);
        await writeJsonAtomic(docPath, { ...d, get_it_guide_id: null });
      }
    }
  }

  private async unlinkMediaFromGuides(asset: string): Promise<boolean> {
    const guides = await this.listGuides();
    let guidesModified = false;

    for (const { item: g } of guides) {
      const hasStepMedia = g.steps.some((s) => s.media.some((m) => m.asset === asset));
      const hasTopMedia = (g.media ?? []).some((m) => m.asset === asset);
      if (!hasStepMedia && !hasTopMedia) continue;

      const removedMediaIds = new Set(
        (g.media ?? []).filter((m) => m.asset === asset).map((m) => m.id),
      );
      const steps = g.steps.map((s) =>
        s.media.some((m) => m.asset === asset)
          ? { ...s, media: s.media.filter((m) => m.asset !== asset) }
          : s,
      );
      const media = (g.media ?? []).filter((m) => m.asset !== asset);
      const block_order = g.block_order
        ? g.block_order.filter((b) => !(b.kind === 'media' && removedMediaIds.has(b.ref_id)))
        : g.block_order;

      const guidePath = resolveInsideRoot(this.paths.guides, `${g.slug}.json`);
      await writeJsonAtomic(guidePath, {
        ...g,
        steps,
        media,
        block_order,
      });
      guidesModified = true;
    }

    return guidesModified;
  }

  async archiveGuide(
    slug: string,
    actorName = 'Officer',
    actorRole: UserRole = 'admin',
    permanent = false,
  ): Promise<{ trashed_as?: string; permanently_deleted?: string }> {
    await this.ensureInitialized();
    if (!isSafeSlug(slug)) {
      throw new HttpError(400, 'INVALID_SLUG', 'Invalid slug');
    }
    const targetPath = resolveInsideRoot(this.paths.guides, `${slug}.json`);
    const existing = await readJsonFile<Guide>(targetPath);
    if (!existing) {
      throw new HttpError(404, 'NOT_FOUND', `Guide "${slug}" not found`);
    }
    const title =
      existing.data.locales['en-LK'].title || existing.data.service_name || existing.data.slug;

    if (permanent) {
      await this.unlinkGuideReferences(existing.data.id);
      await fs.unlink(targetPath);
      if (isSafeIdentifier(existing.data.id)) {
        const versionsDir = resolveInsideRoot(this.paths.versions, existing.data.id);
        await fs.rm(versionsDir, { recursive: true, force: true });
      }
      await this.rebuildIndex();
      await this.recordActivity({
        action: 'deleted',
        entity_type: 'guide',
        entity_id: existing.data.id,
        title,
        detail: `${slug}.json permanently deleted`,
        uploaded_by: actorName,
        role: actorRole,
      });
      return { permanently_deleted: slug };
    }

    const trashed_as = await moveFileToTrash(
      this.paths.trash,
      'guides',
      `${slug}.json`,
      targetPath,
    );
    await this.rebuildIndex();
    await this.recordActivity({
      action: 'archived',
      entity_type: 'guide',
      entity_id: existing.data.id,
      title,
      detail: slug,
      uploaded_by: actorName,
      role: actorRole,
    });
    return { trashed_as };
  }

  private getCollectionSchema(collection: CollectionName) {
    switch (collection) {
      case 'contacts':
        return ContactSchema;
      case 'agencies':
        return AgencySchema;
      case 'documents':
        return DocumentSchema;
      case 'sources':
        return SourceSchema;
    }
  }

  private getCollectionPrefix(collection: CollectionName) {
    switch (collection) {
      case 'contacts':
        return 'contact' as const;
      case 'agencies':
        return 'agency' as const;
      case 'documents':
        return 'document' as const;
      case 'sources':
        return 'source' as const;
    }
  }

  async listCollection<K extends CollectionName>(
    collection: K,
  ): Promise<Array<StoredRecord<EntityTypeMap[K]>>> {
    await this.ensureInitialized();
    const dir = this.paths[collection];
    const schema = this.getCollectionSchema(collection);
    const records = await this.listJsonDir(dir, (raw) => schema.parse(raw) as EntityTypeMap[K]);
    return records.map(({ item, revision }) => ({ item, revision }));
  }

  async getCollectionItem<K extends CollectionName>(
    collection: K,
    id: string,
  ): Promise<StoredRecord<EntityTypeMap[K]> | null> {
    await this.ensureInitialized();
    if (!isSafeIdentifier(id)) {
      throw new HttpError(400, 'INVALID_ID', 'Invalid identifier');
    }
    const dir = this.paths[collection];
    const targetPath = resolveInsideRoot(dir, `${id}.json`);
    const loaded = await readJsonFile<unknown>(targetPath);
    if (!loaded) return null;
    const schema = this.getCollectionSchema(collection);
    return {
      item: schema.parse(loaded.data) as EntityTypeMap[K],
      revision: loaded.revision,
    };
  }

  private getActivityEntityType(collection: CollectionName): ActivityLogEntry['entity_type'] {
    switch (collection) {
      case 'contacts':
        return 'contact';
      case 'agencies':
        return 'agency';
      case 'documents':
        return 'document';
      case 'sources':
        return 'source';
    }
  }

  async createCollectionItem<K extends CollectionName>(
    collection: K,
    input: unknown,
    actorName = 'Officer',
    actorRole: UserRole = 'admin',
  ): Promise<StoredRecord<EntityTypeMap[K]>> {
    await this.ensureInitialized();
    const normalized = normalizeNfcDeep(input) as Record<string, unknown>;
    const prefixKey = this.getCollectionPrefix(collection);
    const payload = {
      ...normalized,
      id: typeof normalized.id === 'string' && normalized.id ? normalized.id : createId(prefixKey),
    };
    const schema = this.getCollectionSchema(collection);
    const item = schema.parse(payload) as EntityTypeMap[K];
    const id = (item as { id: string }).id;
    if (!isSafeIdentifier(id)) {
      throw new HttpError(400, 'INVALID_ID', 'Invalid identifier');
    }
    const targetPath = resolveInsideRoot(this.paths[collection], `${id}.json`);
    const existing = await readJsonFile<unknown>(targetPath);
    if (existing) {
      throw new HttpError(409, 'ID_EXISTS', `${collection} item "${id}" already exists`);
    }
    const revision = await writeJsonAtomic(targetPath, item);
    await this.recordActivity({
      action: 'created',
      entity_type: this.getActivityEntityType(collection),
      entity_id: id,
      title: this.getEntityDisplayTitle(collection, item),
      detail: `${collection}/${id}.json`,
      uploaded_by: actorName,
      role: actorRole,
    });
    return { item, revision };
  }

  async updateCollectionItem<K extends CollectionName>(
    collection: K,
    id: string,
    input: unknown,
    expectedRevision?: string,
    actorName = 'Officer',
    actorRole: UserRole = 'admin',
  ): Promise<StoredRecord<EntityTypeMap[K]>> {
    await this.ensureInitialized();
    if (!isSafeIdentifier(id)) {
      throw new HttpError(400, 'INVALID_ID', 'Invalid identifier');
    }
    const targetPath = resolveInsideRoot(this.paths[collection], `${id}.json`);
    const current = await readJsonFile<unknown>(targetPath);
    if (!current) {
      throw new HttpError(404, 'NOT_FOUND', `${collection} item "${id}" not found`);
    }
    if (expectedRevision && expectedRevision !== current.revision) {
      throw new HttpError(409, 'EDIT_CONFLICT', 'Item changed on disk since you loaded it.');
    }
    const normalized = normalizeNfcDeep(input) as Record<string, unknown>;
    const schema = this.getCollectionSchema(collection);
    const item = schema.parse({ ...normalized, id }) as EntityTypeMap[K];
    const revision = await writeJsonAtomic(targetPath, item);
    await this.recordActivity({
      action: 'updated',
      entity_type: this.getActivityEntityType(collection),
      entity_id: id,
      title: this.getEntityDisplayTitle(collection, item),
      detail: `${collection}/${id}.json`,
      uploaded_by: actorName,
      role: actorRole,
    });
    return { item, revision };
  }

  async deleteCollectionItem<K extends CollectionName>(
    collection: K,
    id: string,
    actorName = 'Officer',
    actorRole: UserRole = 'admin',
    permanent = false,
  ): Promise<{ trashed_as?: string; permanently_deleted?: string }> {
    await this.ensureInitialized();
    if (!isSafeIdentifier(id)) {
      throw new HttpError(400, 'INVALID_ID', 'Invalid identifier');
    }
    if (!permanent) {
      const usage = await this.getItemUsage(id);
      if (usage.length > 0) {
        throw new HttpError(
          409,
          'ITEM_IN_USE',
          `Cannot delete ${id} because it is used in ${usage.length} guide(s). Archive it instead.`,
          { used_in: usage },
        );
      }
    }
    const targetPath = resolveInsideRoot(this.paths[collection], `${id}.json`);
    const current = await readJsonFile<unknown>(targetPath);
    if (!current) {
      throw new HttpError(404, 'NOT_FOUND', `Item "${id}" not found`);
    }
    const parsedItem = this.getCollectionSchema(collection).parse(current.data) as EntityTypeMap[K];

    if (permanent) {
      const guidesModified = await this.unlinkCollectionEntityReferences(collection, id);
      await fs.unlink(targetPath);
      if (guidesModified) {
        await this.rebuildIndex();
      }
      await this.recordActivity({
        action: 'deleted',
        entity_type: this.getActivityEntityType(collection),
        entity_id: id,
        title: this.getEntityDisplayTitle(collection, parsedItem),
        detail: `${collection}/${id}.json permanently deleted`,
        uploaded_by: actorName,
        role: actorRole,
      });
      return { permanently_deleted: `${collection}/${id}.json` };
    }

    const trashed_as = await moveFileToTrash(
      this.paths.trash,
      collection,
      `${id}.json`,
      targetPath,
    );
    await this.recordActivity({
      action: 'archived',
      entity_type: this.getActivityEntityType(collection),
      entity_id: id,
      title: this.getEntityDisplayTitle(collection, parsedItem),
      detail: trashed_as,
      uploaded_by: actorName,
      role: actorRole,
    });
    return { trashed_as };
  }

  async getItemUsage(itemId: string): Promise<UsageEntry[]> {
    await this.ensureInitialized();
    if (!isSafeIdentifier(itemId)) {
      throw new HttpError(400, 'INVALID_ID', 'Invalid identifier');
    }
    const guides = await this.listGuides();
    const docs = itemId.startsWith('gd_') ? await this.listCollection('documents') : [];
    const matches: UsageEntry[] = [];

    for (const { item: g } of guides) {
      const used =
        g.agency_ids.includes(itemId) ||
        g.sources.includes(itemId) ||
        (g.contact_ids ?? []).includes(itemId) ||
        g.documents.some((d) => d.document_id === itemId) ||
        g.steps.some(
          (s) => s.contact_ids.includes(itemId) || s.media.some((m) => m.asset === itemId),
        ) ||
        (g.media ?? []).some((m) => m.asset === itemId) ||
        g.related.some((r) => r.guide_id === itemId) ||
        (itemId.startsWith('gd_') &&
          docs.some(
            (d) =>
              d.item.get_it_guide_id === itemId &&
              g.documents.some((gd) => gd.document_id === d.item.id),
          ));

      if (used) {
        matches.push({
          id: g.id,
          slug: g.slug,
          title: g.locales['en-LK'].title || g.service_name || g.slug,
          status: g.lifecycle.status,
        });
      }
    }
    return matches;
  }

  async listMedia(): Promise<MediaAssetInfo[]> {
    await this.ensureInitialized();
    const entries = await fs.readdir(this.paths.media);
    const guides = await this.listGuides();
    const result: MediaAssetInfo[] = [];

    for (const filename of entries) {
      if (filename.startsWith('.')) continue;
      if (!/\.(png|jpe?g|webp)$/i.test(filename)) continue;
      const fullPath = resolveInsideRoot(this.paths.media, filename);
      const stat = await fs.stat(fullPath);
      const asset = `media/${filename}`;
      const usedIn: UsageEntry[] = [];

      for (const { item: g } of guides) {
        const isUsed =
          g.steps.some((s) => s.media.some((m) => m.asset === asset)) ||
          (g.media ?? []).some((m) => m.asset === asset);
        if (isUsed) {
          usedIn.push({
            id: g.id,
            slug: g.slug,
            title: g.locales['en-LK'].title || g.service_name || g.slug,
            status: g.lifecycle.status,
          });
        }
      }

      result.push({
        filename,
        asset,
        url: `/media/${filename}`,
        size: stat.size,
        updated_at: stat.mtime.toISOString(),
        used_in_count: usedIn.length,
        used_in_guides: usedIn,
      });
    }

    return result.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }

  async deleteMedia(
    filename: string,
    actorName = 'Officer',
    actorRole: UserRole = 'admin',
    permanent = false,
  ): Promise<{ trashed_as?: string; permanently_deleted?: string }> {
    await this.ensureInitialized();
    if (!/^[a-z0-9._-]+\.(png|jpe?g|webp)$/.test(filename)) {
      throw new HttpError(400, 'INVALID_FILENAME', 'Invalid media filename');
    }
    const targetPath = resolveInsideRoot(this.paths.media, filename);
    try {
      await fs.stat(targetPath);
    } catch {
      throw new HttpError(404, 'NOT_FOUND', `Media "${filename}" not found`);
    }
    const asset = `media/${filename}`;
    const guides = await this.listGuides();
    const usedIn = guides.filter(
      ({ item: g }) =>
        g.steps.some((s) => s.media.some((m) => m.asset === asset)) ||
        (g.media ?? []).some((m) => m.asset === asset),
    );
    if (!permanent && usedIn.length > 0) {
      throw new HttpError(
        409,
        'MEDIA_IN_USE',
        `Cannot delete ${filename} because it is used in ${usedIn.length} guide(s).`,
      );
    }

    if (permanent) {
      const guidesModified = await this.unlinkMediaFromGuides(asset);
      await fs.unlink(targetPath);
      if (guidesModified) {
        await this.rebuildIndex();
      }
      await this.recordActivity({
        action: 'deleted',
        entity_type: 'media',
        entity_id: filename,
        title: filename,
        detail: `${asset} permanently deleted`,
        uploaded_by: actorName,
        role: actorRole,
      });
      return { permanently_deleted: asset };
    }

    const trashed_as = await moveFileToTrash(this.paths.trash, 'media', filename, targetPath);
    await this.recordActivity({
      action: 'archived',
      entity_type: 'media',
      entity_id: filename,
      title: filename,
      detail: trashed_as,
      uploaded_by: actorName,
      role: actorRole,
    });
    return { trashed_as };
  }

  async searchAll(query: string) {
    await this.ensureInitialized();
    const [guides, contacts, agencies, documents, sources] = await Promise.all([
      this.listGuides(),
      this.listCollection('contacts'),
      this.listCollection('agencies'),
      this.listCollection('documents'),
      this.listCollection('sources'),
    ]);

    const matchList = <T>(
      rows: T[],
      getFields: (r: T) => string[],
      mapResult: (r: T, score: number) => unknown,
    ) =>
      rows
        .map((r) => ({ r, score: fuzzyMatchScore(query, getFields(r)) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => mapResult(x.r, x.score));

    return {
      guides: matchList(
        guides,
        (g) => [
          g.item.slug,
          g.item.service_name,
          g.item.locales['en-LK'].title,
          g.item.locales['en-LK'].summary,
          ...g.item.locales['en-LK'].search_terms,
          g.item.locales['si-LK'].title,
          ...g.item.locales['si-LK'].search_terms,
          g.item.locales['ta-LK'].title,
          ...g.item.locales['ta-LK'].search_terms,
        ],
        (g, score) => ({
          id: g.item.id,
          slug: g.item.slug,
          title: g.item.locales['en-LK'].title || g.item.service_name || g.item.slug,
          category: g.item.category,
          status: g.item.lifecycle.status,
          score,
        }),
      ),
      contacts: matchList(
        contacts,
        (c) => [
          c.item.label.en,
          c.item.label.si,
          c.item.label.ta,
          c.item.value,
          c.item.address.en,
          c.item.address.si,
          c.item.address.ta,
        ],
        (c, score) => ({ ...c.item, score }),
      ),
      agencies: matchList(
        agencies,
        (a) => [a.item.name.en, a.item.name.si, a.item.name.ta, a.item.hotline, a.item.website],
        (a, score) => ({ ...a.item, score }),
      ),
      documents: matchList(
        documents,
        (d) => [
          d.item.name.en,
          d.item.name.si,
          d.item.name.ta,
          d.item.where_to_get.en,
          d.item.description.en,
        ],
        (d, score) => ({ ...d.item, score }),
      ),
      sources: matchList(
        sources,
        (s) => [s.item.title, s.item.url, s.item.type],
        (s, score) => ({ ...s.item, score }),
      ),
    };
  }

  async generateReports(): Promise<ReportsPayload> {
    await this.ensureInitialized();
    const today = new Date().toISOString().slice(0, 10);
    const todayMs = Date.parse(`${today}T00:00:00Z`);

    const [guides, contacts, agencies, documents, sources, uploads_activity] = await Promise.all([
      this.listGuides(),
      this.listCollection('contacts'),
      this.listCollection('agencies'),
      this.listCollection('documents'),
      this.listCollection('sources'),
      this.listActivity(),
    ]);

    const past_review_due: ReportsPayload['past_review_due'] = [];
    const missing_translations: ReportsPayload['missing_translations'] = [];
    const unverified_guides: ReportsPayload['unverified_guides'] = [];

    const usedDocIds = new Set<string>();
    const usedContactIds = new Set<string>();
    const usedAgencyIds = new Set<string>();
    const usedSourceIds = new Set<string>();

    for (const { item: g } of guides) {
      const title = g.locales['en-LK'].title || g.service_name || g.slug;
      g.documents.forEach((d) => usedDocIds.add(d.document_id));
      g.agency_ids.forEach((id) => usedAgencyIds.add(id));
      g.sources.forEach((id) => usedSourceIds.add(id));
      (g.contact_ids ?? []).forEach((id) => usedContactIds.add(id));
      g.steps.forEach((s) => s.contact_ids.forEach((id) => usedContactIds.add(id)));

      if (g.lifecycle.next_review_due && g.lifecycle.next_review_due < today) {
        const dueMs = Date.parse(`${g.lifecycle.next_review_due}T00:00:00Z`);
        past_review_due.push({
          id: g.id,
          slug: g.slug,
          title,
          status: g.lifecycle.status,
          next_review_due: g.lifecycle.next_review_due,
          days_overdue: Math.max(1, Math.round((todayMs - dueMs) / (1000 * 60 * 60 * 24))),
        });
      }

      const siMissing = g.locales['si-LK'].status === 'missing' || !g.locales['si-LK'].title.trim();
      const taMissing = g.locales['ta-LK'].status === 'missing' || !g.locales['ta-LK'].title.trim();
      if (siMissing || taMissing) {
        missing_translations.push({
          id: g.id,
          slug: g.slug,
          title,
          si_status: g.locales['si-LK'].status,
          ta_status: g.locales['ta-LK'].status,
        });
      }

      if (g.lifecycle.confidence === 'unverified') {
        unverified_guides.push({
          id: g.id,
          slug: g.slug,
          title,
          status: g.lifecycle.status,
          confidence: g.lifecycle.confidence,
        });
      }
    }

    const stale_contacts: ReportsPayload['stale_contacts'] = [];
    for (const { item: c } of contacts) {
      if (c.status === 'archived') continue;
      if (!c.last_verified) {
        stale_contacts.push({
          id: c.id,
          label: c.label.en,
          type: c.type,
          value: c.value,
          last_verified: '',
          days_since_verified: null,
        });
      } else {
        const verMs = Date.parse(`${c.last_verified}T00:00:00Z`);
        const days = Math.round((todayMs - verMs) / (1000 * 60 * 60 * 24));
        if (days > 180) {
          stale_contacts.push({
            id: c.id,
            label: c.label.en,
            type: c.type,
            value: c.value,
            last_verified: c.last_verified,
            days_since_verified: days,
          });
        }
      }
    }

    return {
      generated_at: new Date().toISOString(),
      uploads_activity,
      past_review_due,
      missing_translations,
      stale_contacts,
      unverified_guides,
      orphaned_items: {
        documents: documents
          .filter((d) => d.item.status !== 'archived' && !usedDocIds.has(d.item.id))
          .map((d) => ({ id: d.item.id, name: d.item.name.en })),
        contacts: contacts
          .filter((c) => c.item.status !== 'archived' && !usedContactIds.has(c.item.id))
          .map((c) => ({ id: c.item.id, label: c.item.label.en, type: c.item.type })),
        agencies: agencies
          .filter((a) => a.item.status !== 'archived' && !usedAgencyIds.has(a.item.id))
          .map((a) => ({ id: a.item.id, name: a.item.name.en })),
        sources: sources
          .filter((s) => s.item.status !== 'archived' && !usedSourceIds.has(s.item.id))
          .map((s) => ({ id: s.item.id, title: s.item.title })),
      },
    };
  }
}
