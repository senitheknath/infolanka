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
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  SideDrawer,
  StatusBadge,
} from '../components/common/UiPrimitives';
import { UsageBadgeButton } from '../components/common/UsageModalButton';

export function ContactsPage() {
  const [contacts, setContacts] = useState<Array<WithUsage<Contact>>>([]);
  const [agencies, setAgencies] = useState<Array<WithUsage<Agency>>>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<WithUsage<Contact> | null>(null);
  const { notify } = useApp();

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
        title: 'Failed to load contacts',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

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
      notify({ tone: 'success', title: editing ? 'Contact updated' : 'Contact created' });
      setDrawerOpen(false);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Could not save contact',
        message: err instanceof Error ? err.message : 'Check input format',
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (c: WithUsage<Contact>) => {
    try {
      await api.updateContact(c.id, {
        ...c,
        status: c.status === 'archived' ? 'active' : 'archived',
      });
      notify({
        tone: 'success',
        title: c.status === 'archived' ? 'Contact restored' : 'Contact archived',
      });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Update failed',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  };

  const handleVerifyToday = async (c: WithUsage<Contact>) => {
    try {
      await api.updateContact(c.id, {
        ...c,
        last_verified: new Date().toISOString().slice(0, 10),
      });
      notify({ tone: 'success', title: 'Marked verified today' });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Verification update failed',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  };

  const handleDelete = async (c: WithUsage<Contact>) => {
    if (c.used_in_count > 0) {
      notify({
        tone: 'warning',
        title: 'Cannot delete contact in use',
        message: `Used in ${c.used_in_count} guide(s). Archive it instead.`,
      });
      return;
    }
    if (!window.confirm(`Move "${c.label.en}" to _trash?`)) return;
    try {
      await api.deleteContact(c.id);
      notify({ tone: 'success', title: 'Contact moved to _trash' });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Delete failed',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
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
        <div>
          <h1 className="text-2xl font-bold">Contacts</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Shared helplines, office counters, emails, and websites used across guides.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Contact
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
              placeholder="Search contacts by name, phone, Sinhala, or Tamil..."
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="all">All types</option>
            {ContactTypeSchema.options.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="h-32 animate-pulse rounded-[12px] bg-[var(--color-bg-surface)]" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Phone className="h-6 w-6" />}
          title="No contacts found"
          description="Add a government phone number, office address, or email contact."
          action={
            <Button variant="primary" onClick={openCreate}>
              Add Contact
            </Button>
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
                          <span>Verified {c.last_verified}</span>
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
                    <Button size="sm" variant="secondary" onClick={() => handleVerifyToday(c)}>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-semantic-success)]" />
                      Verify Today
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(c)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toggleArchive(c)}>
                      <Archive className="h-3.5 w-3.5" />
                      {c.status === 'archived' ? 'Restore' : 'Archive'}
                    </Button>
                    {c.used_in_count === 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete ${c.label.en}`}
                        onClick={() => handleDelete(c)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--color-semantic-danger)]" />
                      </Button>
                    )}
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
        title={editing ? 'Edit Contact' : 'Create Contact'}
        subtitle="Changes automatically sync across every guide using this contact."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {possibleDupes.length > 0 && (
            <div className="rounded-[12px] border border-[var(--color-semantic-warning)] bg-[var(--color-semantic-warning-soft)] p-3 text-xs text-[var(--color-semantic-warning)]">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4" />
                Possible duplicate contact found:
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
              <label className={LABEL_CLASS}>Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ContactType)}
                className={INPUT_CLASS}
              >
                {ContactTypeSchema.options.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Agency</label>
              <select
                value={agencyId}
                onChange={(e) => setAgencyId(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">None</option>
                {agencies.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Label (English) *</label>
            <input
              required
              value={labelEn}
              onChange={(e) => setLabelEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Label (සිංහල)</label>
              <input
                value={labelSi}
                onChange={(e) => setLabelSi(e.target.value)}
                className={`${INPUT_CLASS} lang-si`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Label (தமிழ்)</label>
              <input
                value={labelTa}
                onChange={(e) => setLabelTa(e.target.value)}
                className={`${INPUT_CLASS} lang-ta`}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Value (Phone / Email / URL) *</label>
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
              <label className={LABEL_CLASS}>Hours</label>
              <input
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Last Verified</label>
              <input
                type="date"
                value={lastVerified}
                onChange={(e) => setLastVerified(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Address (English)</label>
            <input
              value={addrEn}
              onChange={(e) => setAddrEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Address (සිංහල)</label>
              <input
                value={addrSi}
                onChange={(e) => setAddrSi(e.target.value)}
                className={`${INPUT_CLASS} lang-si`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Address (தமிழ்)</label>
              <input
                value={addrTa}
                onChange={(e) => setAddrTa(e.target.value)}
                className={`${INPUT_CLASS} lang-ta`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Contact'}
            </Button>
          </div>
        </form>
      </SideDrawer>
    </div>
  );
}
