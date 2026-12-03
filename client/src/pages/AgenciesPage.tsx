import { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, Building2, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { createId, fuzzyMatchScore, type Agency } from '@shared/index';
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

export function AgenciesPage() {
  const [agencies, setAgencies] = useState<Array<WithUsage<Agency>>>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<WithUsage<Agency> | null>(null);
  const [pendingDelete, setPendingDelete] = useState<WithUsage<Agency> | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [nameEn, setNameEn] = useState('');
  const [nameSi, setNameSi] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [website, setWebsite] = useState('');
  const [hotline, setHotline] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const { notify, t } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listAgencies();
      setAgencies(res.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.loadFailed', { items: t('nav.agencies').toLowerCase() }),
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
      notify({ tone: 'success', title: t('msg.agencySaved') });
      setDrawerOpen(false);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.saveFailed', { item: t('fields.agency').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (a: WithUsage<Agency>) => {
    const nextArchived = a.status !== 'archived';
    try {
      await api.updateAgency(a.id, {
        ...a,
        status: nextArchived ? 'archived' : 'active',
      });
      notify({
        tone: 'success',
        title: nextArchived ? t('msg.agencyArchived') : t('msg.agencyRestored'),
      });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.updateFailed', { item: t('fields.agency').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.deleteAgency(pendingDelete.id, true);
      notify({ tone: 'success', title: t('msg.agencyDeleted') });
      setPendingDelete(null);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.deleteFailed', { item: pendingDelete.name.en }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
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
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.agencies')}
        </h1>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t('actions.addAgency')}
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('agencies.filterPlaceholder')}
            aria-label={t('agencies.filterPlaceholder')}
            className={`${INPUT_CLASS} pl-9`}
          />
        </div>
      </Card>

      {loading ? (
        <div className="py-8 text-sm text-[var(--color-text-muted)]">
          {t('states.loadingAgencies')}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title={query.trim() ? t('states.noResultsFor', { query }) : t('empty.noAgencies')}
          action={
            query.trim() ? (
              <Button variant="secondary" onClick={() => setQuery('')}>
                {t('actions.clearFilters')}
              </Button>
            ) : (
              <Button variant="primary" onClick={openCreate}>
                {t('actions.addAgency')}
              </Button>
            )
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
                    {a.hotline && (
                      <span>
                        {t('fields.phone')}: {a.hotline}
                      </span>
                    )}
                    {a.email && <span>{a.email}</span>}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(a)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    {t('actions.edit')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => void toggleArchive(a)}>
                    <Archive className="h-3.5 w-3.5" />
                    {a.status === 'archived' ? t('actions.restore') : t('actions.archive')}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger-ghost"
                    aria-label={`${t('actions.delete')} ${a.name.en}`}
                    onClick={() => setPendingDelete(a)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t('actions.delete')}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? t('agencies.editTitle') : t('agencies.createTitle')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>{t('fields.nameEn')} *</label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.nameSi')}</label>
            <input
              value={nameSi}
              onChange={(e) => setNameSi(e.target.value)}
              className={`${INPUT_CLASS} lang-si`}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.nameTa')}</label>
            <input
              value={nameTa}
              onChange={(e) => setNameTa(e.target.value)}
              className={`${INPUT_CLASS} lang-ta`}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.officialLink')}</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://gov.lk"
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{t('fields.phone')}</label>
              <input
                value={hotline}
                onChange={(e) => setHotline(e.target.value)}
                placeholder="+94 11 000 0101"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.email')}</label>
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
              {t('actions.cancel')}
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? t('states.saving') : t('actions.saveAgency')}
            </Button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('confirm.deleteTitle', { item: pendingDelete?.name.en ?? '' })}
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
