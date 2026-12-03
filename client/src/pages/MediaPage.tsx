import { useCallback, useEffect, useState } from 'react';
import { Image as ImageIcon, ImagePlus, Trash2 } from 'lucide-react';
import { api, type MediaAssetItem } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import { Card, ConfirmDialog, EmptyState } from '../components/common/UiPrimitives';
import { UsageBadgeButton } from '../components/common/UsageModalButton';

export function MediaPage() {
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MediaAssetItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { notify, t } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listMedia();
      setAssets(res.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.loadFailed', { items: t('nav.media').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [notify, t]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await api.uploadMedia(file);
      notify({ tone: 'success', title: t('msg.imageUploaded'), message: uploaded.filename });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.uploadFailed'),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.deleteMedia(pendingDelete.filename, true);
      notify({ tone: 'success', title: t('msg.imageDeleted') });
      setPendingDelete(null);
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.deleteFailed', { item: pendingDelete.filename }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {t('nav.media')}
        </h1>

        <label className="inline-flex min-h-[38px] items-center gap-2 rounded-[8px] bg-[var(--color-action-primary)] px-3.5 py-2 text-[14px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-[var(--color-action-primary-hover)] cursor-pointer">
          <ImagePlus className="h-4 w-4" strokeWidth={1.8} />
          <span>{uploading ? t('states.uploading') : t('actions.uploadImage')}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </div>

      {loading ? (
        <div className="py-8 text-sm text-[var(--color-text-muted)]">
          {t('states.loadingMedia')}
        </div>
      ) : assets.length === 0 ? (
        <EmptyState icon={<ImageIcon className="h-6 w-6" />} title={t('empty.noMedia')} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((item) => (
            <Card key={item.filename} className="overflow-hidden">
              <div className="aspect-video bg-[var(--color-bg-canvas)] flex items-center justify-center overflow-hidden">
                <img src={item.url} alt={item.filename} className="h-full w-full object-contain" />
              </div>
              <div className="p-4 space-y-2">
                <div className="truncate text-sm font-bold">{item.filename}</div>
                <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                  <span>{Math.round(item.size / 1024)} KB</span>
                  <UsageBadgeButton
                    itemName={item.filename}
                    usedInCount={item.used_in_count}
                    usedInGuides={item.used_in_guides}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setPendingDelete(item)}
                  aria-label={`${t('actions.delete')} ${item.filename}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-semantic-danger)] hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> {t('actions.delete')}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('confirm.deleteTitle', { item: pendingDelete?.filename ?? '' })}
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
