import { useState } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import {
  StepActionSchema,
  StepChannelSchema,
  formatDurationRange,
  parseDurationRange,
  parseFriendlyAmount,
  type GuideStep,
} from '@shared/index';
import { api } from '../../../api/client';
import { useApp } from '../../../contexts/appContextStore';
import { INPUT_CLASS, LABEL_CLASS } from '../../common/UiPrimitives';
import { RichTextField } from '../RichTextField';
import { SearchOrCreatePicker } from '../SearchOrCreatePicker';
import type { BlockEditorProps } from './BlockSharedTypes';

export function StepBlock({
  refId,
  guide,
  locale,
  onChangeGuide,
  contacts,
  agencies,
  documents,
  sources,
  guides,
  onRefreshCollections,
}: BlockEditorProps) {
  const { notify } = useApp();
  const step = guide.steps.find((s) => s.id === refId);
  const [costDraft, setCostDraft] = useState(step?.cost ? step.cost.amount : '');
  const [durationDraft, setDurationDraft] = useState(
    step?.duration ? formatDurationRange(step.duration, 'en-LK') : '',
  );
  const [uploading, setUploading] = useState(false);

  if (!step) return null;

  const locContent = guide.locales[locale].steps[step.id] ?? {
    title: '',
    body: '',
    warnings: [],
  };
  const enFallback = guide.locales['en-LK'].steps[step.id];
  const langAttr = locale === 'si-LK' ? 'si-LK' : locale === 'ta-LK' ? 'ta-LK' : 'en-LK';

  const updateStepField = (updater: (s: GuideStep) => GuideStep) => {
    onChangeGuide((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.id === step.id ? updater(s) : s)),
    }));
  };

  const updateLocaleStep = (
    patch: Partial<{ title: string; body: string; warnings: string[] }>,
  ) => {
    onChangeGuide((prev) => {
      const prevLoc = prev.locales[locale];
      const existing = prevLoc.steps[step.id] ?? { title: '', body: '', warnings: [] };
      return {
        ...prev,
        locales: {
          ...prev.locales,
          [locale]: {
            ...prevLoc,
            status: prevLoc.status === 'missing' ? 'draft' : prevLoc.status,
            steps: {
              ...prevLoc.steps,
              [step.id]: { ...existing, ...patch },
            },
          },
        },
      };
    });
  };

  const handleCostBlur = () => {
    const trimmed = costDraft.trim();
    if (!trimmed) {
      updateStepField((s) => ({ ...s, cost: null }));
      return;
    }
    const parsed = parseFriendlyAmount(trimmed);
    if (!parsed) {
      notify({
        tone: 'warning',
        title: 'Invalid step cost',
        message: 'Enter a number like "1,000" or "Free".',
      });
      return;
    }
    setCostDraft(parsed.amount);
    updateStepField((s) => ({ ...s, cost: parsed }));
  };

  const handleDurationBlur = () => {
    const trimmed = durationDraft.trim();
    if (!trimmed) {
      updateStepField((s) => ({ ...s, duration: null }));
      return;
    }
    const parsed = parseDurationRange(trimmed);
    if (!parsed) {
      notify({
        tone: 'warning',
        title: 'Could not understand duration',
        message: 'Try formats like "10 to 30 minutes", "2 hours", or "3 to 14 days".',
      });
      return;
    }
    setDurationDraft(formatDurationRange(parsed, 'en-LK'));
    updateStepField((s) => ({ ...s, duration: parsed }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await api.uploadMedia(file);
      updateStepField((s) => ({
        ...s,
        media: [...s.media, { asset: uploaded.asset, decorative: false, alt: { 'en-LK': '' } }],
      }));
      notify({ tone: 'success', title: 'Image uploaded', message: uploaded.filename });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Image upload failed',
        message: err instanceof Error ? err.message : 'Max 5 MB PNG/JPG/WebP',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Action</label>
          <select
            value={step.action}
            onChange={(e) =>
              updateStepField((s) => ({ ...s, action: e.target.value as typeof step.action }))
            }
            className={INPUT_CLASS}
          >
            {StepActionSchema.options.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL_CLASS}>Channel</label>
          <select
            value={step.channel}
            onChange={(e) =>
              updateStepField((s) => ({ ...s, channel: e.target.value as typeof step.channel }))
            }
            className={INPUT_CLASS}
          >
            {StepChannelSchema.options.map((c) => (
              <option key={c} value={c}>
                {c.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL_CLASS}>Applies when (optional)</label>
          <input
            type="text"
            value={step.applies_when ?? ''}
            onChange={(e) =>
              updateStepField((s) => ({ ...s, applies_when: e.target.value || null }))
            }
            placeholder="e.g. If applying online"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>
          Step {step.order} Title ({locale})
          {locale !== 'en-LK' && enFallback?.title && !locContent.title && (
            <span className="ml-2 font-normal text-[var(--color-text-muted)]">
              EN: {enFallback.title}
            </span>
          )}
        </label>
        <input
          type="text"
          lang={langAttr}
          value={locContent.title}
          onChange={(e) => updateLocaleStep({ title: e.target.value })}
          placeholder="e.g. Submit the application form online"
          className={`${INPUT_CLASS} ${
            locale === 'si-LK' ? 'lang-si' : locale === 'ta-LK' ? 'lang-ta' : ''
          }`}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>Instructions ({locale})</label>
        <RichTextField
          value={locContent.body}
          onChange={(md) => updateLocaleStep({ body: md })}
          lang={langAttr}
          ariaLabel={`Step ${step.order} instructions`}
          placeholder="Describe clearly what the citizen needs to do..."
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Official Link URL (optional)</label>
          <input
            type="url"
            value={step.link?.url ?? ''}
            onChange={(e) => {
              const url = e.target.value;
              updateStepField((s) => ({
                ...s,
                link: url.trim() ? { url: url.trim(), kind: s.link?.kind ?? 'official' } : null,
              }));
            }}
            placeholder="https://..."
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>Step Fee (LKR)</label>
          <input
            type="text"
            value={costDraft}
            onChange={(e) => setCostDraft(e.target.value)}
            onBlur={handleCostBlur}
            placeholder='e.g. "1,000" or "Free"'
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>Time Needed</label>
          <input
            type="text"
            value={durationDraft}
            onChange={(e) => setDurationDraft(e.target.value)}
            onBlur={handleDurationBlur}
            placeholder='e.g. "10 to 30 minutes"'
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Step Contacts */}
      <SearchOrCreatePicker
        kind="contacts"
        label="Step Contacts / Office"
        selectedIds={step.contact_ids}
        onAdd={(id) =>
          updateStepField((s) => ({
            ...s,
            contact_ids: s.contact_ids.includes(id) ? s.contact_ids : [...s.contact_ids, id],
          }))
        }
        onRemove={(id) =>
          updateStepField((s) => ({
            ...s,
            contact_ids: s.contact_ids.filter((x) => x !== id),
          }))
        }
        contacts={contacts}
        agencies={agencies}
        documents={documents}
        sources={sources}
        guides={guides}
        onCreatedOrUpdated={onRefreshCollections}
      />

      {/* Step Warnings */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className={LABEL_CLASS}>Step Warnings / Cautions ({locale})</label>
          <button
            type="button"
            onClick={() => updateLocaleStep({ warnings: [...locContent.warnings, ''] })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-link)] hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add warning
          </button>
        </div>
        {locContent.warnings.map((w, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              lang={langAttr}
              value={w}
              onChange={(e) => {
                const next = [...locContent.warnings];
                next[idx] = e.target.value;
                updateLocaleStep({ warnings: next });
              }}
              placeholder="e.g. Avoid unofficial intermediaries..."
              className={INPUT_CLASS}
            />
            <button
              type="button"
              aria-label="Remove step warning"
              onClick={() =>
                updateLocaleStep({
                  warnings: locContent.warnings.filter((_, j) => j !== idx),
                })
              }
              className="rounded p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-semantic-danger)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Step Media */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className={LABEL_CLASS}>Step Images</span>
          <label className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--color-action-primary)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer">
            <ImagePlus className="h-3.5 w-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>
        </div>

        {step.media.map((m, idx) => {
          const altVal = m.alt?.[locale] ?? '';
          return (
            <div
              key={`${m.asset}-${idx}`}
              className="flex flex-col gap-2 rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-2.5 sm:flex-row sm:items-center"
            >
              <img
                src={`/${m.asset}`}
                alt=""
                className="h-14 w-20 shrink-0 rounded object-cover bg-white"
              />
              <div className="flex-1 space-y-1.5">
                <input
                  type="text"
                  disabled={m.decorative}
                  value={m.decorative ? '' : altVal}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateStepField((s) => ({
                      ...s,
                      media: s.media.map((item, j) =>
                        j === idx ? { ...item, alt: { ...(item.alt ?? {}), [locale]: val } } : item,
                      ),
                    }));
                  }}
                  placeholder={
                    m.decorative
                      ? 'Marked decorative (no alt text needed)'
                      : `Alt text (${locale}) *`
                  }
                  className={INPUT_CLASS}
                />
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={m.decorative}
                    onChange={(e) => {
                      const dec = e.target.checked;
                      updateStepField((s) => ({
                        ...s,
                        media: s.media.map((item, j) =>
                          j === idx ? { ...item, decorative: dec } : item,
                        ),
                      }));
                    }}
                  />
                  Decorative image (no alt text required)
                </label>
              </div>
              <button
                type="button"
                aria-label="Remove image"
                onClick={() =>
                  updateStepField((s) => ({
                    ...s,
                    media: s.media.filter((_, j) => j !== idx),
                  }))
                }
                className="rounded p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-semantic-danger)] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
