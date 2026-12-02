import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, MessageSquare, ShieldAlert, Sparkles } from 'lucide-react';
import type { Guide } from '@shared/index';
import { api } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import { Badge, Button, Card, EmptyState, StatusBadge } from '../components/common/UiPrimitives';

export function ReviewQueuePage() {
  const [guides, setGuides] = useState<Array<{ guide: Guide; revision: string }>>([]);
  const [loading, setLoading] = useState(true);
  const { actor, notify } = useApp();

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
        title: 'Failed to load review queue',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (g: Guide) => {
    try {
      await api.approveGuide(g.id);
      notify({ tone: 'success', title: 'Guide approved', message: g.locales['en-LK'].title });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Approval blocked',
        message: err instanceof Error ? err.message : 'Cannot approve',
      });
    }
  };

  const handlePublish = async (g: Guide) => {
    try {
      await api.publishGuide(g.id);
      notify({ tone: 'success', title: 'Guide published!', message: g.locales['en-LK'].title });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Publish blocked',
        message: err instanceof Error ? err.message : 'Check validation checklist in editor',
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Review Queue</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Guides awaiting editorial approval or final publication. Authors cannot approve their
            own guides.
          </p>
        </div>
        <Badge tone="primary">
          Active role: {actor.name} ({actor.role})
        </Badge>
      </div>

      {loading ? (
        <div className="h-32 animate-pulse rounded-[12px] bg-[var(--color-bg-surface)]" />
      ) : guides.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="Review queue is empty"
          description="Submit a draft guide for review inside the guide editor to see it here."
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
                          {unresolvedComments} open comment{unresolvedComments === 1 ? '' : 's'}
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)]">
                      Author: <strong>{g.lifecycle.created_by || 'Unknown'}</strong> · Updated{' '}
                      {g.lifecycle.updated_at.slice(0, 10)} · {g.steps.length} steps
                    </div>
                    {g.lifecycle.status === 'in_review' && isAuthorSelf && (
                      <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-[var(--color-semantic-warning)]">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        <span>
                          You authored this guide — switch to a Reviewer/Publisher in Settings to
                          approve.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/guides/${g.slug}`}>
                      <Button size="sm" variant="secondary">
                        Open in Editor
                      </Button>
                    </Link>

                    {g.lifecycle.status === 'in_review' && (
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={actor.role === 'author' || isAuthorSelf}
                        onClick={() => handleApprove(g)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                    )}

                    {g.lifecycle.status === 'approved' && (
                      <Button
                        size="sm"
                        variant="success"
                        disabled={actor.role !== 'publisher' && actor.role !== 'admin'}
                        onClick={() => handlePublish(g)}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Publish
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
