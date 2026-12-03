import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, Edit3, Plus, Search, X } from 'lucide-react';
import {
  ContactTypeSchema,
  SourceTypeSchema,
  createId,
  fuzzyMatchScore,
  type Agency,
  type Contact,
  type ContactType,
  type GuideIndexItem,
  type RequiredDocument,
  type SourceRef,
  type SourceType,
} from '@shared/index';
import { api, type WithUsage } from '../../api/client';
import { useApp } from '../../contexts/appContextStore';
import { Badge, Button, INPUT_CLASS, LABEL_CLASS, SideDrawer } from '../common/UiPrimitives';

type PickerEntityKind = 'contacts' | 'agencies' | 'documents' | 'sources' | 'guides';

interface SearchOrCreatePickerProps {
  kind: PickerEntityKind;
  label: string;
  placeholder?: string;
  selectedIds: string[];
  onAdd: (id: string) => void;
  onRemove?: (id: string) => void;
  contacts: Array<WithUsage<Contact>>;
  agencies: Array<WithUsage<Agency>>;
  documents: Array<WithUsage<RequiredDocument>>;
  sources: Array<WithUsage<SourceRef>>;
  guides?: GuideIndexItem[];
  onCreatedOrUpdated?: () => void;
  singleSelect?: boolean;
}

