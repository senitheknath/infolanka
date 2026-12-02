import { INPUT_CLASS, LABEL_CLASS } from '../../common/UiPrimitives';
import { RichTextField } from '../RichTextField';
import type { BlockEditorProps } from './BlockSharedTypes';

export function CalloutBlock({ refId, guide, locale, onChangeGuide }: BlockEditorProps) {
  const callout = (guide.callouts ?? []).find((c) => c.id === refId);
  if (!callout) return null;

  const content = guide.locales[locale].callouts?.[refId] ?? { title: '', body: '' };
  const langAttr = locale === 'si-LK' ? 'si-LK' : locale === 'ta-LK' ? 'ta-LK' : 'en-LK';

  const updateContent = (patch: Partial<{ title: string; body: string }>) => {
    onChangeGuide((prev) => {
      const prevLoc = prev.locales[locale];
      const existing = prevLoc.callouts?.[refId] ?? { title: '', body: '' };
      return {
        ...prev,
        locales: {
          ...prev.locales,
          [locale]: {
            ...prevLoc,
            status: prevLoc.status === 'missing' ? 'draft' : prevLoc.status,
            callouts: {
              ...(prevLoc.callouts ?? {}),
              [refId]: { ...existing, ...patch },
            },
          },
        },
      };
    });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Callout Style</label>
          <select
            value={callout.kind}
            onChange={(e) =>
              onChangeGuide((prev) => ({
                ...prev,
                callouts: (prev.callouts ?? []).map((c) =>
                  c.id === refId ? { ...c, kind: e.target.value as 'warning' | 'tip' | 'info' } : c,
                ),
              }))
            }
            className={INPUT_CLASS}
          >
            <option value="warning">Warning</option>
            <option value="tip">Helpful Tip</option>
            <option value="info">Information</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={LABEL_CLASS}>Callout Heading ({locale})</label>
          <input
            type="text"
            lang={langAttr}
            value={content.title}
            onChange={(e) => updateContent({ title: e.target.value })}
            placeholder="e.g. Important deadline or scam caution"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Message ({locale})</label>
        <RichTextField
          value={content.body}
          onChange={(md) => updateContent({ body: md })}
          lang={langAttr}
          ariaLabel="Callout message"
        />
      </div>
    </div>
  );
}
