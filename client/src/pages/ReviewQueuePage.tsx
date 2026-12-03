import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, MessageSquare, ShieldAlert, Sparkles } from 'lucide-react';
import type { Guide } from '@shared/index';
import { api } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import { Badge, Button, Card, EmptyState, StatusBadge } from '../components/common/UiPrimitives';
import { formatStandardDate } from '../i18n/translations';

export function ReviewQueuePage() {
  const [guides, setGuides] = useState<Array<{ guide: Guide; revision: string }>>([]);
  const [loading, setLoading] = useState(true);
  const { actor, notify, t } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listGuides(true);
      const list = (res.guides ?? []).filter(
        ({ guide }) =>
          guide.lifecycle.status === 'in_review' || guide.lifecycle.status === 'approved',
      );
      setGuides(list);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.loadFailed', { items: t('nav.reviewQueue').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [notify, t]);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (g: Guide) => {
    try {
      await api.approveGuide(g.id);
      notify({ tone: 'success', title: t('msg.guideApproved'), message: g.locales['en-LK'].title });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.workflowBlocked'),
        message: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handlePublish = async (g: Guide) => {
    try {
      await api.publishGuide(g.id);
      notify({
        tone: 'success',
        title: t('msg.guidePublished'),
        message: g.locales['en-LK'].title,
      });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.workflowBlocked'),
        message: err instanceof Error ? err.message : undefined,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.reviewQueue')}
        </h1>
      </div>

      {loading ? (
        <div className="py-8 text-sm text-[var(--color-text-muted)]">
          {t('states.loadingQueue')}
        </div>
      ) : guides.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title={t('empty.noReviewQueue')}
        />
      ) : (
        <div className="space-y-3">
          {guides.map(({ guide: g }) => {
            const isAuthorSelf =
              (g.lifecycle.created_by || '').trim().toLowerCase() ===
              actor.name.trim().toLowerCase();
            const unresolvedComments = (g.review_comments ?? []).filter((c) => !c.resolved).length;

            return (
              <Card key={g.id} className="p-4">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/guides/${g.slug}`}
                        className="text-base font-bold text-[var(--color-text-primary)] hover:text-[var(--color-action-primary)]"
                      >
                        {g.locales['en-LK'].title || g.slug}
                      </Link>
                      <StatusBadge status={g.lifecycle.status} />
                      {unresolvedComments > 0 && (
                        <Badge tone="purple">
                          <MessageSquare className="h-3 w-3" />
                          {t('review.openComments', { count: unresolvedComments })}
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)]">
                      {t('fields.owner')}:{' '}
                      <strong>{g.lifecycle.created_by || t('fields.none')}</strong> ·{' '}
                      {t('fields.lastUpdated')}: {formatStandardDate(g.lifecycle.updated_at)} ·{' '}
                      {t('guides.stepsCount', { count: g.steps.length })}
                    </div>
                    {g.lifecycle.status === 'in_review' &&
                      actor.role !== 'super_admin' &&
                      isAuthorSelf && (
                        <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-[var(--color-semantic-warning)]">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          <span>{t('review.selfApprovalNote')}</span>
                        </div>
                      )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/guides/${g.slug}`}>
                      <Button size="sm" variant="secondary">
                        {t('actions.openEditor')}
                      </Button>
                    </Link>

                    {g.lifecycle.status === 'in_review' && (
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={
                          actor.role !== 'super_admin' && (actor.role === 'author' || isAuthorSelf)
                        }
                        onClick={() => void handleApprove(g)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t('actions.approveGuide')}
                      </Button>
                    )}

                    {g.lifecycle.status === 'approved' && (
                      <Button
                        size="sm"
                        variant="success"
                        disabled={
                          actor.role !== 'publisher' &&
                          actor.role !== 'admin' &&
                          actor.role !== 'super_admin'
                        }
                        onClick={() => void handlePublish(g)}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {t('actions.publishGuide')}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
