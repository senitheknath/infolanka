import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Languages, Unlink } from 'lucide-react';
import { api, type ReportsResponse } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import { Badge, Card, StatusBadge } from '../components/common/UiPrimitives';

export function ReportsPage() {
  const [report, setReport] = useState<ReportsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const { notify } = useApp();

  useEffect(() => {
    api
      .reports()
      .then(setReport)
      .catch((err) =>
        notify({
          tone: 'error',
          title: 'Failed to generate reports',
          message: err instanceof Error ? err.message : 'Unknown error',
        }),
      )
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-8 text-sm text-[var(--color-text-muted)]">
        Scanning /data for quality & freshness reports...
      </div>
    );
  }

  if (!report) return null;

  const orphanTotal =
    report.orphaned_items.documents.length +
    report.orphaned_items.contacts.length +
    report.orphaned_items.agencies.length +
    report.orphaned_items.sources.length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">Content Health & Audit Reports</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Live integrity checks across all JSON files in <code className="text-xs">/data</code>.
        </p>
      </div>

      {/* 1. Past review due */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Clock className="h-5 w-5 text-[var(--color-semantic-danger)]" />
            Guides Past Next Review Date
          </h2>
          <Badge tone={report.past_review_due.length > 0 ? 'danger' : 'success'}>
            {report.past_review_due.length}
          </Badge>
        </div>
        {report.past_review_due.length === 0 ? (
          <p className="flex items-center gap-1.5 text-sm text-[var(--color-semantic-success)]">
            <CheckCircle2 className="h-4 w-4" /> All guides are within their review window.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border-subtle)]">
            {report.past_review_due.map((g) => (
              <div key={g.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <Link
                    to={`/guides/${g.slug}`}
                    className="font-semibold text-[var(--color-text-link)] hover:underline"
                  >
                    {g.title}
                  </Link>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    Due {g.next_review_due} ({g.days_overdue} days overdue)
                  </div>
                </div>
                <StatusBadge status={g.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 2. Missing translations */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Languages className="h-5 w-5 text-[var(--color-action-primary)]" />
            Guides Missing Sinhala or Tamil Translations
          </h2>
          <Badge tone={report.missing_translations.length > 0 ? 'warning' : 'success'}>
            {report.missing_translations.length}
          </Badge>
        </div>
        {report.missing_translations.length === 0 ? (
          <p className="flex items-center gap-1.5 text-sm text-[var(--color-semantic-success)]">
            <CheckCircle2 className="h-4 w-4" /> All guides have Sinhala and Tamil translations!
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border-subtle)]">
            {report.missing_translations.map((g) => (
              <div key={g.id} className="flex items-center justify-between py-2.5 text-sm">
                <Link
                  to={`/guides/${g.slug}`}
                  className="font-semibold text-[var(--color-text-link)] hover:underline"
                >
                  {g.title}
                </Link>
                <div className="flex items-center gap-2 text-xs">
                  <span>SI:</span>
                  <StatusBadge status={g.si_status} />
                  <span>TA:</span>
                  <StatusBadge status={g.ta_status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 3. Contacts not verified in 6 months */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <AlertTriangle className="h-5 w-5 text-[var(--color-semantic-warning)]" />
            Contacts Not Verified in 6 Months (180+ days)
          </h2>
          <Badge tone={report.stale_contacts.length > 0 ? 'warning' : 'success'}>
            {report.stale_contacts.length}
          </Badge>
        </div>
        {report.stale_contacts.length === 0 ? (
          <p className="flex items-center gap-1.5 text-sm text-[var(--color-semantic-success)]">
            <CheckCircle2 className="h-4 w-4" /> All active contacts were verified within 6 months.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border-subtle)]">
            {report.stale_contacts.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <Link
                    to="/contacts"
                    className="font-semibold text-[var(--color-text-link)] hover:underline"
                  >
                    {c.label}
                  </Link>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    {c.type} · {c.value} ·{' '}
                    {c.last_verified
                      ? `Last verified ${c.last_verified} (${c.days_since_verified}d ago)`
                      : 'Never verified'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 4. Unverified confidence guides */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <AlertTriangle className="h-5 w-5 text-[var(--color-semantic-danger)]" />
            Guides With Unverified Confidence
          </h2>
          <Badge tone={report.unverified_guides.length > 0 ? 'warning' : 'success'}>
            {report.unverified_guides.length}
          </Badge>
        </div>
        {report.unverified_guides.length === 0 ? (
          <p className="flex items-center gap-1.5 text-sm text-[var(--color-semantic-success)]">
            <CheckCircle2 className="h-4 w-4" /> All guides have confirmed or secondary
            verification.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border-subtle)]">
            {report.unverified_guides.map((g) => (
              <div key={g.id} className="flex items-center justify-between py-2.5 text-sm">
                <Link
                  to={`/guides/${g.slug}`}
                  className="font-semibold text-[var(--color-text-link)] hover:underline"
                >
                  {g.title}
                </Link>
                <StatusBadge status={g.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 5. Orphaned records */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Unlink className="h-5 w-5 text-[var(--color-text-secondary)]" />
            Orphaned Documents, Contacts, Agencies & Sources (0 guides)
          </h2>
          <Badge tone={orphanTotal > 0 ? 'neutral' : 'success'}>{orphanTotal}</Badge>
        </div>

        {orphanTotal === 0 ? (
          <p className="flex items-center gap-1.5 text-sm text-[var(--color-semantic-success)]">
            <CheckCircle2 className="h-4 w-4" /> Every active shared item is attached to at least
            one guide.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--color-text-muted)]">
                Documents ({report.orphaned_items.documents.length})
              </h3>
              <ul className="mt-1 space-y-1 text-xs">
                {report.orphaned_items.documents.map((d) => (
                  <li key={d.id}>
                    <Link to="/documents" className="text-[var(--color-text-link)] hover:underline">
                      {d.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--color-text-muted)]">
                Contacts ({report.orphaned_items.contacts.length})
              </h3>
              <ul className="mt-1 space-y-1 text-xs">
                {report.orphaned_items.contacts.map((c) => (
                  <li key={c.id}>
                    <Link to="/contacts" className="text-[var(--color-text-link)] hover:underline">
                      {c.label} ({c.type})
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--color-text-muted)]">
                Agencies ({report.orphaned_items.agencies.length})
              </h3>
              <ul className="mt-1 space-y-1 text-xs">
                {report.orphaned_items.agencies.map((a) => (
                  <li key={a.id}>
                    <Link to="/agencies" className="text-[var(--color-text-link)] hover:underline">
                      {a.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--color-text-muted)]">
                Sources ({report.orphaned_items.sources.length})
              </h3>
              <ul className="mt-1 space-y-1 text-xs">
                {report.orphaned_items.sources.map((s) => (
                  <li key={s.id}>
                    <Link to="/sources" className="text-[var(--color-text-link)] hover:underline">
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
