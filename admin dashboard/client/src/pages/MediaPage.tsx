import { useCallback, useEffect, useState } from 'react';
import { Image as ImageIcon, ImagePlus, Trash2 } from 'lucide-react';
import { api, type MediaAssetItem } from '../api/client';
import { useApp } from '../contexts/appContextStore';
import { Card, EmptyState } from '../components/common/UiPrimitives';
import { UsageBadgeButton } from '../components/common/UsageModalButton';

export function MediaPage() {
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { notify } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listMedia();
      setAssets(res.items);
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Failed to load media',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await api.uploadMedia(file);
      notify({ tone: 'success', title: 'Uploaded image', message: uploaded.filename });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Upload failed',
        message: err instanceof Error ? err.message : 'Max 5 MB PNG/JPG/WebP',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (asset: MediaAssetItem) => {
    if (asset.used_in_count > 0) {
      notify({
        tone: 'warning',
        title: 'Image is used in guides',
        message: `Remove references from ${asset.used_in_count} guide(s) first.`,
      });
      return;
    }
    if (!window.confirm(`Move "${asset.filename}" to _trash?`)) return;
    try {
      await api.deleteMedia(asset.filename);
      notify({ tone: 'success', title: 'Image moved to _trash' });
      load();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Delete failed',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Media Library</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Uploaded PNG, JPG, and WebP images stored in{' '}
            <code className="text-xs">/data/media</code> (max 5 MB).
          </p>
        </div>

        <label className="inline-flex min-h-[40px] items-center gap-2 rounded-[12px] bg-[var(--color-action-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-action-primary-hover)] cursor-pointer">
          <ImagePlus className="h-4 w-4" strokeWidth={1.8} />
          <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-[12px] bg-[var(--color-bg-surface)]" />
      ) : assets.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-6 w-6" />}
          title="No uploaded images yet"
          description="Upload screenshots or form previews here or directly inside any Step / Media block."
        />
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
                {item.used_in_count === 0 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-semantic-danger)] hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Move to _trash
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
