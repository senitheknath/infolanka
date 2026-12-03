import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, RefreshCw, Search, UploadCloud } from 'lucide-react';
import { api, type ActivityLogEntry } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  INPUT_CLASS,
  type BadgeTone,
} from '../components/common/UiPrimitives';
import { formatStandardDateTime } from '../i18n/translations';

type TypeFilter = 'all' | ActivityLogEntry['entity_type'];

const ACTION_TONE: Record<ActivityLogEntry['action'], BadgeTone> = {
  uploaded: 'primary',
  created: 'primary',
  updated: 'neutral',
  approved: 'purple',
  published: 'success',
  restored: 'warning',
  archived: 'danger',
  deleted: 'danger',
};

function getEntryLink(entry: ActivityLogEntry): string | null {
  if (entry.action === 'archived' || entry.action === 'deleted') return null;
  switch (entry.entity_type) {
    case 'guide': {
      const slug = entry.detail.split(' ')[0];
      return slug ? `/guides/${slug}` : '/guides';
    }
    case 'media':
      return '/media';
    case 'contact':
      return '/contacts';
    case 'agency':
      return '/agencies';
    case 'document':
      return '/documents';
    case 'source':
      return '/sources';
  }
}

export function ReportsPage() {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');
  const { notify, t } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.reports();
      setEntries(res.uploads_activity ?? []);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.loadFailed', { items: t('nav.reports').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [notify, t]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (typeFilter !== 'all' && item.entity_type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.uploaded_by.toLowerCase().includes(q) ||
        item.action.toLowerCase().includes(q) ||
        item.entity_type.toLowerCase().includes(q)
      );
    });
  }, [entries, typeFilter, query]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-8 text-sm text-[var(--color-text-muted)]">
        {t('states.loadingReports')}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.reports')}
        </h1>
        <Button variant="secondary" size="sm" onClick={load}>
          <RefreshCw className="h-4 w-4" strokeWidth={1.8} />
          {t('actions.refresh')}
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]"
              strokeWidth={1.8}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('reports.searchPlaceholder')}
              aria-label={t('reports.searchPlaceholder')}
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('actions.filter')}>
            {(
              [
                { id: 'all', label: t('reports.allTypes') },
                { id: 'guide', label: t('nav.guides') },
                { id: 'media', label: t('nav.media') },
                { id: 'contact', label: t('nav.contacts') },
                { id: 'agency', label: t('nav.agencies') },
                { id: 'document', label: t('nav.documents') },
                { id: 'source', label: t('nav.sources') },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#374151] dark:border-[#9CA3AF] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] font-semibold'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UploadCloud className="h-6 w-6" strokeWidth={1.8} />}
          title={
            entries.length === 0
              ? t('empty.noReports')
              : query.trim()
                ? t('states.noResultsFor', { query })
                : t('states.noResults')
          }
          action={
            entries.length === 0 ? (
              <Link to="/guides">
                <Button variant="primary">
                  <FileText className="h-4 w-4" strokeWidth={1.8} />
                  {t('actions.browseGuides')}
                </Button>
              </Link>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setTypeFilter('all');
                }}
              >
                {t('actions.clearFilters')}
              </Button>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] text-xs font-medium text-[var(--color-text-secondary)]">
                  <th className="px-4 py-3">{t('reports.colItem')}</th>
                  <th className="px-4 py-3">{t('reports.colType')}</th>
                  <th className="px-4 py-3">{t('reports.colAction')}</th>
                  <th className="px-4 py-3">{t('reports.colOwner')}</th>
                  <th className="px-4 py-3">{t('reports.colDate')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {filtered.map((entry) => {
                  const href = getEntryLink(entry);
                  return (
                    <tr
                      key={entry.id}
                      className="transition-colors hover:bg-[var(--color-bg-surface-subtle)]"
                    >
                      <td className="px-4 py-3.5">
                        {href ? (
                          <Link
                            to={href}
                            className="font-semibold text-[var(--color-text-link)] hover:underline"
                          >
                            {entry.title}
                          </Link>
                        ) : (
                          <span className="font-semibold text-[var(--color-text-primary)]">
                            {entry.title}
                          </span>
                        )}
                        {entry.detail && (
                          <div className="text-xs font-mono text-[var(--color-text-muted)]">
                            {entry.detail}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 capitalize text-xs font-medium text-[var(--color-text-secondary)]">
                        {entry.entity_type}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={ACTION_TONE[entry.action]}>
                          <span className="capitalize">{entry.action}</span>
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-semibold text-[var(--color-text-primary)]">
                          {entry.uploaded_by}
                        </div>
                        <div className="text-[11px] capitalize text-[var(--color-text-muted)]">
                          {entry.role}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)] whitespace-nowrap">
                        {formatStandardDateTime(entry.timestamp)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