export function SearchOrCreatePicker({
  kind,
  label,
  placeholder,
  selectedIds,
  onAdd,
  onRemove,
  contacts,
  agencies,
  documents,
  sources,
  guides = [],
  onCreatedOrUpdated,
  singleSelect = false,
}: SearchOrCreatePickerProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { notify, t } = useApp();
  const resolvedPlaceholder = placeholder ?? t('editor.pickerPlaceholder');

  const entries = useMemo(() => {
    if (kind === 'contacts') {
      return contacts
        .filter((c) => c.status !== 'archived')
        .map((c) => ({
          id: c.id,
          title: c.label.en,
          subtitle: `${c.type} · ${c.value}`,
          usedInCount: c.used_in_count,
          searchFields: [
            c.label.en,
            c.label.si,
            c.label.ta,
            c.value,
            c.address.en,
            c.address.si,
            c.address.ta,
          ],
        }));
    }
    if (kind === 'agencies') {
      return agencies
        .filter((a) => a.status !== 'archived')
        .map((a) => ({
          id: a.id,
          title: a.name.en,
          subtitle: [a.hotline, a.website].filter(Boolean).join(' · ') || 'Government agency',
          usedInCount: a.used_in_count,
          searchFields: [a.name.en, a.name.si, a.name.ta, a.hotline, a.website],
        }));
    }
    if (kind === 'documents') {
      return documents
        .filter((d) => d.status !== 'archived')
        .map((d) => ({
          id: d.id,
          title: d.name.en,
          subtitle: d.where_to_get.en || d.description.en || 'Reusable document',
          usedInCount: d.used_in_count,
          searchFields: [d.name.en, d.name.si, d.name.ta, d.where_to_get.en, d.description.en],
        }));
    }
    if (kind === 'sources') {
      return sources
        .filter((s) => s.status !== 'archived')
        .map((s) => ({
          id: s.id,
          title: s.title,
          subtitle: `${s.type.replace('_', ' ')} · ${s.url}`,
          usedInCount: s.used_in_count,
          searchFields: [s.title, s.url, s.type],
        }));
    }
    return guides.map((g) => ({
      id: g.id,
      title: g.title,
      subtitle: `${g.category} · ${g.status}`,
      usedInCount: 0,
      searchFields: [g.title, g.slug, g.service_name ?? '', g.category],
    }));
  }, [kind, contacts, agencies, documents, sources, guides]);

  const filtered = useMemo(() => {
    if (!query.trim()) return entries.slice(0, 8);
    return entries
      .map((e) => ({ e, score: fuzzyMatchScore(query, e.searchFields) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((x) => x.e);
  }, [entries, query]);

  const selectedItems = useMemo(
    () => selectedIds.map((id) => entries.find((e) => e.id === id)).filter(Boolean),
    [selectedIds, entries],
  );

  const openCreateDrawer = () => {
    setEditingId(null);
    setDrawerOpen(true);
    setOpen(false);
  };

  const openEditDrawer = (id: string) => {
    setEditingId(id);
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-2">
      <label className={LABEL_CLASS}>{label}</label>

      {/* Selected chips */}
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedItems.map((item) => {
            if (!item) return null;
            return (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] px-2.5 py-1 text-xs"
              >
                <span className="font-semibold text-[var(--color-text-primary)]">{item.title}</span>
                {kind !== 'guides' && (
                  <span className="text-[10px] text-[var(--color-text-muted)]">
                    ·{' '}
                    {item.usedInCount === 1
                      ? t('usage.badgeSingle')
                      : t('usage.badge', { count: item.usedInCount })}
                  </span>
                )}
                {kind !== 'guides' && (
                  <button
                    type="button"
                    onClick={() => openEditDrawer(item.id)}
                    aria-label={`${t('actions.edit')} ${item.title}`}
                    className="rounded p-0.5 text-[var(--color-action-primary)] hover:bg-white/60 cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" />
                  </button>
                )}
                {onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`${t('actions.remove')} ${item.title}`}
                    className="rounded p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-semantic-danger)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}

      {/* Search combobox */}
      {(!singleSelect || selectedIds.length === 0) && (
        <div className="relative">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              placeholder={resolvedPlaceholder}
              aria-label={label}
              aria-expanded={open}
              role="combobox"
              className={`${INPUT_CLASS} pl-9 pr-8`}
            />
            {open && (
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('actions.close')}
                className="absolute top-2 right-2 rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {open && (
            <div className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-1.5 shadow-xl">
              {filtered.length === 0 ? (
                <div className="px-3 py-2 text-xs text-[var(--color-text-muted)]">
                  {t('empty.noMatches')}
                </div>
              ) : (
                filtered.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isSelected}
                      onClick={() => {
                        onAdd(item.id);
                        setQuery('');
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-xs hover:bg-[var(--color-bg-surface-subtle)] disabled:opacity-50 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-[var(--color-text-primary)]">
                          {item.title}
                        </div>
                        <div className="truncate text-[11px] text-[var(--color-text-muted)]">
                          {item.subtitle}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {kind !== 'guides' && (
                          <Badge tone="neutral">
                            {t('usage.badgeShort', { count: item.usedInCount })}
                          </Badge>
                        )}
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-[var(--color-semantic-success)]" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}

              {kind !== 'guides' && (
                <button
                  type="button"
                  onClick={openCreateDrawer}
                  className="mt-1 flex w-full items-center gap-2 rounded-[10px] border-t border-[var(--color-border-subtle)] bg-[var(--color-action-primary-soft)]/60 px-3 py-2.5 text-left text-xs font-semibold text-[var(--color-action-primary)] hover:bg-[var(--color-action-primary-soft)] cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  <span>
                    {t('editor.createNewKind', { kind: kind.slice(0, -1) })}
                    {query.trim() ? ` "${query.trim()}"` : ''}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {kind !== 'guides' && (
        <SharedEntityDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          kind={kind}
          initialQuery={query.trim()}
          editingId={editingId}
          contacts={contacts}
          agencies={agencies}
          documents={documents}
          sources={sources}
          onSaved={(savedId) => {
            if (!editingId) {
              onAdd(savedId);
            }
            setQuery('');
            setDrawerOpen(false);
            onCreatedOrUpdated?.();
            notify({
              tone: 'success',
              title: editingId ? t('msg.sharedUpdated') : t('msg.sharedAttached'),
            });
          }}
        />
      )}
    </div>
  );
}

interface SharedEntityDrawerProps {
  open: boolean;
  onClose: () => void;
  kind: Exclude<PickerEntityKind, 'guides'>;
  initialQuery: string;
  editingId: string | null;
  contacts: Array<WithUsage<Contact>>;
  agencies: Array<WithUsage<Agency>>;
  documents: Array<WithUsage<RequiredDocument>>;
  sources: Array<WithUsage<SourceRef>>;
  onSaved: (id: string) => void;
}

function SharedEntityDrawer({
  open,
  onClose,
  kind,
  initialQuery,
  editingId,
  contacts,
  agencies,
  documents,
  sources,
  onSaved,
}: SharedEntityDrawerProps) {
  const { notify, t } = useApp();
  const [saving, setSaving] = useState(false);

  // Contact form fields
  const existingContact = editingId ? contacts.find((c) => c.id === editingId) : undefined;
  const [ctType, setCtType] = useState<ContactType>(existingContact?.type ?? 'phone');
  const [ctLabelEn, setCtLabelEn] = useState(existingContact?.label.en ?? initialQuery);
  const [ctLabelSi, setCtLabelSi] = useState(existingContact?.label.si ?? '');
  const [ctLabelTa, setCtLabelTa] = useState(existingContact?.label.ta ?? '');
  const [ctValue, setCtValue] = useState(existingContact?.value ?? '');
  const [ctHours, setCtHours] = useState(existingContact?.hours ?? '');
  const [ctAddrEn, setCtAddrEn] = useState(existingContact?.address.en ?? '');
  const [ctAgencyId, setCtAgencyId] = useState<string>(existingContact?.agency_id ?? '');

  // Agency form fields
  const existingAgency = editingId ? agencies.find((a) => a.id === editingId) : undefined;
  const [agNameEn, setAgNameEn] = useState(existingAgency?.name.en ?? initialQuery);
  const [agNameSi, setAgNameSi] = useState(existingAgency?.name.si ?? '');
  const [agNameTa, setAgNameTa] = useState(existingAgency?.name.ta ?? '');
  const [agWeb, setAgWeb] = useState(existingAgency?.website ?? '');
  const [agHotline, setAgHotline] = useState(existingAgency?.hotline ?? '');
  const [agEmail, setAgEmail] = useState(existingAgency?.email ?? '');

  // Document form fields
  const existingDoc = editingId ? documents.find((d) => d.id === editingId) : undefined;
  const [docNameEn, setDocNameEn] = useState(existingDoc?.name.en ?? initialQuery);
  const [docNameSi, setDocNameSi] = useState(existingDoc?.name.si ?? '');
  const [docNameTa, setDocNameTa] = useState(existingDoc?.name.ta ?? '');
  const [docDescEn, setDocDescEn] = useState(existingDoc?.description.en ?? '');
  const [docWhereEn, setDocWhereEn] = useState(existingDoc?.where_to_get.en ?? '');

  // Source form fields
  const existingSrc = editingId ? sources.find((s) => s.id === editingId) : undefined;
  const [srcType, setSrcType] = useState<SourceType>(existingSrc?.type ?? 'official_portal');
  const [srcTitle, setSrcTitle] = useState(existingSrc?.title ?? initialQuery);
  const [srcUrl, setSrcUrl] = useState(existingSrc?.url ?? 'https://');
  const [srcRetrieved, setSrcRetrieved] = useState(
    existingSrc?.retrieved_at ?? new Date().toISOString().slice(0, 10),
  );

  const initializedKeyRef = useRef<string | null>(null);

  // Sync form fields once when the drawer opens for a given entity kind/id
  useEffect(() => {
    if (!open) {
      initializedKeyRef.current = null;
      return;
    }
    const initKey = `${kind}:${editingId ?? 'new'}:${initialQuery}`;
    if (initializedKeyRef.current === initKey) return;
    initializedKeyRef.current = initKey;

    if (kind === 'contacts') {
      const c = editingId ? contacts.find((x) => x.id === editingId) : undefined;
      setCtType(c?.type ?? 'phone');
      setCtLabelEn(c?.label.en ?? initialQuery);
      setCtLabelSi(c?.label.si ?? '');
      setCtLabelTa(c?.label.ta ?? '');
      setCtValue(c?.value ?? '');
      setCtHours(c?.hours ?? '');
      setCtAddrEn(c?.address.en ?? '');
      setCtAgencyId(c?.agency_id ?? '');
    } else if (kind === 'agencies') {
      const a = editingId ? agencies.find((x) => x.id === editingId) : undefined;
      setAgNameEn(a?.name.en ?? initialQuery);
      setAgNameSi(a?.name.si ?? '');
      setAgNameTa(a?.name.ta ?? '');
      setAgWeb(a?.website ?? '');
      setAgHotline(a?.hotline ?? '');
      setAgEmail(a?.email ?? '');
    } else if (kind === 'documents') {
      const d = editingId ? documents.find((x) => x.id === editingId) : undefined;
      setDocNameEn(d?.name.en ?? initialQuery);
      setDocNameSi(d?.name.si ?? '');
      setDocNameTa(d?.name.ta ?? '');
      setDocDescEn(d?.description.en ?? '');
      setDocWhereEn(d?.where_to_get.en ?? '');
    } else if (kind === 'sources') {
      const s = editingId ? sources.find((x) => x.id === editingId) : undefined;
      setSrcType(s?.type ?? 'official_portal');
      setSrcTitle(s?.title ?? initialQuery);
      setSrcUrl(s?.url ?? 'https://');
      setSrcRetrieved(s?.retrieved_at ?? new Date().toISOString().slice(0, 10));
    }
  }, [open, editingId, kind, initialQuery, contacts, agencies, documents, sources]);

  // Duplicate detection warning
  const possibleDuplicates = useMemo(() => {
    if (editingId) return [];
    if (kind === 'contacts') {
      const q = `${ctLabelEn} ${ctValue}`.trim();
      if (q.length < 3) return [];
      return contacts
        .filter((c) => fuzzyMatchScore(q, [c.label.en, c.value]) >= 50)
        .map((c) => `${c.label.en} (${c.value})`);
    }
    if (kind === 'agencies') {
      if (agNameEn.trim().length < 3) return [];
      return agencies
        .filter((a) => fuzzyMatchScore(agNameEn, [a.name.en, a.hotline]) >= 50)
        .map((a) => a.name.en);
    }
    if (kind === 'documents') {
      if (docNameEn.trim().length < 3) return [];
      return documents
        .filter((d) => fuzzyMatchScore(docNameEn, [d.name.en]) >= 50)
        .map((d) => d.name.en);
    }
    if (kind === 'sources') {
      if (srcTitle.trim().length < 3) return [];
      return sources
        .filter((s) => fuzzyMatchScore(srcTitle, [s.title, s.url]) >= 55)
        .map((s) => s.title);
    }
    return [];
  }, [
    editingId,
    kind,
    ctLabelEn,
    ctValue,
    agNameEn,
    docNameEn,
    srcTitle,
    contacts,
    agencies,
    documents,
    sources,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (kind === 'contacts') {
        const payload: Contact = {
          id: editingId || createId('contact'),
          type: ctType,
          agency_id: ctAgencyId || null,
          label: { en: ctLabelEn.trim(), si: ctLabelSi.trim(), ta: ctLabelTa.trim() },
          value: ctValue.trim(),
          hours: ctHours.trim(),
          address: {
            en: ctAddrEn.trim(),
            si: existingContact?.address.si ?? '',
            ta: existingContact?.address.ta ?? '',
          },
          geo: existingContact?.geo ?? null,
          status: existingContact?.status ?? 'active',
          last_verified: new Date().toISOString().slice(0, 10),
        };
        if (editingId) await api.updateContact(editingId, payload);
        else await api.createContact(payload);
        onSaved(payload.id);
      } else if (kind === 'agencies') {
        const payload: Agency = {
          id: editingId || createId('agency'),
          name: { en: agNameEn.trim(), si: agNameSi.trim(), ta: agNameTa.trim() },
          website: agWeb.trim(),
          hotline: agHotline.trim(),
          email: agEmail.trim(),
          status: existingAgency?.status ?? 'active',
        };
        if (editingId) await api.updateAgency(editingId, payload);
        else await api.createAgency(payload);
        onSaved(payload.id);
      } else if (kind === 'documents') {
        const payload: RequiredDocument = {
          id: editingId || createId('document'),
          name: { en: docNameEn.trim(), si: docNameSi.trim(), ta: docNameTa.trim() },
          description: {
            en: docDescEn.trim(),
            si: existingDoc?.description.si ?? '',
            ta: existingDoc?.description.ta ?? '',
          },
          where_to_get: {
            en: docWhereEn.trim(),
            si: existingDoc?.where_to_get.si ?? '',
            ta: existingDoc?.where_to_get.ta ?? '',
          },
          get_it_guide_id: existingDoc?.get_it_guide_id ?? null,
          status: existingDoc?.status ?? 'active',
        };
        if (editingId) await api.updateDocument(editingId, payload);
        else await api.createDocument(payload);
        onSaved(payload.id);
      } else if (kind === 'sources') {
        const payload: SourceRef = {
          id: editingId || createId('source'),
          type: srcType,
          title: srcTitle.trim(),
          url: srcUrl.trim(),
          retrieved_at: srcRetrieved,
          status: existingSrc?.status ?? 'active',
        };
        if (editingId) await api.updateSource(editingId, payload);
        else await api.createSource(payload);
        onSaved(payload.id);
      }
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.saveFailed', { item: kind.slice(0, -1) }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title={`${editingId ? t('actions.edit') : t('actions.create')} ${kind.slice(0, -1)}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {possibleDuplicates.length > 0 && (
          <div className="rounded-[12px] border border-[var(--color-semantic-warning)] bg-[var(--color-semantic-warning-soft)] p-3 text-xs text-[var(--color-semantic-warning)]">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4" />
              {t('editor.duplicateCheck')}
            </div>
            <ul className="mt-1 list-disc pl-5">
              {possibleDuplicates.slice(0, 3).map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
        )}

        {kind === 'contacts' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>{t('fields.type')}</label>
                <select
                  value={ctType}
                  onChange={(e) => setCtType(e.target.value as ContactType)}
                  className={INPUT_CLASS}
                >
                  {ContactTypeSchema.options.map((ct) => (
                    <option key={ct} value={ct}>
                      {ct}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>{t('fields.agency')}</label>
                <select
                  value={ctAgencyId}
                  onChange={(e) => setCtAgencyId(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="">{t('fields.none')}</option>
                  {agencies.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.labelEn')} *</label>
              <input
                required
                value={ctLabelEn}
                onChange={(e) => setCtLabelEn(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>{t('fields.labelSi')}</label>
                <input
                  value={ctLabelSi}
                  onChange={(e) => setCtLabelSi(e.target.value)}
                  className={`${INPUT_CLASS} lang-si`}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>{t('fields.labelTa')}</label>
                <input
                  value={ctLabelTa}
                  onChange={(e) => setCtLabelTa(e.target.value)}
                  className={`${INPUT_CLASS} lang-ta`}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.contactValue')} *</label>
              <input
                required
                value={ctValue}
                onChange={(e) => setCtValue(e.target.value)}
                placeholder="+94 11 000 0101"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.openingHours')}</label>
              <input
                value={ctHours}
                onChange={(e) => setCtHours(e.target.value)}
                placeholder="08:30–16:15"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.addressEn')}</label>
              <input
                value={ctAddrEn}
                onChange={(e) => setCtAddrEn(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}

        {kind === 'agencies' && (
          <>
            <div>
              <label className={LABEL_CLASS}>{t('fields.nameEn')} *</label>
              <input
                required
                value={agNameEn}
                onChange={(e) => setAgNameEn(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.nameSi')}</label>
              <input
                value={agNameSi}
                onChange={(e) => setAgNameSi(e.target.value)}
                className={`${INPUT_CLASS} lang-si`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.nameTa')}</label>
              <input
                value={agNameTa}
                onChange={(e) => setAgNameTa(e.target.value)}
                className={`${INPUT_CLASS} lang-ta`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.officialLink')}</label>
              <input
                type="url"
                value={agWeb}
                onChange={(e) => setAgWeb(e.target.value)}
                placeholder="https://gov.lk"
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>{t('fields.phone')}</label>
                <input
                  value={agHotline}
                  onChange={(e) => setAgHotline(e.target.value)}
                  placeholder="+94 11 000 0101"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>{t('fields.email')}</label>
                <input
                  type="email"
                  value={agEmail}
                  onChange={(e) => setAgEmail(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </>
        )}

        {kind === 'documents' && (
          <>
            <div>
              <label className={LABEL_CLASS}>{t('fields.nameEn')} *</label>
              <input
                required
                value={docNameEn}
                onChange={(e) => setDocNameEn(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>{t('fields.nameSi')}</label>
                <input
                  value={docNameSi}
                  onChange={(e) => setDocNameSi(e.target.value)}
                  className={`${INPUT_CLASS} lang-si`}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>{t('fields.nameTa')}</label>
                <input
                  value={docNameTa}
                  onChange={(e) => setDocNameTa(e.target.value)}
                  className={`${INPUT_CLASS} lang-ta`}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.descEn')}</label>
              <textarea
                rows={2}
                value={docDescEn}
                onChange={(e) => setDocDescEn(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.whereEn')}</label>
              <input
                value={docWhereEn}
                onChange={(e) => setDocWhereEn(e.target.value)}
                placeholder="Divisional Secretariat"
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}

        {kind === 'sources' && (
          <>
            <div>
              <label className={LABEL_CLASS}>{t('fields.type')}</label>
              <select
                value={srcType}
                onChange={(e) => setSrcType(e.target.value as SourceType)}
                className={INPUT_CLASS}
              >
                {SourceTypeSchema.options.map((st) => (
                  <option key={st} value={st}>
                    {st.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.title')} *</label>
              <input
                required
                value={srcTitle}
                onChange={(e) => setSrcTitle(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.link')} *</label>
              <input
                required
                type="url"
                value={srcUrl}
                onChange={(e) => setSrcUrl(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.lastVerified')}</label>
              <input
                type="date"
                required
                value={srcRetrieved}
                onChange={(e) => setSrcRetrieved(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
          <Button variant="secondary" onClick={onClose}>
            {t('actions.cancel')}
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving
              ? t('states.saving')
              : editingId
                ? t('actions.saveChanges')
                : t('actions.createAndAttach')}
          </Button>
        </div>
      </form>
    </SideDrawer>
  );
}
