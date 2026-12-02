import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { api } from '../../../api/client';
import { useApp } from '../../../contexts/appContextStore';
import { INPUT_CLASS, LABEL_CLASS } from '../../common/UiPrimitives';
import type { BlockEditorProps } from './BlockSharedTypes';

export function MediaBlock({ refId, guide, locale, onChangeGuide }: BlockEditorProps) {
  const { notify } = useApp();
  const [uploading, setUploading] = useState(false);
  const mediaItem = (guide.media ?? []).find((m) => m.id === refId);
  if (!mediaItem) return null;

  const altVal = guide.locales[locale].media_alts?.[refId] ?? '';

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await api.uploadMedia(file);
      onChangeGuide((prev) => ({
        ...prev,
        media: (prev.media ?? []).map((m) =>
          m.id === refId ? { ...m, asset: uploaded.asset } : m,
        ),
      }));
      notify({ tone: 'success', title: 'Image uploaded', message: uploaded.filename });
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

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        {mediaItem.asset ? (
          <img
            src={`/${mediaItem.asset}`}
            alt=""
            className="h-24 w-36 rounded-[10px] border border-[var(--color-border-subtle)] object-cover bg-[var(--color-bg-canvas)]"
          />
        ) : (
          <div className="flex h-24 w-36 items-center justify-center rounded-[10px] border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-xs text-[var(--color-text-muted)]">
            No image
          </div>
        )}

        <label className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-action-primary)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer">
          <ImagePlus className="h-4 w-4" strokeWidth={1.8} />
          <span>{uploading ? 'Uploading...' : 'Choose PNG / JPG / WebP (max 5 MB)'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </div>

      <div>
        <label className={LABEL_CLASS}>
          Descriptive Alt Text ({locale}) {!mediaItem.decorative && '*'}
        </label>
        <input
          type="text"
          disabled={mediaItem.decorative}
          value={mediaItem.decorative ? '' : altVal}
          onChange={(e) => {
            const val = e.target.value;
            onChangeGuide((prev) => {
              const prevLoc = prev.locales[locale];
              return {
                ...prev,
                locales: {
                  ...prev.locales,
                  [locale]: {
                    ...prevLoc,
                    status: prevLoc.status === 'missing' ? 'draft' : prevLoc.status,
                    media_alts: { ...(prevLoc.media_alts ?? {}), [refId]: val },
                  },
                },
              };
            });
          }}
          placeholder={
            mediaItem.decorative
              ? 'Marked decorative (screen readers skip)'
              : 'Describe what the screenshot or photo shows...'
          }
          className={INPUT_CLASS}
        />
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-[var(--color-text-secondary)] cursor-pointer">
        <input
          type="checkbox"
          checked={mediaItem.decorative}
          onChange={(e) => {
            const dec = e.target.checked;
            onChangeGuide((prev) => ({
              ...prev,
              media: (prev.media ?? []).map((m) =>
                m.id === refId ? { ...m, decorative: dec } : m,
              ),
            }));
          }}
        />
        Mark image as decorative (exempt from alt text requirement)
      </label>
    </div>
  );
}
