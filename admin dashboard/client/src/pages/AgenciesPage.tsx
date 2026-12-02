import { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, Building2, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { createId, fuzzyMatchScore, type Agency } from '@shared/index';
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

export function AgenciesPage() {
  const [agencies, setAgencies] = useState<Array<WithUsage<Agency>>>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<WithUsage<Agency> | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameSi, setNameSi] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [website, setWebsite] = useState('');
  const [hotline, setHotline] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const { notify } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listAgencies();
      setAgencies(res.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Failed to load agencies',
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
    setNameEn('');
    setNameSi('');
    setNameTa('');
    setWebsite('');
    setHotline('');
    setEmail('');
    setDrawerOpen(true);
  };

  const openEdit = (a: WithUsage<Agency>) => {
    setEditing(a);
    setNameEn(a.name.en);
    setNameSi(a.name.si);
    setNameTa(a.name.ta);
    setWebsite(a.website);
    setHotline(a.hotline);
    setEmail(a.email);
    setDrawerOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Agency = {
        id: editing?.id ?? createId('agency'),
        name: { en: nameEn.trim(), si: nameSi.trim(), ta: nameTa.trim() },
        website: website.trim(),
        hotline: hotline.trim(),
        email: email.trim(),
        status: editing?.status ?? 'active',
      };
      if (editing) await api.updateAgency(editing.id, payload);
      else await api.createAgency(payload);
      notify({ tone: 'success', title: editing ? 'Agency updated' : 'Agency created' });
      setDrawerOpen(false);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Save failed',
        message: err instanceof Error ? err.message : 'Check fields',
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (a: WithUsage<Agency>) => {
    try {
      await api.updateAgency(a.id, {
        ...a,
        status: a.status === 'archived' ? 'active' : 'archived',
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

  const handleDelete = async (a: WithUsage<Agency>) => {
    if (a.used_in_count > 0) {
      notify({
        tone: 'warning',
        title: 'Cannot delete agency in use',
        message: `Used in ${a.used_in_count} guide(s). Archive instead.`,
      });
      return;
    }
    if (!window.confirm(`Move "${a.name.en}" to _trash?`)) return;
    try {
      await api.deleteAgency(a.id);
      notify({ tone: 'success', title: 'Agency moved to _trash' });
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
    if (!query.trim()) return agencies;
    return agencies.filter(
      (a) => fuzzyMatchScore(query, [a.name.en, a.name.si, a.name.ta, a.hotline, a.website]) > 0,
    );
  }, [agencies, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Agencies</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Sri Lankan ministries, departments, and public bodies referenced by guides.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Agency
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search agencies in English, Sinhala, or Tamil..."
            className={`${INPUT_CLASS} pl-9`}
          />
        </div>
      </Card>

      {loading ? (
        <div className="h-32 animate-pulse rounded-[12px] bg-[var(--color-bg-surface)]" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No agencies found"
          description="Create an agency record to attach to guides and contacts."
          action={
            <Button variant="primary" onClick={openCreate}>
              Add Agency
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold">{a.name.en}</span>
                    <StatusBadge status={a.status} />
                    <UsageBadgeButton
                      itemName={a.name.en}
                      usedInCount={a.used_in_count}
                      usedInGuides={a.used_in_guides}
                    />
                  </div>
                  {(a.name.si || a.name.ta) && (
                    <div className="flex flex-wrap gap-3 text-xs text-[var(--color-text-secondary)]">
                      {a.name.si && <span className="lang-si">{a.name.si}</span>}
                      {a.name.ta && <span className="lang-ta">{a.name.ta}</span>}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-[var(--color-text-muted)]">
                    {a.website && <span>{a.website}</span>}
                    {a.hotline && <span>Hotline: {a.hotline}</span>}
                    {a.email && <span>{a.email}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(a)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleArchive(a)}>
                    <Archive className="h-3.5 w-3.5" />
                    {a.status === 'archived' ? 'Restore' : 'Archive'}
                  </Button>
                  {a.used_in_count === 0 && (
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(a)}>
                      <Trash2 className="h-3.5 w-3.5 text-[var(--color-semantic-danger)]" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit Agency' : 'New Agency'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Agency Name (English) *</label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Name (සිංහල)</label>
            <input
              value={nameSi}
              onChange={(e) => setNameSi(e.target.value)}
              className={`${INPUT_CLASS} lang-si`}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Name (தமிழ்)</label>
            <input
              value={nameTa}
              onChange={(e) => setNameTa(e.target.value)}
              className={`${INPUT_CLASS} lang-ta`}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Official Website</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Hotline</label>
              <input
                value={hotline}
                onChange={(e) => setHotline(e.target.value)}
                placeholder="+94 11 000 0101"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Agency'}
            </Button>
          </div>
        </form>
      </SideDrawer>
    </div>
  );
}
