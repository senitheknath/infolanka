import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, FileCheck2, FileText, Link2, Phone, Search, X } from 'lucide-react';
import { api, type SearchResultsResponse } from '../../api/client';
import { useApp } from '../../contexts/appContextStore';
import { StatusBadge } from '../common/UiPrimitives';

export function GlobalSearchModal() {
  const { searchOpen, setSearchOpen, t } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultsResponse['results'] | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchSeqRef = useRef(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(focusTimer);
    }
    searchSeqRef.current += 1;
    setQuery('');
    setResults(null);
    setLoading(false);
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
      searchSeqRef.current += 1;
      setResults(null);
      setLoading(false);
      return;
    }
    const seq = ++searchSeqRef.current;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.search(trimmed);
        if (searchSeqRef.current === seq) {
          setResults(res.results);
        }
      } catch {
        if (searchSeqRef.current === seq) {
          setResults(null);
        }
      } finally {
        if (searchSeqRef.current === seq) {
          setLoading(false);
        }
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
      aria-label={t('actions.search')}
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-[20px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-[var(--color-border-subtle)] p-3">
          <div className="flex flex-1 items-center gap-2.5 rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] px-3 py-2 transition-[border-color,box-shadow,background-color] duration-150 focus-within:border-[var(--color-action-primary)] focus-within:bg-[var(--color-bg-surface)] focus-within:ring-2 focus-within:ring-[var(--color-action-primary)]/25">
            <Search
              className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
              strokeWidth={1.8}
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search.placeholder')}
              aria-label={t('search.placeholder')}
              className="w-full rounded-[8px] bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none focus:outline-none focus-visible:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={t('actions.close')}
            className="rounded-[10px] p-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-surface-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3">
          {loading && (
            <p className="py-6 text-center text-sm text-[var(--color-text-muted)]">
              {t('states.searching')}
            </p>
          )}
          {!loading && results && totalMatches === 0 && (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-[var(--color-text-muted)]">
                {t('states.noResultsFor', { query })}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-semibold text-[var(--color-text-link)] hover:underline cursor-pointer"
              >
                {t('actions.clearFilters')}
              </button>
            </div>
          )}

          {!loading && results && totalMatches > 0 && (
            <div className="space-y-4">
              {results.guides.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    {t('search.sectionGuides', { count: results.guides.length })}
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
                    {t('search.sectionContacts', { count: results.contacts.length })}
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
                    {t('search.sectionAgencies', { count: results.agencies.length })}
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
                    {t('search.sectionDocuments', { count: results.documents.length })}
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
                    {t('search.sectionSources', { count: results.sources.length })}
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
