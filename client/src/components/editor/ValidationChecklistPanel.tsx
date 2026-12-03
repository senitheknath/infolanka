import { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronDown } from 'lucide-react';
import type { GuideValidationResult } from '@shared/index';
import { useApp } from '../../contexts/appContextStore';
import { Badge } from '../common/UiPrimitives';

export function ValidationChecklistPanel({
  result,
  onJumpToBlock,
}: {
  result: GuideValidationResult;
  onJumpToBlock: (blockId?: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const { t } = useApp();

  const hasErrors = result.errors.length > 0;
  const hasWarnings = result.warnings.length > 0;

  return (
    <div
      className={`rounded-[12px] border p-3.5 ${
        hasErrors
          ? 'border-[var(--color-semantic-danger)]/50 bg-[var(--color-semantic-danger-soft)]/45'
          : hasWarnings
            ? 'border-[var(--color-semantic-warning)]/50 bg-[var(--color-semantic-warning-soft)]/45'
            : 'border-[var(--color-semantic-success)]/50 bg-[var(--color-semantic-success-soft)]/45'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {hasErrors ? (
            <AlertCircle className="h-4 w-4 text-[var(--color-semantic-danger)]" strokeWidth={2} />
          ) : (
            <CheckCircle2
              className="h-4 w-4 text-[var(--color-semantic-success)]"
              strokeWidth={2}
            />
          )}
          <span className="text-xs font-bold text-[var(--color-text-primary)]">
            {hasErrors ? t('editor.readyToPublishFail') : t('editor.readyToPublishPass')}
          </span>
          {result.errors.length > 0 && (
            <Badge tone="danger">{t('editor.errorCount', { count: result.errors.length })}</Badge>
          )}
          {result.warnings.length > 0 && (
            <Badge tone="warning">
              {t('editor.warningCount', { count: result.warnings.length })}
            </Badge>
          )}
        </div>

        {(hasErrors || hasWarnings) && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-secondary)] cursor-pointer"
          >
            <span>{expanded ? t('actions.hideDetails') : t('actions.viewDetails')}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      {expanded && (hasErrors || hasWarnings) && (
        <ul className="mt-2.5 space-y-1.5 text-xs">
          {result.errors.map((issue, i) => (
            <li
              key={`err-${i}`}
              className="flex items-start gap-2 text-[var(--color-semantic-danger)]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <button
                type="button"
                onClick={() => onJumpToBlock(issue.blockId)}
                className="text-left font-medium hover:underline cursor-pointer"
              >
                {issue.message}
              </button>
            </li>
          ))}
          {result.warnings.map((issue, i) => (
            <li
              key={`warn-${i}`}
              className="flex items-start gap-2 text-[var(--color-semantic-warning)]"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <button
                type="button"
                onClick={() => onJumpToBlock(issue.blockId)}
                className="text-left hover:underline cursor-pointer"
              >
                {issue.message}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
