import type {
  Agency,
  Contact,
  Guide,
  GuideIndexItem,
  RequiredDocument,
  SourceRef,
  UserRole,
} from '@shared/index';

export interface FieldIssue {
  path: string;
  message: string;
  code?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: FieldIssue[];
  readonly details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors?: FieldIssue[],
    details?: unknown,
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.details = details;
  }
}

export interface ActorIdentity {
  name: string;
  role: UserRole;
}

let onUnauthorizedHandler: (() => void) | null = null;

export function setOnUnauthorized(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers,
  });
  const text = await response.text();
  const payload = text ? (JSON.parse(text) as Record<string, unknown>) : {};

  if (!response.ok) {
    if (
      response.status === 401 &&
      url !== '/api/auth/login' &&
      url !== '/api/auth/me' &&
      onUnauthorizedHandler
    ) {
      onUnauthorizedHandler();
    }
    const details =
      payload.details ??
      (typeof payload.retry_after_minutes === 'number'
        ? { retry_after_minutes: payload.retry_after_minutes }
        : undefined);
    throw new ApiError(
      response.status,
      typeof payload.error === 'string' ? payload.error : 'API_ERROR',
      typeof payload.message === 'string' ? payload.message : `Request failed (${response.status})`,
      Array.isArray(payload.fieldErrors) ? (payload.fieldErrors as FieldIssue[]) : undefined,
      details,
    );
  }
  return payload as T;
}

export interface GuideUsage {
  id: string;
  slug: string;
  title: string;
  status: string;
}

export type WithUsage<T> = T & {
  revision?: string;
  used_in_count: number;
  used_in_guides: GuideUsage[];
};

export interface GuideResponse {
  guide: Guide;
  revision: string;
  has_published: boolean;
  versions: Array<{
    version: number;
    filename: string;
    updated_at: string;
    updated_by: string;
    status: string;
  }>;
}

export interface SearchResultsResponse {
  query: string;
  results: {
    guides: Array<{
      id: string;
      slug: string;
      title: string;
      category: string;
      status: string;
      score: number;
    }>;
    contacts: Array<Contact & { score: number }>;
    agencies: Array<Agency & { score: number }>;
    documents: Array<RequiredDocument & { score: number }>;
    sources: Array<SourceRef & { score: number }>;
  };
}

