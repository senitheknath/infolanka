import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, FileCheck2, FileText, Link2, Phone, Search, X } from 'lucide-react';
import { api, type SearchResultsResponse } from '../../api/client';
import { useApp } from '../../contexts/appContextStore';
import { StatusBadge } from '../common/UiPrimitives';

export function GlobalSearchModal() {
  const { searchOpen, setSearchOpen } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultsResponse['results'] | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
      setResults(null);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.search(trimmed);
        setResults(res.results);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  const goTo = (path: string) => {
    setSearchOpen(false);
    navigate(path);
  };

  const totalMatches = results
    ? results.guides.length +
      results.contacts.length +
      results.agencies.length +
      results.documents.length +
      results.sources.length
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-[16px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--color-border-subtle)] px-4 py-3">
          <Search className="h-5 w-5 text-[var(--color-text-muted)]" strokeWidth={1.8} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides, contacts, agencies, documents, Sinhala or Tamil..."
            aria-label="Search across all collections"
            className="flex-1 bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close global search"
            className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3">
          {!query.trim() && (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              Type to search across guides, phone numbers, offices, documents, and sources.
            </p>
          )}
          {loading && (
            <p className="py-6 text-center text-sm text-[var(--color-text-muted)]">Searching...</p>
          )}
          {!loading && results && totalMatches === 0 && (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              No matching records found for “{query}”.
            </p>
          )}

          {!loading && results && totalMatches > 0 && (
            <div className="space-y-4">
              {results.guides.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Guides ({results.guides.length})
                  </div>
                  <div className="space-y-1">
                    {results.guides.slice(0, 6).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => goTo(`/guides/${g.slug}`)}
                        className="flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-left hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <FileText
                            className="h-4 w-4 shrink-0 text-[var(--color-action-primary)]"
                            strokeWidth={1.8}
                          />
                          <span className="truncate text-sm font-medium text-[var(--color-text-primary)]">
                            {g.title}
                          </span>
                        </span>
                        <StatusBadge status={g.status} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.contacts.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Contacts ({results.contacts.length})
                  </div>
                  <div className="space-y-1">
                    {results.contacts.slice(0, 5).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => goTo('/contacts')}
                        className="flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-left hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Phone
                            className="h-4 w-4 shrink-0 text-[var(--color-action-primary)]"
                            strokeWidth={1.8}
                          />
                          <span className="truncate text-sm text-[var(--color-text-primary)]">
                            {c.label.en}
                          </span>
                        </span>
                        <span className="text-xs font-mono text-[var(--color-text-secondary)]">
                          {c.value}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.agencies.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Agencies ({results.agencies.length})
                  </div>
                  <div className="space-y-1">
                    {results.agencies.slice(0, 5).map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => goTo('/agencies')}
                        className="flex w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                      >
                        <Building2
                          className="h-4 w-4 shrink-0 text-[var(--color-action-primary)]"
                          strokeWidth={1.8}
                        />
                        <span className="truncate text-sm text-[var(--color-text-primary)]">
                          {a.name.en}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.documents.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Documents ({results.documents.length})
                  </div>
                  <div className="space-y-1">
                    {results.documents.slice(0, 5).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => goTo('/documents')}
                        className="flex w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                      >
                        <FileCheck2
                          className="h-4 w-4 shrink-0 text-[var(--color-action-primary)]"
                          strokeWidth={1.8}
                        />
                        <span className="truncate text-sm text-[var(--color-text-primary)]">
                          {d.name.en}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.sources.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Sources ({results.sources.length})
                  </div>
                  <div className="space-y-1">
                    {results.sources.slice(0, 5).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => goTo('/sources')}
                        className="flex w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                      >
                        <Link2
                          className="h-4 w-4 shrink-0 text-[var(--color-action-primary)]"
                          strokeWidth={1.8}
                        />
                        <span className="truncate text-sm text-[var(--color-text-primary)]">
                          {s.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
