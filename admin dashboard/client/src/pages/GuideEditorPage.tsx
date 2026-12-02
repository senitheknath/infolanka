import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  History,
  Lock,
  Plus,
  Save,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BLOCK_TYPES,
  ConfidenceSchema,
  GuideCategorySchema,
  GuideTypeSchema,
  LocaleStatusSchema,
  RelatedRelationSchema,
  deriveBlockOrder,
  formatDurationRange,
  formatIsoDuration,
  parseDurationRange,
  parseDurationSingle,
  resequenceGuideSteps,
  slugify,
  validateGuideReadiness,
  type Agency,
  type BlockKind,
  type ConfidenceLevel,
  type Contact,
  type Guide,
  type GuideCategory,
  type GuideIndexItem,
  type GuideType,
  type GuideVariant,
  type LocaleCode,
  type LocaleStatus,
  type RelatedRelation,
  type RequiredDocument,
  type SourceRef,
} from '@shared/index';
import { ApiError, api, type GuideResponse, type WithUsage } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import { CitizenPreviewPane } from '../components/citizen/CitizenPreviewPane';
import {
  Badge,
  Button,
  Card,
  INPUT_CLASS,
  LABEL_CLASS,
  Modal,
  StatusBadge,
} from '../components/common/UiPrimitives';
import { SearchOrCreatePicker } from '../components/editor/SearchOrCreatePicker';
import { ValidationChecklistPanel } from '../components/editor/ValidationChecklistPanel';
import { VersionHistoryModal } from '../components/editor/VersionHistoryModal';
import {
  BLOCK_COMPONENT_MAP,
  addBlockToGuide,
  deleteBlockFromGuide,
  duplicateBlockInGuide,
} from '../components/editor/blocks/BlockRegistry';
import { SortableBlockWrapper } from '../components/editor/blocks/SortableBlockWrapper';

function formatRelativeSeconds(savedAtMs: number | null, nowMs: number): string {
  if (!savedAtMs) return '';
  const diff = Math.max(0, Math.round((nowMs - savedAtMs) / 1000));
  if (diff < 5) return 'Saved just now';
  if (diff < 60) return `Saved ${diff}s ago`;
  const mins = Math.floor(diff / 60);
  return `Saved ${mins}m ago`;
}