export interface MediaAssetItem {
  filename: string;
  asset: string;
  url: string;
  size: number;
  updated_at: string;
  used_in_count: number;
  used_in_guides: GuideUsage[];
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

export interface ReportsResponse {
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

export const api = {
  authMe: () => apiFetch<ActorIdentity>('/api/auth/me'),

  authLogin: (username: string, password: string) =>
    apiFetch<ActorIdentity>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  authLogout: () =>
    apiFetch<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  health: () =>
    apiFetch<{
      ok: boolean;
      dataRoot: string;
      counts: Record<string, number>;
    }>('/api/health'),

  listGuides: (full = false) =>
    apiFetch<{
      items: GuideIndexItem[];
      guides?: Array<{ guide: Guide; revision: string }>;
      total: number;
    }>(`/api/guides${full ? '?full=true' : ''}`),

  getGuide: (slug: string) => apiFetch<GuideResponse>(`/api/guides/${encodeURIComponent(slug)}`),

  createGuide: (guide: Guide) =>
    apiFetch<GuideResponse>('/api/guides', {
      method: 'POST',
      body: JSON.stringify({ guide }),
    }),

  updateGuide: (
    slug: string,
    guide: Guide,
    options: { expectedRevision?: string; force?: boolean } = {},
  ) =>
    apiFetch<GuideResponse>(`/api/guides/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify({
        guide,
        expected_revision: options.expectedRevision,
        force: options.force,
      }),
    }),

  deleteGuide: (slug: string, permanent = false) =>
    apiFetch<{ ok: boolean; trashed_as?: string; permanently_deleted?: string }>(
      `/api/guides/${encodeURIComponent(slug)}${permanent ? '?permanent=true' : ''}`,
      {
        method: 'DELETE',
      },
    ),

  approveGuide: (idOrSlug: string) =>
    apiFetch<GuideResponse>(`/api/guides/${encodeURIComponent(idOrSlug)}/approve`, {
      method: 'POST',
    }),

  publishGuide: (idOrSlug: string) =>
    apiFetch<GuideResponse>(`/api/guides/${encodeURIComponent(idOrSlug)}/publish`, {
      method: 'POST',
    }),

  getGuideVersion: (idOrSlug: string, version: number) =>
    apiFetch<{ guide: Guide }>(`/api/guides/${encodeURIComponent(idOrSlug)}/versions/${version}`),

  restoreGuideVersion: (idOrSlug: string, version: number) =>
    apiFetch<GuideResponse>(`/api/guides/${encodeURIComponent(idOrSlug)}/restore/${version}`, {
      method: 'POST',
    }),

  listContacts: () => apiFetch<{ items: Array<WithUsage<Contact>> }>('/api/contacts'),
  createContact: (item: Partial<Contact>) =>
    apiFetch<{ item: Contact; revision: string }>('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateContact: (id: string, item: Contact) =>
    apiFetch<{ item: Contact; revision: string }>(`/api/contacts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),
  deleteContact: (id: string, permanent = false) =>
    apiFetch<{ ok: boolean; trashed_as?: string; permanently_deleted?: string }>(
      `/api/contacts/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`,
      { method: 'DELETE' },
    ),

  listAgencies: () => apiFetch<{ items: Array<WithUsage<Agency>> }>('/api/agencies'),
  createAgency: (item: Partial<Agency>) =>
    apiFetch<{ item: Agency; revision: string }>('/api/agencies', {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateAgency: (id: string, item: Agency) =>
    apiFetch<{ item: Agency; revision: string }>(`/api/agencies/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),
  deleteAgency: (id: string, permanent = false) =>
    apiFetch<{ ok: boolean; trashed_as?: string; permanently_deleted?: string }>(
      `/api/agencies/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`,
      { method: 'DELETE' },
    ),

  listDocuments: () => apiFetch<{ items: Array<WithUsage<RequiredDocument>> }>('/api/documents'),
  createDocument: (item: Partial<RequiredDocument>) =>
    apiFetch<{ item: RequiredDocument; revision: string }>('/api/documents', {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateDocument: (id: string, item: RequiredDocument) =>
    apiFetch<{ item: RequiredDocument; revision: string }>(
      `/api/documents/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(item),
      },
    ),
  deleteDocument: (id: string, permanent = false) =>
    apiFetch<{ ok: boolean; trashed_as?: string; permanently_deleted?: string }>(
      `/api/documents/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`,
      { method: 'DELETE' },
    ),

  listSources: () => apiFetch<{ items: Array<WithUsage<SourceRef>> }>('/api/sources'),
  createSource: (item: Partial<SourceRef>) =>
    apiFetch<{ item: SourceRef; revision: string }>('/api/sources', {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateSource: (id: string, item: SourceRef) =>
    apiFetch<{ item: SourceRef; revision: string }>(`/api/sources/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),
  deleteSource: (id: string, permanent = false) =>
    apiFetch<{ ok: boolean; trashed_as?: string; permanently_deleted?: string }>(
      `/api/sources/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`,
      { method: 'DELETE' },
    ),

  listMedia: () => apiFetch<{ items: MediaAssetItem[] }>('/api/media'),
  uploadMedia: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<{
      filename: string;
      asset: string;
      url: string;
      size: number;
      mime: string;
    }>('/api/media', {
      method: 'POST',
      body: formData,
    });
  },
  deleteMedia: (filename: string, permanent = false) =>
    apiFetch<{ ok: boolean; trashed_as?: string; permanently_deleted?: string }>(
      `/api/media/${encodeURIComponent(filename)}${permanent ? '?permanent=true' : ''}`,
      {
        method: 'DELETE',
      },
    ),

  search: (q: string) => apiFetch<SearchResultsResponse>(`/api/search?q=${encodeURIComponent(q)}`),
  reports: () => apiFetch<ReportsResponse>('/api/reports'),
};
