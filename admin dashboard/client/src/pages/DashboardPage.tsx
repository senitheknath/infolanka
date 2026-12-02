import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Languages,
  Sparkles,
} from 'lucide-react';
import type { GuideIndexItem } from '@shared/index';
import { api, type ReportsResponse } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import { Badge, Button, Card, StatusBadge } from '../components/common/UiPrimitives';
import { NewGuideModal } from '../components/guides/NewGuideModal';

export function DashboardPage() {
  const [guides, setGuides] = useState<GuideIndexItem[]>([]);
  const [reports, setReports] = useState<ReportsResponse | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [templateOpen, setTemplateOpen] = useState(false);
  const { notify } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    Promise.all([api.listGuides(), api.health(), api.reports()])
      .then(([gRes, hRes, rRes]) => {
        if (!active) return;
        setGuides(gRes.items);
        setCounts(hRes.counts);
        setReports(rRes);
      })
      .catch((err) => {
        if (!active) return;
        notify({
          tone: 'error',
          title: 'Failed to load dashboard',
          message: err instanceof Error ? err.message : 'Unknown error',
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const publishedCount = guides.filter((g) => g.status === 'published').length;
  const inReviewCount = guides.filter((g) => g.status === 'in_review').length;
  const draftCount = guides.filter((g) => g.status === 'draft').length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header Banner */}
      <div className="brand-header-gradient rounded-[16px] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
              Information-Only Citizen Content Studio
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">
              Sri Lanka Government Information Center
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-white/90">
              Create clear, verified, trilingual step-by-step citizen guides stored safely as
              validated JSON files. No applications are processed here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="secondary"
              onClick={() => setTemplateOpen(true)}
              className="!bg-white !text-[var(--color-action-primary)] !border-0 font-semibold"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.8} />
              New from template
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/guides')}
              className="!bg-white/15 !text-white !border-white/30 hover:!bg-white/25"
            >
              <FileText className="h-4 w-4" strokeWidth={1.8} />
              Browse guides
            </Button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Total Guides
            </span>
            <FileText className="h-5 w-5 text-[var(--color-action-primary)]" strokeWidth={1.8} />
          </div>
          <div className="mt-2 text-2xl font-bold">{loading ? '—' : guides.length}</div>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            {publishedCount} published · {draftCount} drafts
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Review Queue
            </span>
            <Clock className="h-5 w-5 text-[var(--color-semantic-info-purple)]" strokeWidth={1.8} />
          </div>
          <div className="mt-2 text-2xl font-bold">{loading ? '—' : inReviewCount}</div>
          <Link
            to="/review-queue"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-link)] hover:underline"
          >
            Open review queue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Shared Records
            </span>
            <CheckCircle2
              className="h-5 w-5 text-[var(--color-semantic-success)]"
              strokeWidth={1.8}
            />
          </div>
          <div className="mt-2 text-2xl font-bold">
            {loading
              ? '—'
              : (counts.contacts ?? 0) + (counts.agencies ?? 0) + (counts.documents ?? 0)}
          </div>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            {counts.agencies ?? 0} agencies · {counts.contacts ?? 0} contacts ·{' '}
            {counts.documents ?? 0} docs
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Attention Needed
            </span>
            <AlertTriangle
              className="h-5 w-5 text-[var(--color-semantic-warning)]"
              strokeWidth={1.8}
            />
          </div>
          <div className="mt-2 text-2xl font-bold">
            {loading || !reports
              ? '—'
              : reports.past_review_due.length +
                reports.stale_contacts.length +
                reports.unverified_guides.length}
          </div>
          <Link
            to="/reports"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-link)] hover:underline"
          >
            View health reports <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>

      {/* Recent Guides + Translation & Review Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Recent Guides</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Jump back into editing or preview citizen views
              </p>
            </div>
            <Button size="sm" variant="primary" onClick={() => setTemplateOpen(true)}>
              <FilePlus2 className="h-4 w-4" strokeWidth={1.8} />
              New Guide
            </Button>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-14 animate-pulse rounded-[12px] bg-[var(--color-bg-surface-subtle)]"
                />
              ))}
            </div>
          ) : guides.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              No guides created yet. Click “New Guide” to begin.
            </p>
          ) : (
            <div className="divide-y divide-[var(--color-border-subtle)]">
              {guides.slice(0, 8).map((g) => (
                <Link
                  key={g.id}
                  to={`/guides/${g.slug}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-[var(--color-bg-surface-subtle)] rounded-[10px] px-2 -mx-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                      {g.title}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
                      <span className="capitalize">{g.category}</span>
                      <span>·</span>
                      <span>Updated {g.updated_at.slice(0, 10)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={g.status} />
                    <ArrowRight className="h-4 w-4 text-[var(--color-text-muted)]" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-bold">Content Health</h2>
          <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
            Live checks across guides and contacts
          </p>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-[12px] bg-[var(--color-bg-surface-subtle)] p-3">
              <div className="flex items-center gap-2.5">
                <Languages
                  className="h-4 w-4 text-[var(--color-action-primary)]"
                  strokeWidth={1.8}
                />
                <span className="text-sm font-medium">Missing SI / TA translations</span>
              </div>
              <Badge tone={(reports?.missing_translations.length ?? 0) > 0 ? 'warning' : 'success'}>
                {reports?.missing_translations.length ?? 0}
              </Badge>
            </div>

            <div className="flex items-center justify-between rounded-[12px] bg-[var(--color-bg-surface-subtle)] p-3">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[var(--color-semantic-warning)]" strokeWidth={1.8} />
                <span className="text-sm font-medium">Past review due</span>
              </div>
              <Badge tone={(reports?.past_review_due.length ?? 0) > 0 ? 'danger' : 'success'}>
                {reports?.past_review_due.length ?? 0}
              </Badge>
            </div>

            <div className="flex items-center justify-between rounded-[12px] bg-[var(--color-bg-surface-subtle)] p-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle
                  className="h-4 w-4 text-[var(--color-semantic-danger)]"
                  strokeWidth={1.8}
                />
                <span className="text-sm font-medium">Unverified guides</span>
              </div>
              <Badge tone={(reports?.unverified_guides.length ?? 0) > 0 ? 'warning' : 'success'}>
                {reports?.unverified_guides.length ?? 0}
              </Badge>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--color-border-subtle)]">
            <Link
              to="/reports"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-link)] hover:underline"
            >
              Open full audit reports <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      <NewGuideModal open={templateOpen} onClose={() => setTemplateOpen(false)} />
    </div>
  );
}
