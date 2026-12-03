import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Edit3,
  Phone,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ContactTypeSchema,
  createId,
  fuzzyMatchScore,
  type Agency,
  type Contact,
  type ContactType,
} from '@shared/index';
import { api, type WithUsage } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  SideDrawer,
  StatusBadge,
} from '../components/common/UiPrimitives';
import { UsageBadgeButton } from '../components/common/UsageModalButton';
import { formatStandardDate } from '../i18n/translations';

export function ContactsPage() {
  const [contacts, setContacts] = useState<Array<WithUsage<Contact>>>([]);
  const [agencies, setAgencies] = useState<Array<WithUsage<Agency>>>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<WithUsage<Contact> | null>(null);
  const [pendingDelete, setPendingDelete] = useState<WithUsage<Contact> | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { notify, t } = useApp();

  // Form state
  const [type, setType] = useState<ContactType>('phone');
  const [agencyId, setAgencyId] = useState('');
  const [labelEn, setLabelEn] = useState('');
  const [labelSi, setLabelSi] = useState('');
  const [labelTa, setLabelTa] = useState('');
  const [value, setValue] = useState('');
  const [hours, setHours] = useState('');
  const [addrEn, setAddrEn] = useState('');
  const [addrSi, setAddrSi] = useState('');
  const [addrTa, setAddrTa] = useState('');
  const [lastVerified, setLastVerified] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, aRes] = await Promise.all([api.listContacts(), api.listAgencies()]);
      setContacts(cRes.items);
      setAgencies(aRes.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.loadFailed', { items: t('nav.contacts').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [notify, t]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setType('phone');
    setAgencyId('');
    setLabelEn('');
    setLabelSi('');
    setLabelTa('');
    setValue('');
    setHours('');
    setAddrEn('');
    setAddrSi('');
    setAddrTa('');
    setLastVerified(new Date().toISOString().slice(0, 10));
    setDrawerOpen(true);
  };

  const openEdit = (c: WithUsage<Contact>) => {
    setEditing(c);
    setType(c.type);
    setAgencyId(c.agency_id ?? '');
    setLabelEn(c.label.en);
    setLabelSi(c.label.si);
    setLabelTa(c.label.ta);
    setValue(c.value);
    setHours(c.hours);
    setAddrEn(c.address.en);
    setAddrSi(c.address.si);
    setAddrTa(c.address.ta);
    setLastVerified(c.last_verified || new Date().toISOString().slice(0, 10));
    setDrawerOpen(true);
  };

  const possibleDupes = useMemo(() => {
    if (editing) return [];
    const q = `${labelEn} ${value}`.trim();
    if (q.length < 3) return [];
    return contacts.filter((c) => fuzzyMatchScore(q, [c.label.en, c.value]) >= 50);
  }, [editing, labelEn, value, contacts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Contact = {
        id: editing?.id ?? createId('contact'),
        type,
        agency_id: agencyId || null,
        label: { en: labelEn.trim(), si: labelSi.trim(), ta: labelTa.trim() },
        value: value.trim(),
        hours: hours.trim(),
        address: { en: addrEn.trim(), si: addrSi.trim(), ta: addrTa.trim() },
        geo: editing?.geo ?? null,
        status: editing?.status ?? 'active',
        last_verified: lastVerified || new Date().toISOString().slice(0, 10),
      };
      if (editing) await api.updateContact(editing.id, payload);
      else await api.createContact(payload);
      notify({ tone: 'success', title: t('msg.contactSaved') });
      setDrawerOpen(false);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.saveFailed', { item: t('citizen.contactsTitle').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (c: WithUsage<Contact>) => {
    try {
      const nextArchived = c.status !== 'archived';
      await api.updateContact(c.id, {
        ...c,
        status: nextArchived ? 'archived' : 'active',
      });
      notify({
        tone: 'success',
        title: nextArchived ? t('msg.contactArchived') : t('msg.contactRestored'),
      });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.updateFailed', { item: t('citizen.contactsTitle').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleVerifyToday = async (c: WithUsage<Contact>) => {
    try {
      await api.updateContact(c.id, {
        ...c,
        last_verified: new Date().toISOString().slice(0, 10),
      });
      notify({ tone: 'success', title: t('msg.contactVerified') });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.updateFailed', { item: t('citizen.contactsTitle').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.deleteContact(pendingDelete.id, true);
      notify({ tone: 'success', title: t('msg.contactDeleted') });
      setPendingDelete(null);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.deleteFailed', { item: pendingDelete.label.en }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    return contacts.filter((c) => {
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      if (!query.trim()) return true;
      return (
        fuzzyMatchScore(query, [c.label.en, c.label.si, c.label.ta, c.value, c.address.en]) > 0
      );
    });
  }, [contacts, typeFilter, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.contacts')}
        </h1>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t('actions.addContact')}
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('contacts.filterPlaceholder')}
              aria-label={t('contacts.filterPlaceholder')}
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label={t('contacts.allTypes')}
            className={INPUT_CLASS}
          >
            <option value="all">{t('contacts.allTypes')}</option>
            {ContactTypeSchema.options.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="py-8 text-sm text-[var(--color-text-muted)]">
          {t('states.loadingContacts')}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Phone className="h-6 w-6" />}
          title={
            query.trim()
              ? t('states.noResultsFor', { query })
              : typeFilter !== 'all'
                ? t('states.noResults')
                : t('empty.noContacts')
          }
          action={
            query.trim() || typeFilter !== 'all' ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setTypeFilter('all');
                }}
              >
                {t('actions.clearFilters')}
              </Button>
            ) : (
              <Button variant="primary" onClick={openCreate}>
                {t('actions.addContact')}
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const agency = agencies.find((a) => a.id === c.agency_id);
            return (
              <Card key={c.id} className="p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold">{c.label.en}</span>
                      <StatusBadge status={c.status} />
                      <UsageBadgeButton
                        itemName={c.label.en}
                        usedInCount={c.used_in_count}
                        usedInGuides={c.used_in_guides}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                      <span className="uppercase font-semibold">{c.type}</span>
                      <span>·</span>
                      <span className="font-mono font-semibold text-[var(--color-text-primary)]">
                        {c.value}
                      </span>
                      {agency && (
                        <>
                          <span>·</span>
                          <span>{agency.name.en}</span>
                        </>
                      )}
                      {c.last_verified && (
                        <>
                          <span>·</span>
                          <span>
                            {t('fields.lastVerified')}: {formatStandardDate(c.last_verified)}
                          </span>
                        </>
                      )}
                    </div>
                    {(c.label.si || c.label.ta) && (
                      <div className="flex flex-wrap gap-3 text-xs text-[var(--color-text-muted)]">
                        {c.label.si && <span className="lang-si">{c.label.si}</span>}
                        {c.label.ta && <span className="lang-ta">{c.label.ta}</span>}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => void handleVerifyToday(c)}>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-semantic-success)]" />
                      {t('actions.verifyToday')}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(c)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      {t('actions.edit')}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => void toggleArchive(c)}>
                      <Archive className="h-3.5 w-3.5" />
                      {c.status === 'archived' ? t('actions.restore') : t('actions.archive')}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger-ghost"
                      aria-label={`${t('actions.delete')} ${c.label.en}`}
                      onClick={() => setPendingDelete(c)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t('actions.delete')}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? t('contacts.editTitle') : t('contacts.createTitle')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {possibleDupes.length > 0 && (
            <div className="rounded-[12px] border border-[var(--color-semantic-warning)] bg-[var(--color-semantic-warning-soft)] p-3 text-xs text-[var(--color-semantic-warning)]">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4" />
                {t('contacts.possibleDuplicates')}
              </div>
              <ul className="mt-1 list-disc pl-5">
                {possibleDupes.slice(0, 3).map((d) => (
                  <li key={d.id}>
                    {d.label.en} ({d.value})
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{t('fields.type')}</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ContactType)}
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
                value={agencyId}
                onChange={(e) => setAgencyId(e.target.value)}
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
              value={labelEn}
              onChange={(e) => setLabelEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{t('fields.labelSi')}</label>
              <input
                value={labelSi}
                onChange={(e) => setLabelSi(e.target.value)}
                className={`${INPUT_CLASS} lang-si`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.labelTa')}</label>
              <input
                value={labelTa}
                onChange={(e) => setLabelTa(e.target.value)}
                className={`${INPUT_CLASS} lang-ta`}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.contactValue')} *</label>
            <input
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="+94 11 000 0101"
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{t('fields.openingHours')}</label>
              <input
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.lastVerified')}</label>
              <input
                type="date"
                value={lastVerified}
                onChange={(e) => setLastVerified(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.addressEn')}</label>
            <input
              value={addrEn}
              onChange={(e) => setAddrEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{t('fields.addressSi')}</label>
              <input
                value={addrSi}
                onChange={(e) => setAddrSi(e.target.value)}
                className={`${INPUT_CLASS} lang-si`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.addressTa')}</label>
              <input
                value={addrTa}
                onChange={(e) => setAddrTa(e.target.value)}
                className={`${INPUT_CLASS} lang-ta`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              {t('actions.cancel')}
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? t('states.saving') : t('actions.saveContact')}
            </Button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('confirm.deleteTitle', { item: pendingDelete?.label.en ?? '' })}
        body={
          pendingDelete && pendingDelete.used_in_count > 0
            ? t('confirm.deleteInUseBody', { count: pendingDelete.used_in_count })
            : t('confirm.deleteBody')
        }
        confirmLabel={t('actions.delete')}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
