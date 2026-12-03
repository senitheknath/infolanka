import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, FilePlus2, FileText, Search, Trash2 } from 'lucide-react';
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
  ConfirmDialog,
  EmptyState,
  INPUT_CLASS,
  StatusBadge,
} from '../components/common/UiPrimitives';
import { NewGuideModal } from '../components/guides/NewGuideModal';
import { formatStandardDate } from '../i18n/translations';

export function GuidesListPage() {
  const [items, setItems] = useState<GuideIndexItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    mode: 'archive' | 'delete';
    slug: string;
    title: string;
  } | null>(null);
  const [processingAction, setProcessingAction] = useState(false);
  const { notify, t } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listGuides();
      setItems(res.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.loadFailed', { items: t('nav.guides').toLowerCase() }),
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
    return items.filter((g) => {
      if (statusFilter !== 'all' && g.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (!query.trim()) return true;
      return fuzzyMatchScore(query, [g.title, g.slug, g.service_name ?? '', g.category]) > 0;
    });
  }, [items, statusFilter, categoryFilter, query]);

  const confirmGuideAction = async () => {
    if (!pendingAction) return;
    setProcessingAction(true);
    try {
      if (pendingAction.mode === 'archive') {
        await api.deleteGuide(pendingAction.slug);
        notify({ tone: 'success', title: t('msg.guideArchived') });
      } else {
        await api.deleteGuide(pendingAction.slug, true);
        notify({ tone: 'success', title: t('msg.guideDeleted') });
      }
      setPendingAction(null);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.deleteFailed', { item: pendingAction.title }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setProcessingAction(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.guides')}
        </h1>
        <Button variant="primary" onClick={() => setNewModalOpen(true)}>
          <FilePlus2 className="h-4 w-4" strokeWidth={1.8} />
          {t('actions.createGuide')}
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
              placeholder={t('guides.filterPlaceholder')}
              aria-label={t('guides.filterPlaceholder')}
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={t('guides.allStatuses')}
            className={INPUT_CLASS}
          >
            <option value="all">{t('guides.allStatuses')}</option>
            {LifecycleStatusSchema.options.map((s) => (
              <option key={s} value={s}>
                {t(`status.${s}` as const)}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label={t('guides.allCategories')}
            className={INPUT_CLASS}
          >
            <option value="all">{t('guides.allCategories')}</option>
            {GuideCategorySchema.options.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="py-8 text-sm text-[var(--color-text-muted)]">
          {t('states.loadingGuides')}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" strokeWidth={1.8} />}
          title={
            query.trim()
              ? t('states.noResultsFor', { query })
              : items.length === 0
                ? t('empty.noGuides')
                : t('states.noResults')
          }
          action={
            query.trim() || statusFilter !== 'all' || categoryFilter !== 'all' ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                }}
              >
                {t('actions.clearFilters')}
              </Button>
            ) : (
              <Button variant="primary" onClick={() => setNewModalOpen(true)}>
                {t('actions.createGuide')}
              </Button>
            )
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
                      {overdue && <Badge tone="danger">{t('status.overdue')}</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[var(--color-text-muted)]">
                      <span className="capitalize">{g.category}</span>
                      <span>·</span>
                      <span className="capitalize">{g.type ?? 'guide'}</span>
                      <span>·</span>
                      <span>
                        {t('fields.lastUpdated')}: {formatStandardDate(g.updated_at)}
                      </span>
                      {g.locale_statuses && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            EN:{' '}
                            <strong className="text-[var(--color-text-secondary)]">
                              {t(`status.${g.locale_statuses['en-LK']}` as const)}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            SI:{' '}
                            <strong className="text-[var(--color-text-secondary)]">
                              {t(`status.${g.locale_statuses['si-LK']}` as const)}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            TA:{' '}
                            <strong className="text-[var(--color-text-secondary)]">
                              {t(`status.${g.locale_statuses['ta-LK']}` as const)}
                            </strong>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link to={`/guides/${g.slug}`}>
                      <Button variant="primary" size="sm">
                        {t('actions.openEditor')}
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`${t('actions.archive')} ${g.title}`}
                      onClick={() =>
                        setPendingAction({ mode: 'archive', slug: g.slug, title: g.title })
                      }
                    >
                      <Archive className="h-4 w-4" strokeWidth={1.8} />
                      {t('actions.archive')}
                    </Button>
                    <Button
                      variant="danger-ghost"
                      size="sm"
                      aria-label={`${t('actions.delete')} ${g.title}`}
                      onClick={() =>
                        setPendingAction({ mode: 'delete', slug: g.slug, title: g.title })
                      }
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.8} />
                      {t('actions.delete')}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <NewGuideModal open={newModalOpen} onClose={() => setNewModalOpen(false)} />

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.mode === 'archive'
            ? t('confirm.archiveTitle', { item: pendingAction.title })
            : t('confirm.deleteTitle', { item: pendingAction?.title ?? '' })
        }
        body={
          pendingAction?.mode === 'archive' ? t('confirm.archiveBody') : t('confirm.deleteBody')
        }
        confirmLabel={
          pendingAction?.mode === 'archive' ? t('actions.archive') : t('actions.delete')
        }
        confirmVariant={pendingAction?.mode === 'archive' ? 'primary' : 'danger'}
        busy={processingAction}
        onConfirm={() => void confirmGuideAction()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