export function GuideEditorPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { actor, notify } = useApp();

  const [guide, setGuide] = useState<Guide | null>(null);
  const [revision, setRevision] = useState<string>('');
  const [hasPublished, setHasPublished] = useState(false);
  const [versions, setVersions] = useState<GuideResponse['versions']>([]);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [locale, setLocale] = useState<LocaleCode>('en-LK');
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [conflictData, setConflictData] = useState<{
    diskGuide: Guide;
    diskRevision: string;
  } | null>(null);

  // Friendly duration fields
  const [procTimeDraft, setProcTimeDraft] = useState('');
  const [validityDraft, setValidityDraft] = useState('');
  const [eligibilityDraft, setEligibilityDraft] = useState('');
  const [searchTermsDraft, setSearchTermsDraft] = useState('');
  const [mistakesDraft, setMistakesDraft] = useState('');

  // Shared collections
  const [contacts, setContacts] = useState<Array<WithUsage<Contact>>>([]);
  const [agencies, setAgencies] = useState<Array<WithUsage<Agency>>>([]);
  const [documents, setDocuments] = useState<Array<WithUsage<RequiredDocument>>>([]);
  const [sources, setSources] = useState<Array<WithUsage<SourceRef>>>([]);
  const [allGuides, setAllGuides] = useState<GuideIndexItem[]>([]);

  const editorPaneRef = useRef<HTMLDivElement>(null);

  const loadCollections = useCallback(async () => {
    try {
      const [cRes, aRes, dRes, sRes, gRes] = await Promise.all([
        api.listContacts(),
        api.listAgencies(),
        api.listDocuments(),
        api.listSources(),
        api.listGuides(),
      ]);
      setContacts(cRes.items);
      setAgencies(aRes.items);
      setDocuments(dRes.items);
      setSources(sRes.items);
      setAllGuides(gRes.items);
    } catch {
      // non-fatal background refresh error handled elsewhere
    }
  }, []);

  const hydrateFromResponse = useCallback(
    (res: GuideResponse, activeLoc: LocaleCode = locale) => {
      setGuide(res.guide);
      setRevision(res.revision);
      setHasPublished(res.has_published);
      setVersions(res.versions);
      setDirty(false);
      setLastSavedAt(Date.now());
      setProcTimeDraft(
        res.guide.processing_time ? formatDurationRange(res.guide.processing_time, 'en-LK') : '',
      );
      setValidityDraft(
        res.guide.validity ? formatIsoDuration(res.guide.validity.duration, 'en-LK') : '',
      );
      const loc = res.guide.locales[activeLoc];
      setEligibilityDraft(loc.eligibility.join('\n'));
      setSearchTermsDraft(loc.search_terms.join(', '));
      setMistakesDraft(loc.common_mistakes.join('\n'));
    },
    [locale],
  );

  const handleSelectLocale = useCallback(
    (nextLoc: LocaleCode) => {
      setLocale(nextLoc);
      if (!guide) return;
      const loc = guide.locales[nextLoc];
      setEligibilityDraft(loc.eligibility.join('\n'));
      setSearchTermsDraft(loc.search_terms.join(', '));
      setMistakesDraft(loc.common_mistakes.join('\n'));
    },
    [guide],
  );

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    Promise.all([api.getGuide(slug), loadCollections()])
      .then(([res]) => {
        if (!active) return;
        hydrateFromResponse(res);
      })
      .catch((err) => {
        if (!active) return;
        notify({
          tone: 'error',
          title: 'Failed to load guide',
          message: err instanceof Error ? err.message : 'Guide not found',
        });
        navigate('/guides');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, hydrateFromResponse, loadCollections, navigate, notify]);

  // Tick relative save timestamp every 5s
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 5000);
    return () => window.clearInterval(id);
  }, []);

  // Warn on tab close with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Warn on in-app route navigation with unsaved changes
  const blocker = useBlocker(dirty);
  useEffect(() => {
    if (blocker.state === 'blocked') {
      const ok = window.confirm('You have unsaved changes. Leave without saving?');
      if (ok) blocker.proceed();
      else blocker.reset();
    }
  }, [blocker]);

  const updateGuide = useCallback((updater: (prev: Guide) => Guide) => {
    setGuide((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
  }, []);

  const performSave = useCallback(
    async (options: { force?: boolean; silent?: boolean; overrideGuide?: Guide } = {}) => {
      const target = options.overrideGuide ?? guide;
      if (!target || !slug) return false;

      setSaving(true);
      try {
        const res = await api.updateGuide(slug, target, {
          expectedRevision: revision || undefined,
          force: options.force,
        });
        const oldSlug = slug;
        hydrateFromResponse(res);
        setConflictData(null);
        if (res.guide.slug !== oldSlug) {
          navigate(`/guides/${res.guide.slug}`, { replace: true });
        }
        if (!options.silent) {
          notify({
            tone: 'success',
            title: 'Guide saved',
            message: `${res.guide.slug}.json written to /data/guides`,
          });
        }
        return true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 409 && err.code === 'EDIT_CONFLICT') {
          const details = err.details as { disk_guide?: Guide; disk_revision?: string } | undefined;
          if (details?.disk_guide && details.disk_revision) {
            setConflictData({
              diskGuide: details.disk_guide,
              diskRevision: details.disk_revision,
            });
          } else {
            notify({ tone: 'error', title: 'Edit conflict detected', message: err.message });
          }
          return false;
        }
        notify({
          tone: 'error',
          title: 'Save failed',
          message: err instanceof Error ? err.message : 'Check validation fields',
        });
        return false;
      } finally {
        setSaving(false);
      }
    },
    [guide, slug, revision, hydrateFromResponse, navigate, notify],
  );

  // Autosave drafts every 3 seconds when dirty (for non-published guides)
  useEffect(() => {
    if (!dirty || !guide || saving || conflictData) return;
    if (guide.lifecycle.status === 'published') return;
    const timer = window.setTimeout(() => {
      void performSave({ silent: true });
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [dirty, guide, saving, conflictData, performSave]);

  // Ctrl+S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void performSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [performSave]);

  // Validation readiness
  const validation = useMemo(() => {
    if (!guide) return { readyToPublish: false, errors: [], warnings: [] };
    return validateGuideReadiness(guide, {
      contacts,
      agencies,
      documents,
      sources,
    });
  }, [guide, contacts, agencies, documents, sources]);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const blockOrder = useMemo(() => (guide ? deriveBlockOrder(guide) : []), [guide]);

  const scrollToEditorBlock = useCallback((blockId?: string) => {
    if (!blockId) return;
    setActiveBlockId(blockId);
    const el = editorPaneRef.current?.querySelector(`[data-block-id="${blockId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  if (loading || !guide) {
    return (
      <div className="p-8 text-center text-sm text-[var(--color-text-muted)]">
        Loading guide editor...
      </div>
    );
  }

  const curLoc = guide.locales[locale];
  const enLoc = guide.locales['en-LK'];
  const langAttr = locale === 'si-LK' ? 'si-LK' : locale === 'ta-LK' ? 'ta-LK' : 'en-LK';

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = blockOrder.findIndex((b) => `${b.kind}:${b.ref_id}` === active.id);
    const newIndex = blockOrder.findIndex((b) => `${b.kind}:${b.ref_id}` === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const nextOrder = arrayMove(blockOrder, oldIndex, newIndex);
    updateGuide((prev) => resequenceGuideSteps(prev, nextOrder));
  };

  const handleAddBlock = (kind: BlockKind) => {
    setAddMenuOpen(false);
    const result = addBlockToGuide(guide, kind);
    setGuide(result.guide);
    setDirty(true);
    setActiveBlockId(result.refId);
    window.setTimeout(() => scrollToEditorBlock(result.refId), 60);
  };

  const handleDuplicateBlock = (kind: BlockKind, refId: string) => {
    const res = duplicateBlockInGuide(guide, kind, refId);
    if (!res) return;
    setGuide(res.guide);
    setDirty(true);
    setActiveBlockId(res.newRefId);
  };

  const handleDeleteBlock = (kind: BlockKind, refId: string) => {
    const previousSnapshot = guide;
    const next = deleteBlockFromGuide(guide, kind, refId);
    setGuide(next);
    setDirty(true);
    notify({
      tone: 'info',
      title: 'Block removed',
      message: 'Click Undo to restore this block.',
      actionLabel: 'Undo',
      onAction: () => {
        setGuide(previousSnapshot);
        setDirty(true);
      },
    });
  };

  const handleWorkflowTransition = async (action: 'submit' | 'approve' | 'draft' | 'publish') => {
    if (dirty) {
      const saved = await performSave({ silent: true });
      if (!saved) return;
    }

    try {
      if (action === 'submit') {
        const next: Guide = {
          ...guide,
          lifecycle: { ...guide.lifecycle, status: 'in_review' },
        };
        await performSave({ overrideGuide: next, silent: true });
        notify({ tone: 'success', title: 'Submitted for review' });
      } else if (action === 'draft') {
        const next: Guide = {
          ...guide,
          lifecycle: { ...guide.lifecycle, status: 'draft' },
        };
        await performSave({ overrideGuide: next, silent: true });
        notify({ tone: 'info', title: 'Returned to draft' });
      } else if (action === 'approve') {
        const res = await api.approveGuide(guide.id);
        hydrateFromResponse(res);
        notify({ tone: 'success', title: 'Guide approved', message: `Approved by ${actor.name}` });
      } else if (action === 'publish') {
        const res = await api.publishGuide(guide.id);
        hydrateFromResponse(res);
        notify({
          tone: 'success',
          title: 'Guide published!',
          message: `Version v${res.guide.lifecycle.version} saved to /data/_versions`,
        });
      }
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Workflow action blocked',
        message: err instanceof Error ? err.message : 'Check permissions and validation',
      });
    }
  };

  const isAuthorSelf =
    (guide.lifecycle.created_by || '').trim().toLowerCase() === actor.name.trim().toLowerCase();

  return (
    <div className="flex h-[calc(100vh-0px)] flex-col overflow-hidden bg-[var(--color-bg-canvas)]">
      {/* Top Action Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/guides"
            aria-label="Back to guides"
            className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--color-border-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Guides
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-bold text-[var(--color-text-primary)]">
                {enLoc.title || 'Untitled Guide'}
              </h1>
              <StatusBadge status={guide.lifecycle.status} />
              <Badge tone="neutral">v{guide.lifecycle.version}</Badge>
            </div>
            <div className="text-[11px] text-[var(--color-text-muted)]">
              {saving
                ? 'Saving...'
                : dirty
                  ? guide.lifecycle.status === 'published'
                    ? 'Unsaved edits (click Save to archive new version)'
                    : 'Unsaved changes (autosaving...)'
                  : formatRelativeSeconds(lastSavedAt, nowTick) || 'Up to date'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setHistoryOpen(true)}>
            <History className="h-3.5 w-3.5" />
            History ({versions.length})
          </Button>

          <Button
            size="sm"
            variant="secondary"
            onClick={() => void performSave()}
            disabled={saving}
            title="Save (Ctrl+S)"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save'}
          </Button>

          {guide.lifecycle.status === 'draft' && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => void handleWorkflowTransition('submit')}
            >
              <Send className="h-3.5 w-3.5" />
              Submit for Review
            </Button>
          )}

          {guide.lifecycle.status === 'in_review' && (
            <>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void handleWorkflowTransition('draft')}
              >
                Request Changes
              </Button>
              <Button
                size="sm"
                variant="primary"
                disabled={actor.role === 'author' || isAuthorSelf}
                title={
                  actor.role === 'author'
                    ? 'Switch role in Settings to approve'
                    : isAuthorSelf
                      ? `Author (${guide.lifecycle.created_by}) cannot approve their own guide`
                      : 'Approve guide'
                }
                onClick={() => void handleWorkflowTransition('approve')}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve
              </Button>
            </>
          )}

          {(guide.lifecycle.status === 'approved' || guide.lifecycle.status === 'published') && (
            <Button
              size="sm"
              variant="success"
              disabled={
                !validation.readyToPublish || (actor.role !== 'publisher' && actor.role !== 'admin')
              }
              title={
                !validation.readyToPublish
                  ? 'Fix required validation errors first'
                  : actor.role !== 'publisher' && actor.role !== 'admin'
                    ? 'Switch to Publisher or Admin in Settings'
                    : 'Publish guide'
              }
              onClick={() => void handleWorkflowTransition('publish')}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {guide.lifecycle.status === 'published' ? 'Republish' : 'Publish'}
            </Button>
          )}
        </div>
      </header>

      {/* Main 2-Pane Split View */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Form + Blocks */}
        <div
          ref={editorPaneRef}
          className="min-h-0 overflow-y-auto border-r border-[var(--color-border-subtle)] p-4 sm:p-5 space-y-5 lg:col-span-7"
        >
          {/* Ready to Publish Validation Panel */}
          <ValidationChecklistPanel result={validation} onJumpToBlock={scrollToEditorBlock} />

          {/* Anti-self-approval hint */}
          {guide.lifecycle.status === 'in_review' && (actor.role === 'author' || isAuthorSelf) && (
            <div className="flex items-start gap-2 rounded-[12px] border border-[var(--color-semantic-info-purple)]/40 bg-[var(--color-semantic-info-purple-soft)] p-3 text-xs text-[var(--color-semantic-info-purple)]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Separation of duties:</strong> This guide was authored by{' '}
                <strong>{guide.lifecycle.created_by}</strong>. Switch to a different Reviewer /
                Publisher in{' '}
                <Link to="/settings" className="underline font-semibold">
                  Settings
                </Link>{' '}
                to approve it.
              </span>
            </div>
          )}

          {/* Language Tabs */}
          <Card className="p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Guide languages">
                {(
                  [
                    { id: 'en-LK', label: 'English (EN)' },
                    { id: 'si-LK', label: 'සිංහල (SI)' },
                    { id: 'ta-LK', label: 'தமிழ் (TA)' },
                  ] as const
                ).map((tab) => {
                  const st = guide.locales[tab.id].status;
                  const active = locale === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectLocale(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-[10px] border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary-soft)] text-[var(--color-action-primary)]'
                          : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <StatusBadge status={st} />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <label
                  htmlFor="locale-status-select"
                  className="font-semibold text-[var(--color-text-secondary)]"
                >
                  Locale status:
                </label>
                <select
                  id="locale-status-select"
                  value={curLoc.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as LocaleStatus;
                    updateGuide((prev) => ({
                      ...prev,
                      locales: {
                        ...prev.locales,
                        [locale]: { ...prev.locales[locale], status: nextStatus },
                      },
                    }));
                  }}
                  className="rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 text-xs font-semibold"
                >
                  {LocaleStatusSchema.options.map((s) => (
                    <option key={s} value={s}>
                      {s.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Basics & Metadata */}
          <Card className="p-4 space-y-4">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
              Guide Basics ({locale})
            </h2>

            <div>
              <label htmlFor="guide-title" className={LABEL_CLASS}>
                Title ({locale}) *
                {locale !== 'en-LK' && enLoc.title && !curLoc.title && (
                  <span className="ml-2 font-normal text-[var(--color-text-muted)]">
                    EN fallback: {enLoc.title}
                  </span>
                )}
              </label>
              <input
                id="guide-title"
                type="text"
                lang={langAttr}
                value={curLoc.title}
                onChange={(e) => {
                  const val = e.target.value;
                  updateGuide((prev) => {
                    const nextSlug =
                      locale === 'en-LK' && !hasPublished && !slugTouched && val.trim()
                        ? slugify(val)
                        : prev.slug;
                    return {
                      ...prev,
                      slug: nextSlug,
                      locales: {
                        ...prev.locales,
                        [locale]: {
                          ...prev.locales[locale],
                          status:
                            prev.locales[locale].status === 'missing'
                              ? 'draft'
                              : prev.locales[locale].status,
                          title: val,
                        },
                      },
                    };
                  });
                }}
                placeholder="e.g. How to replace a lost National Identity Card"
                className={`${INPUT_CLASS} ${
                  locale === 'si-LK' ? 'lang-si' : locale === 'ta-LK' ? 'lang-ta' : ''
                }`}
              />
            </div>

            <div>
              <label htmlFor="guide-summary" className={LABEL_CLASS}>
                Summary ({locale}) *
              </label>
              <textarea
                id="guide-summary"
                rows={3}
                lang={langAttr}
                value={curLoc.summary}
                onChange={(e) => {
                  const val = e.target.value;
                  updateGuide((prev) => ({
                    ...prev,
                    locales: {
                      ...prev.locales,
                      [locale]: {
                        ...prev.locales[locale],
                        status:
                          prev.locales[locale].status === 'missing'
                            ? 'draft'
                            : prev.locales[locale].status,
                        summary: val,
                      },
                    },
                  }));
                }}
                placeholder="Short overview shown at the top of the guide and in search results..."
                className={`${INPUT_CLASS} ${
                  locale === 'si-LK' ? 'lang-si' : locale === 'ta-LK' ? 'lang-ta' : ''
                }`}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="guide-category" className={LABEL_CLASS}>
                  Category
                </label>
                <select
                  id="guide-category"
                  value={guide.category}
                  onChange={(e) =>
                    updateGuide((prev) => ({
                      ...prev,
                      category: e.target.value as GuideCategory,
                    }))
                  }
                  className={INPUT_CLASS}
                >
                  {GuideCategorySchema.options.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="guide-type" className={LABEL_CLASS}>
                  Guide Type
                </label>
                <select
                  id="guide-type"
                  value={guide.type}
                  onChange={(e) =>
                    updateGuide((prev) => ({ ...prev, type: e.target.value as GuideType }))
                  }
                  className={INPUT_CLASS}
                >
                  {GuideTypeSchema.options.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="guide-service" className={LABEL_CLASS}>
                  Service Name *
                </label>
                <input
                  id="guide-service"
                  type="text"
                  value={guide.service_name}
                  onChange={(e) =>
                    updateGuide((prev) => ({ ...prev, service_name: e.target.value }))
                  }
                  placeholder="e.g. National Identity Card"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="guide-variant" className={LABEL_CLASS}>
                  Variant
                </label>
                <select
                  id="guide-variant"
                  value={guide.variant ?? ''}
                  onChange={(e) =>
                    updateGuide((prev) => ({
                      ...prev,
                      variant: (e.target.value || null) as GuideVariant,
                    }))
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">None</option>
                  <option value="first-time">first-time</option>
                  <option value="lost">lost</option>
                  <option value="damaged">damaged</option>
                  <option value="correction">correction</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="guide-slug" className={LABEL_CLASS}>
                  URL Slug {hasPublished && <Lock className="inline h-3 w-3 ml-1" />}
                </label>
                <input
                  id="guide-slug"
                  type="text"
                  disabled={hasPublished}
                  value={guide.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    updateGuide((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                  }}
                  className={`${INPUT_CLASS} font-mono text-xs disabled:opacity-60`}
                />
                <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                  {hasPublished
                    ? 'Locked after first publish to protect citizen bookmarks.'
                    : 'Auto-generated from English title until first publish.'}
                </p>
              </div>

              <div>
                <label htmlFor="guide-proc-time" className={LABEL_CLASS}>
                  Processing Time (friendly)
                </label>
                <input
                  id="guide-proc-time"
                  type="text"
                  value={procTimeDraft}
                  onChange={(e) => setProcTimeDraft(e.target.value)}
                  onBlur={() => {
                    if (!procTimeDraft.trim()) {
                      updateGuide((prev) => ({ ...prev, processing_time: null }));
                      return;
                    }
                    const parsed = parseDurationRange(procTimeDraft);
                    if (!parsed) {
                      notify({
                        tone: 'warning',
                        title: 'Unrecognized processing time',
                        message: 'Try e.g. "3 to 14 days" or "2 weeks".',
                      });
                      return;
                    }
                    setProcTimeDraft(formatDurationRange(parsed, 'en-LK'));
                    updateGuide((prev) => ({ ...prev, processing_time: parsed }));
                  }}
                  placeholder='e.g. "3 to 14 days"'
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="guide-validity" className={LABEL_CLASS}>
                  Validity Period (friendly)
                </label>
                <input
                  id="guide-validity"
                  type="text"
                  value={validityDraft}
                  onChange={(e) => setValidityDraft(e.target.value)}
                  onBlur={() => {
                    if (!validityDraft.trim()) {
                      updateGuide((prev) => ({ ...prev, validity: null }));
                      return;
                    }
                    const parsed = parseDurationSingle(validityDraft);
                    if (!parsed) {
                      notify({
                        tone: 'warning',
                        title: 'Unrecognized validity',
                        message: 'Try e.g. "10 years" or "6 months".',
                      });
                      return;
                    }
                    setValidityDraft(formatIsoDuration(parsed, 'en-LK'));
                    updateGuide((prev) => ({ ...prev, validity: { duration: parsed } }));
                  }}
                  placeholder='e.g. "10 years"'
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Agencies & Official Sources */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SearchOrCreatePicker
                kind="agencies"
                label="Responsible Agencies *"
                selectedIds={guide.agency_ids}
                onAdd={(id) =>
                  updateGuide((prev) => ({
                    ...prev,
                    agency_ids: prev.agency_ids.includes(id)
                      ? prev.agency_ids
                      : [...prev.agency_ids, id],
                  }))
                }
                onRemove={(id) =>
                  updateGuide((prev) => ({
                    ...prev,
                    agency_ids: prev.agency_ids.filter((x) => x !== id),
                  }))
                }
                contacts={contacts}
                agencies={agencies}
                documents={documents}
                sources={sources}
                guides={allGuides}
                onCreatedOrUpdated={loadCollections}
              />

              <SearchOrCreatePicker
                kind="sources"
                label="Official Sources (1+ required to publish)"
                selectedIds={guide.sources}
                onAdd={(id) =>
                  updateGuide((prev) => ({
                    ...prev,
                    sources: prev.sources.includes(id) ? prev.sources : [...prev.sources, id],
                  }))
                }
                onRemove={(id) =>
                  updateGuide((prev) => ({
                    ...prev,
                    sources: prev.sources.filter((x) => x !== id),
                  }))
                }
                contacts={contacts}
                agencies={agencies}
                documents={documents}
                sources={sources}
                guides={allGuides}
                onCreatedOrUpdated={loadCollections}
              />
            </div>

            {/* Eligibility, Outcome, Search terms */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="guide-eligibility" className={LABEL_CLASS}>
                  Who can apply ({locale}, one per line)
                </label>
                <textarea
                  id="guide-eligibility"
                  rows={3}
                  lang={langAttr}
                  value={eligibilityDraft}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEligibilityDraft(val);
                    const lines = val
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);
                    updateGuide((prev) => ({
                      ...prev,
                      locales: {
                        ...prev.locales,
                        [locale]: { ...prev.locales[locale], eligibility: lines },
                      },
                    }));
                  }}
                  placeholder="Sri Lankan citizens aged 15 and above..."
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="guide-outcome" className={LABEL_CLASS}>
                    Expected Outcome ({locale})
                  </label>
                  <input
                    id="guide-outcome"
                    type="text"
                    lang={langAttr}
                    value={curLoc.outcome}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateGuide((prev) => ({
                        ...prev,
                        locales: {
                          ...prev.locales,
                          [locale]: { ...prev.locales[locale], outcome: val },
                        },
                      }));
                    }}
                    placeholder="e.g. Duplicate NIC card with original number"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="guide-search-terms" className={LABEL_CLASS}>
                    Search Keywords ({locale}, comma separated)
                  </label>
                  <input
                    id="guide-search-terms"
                    type="text"
                    lang={langAttr}
                    value={searchTermsDraft}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchTermsDraft(val);
                      const terms = val
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean);
                      updateGuide((prev) => ({
                        ...prev,
                        locales: {
                          ...prev.locales,
                          [locale]: { ...prev.locales[locale], search_terms: terms },
                        },
                      }));
                    }}
                    placeholder="nic, identity card, lost id"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            {/* Common mistakes & verification */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="guide-mistakes" className={LABEL_CLASS}>
                  Common Mistakes ({locale}, one per line)
                </label>
                <textarea
                  id="guide-mistakes"
                  rows={4}
                  lang={langAttr}
                  value={mistakesDraft}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMistakesDraft(val);
                    const list = val
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);
                    updateGuide((prev) => ({
                      ...prev,
                      locales: {
                        ...prev.locales,
                        [locale]: { ...prev.locales[locale], common_mistakes: list },
                      },
                    }));
                  }}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-2">
                <div>
                  <label htmlFor="guide-confidence" className={LABEL_CLASS}>
                    Confidence Level
                  </label>
                  <select
                    id="guide-confidence"
                    value={guide.lifecycle.confidence}
                    onChange={(e) =>
                      updateGuide((prev) => ({
                        ...prev,
                        lifecycle: {
                          ...prev.lifecycle,
                          confidence: e.target.value as ConfidenceLevel,
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    {ConfidenceSchema.options.map((c) => (
                      <option key={c} value={c}>
                        {c.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="guide-last-verified" className={LABEL_CLASS}>
                      Last Verified
                    </label>
                    <input
                      id="guide-last-verified"
                      type="date"
                      value={guide.lifecycle.last_verified}
                      onChange={(e) =>
                        updateGuide((prev) => ({
                          ...prev,
                          lifecycle: { ...prev.lifecycle, last_verified: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="guide-next-review" className={LABEL_CLASS}>
                      Next Review Due
                    </label>
                    <input
                      id="guide-next-review"
                      type="date"
                      value={guide.lifecycle.next_review_due}
                      onChange={(e) =>
                        updateGuide((prev) => ({
                          ...prev,
                          lifecycle: { ...prev.lifecycle, next_review_due: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Related guides */}
            <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
              <SearchOrCreatePicker
                kind="guides"
                label="Related Guides"
                selectedIds={guide.related.map((r) => r.guide_id)}
                onAdd={(relId) => {
                  if (relId === guide.id) return;
                  updateGuide((prev) => ({
                    ...prev,
                    related: prev.related.some((r) => r.guide_id === relId)
                      ? prev.related
                      : [...prev.related, { guide_id: relId, relation: 'see_also' }],
                  }));
                }}
                onRemove={(relId) =>
                  updateGuide((prev) => ({
                    ...prev,
                    related: prev.related.filter((r) => r.guide_id !== relId),
                  }))
                }
                contacts={contacts}
                agencies={agencies}
                documents={documents}
                sources={sources}
                guides={allGuides.filter((g) => g.id !== guide.id)}
              />
              {guide.related.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {guide.related.map((rel) => {
                    const matched = allGuides.find((g) => g.id === rel.guide_id);
                    return (
                      <div
                        key={rel.guide_id}
                        className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] px-2.5 py-1 text-xs"
                      >
                        <span className="font-medium">{matched?.title || rel.guide_id}</span>
                        <select
                          aria-label={`Relation for ${matched?.title || rel.guide_id}`}
                          value={rel.relation}
                          onChange={(e) => {
                            const nextRel = e.target.value as RelatedRelation;
                            updateGuide((prev) => ({
                              ...prev,
                              related: prev.related.map((r) =>
                                r.guide_id === rel.guide_id ? { ...r, relation: nextRel } : r,
                              ),
                            }));
                          }}
                          className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-1.5 py-0.5 text-[11px]"
                        >
                          {RelatedRelationSchema.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateGuide((prev) => ({
                              ...prev,
                              related: prev.related.filter((r) => r.guide_id !== rel.guide_id),
                            }))
                          }
                          aria-label="Remove related guide"
                          className="text-[var(--color-text-muted)] hover:text-[var(--color-semantic-danger)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>

          {/* Block-Based Drag & Drop Editor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
                  Content Blocks ({blockOrder.length})
                </h2>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Drag handles to reorder. Step numbers update automatically while IDs stay stable.
                </p>
              </div>

              <div className="relative">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setAddMenuOpen((prev) => !prev)}
                  aria-expanded={addMenuOpen}
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  Add block
                </Button>

                {addMenuOpen && (
                  <div className="absolute right-0 z-30 mt-1.5 w-72 rounded-[14px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-1.5 shadow-xl">
                    {BLOCK_TYPES.map((bt) => (
                      <button
                        key={bt.kind}
                        type="button"
                        onClick={() => handleAddBlock(bt.kind)}
                        className="flex w-full items-start gap-2.5 rounded-[10px] px-3 py-2 text-left hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                      >
                        <Badge tone="primary" className="mt-0.5 shrink-0">
                          {bt.badge}
                        </Badge>
                        <div>
                          <div className="text-xs font-bold text-[var(--color-text-primary)]">
                            {bt.label}
                          </div>
                          <div className="text-[11px] text-[var(--color-text-secondary)]">
                            {bt.description}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={blockOrder.map((b) => `${b.kind}:${b.ref_id}`)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {blockOrder.map((entry) => {
                    const sortableId = `${entry.kind}:${entry.ref_id}`;
                    const BlockComp = BLOCK_COMPONENT_MAP[entry.kind];
                    const stepObj =
                      entry.kind === 'step'
                        ? guide.steps.find((s) => s.id === entry.ref_id)
                        : undefined;
                    const blockComments = (guide.review_comments ?? []).filter(
                      (c) => c.block_id === entry.ref_id,
                    );
                    const canDuplicate = entry.kind !== 'contact' && entry.kind !== 'document';

                    return (
                      <SortableBlockWrapper
                        key={sortableId}
                        sortableId={sortableId}
                        kind={entry.kind}
                        refId={entry.ref_id}
                        stepOrder={stepObj?.order}
                        active={activeBlockId === entry.ref_id}
                        onFocusBlock={() => setActiveBlockId(entry.ref_id)}
                        onDuplicate={
                          canDuplicate
                            ? () => handleDuplicateBlock(entry.kind, entry.ref_id)
                            : undefined
                        }
                        onDelete={() => handleDeleteBlock(entry.kind, entry.ref_id)}
                        comments={blockComments}
                        onAddComment={(cmt) =>
                          updateGuide((prev) => ({
                            ...prev,
                            review_comments: [...(prev.review_comments ?? []), cmt],
                          }))
                        }
                        onToggleResolveComment={(commentId) =>
                          updateGuide((prev) => ({
                            ...prev,
                            review_comments: (prev.review_comments ?? []).map((c) =>
                              c.id === commentId ? { ...c, resolved: !c.resolved } : c,
                            ),
                          }))
                        }
                      >
                        <BlockComp
                          kind={entry.kind}
                          refId={entry.ref_id}
                          guide={guide}
                          locale={locale}
                          onChangeGuide={updateGuide}
                          contacts={contacts}
                          agencies={agencies}
                          documents={documents}
                          sources={sources}
                          guides={allGuides}
                          onRefreshCollections={loadCollections}
                        />
                      </SortableBlockWrapper>
                    );
                  })}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        </div>

        {/* RIGHT PANE: Live Interactive Citizen Preview */}
        <div className="min-h-0 overflow-hidden border-t border-[var(--color-border-subtle)] lg:col-span-5 lg:border-t-0">
          <CitizenPreviewPane
            guide={guide}
            locale={locale}
            onLocaleChange={handleSelectLocale}
            contacts={contacts}
            agencies={agencies}
            documents={documents}
            sources={sources}
            relatedGuides={allGuides}
            activeBlockId={activeBlockId}
            onSelectBlock={scrollToEditorBlock}
          />
        </div>
      </div>

      {/* Edit Conflict Resolution Modal */}
      <Modal
        open={Boolean(conflictData)}
        onClose={() => setConflictData(null)}
        title="Edit Conflict Detected"
        subtitle="The file on disk was modified since you opened it."
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-[12px] bg-[var(--color-semantic-warning-soft)] p-3 text-xs text-[var(--color-semantic-warning)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              Another officer or process saved{' '}
              <strong>{conflictData?.diskGuide.lifecycle.updated_at}</strong> (version v
              {conflictData?.diskGuide.lifecycle.version}). Choose whether to reload the disk copy
              or overwrite it with your current edits.
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                if (!conflictData) return;
                setGuide(conflictData.diskGuide);
                setRevision(conflictData.diskRevision);
                setDirty(false);
                setConflictData(null);
                notify({ tone: 'info', title: 'Reloaded latest copy from disk' });
              }}
            >
              Reload Disk Version
            </Button>
            <Button variant="danger" onClick={() => void performSave({ force: true })}>
              Overwrite Disk With My Changes
            </Button>
          </div>
        </div>
      </Modal>

      <VersionHistoryModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        guide={guide}
        versions={versions}
        onRestored={hydrateFromResponse}
      />
    </div>
  );
}
