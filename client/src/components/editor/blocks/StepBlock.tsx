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
  const { notify, t } = useApp();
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
        title: t('msg.invalidAmount'),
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
        title: t('msg.invalidDuration'),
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
      notify({ tone: 'success', title: t('msg.imageUploaded'), message: uploaded.filename });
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

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>{t('fields.action')}</label>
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
          <label className={LABEL_CLASS}>{t('fields.channel')}</label>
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
          <label className={LABEL_CLASS}>{t('fields.appliesWhen')}</label>
          <input
            type="text"
            value={step.applies_when ?? ''}
            onChange={(e) =>
              updateStepField((s) => ({ ...s, applies_when: e.target.value || null }))
            }
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>
          {t('editor.stepHeading', { order: step.order })} ({locale})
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
          className={`${INPUT_CLASS} ${
            locale === 'si-LK' ? 'lang-si' : locale === 'ta-LK' ? 'lang-ta' : ''
          }`}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>
          {t('editor.stepInstructions')} ({locale})
        </label>
        <RichTextField
          value={locContent.body}
          onChange={(md) => updateLocaleStep({ body: md })}
          lang={langAttr}
          ariaLabel={`${t('citizen.stepLabel')} ${step.order} ${t('editor.stepInstructions')}`}
          placeholder={t('editor.richPlaceholder')}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>{t('fields.officialLink')}</label>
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
            placeholder="https://gov.lk"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>{t('fields.fee')} (LKR)</label>
          <input
            type="text"
            value={costDraft}
            onChange={(e) => setCostDraft(e.target.value)}
            onBlur={handleCostBlur}
            placeholder="1,000"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>{t('fields.duration')}</label>
          <input
            type="text"
            value={durationDraft}
            onChange={(e) => setDurationDraft(e.target.value)}
            onBlur={handleDurationBlur}
            placeholder="10–30 min"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Step Contacts */}
      <SearchOrCreatePicker
        kind="contacts"
        label={t('citizen.contactsTitle')}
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
          <label className={LABEL_CLASS}>
            {t('editor.stepWarnings')} ({locale})
          </label>
          <button
            type="button"
            onClick={() => updateLocaleStep({ warnings: [...locContent.warnings, ''] })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-link)] hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> {t('actions.addWarning')}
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
              className={INPUT_CLASS}
            />
            <button
              type="button"
              aria-label={t('actions.remove')}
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
          <span className={LABEL_CLASS}>{t('editor.stepImages')}</span>
          <label className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--color-action-primary)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer">
            <ImagePlus className="h-3.5 w-3.5" />
            <span>{uploading ? t('states.uploading') : t('actions.uploadImage')}</span>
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
                  placeholder={t('fields.altText')}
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
                  {t('fields.decorativeImage')}
                </label>
              </div>
              <button
                type="button"
                aria-label={t('actions.remove')}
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
