import { useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import type {
  Agency,
  Contact,
  Guide,
  GuideIndexItem,
  LocaleCode,
  RequiredDocument,
  SourceRef,
} from '@shared/index';
import { useApp } from '../../contexts/appContextStore';
import { CitizenGuideView, type CitizenPreviewMode } from './CitizenGuideView';

type DeviceViewport = 'phone' | 'tablet' | 'desktop';

interface CitizenPreviewPaneProps {
  guide: Guide;
  locale: LocaleCode;
  onLocaleChange: (loc: LocaleCode) => void;
  contacts: Contact[];
  agencies: Agency[];
  documents: RequiredDocument[];
  sources: SourceRef[];
  relatedGuides: GuideIndexItem[];
  activeBlockId: string | null;
  onSelectBlock: (blockId: string) => void;
}

export function CitizenPreviewPane({
  guide,
  locale,
  onLocaleChange,
  contacts,
  agencies,
  documents,
  sources,
  relatedGuides,
  activeBlockId,
  onSelectBlock,
}: CitizenPreviewPaneProps) {
  const [viewport, setViewport] = useState<DeviceViewport>('phone');
  const [previewMode, setPreviewMode] = useState<CitizenPreviewMode>('guide');
  const [interactionMode, setInteractionMode] = useState<'edit' | 'citizen'>('edit');
  const { t } = useApp();

  const frameWidth =
    viewport === 'phone'
      ? 'w-[375px] max-w-full'
      : viewport === 'tablet'
        ? 'w-[680px] max-w-full'
        : 'w-full';

  return (
    <div className="flex h-full flex-col bg-[var(--color-bg-canvas)]">
      {/* Top Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-2.5">
        {/* Viewport Switcher */}
        <div
          className="inline-flex rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-0.5"
          role="group"
          aria-label={t('preview.viewport')}
        >
          {(
            [
              { id: 'phone', label: t('preview.phone'), icon: Smartphone },
              { id: 'tablet', label: t('preview.tablet'), icon: Tablet },
              { id: 'desktop', label: t('preview.desktop'), icon: Monitor },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = viewport === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setViewport(item.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--color-action-primary)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Language Switcher */}
        <div
          className="inline-flex rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-0.5"
          role="group"
          aria-label={t('preview.language')}
        >
          {(
            [
              { id: 'en-LK', label: 'EN' },
              { id: 'si-LK', label: 'සිංහල' },
              { id: 'ta-LK', label: 'தமிழ்' },
            ] as const
          ).map((lang) => {
            const active = locale === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => onLocaleChange(lang.id)}
                aria-pressed={active}
                className={`rounded-[8px] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--color-action-primary)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>

        {/* Preview Mode & Interaction Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={previewMode}
            onChange={(e) => setPreviewMode(e.target.value as CitizenPreviewMode)}
            aria-label={t('preview.screenMode')}
            className="rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            <option value="guide">{t('preview.modeGuide')}</option>
            <option value="search_card">{t('preview.modeSearchCard')}</option>
            <option value="home_preview">{t('preview.modeHome')}</option>
          </select>

          <button
            type="button"
            onClick={() => setInteractionMode((prev) => (prev === 'edit' ? 'citizen' : 'edit'))}
            className={`rounded-[10px] border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
              interactionMode === 'citizen'
                ? 'border-[var(--color-semantic-success)] bg-[var(--color-semantic-success-soft)] text-[var(--color-semantic-success)]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] text-[var(--color-action-primary)]'
            }`}
          >
            {interactionMode === 'edit' ? t('preview.editMode') : t('preview.citizenMode')}
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="flex justify-center">
          <div
            className={`${frameWidth} transition-all duration-200 ${
              viewport === 'phone'
                ? 'rounded-[36px] border-[10px] border-[#10182F] bg-[var(--color-bg-canvas)] shadow-2xl overflow-hidden'
                : viewport === 'tablet'
                  ? 'rounded-[24px] border-[6px] border-[#1E293B] bg-[var(--color-bg-canvas)] shadow-xl overflow-hidden'
                  : 'rounded-[16px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] shadow-sm overflow-hidden'
            }`}
          >
            {viewport === 'phone' && (
              <div className="flex items-center justify-center bg-[#10182F] py-1.5">
                <div className="h-1.5 w-16 rounded-full bg-white/25" />
              </div>
            )}
            <div className={viewport === 'phone' ? 'max-h-[720px] overflow-y-auto' : ''}>
              <CitizenGuideView
                guide={guide}
                locale={locale}
                contacts={contacts}
                agencies={agencies}
                documents={documents}
                sources={sources}
                relatedGuides={relatedGuides}
                previewMode={previewMode}
                interactionMode={interactionMode}
                activeBlockId={activeBlockId}
                onSelectBlock={onSelectBlock}
                onLocaleChange={onLocaleChange}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
