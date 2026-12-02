import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, FilePlus2, FileText, Search } from 'lucide-react';
import {
  GuideCategorySchema,
  LifecycleStatusSchema,
  fuzzyMatchScore,
  type GuideIndexItem,
} from '@shared/index';
import { api } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  INPUT_CLASS,
  StatusBadge,
} from '../components/common/UiPrimitives';
import { NewGuideModal } from '../components/guides/NewGuideModal';

export function GuidesListPage() {
  const [items, setItems] = useState<GuideIndexItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const { notify } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listGuides();
      setItems(res.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Failed to load guides',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return items.filter((g) => {
      if (statusFilter !== 'all' && g.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (!query.trim()) return true;
      return fuzzyMatchScore(query, [g.title, g.slug, g.service_name ?? '', g.category]) > 0;
    });
  }, [items, statusFilter, categoryFilter, query]);

  const handleArchive = async (slug: string, title: string) => {
    if (!window.confirm(`Archive "${title}"? It will be moved safely to /data/_trash.`)) return;
    try {
      await api.deleteGuide(slug);
      notify({ tone: 'success', title: 'Guide archived', message: `${slug}.json moved to _trash` });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Could not archive guide',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Guides</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Step-by-step citizen information guides saved in{' '}
            <code className="text-xs">/data/guides</code>.
          </p>
        </div>
        <Button variant="primary" onClick={() => setNewModalOpen(true)}>
          <FilePlus2 className="h-4 w-4" strokeWidth={1.8} />
          New Guide / Template
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]"
              strokeWidth={1.8}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title, service, or slug..."
              aria-label="Filter guides"
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className={INPUT_CLASS}
          >
            <option value="all">All statuses</option>
            {LifecycleStatusSchema.options.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className={INPUT_CLASS}
          >
            <option value="all">All categories</option>
            {GuideCategorySchema.options.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-[12px] bg-[var(--color-bg-surface)]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" strokeWidth={1.8} />}
          title="No guides match your filters"
          description="Create a new guide from a template or clear your search filter."
          action={
            <Button variant="primary" onClick={() => setNewModalOpen(true)}>
              New Guide from Template
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((g) => {
            const overdue = Boolean(g.next_review_due && g.next_review_due < today);
            return (
              <Card
                key={g.id}
                className="p-4 transition-colors hover:border-[var(--color-action-primary)]"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/guides/${g.slug}`}
                        className="text-base font-bold text-[var(--color-text-primary)] hover:text-[var(--color-action-primary)]"
                      >
                        {g.title}
                      </Link>
                      <StatusBadge status={g.status} />
                      {overdue && <Badge tone="danger">Review overdue</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[var(--color-text-muted)]">
                      <span className="capitalize">{g.category}</span>
                      <span>·</span>
                      <span className="capitalize">{g.type ?? 'guide'}</span>
                      <span>·</span>
                      <span>Updated {g.updated_at.slice(0, 10)}</span>
                      {g.locale_statuses && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            EN:{' '}
                            <strong className="text-[var(--color-text-secondary)]">
                              {g.locale_statuses['en-LK']}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            SI:{' '}
                            <strong className="text-[var(--color-text-secondary)]">
                              {g.locale_statuses['si-LK']}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            TA:{' '}
                            <strong className="text-[var(--color-text-secondary)]">
                              {g.locale_statuses['ta-LK']}
                            </strong>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link to={`/guides/${g.slug}`}>
                      <Button variant="primary" size="sm">
                        Edit & Preview
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Archive ${g.title}`}
                      onClick={() => handleArchive(g.slug, g.title)}
                    >
                      <Archive className="h-4 w-4" strokeWidth={1.8} />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <NewGuideModal open={newModalOpen} onClose={() => setNewModalOpen(false)} />
    </div>
  );
}
