import { useState } from 'react';
import { CostTypeSchema, parseFriendlyAmount, type CostType } from '@shared/index';
import { useApp } from '../../../contexts/appContextStore';
import { INPUT_CLASS, LABEL_CLASS } from '../../common/UiPrimitives';
import type { BlockEditorProps } from './BlockSharedTypes';

export function FeeBlock({ refId, guide, locale, onChangeGuide }: BlockEditorProps) {
  const { notify } = useApp();
  const cost = guide.costs.find((c) => c.id === refId);
  const [amountInput, setAmountInput] = useState(cost?.amount ?? '0.00');

  if (!cost) return null;

  const note = guide.locales[locale].cost_notes?.[cost.id] ?? '';

  const updateCost = (patch: Partial<typeof cost>) => {
    onChangeGuide((prev) => ({
      ...prev,
      costs: prev.costs.map((c) => (c.id === refId ? { ...c, ...patch } : c)),
    }));
  };

  const handleAmountBlur = () => {
    const parsed = parseFriendlyAmount(amountInput);
    if (!parsed) {
      notify({
        tone: 'warning',
        title: 'Invalid LKR amount',
        message: 'Enter a valid value like "1,000" or "Free".',
      });
      return;
    }
    setAmountInput(parsed.amount);
    updateCost({ amount: parsed.amount, currency: parsed.currency });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Charge Type</label>
          <select
            value={cost.type}
            onChange={(e) => updateCost({ type: e.target.value as CostType })}
            className={INPUT_CLASS}
          >
            {CostTypeSchema.options.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL_CLASS}>Amount (LKR)</label>
          <input
            type="text"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            onBlur={handleAmountBlur}
            placeholder='e.g. "1,000" or "Free"'
            className={INPUT_CLASS}
          />
          <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
            Stored format: {cost.currency} {cost.amount}
          </p>
        </div>

        <div>
          <label className={LABEL_CLASS}>Valid From</label>
          <input
            type="date"
            value={cost.valid_from}
            onChange={(e) => updateCost({ valid_from: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Fee Note ({locale})</label>
        <input
          type="text"
          value={note}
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
                    cost_notes: { ...(prevLoc.cost_notes ?? {}), [cost.id]: val },
                  },
                },
              };
            });
          }}
          placeholder="e.g. Standard one-day processing fee"
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}
