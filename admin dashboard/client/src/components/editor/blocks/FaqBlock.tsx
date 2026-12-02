import { INPUT_CLASS, LABEL_CLASS } from '../../common/UiPrimitives';
import type { BlockEditorProps } from './BlockSharedTypes';

export function FaqBlock({ refId, guide, locale, onChangeGuide }: BlockEditorProps) {
  const enFaqs = guide.locales['en-LK'].faqs;
  const enIndex = enFaqs.findIndex((f, i) => (f.id || `faq_${i}`) === refId);
  const locFaqs = guide.locales[locale].faqs;
  const locIndex = locFaqs.findIndex((f, i) => (f.id || `faq_${i}`) === refId);
  const current = locIndex >= 0 ? locFaqs[locIndex] : { id: refId, q: '', a: '' };
  const enFallback = enIndex >= 0 ? enFaqs[enIndex] : undefined;
  const langAttr = locale === 'si-LK' ? 'si-LK' : locale === 'ta-LK' ? 'ta-LK' : 'en-LK';

  const updateFaq = (patch: Partial<{ q: string; a: string }>) => {
    onChangeGuide((prev) => {
      const prevLoc = prev.locales[locale];
      const list = [...prevLoc.faqs];
      const existingIdx = list.findIndex((f, i) => (f.id || `faq_${i}`) === refId);
      if (existingIdx >= 0) {
        list[existingIdx] = { ...list[existingIdx], ...patch, id: refId };
      } else {
        list.push({ id: refId, q: patch.q ?? '', a: patch.a ?? '' });
      }
      return {
        ...prev,
        locales: {
          ...prev.locales,
          [locale]: {
            ...prevLoc,
            status: prevLoc.status === 'missing' ? 'draft' : prevLoc.status,
            faqs: list,
          },
        },
      };
    });
  };

  return (
    <div className="space-y-3">
      <div>
        <label className={LABEL_CLASS}>
          Question ({locale})
          {locale !== 'en-LK' && enFallback?.q && !current.q && (
            <span className="ml-2 font-normal text-[var(--color-text-muted)]">
              EN: {enFallback.q}
            </span>
          )}
        </label>
        <input
          type="text"
          lang={langAttr}
          value={current.q}
          onChange={(e) => updateFaq({ q: e.target.value })}
          placeholder="e.g. Can someone else submit this on my behalf?"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Answer ({locale})</label>
        <textarea
          rows={3}
          lang={langAttr}
          value={current.a}
          onChange={(e) => updateFaq({ a: e.target.value })}
          placeholder="Clear, verified answer for citizens..."
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}
