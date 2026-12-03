import { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, Edit3, FileCheck2, Plus, Search, Trash2 } from 'lucide-react';
import {
  createId,
  fuzzyMatchScore,
  type GuideIndexItem,
  type RequiredDocument,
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

export function DocumentsPage() {
  const [docs, setDocs] = useState<Array<WithUsage<RequiredDocument>>>([]);
  const [guides, setGuides] = useState<GuideIndexItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<WithUsage<RequiredDocument> | null>(null);
  const [pendingDelete, setPendingDelete] = useState<WithUsage<RequiredDocument> | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [nameEn, setNameEn] = useState('');
  const [nameSi, setNameSi] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [descEn, setDescEn] = useState('');
  const [whereEn, setWhereEn] = useState('');
  const [whereSi, setWhereSi] = useState('');
  const [whereTa, setWhereTa] = useState('');
  const [getItGuideId, setGetItGuideId] = useState('');
  const [saving, setSaving] = useState(false);
  const { notify, t } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dRes, gRes] = await Promise.all([api.listDocuments(), api.listGuides()]);
      setDocs(dRes.items);
      setGuides(gRes.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.loadFailed', { items: t('nav.documents').toLowerCase() }),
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
    setDescEn('');
    setWhereEn('');
    setWhereSi('');
    setWhereTa('');
    setGetItGuideId('');
    setDrawerOpen(true);
  };

  const openEdit = (d: WithUsage<RequiredDocument>) => {
    setEditing(d);
    setNameEn(d.name.en);
    setNameSi(d.name.si);
    setNameTa(d.name.ta);
    setDescEn(d.description.en);
    setWhereEn(d.where_to_get.en);
    setWhereSi(d.where_to_get.si);
    setWhereTa(d.where_to_get.ta);
    setGetItGuideId(d.get_it_guide_id ?? '');
    setDrawerOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: RequiredDocument = {
        id: editing?.id ?? createId('document'),
        name: { en: nameEn.trim(), si: nameSi.trim(), ta: nameTa.trim() },
        description: {
          en: descEn.trim(),
          si: editing?.description.si ?? '',
          ta: editing?.description.ta ?? '',
        },
        where_to_get: { en: whereEn.trim(), si: whereSi.trim(), ta: whereTa.trim() },
        get_it_guide_id: getItGuideId || null,
        status: editing?.status ?? 'active',
      };
      if (editing) await api.updateDocument(editing.id, payload);
      else await api.createDocument(payload);
      notify({ tone: 'success', title: t('msg.documentSaved') });
      setDrawerOpen(false);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.saveFailed', { item: t('citizen.requiredDocs').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (d: WithUsage<RequiredDocument>) => {
    const nextArchived = d.status !== 'archived';
    try {
      await api.updateDocument(d.id, {
        ...d,
        status: nextArchived ? 'archived' : 'active',
      });
      notify({
        tone: 'success',
        title: nextArchived ? t('msg.documentArchived') : t('msg.documentRestored'),
      });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.updateFailed', { item: t('citizen.requiredDocs').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.deleteDocument(pendingDelete.id, true);
      notify({ tone: 'success', title: t('msg.documentDeleted') });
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
    if (!query.trim()) return docs;
    return docs.filter(
      (d) =>
        fuzzyMatchScore(query, [
          d.name.en,
          d.name.si,
          d.name.ta,
          d.where_to_get.en,
          d.description.en,
        ]) > 0,
    );
  }, [docs, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.documents')}
        </h1>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t('actions.addDocument')}
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--color-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('documents.filterPlaceholder')}
            aria-label={t('documents.filterPlaceholder')}
            className={`${INPUT_CLASS} pl-9`}
          />
        </div>
      </Card>

      {loading ? (
        <div className="py-8 text-sm text-[var(--color-text-muted)]">
          {t('states.loadingDocuments')}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FileCheck2 className="h-6 w-6" />}
          title={query.trim() ? t('states.noResultsFor', { query }) : t('empty.noDocuments')}
          action={
            query.trim() ? (
              <Button variant="secondary" onClick={() => setQuery('')}>
                {t('actions.clearFilters')}
              </Button>
            ) : (
              <Button variant="primary" onClick={openCreate}>
                {t('actions.addDocument')}
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((d) => (
            <Card key={d.id} className="p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold">{d.name.en}</span>
                    <StatusBadge status={d.status} />
                    <UsageBadgeButton
                      itemName={d.name.en}
                      usedInCount={d.used_in_count}
                      usedInGuides={d.used_in_guides}
                    />
                  </div>
                  {d.description.en && (
                    <p className="text-xs text-[var(--color-text-secondary)]">{d.description.en}</p>
                  )}
                  {d.where_to_get.en && (
                    <p className="text-xs text-[var(--color-text-link)]">
                      {t('fields.whereToGo')}: {d.where_to_get.en}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(d)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    {t('actions.edit')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => void toggleArchive(d)}>
                    <Archive className="h-3.5 w-3.5" />
                    {d.status === 'archived' ? t('actions.restore') : t('actions.archive')}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger-ghost"
                    aria-label={`${t('actions.delete')} ${d.name.en}`}
                    onClick={() => setPendingDelete(d)}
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
        title={editing ? t('documents.editTitle') : t('documents.createTitle')}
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
          <div className="grid grid-cols-2 gap-3">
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
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.descEn')}</label>
            <textarea
              rows={2}
              value={descEn}
              onChange={(e) => setDescEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.whereEn')}</label>
            <input
              value={whereEn}
              onChange={(e) => setWhereEn(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{t('fields.whereSi')}</label>
              <input
                value={whereSi}
                onChange={(e) => setWhereSi(e.target.value)}
                className={`${INPUT_CLASS} lang-si`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t('fields.whereTa')}</label>
              <input
                value={whereTa}
                onChange={(e) => setWhereTa(e.target.value)}
                className={`${INPUT_CLASS} lang-ta`}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>{t('fields.howToGetGuide')}</label>
            <select
              value={getItGuideId}
              onChange={(e) => setGetItGuideId(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">{t('fields.none')}</option>
              {guides.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              {t('actions.cancel')}
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? t('states.saving') : t('actions.saveDocument')}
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
