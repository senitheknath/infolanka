import { useEffect, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import type { Guide } from '@shared/index';
import { api, type GuideResponse } from '../../api/client';
import { useApp } from '../../contexts/appContextStore';
import { Badge, Button, Modal, StatusBadge } from '../common/UiPrimitives';
import { formatStandardDateTime } from '../../i18n/translations';

interface VersionHistoryModalProps {
  open: boolean;
  onClose: () => void;
  guide: Guide;
  versions: GuideResponse['versions'];
  onRestored: (res: GuideResponse) => void;
}

export function VersionHistoryModal({
  open,
  onClose,
  guide,
  versions,
  onRestored,
}: VersionHistoryModalProps) {
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<Guide | null>(null);
  const [loadingSnap, setLoadingSnap] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const { notify, t } = useApp();

  useEffect(() => {
    if (open && versions.length > 0 && selectedVersion === null) {
      setSelectedVersion(versions[0].version);
    }
    if (!open) {
      setSelectedVersion(null);
      setSnapshot(null);
    }
  }, [open, versions, selectedVersion]);

  useEffect(() => {
    if (!open || selectedVersion === null) return;
    let active = true;
    setLoadingSnap(true);
    api
      .getGuideVersion(guide.id, selectedVersion)
      .then((res) => {
        if (active) setSnapshot(res.guide);
      })
      .catch(() => {
        if (active) setSnapshot(null);
      })
      .finally(() => {
        if (active) setLoadingSnap(false);
      });
    return () => {
      active = false;
    };
  }, [open, guide.id, selectedVersion]);

  const handleRestore = async () => {
    if (selectedVersion === null) return;
    setRestoring(true);
    try {
      const res = await api.restoreGuideVersion(guide.id, selectedVersion);
      onRestored(res);
      notify({
        tone: 'success',
        title: t('msg.guideRestored', { version: selectedVersion }),
      });
      onClose();
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.updateFailed', { item: t('citizen.guideLabel').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t('history.title')} maxWidth="max-w-5xl">
      {versions.length === 0 ? (
        <div className="py-10 text-center text-sm text-[var(--color-text-muted)]">
          <History className="mx-auto mb-2 h-8 w-8 opacity-50" />
          {t('empty.noSnapshots')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Version list */}
          <div className="space-y-2 border-r border-[var(--color-border-subtle)] pr-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('history.snapshots')}
            </div>
            {versions.map((v) => (
              <button
                key={v.version}
                type="button"
                onClick={() => setSelectedVersion(v.version)}
                className={`w-full rounded-[12px] border p-3 text-left text-xs transition-colors cursor-pointer ${
                  selectedVersion === v.version
                    ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary-soft)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-surface-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-text-primary)]">v{v.version}</span>
                  <StatusBadge status={v.status} />
                </div>
                <div className="mt-1 text-[var(--color-text-secondary)]">
                  {v.updated_by || t('fields.owner')}
                </div>
                <div className="text-[11px] text-[var(--color-text-muted)]">
                  {formatStandardDateTime(v.updated_at)}
                </div>
              </button>
            ))}
          </div>

          {/* Side by side compare */}
          <div className="space-y-4 md:col-span-2">
            {loadingSnap ? (
              <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                {t('states.loadingSnapshot')}
              </p>
            ) : snapshot ? (
              <>
                <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[var(--color-bg-surface-subtle)] p-3">
                  <div className="text-xs">
                    {t('history.comparing', {
                      snap: snapshot.lifecycle.version,
                      current: guide.lifecycle.version,
                    })}
                  </div>
                  <Button variant="primary" size="sm" onClick={handleRestore} disabled={restoring}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    {restoring ? t('states.restoring') : t('actions.restore')}
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-[12px] border border-[var(--color-border-subtle)] p-3 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge tone="neutral">
                        {t('history.snapshotLabel', { version: snapshot.lifecycle.version })}
                      </Badge>
                      <span>{t('guides.stepsCount', { count: snapshot.steps.length })}</span>
                    </div>
                    <div className="font-bold text-sm">{snapshot.locales['en-LK'].title}</div>
                    <p className="text-[var(--color-text-secondary)]">
                      {snapshot.locales['en-LK'].summary}
                    </p>
                    <div className="space-y-1 pt-2 border-t border-[var(--color-border-subtle)]">
                      {snapshot.steps.map((s) => (
                        <div key={s.id} className="truncate">
                          {s.order}.{' '}
                          {snapshot.locales['en-LK'].steps[s.id]?.title || t('editor.untitled')}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[12px] border border-[var(--color-action-primary)]/40 p-3 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge tone="primary">
                        {t('history.currentLabel', { version: guide.lifecycle.version })}
                      </Badge>
                      <span>{t('guides.stepsCount', { count: guide.steps.length })}</span>
                    </div>
                    <div className="font-bold text-sm">{guide.locales['en-LK'].title}</div>
                    <p className="text-[var(--color-text-secondary)]">
                      {guide.locales['en-LK'].summary}
                    </p>
                    <div className="space-y-1 pt-2 border-t border-[var(--color-border-subtle)]">
                      {guide.steps.map((s) => (
                        <div key={s.id} className="truncate">
                          {s.order}.{' '}
                          {guide.locales['en-LK'].steps[s.id]?.title || t('editor.untitled')}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </Modal>
  );
}
