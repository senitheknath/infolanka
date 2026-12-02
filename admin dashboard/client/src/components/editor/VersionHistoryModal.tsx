import { useEffect, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import type { Guide } from '@shared/index';
import { api, type GuideResponse } from '../../api/client';
import { useApp } from '../../contexts/appContextStore';
import { Badge, Button, Modal, StatusBadge } from '../common/UiPrimitives';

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
  const { notify } = useApp();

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
        title: `Restored version v${selectedVersion}`,
        message: 'Loaded snapshot as a new draft version.',
      });
      onClose();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Restore failed',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Version History & Side-by-Side Compare"
      subtitle="Every save of a published guide archives a snapshot in /data/_versions."
      maxWidth="max-w-5xl"
    >
      {versions.length === 0 ? (
        <div className="py-10 text-center text-sm text-[var(--color-text-muted)]">
          <History className="mx-auto mb-2 h-8 w-8 opacity-50" />
          No published snapshots yet. Publish this guide to start recording version history.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Version list */}
          <div className="space-y-2 border-r border-[var(--color-border-subtle)] pr-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Saved Snapshots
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
                  By {v.updated_by || 'Officer'}
                </div>
                <div className="text-[11px] text-[var(--color-text-muted)]">
                  {v.updated_at.slice(0, 16).replace('T', ' ')}
                </div>
              </button>
            ))}
          </div>

          {/* Side by side compare */}
          <div className="space-y-4 md:col-span-2">
            {loadingSnap ? (
              <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                Loading snapshot...
              </p>
            ) : snapshot ? (
              <>
                <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[var(--color-bg-surface-subtle)] p-3">
                  <div className="text-xs">
                    Comparing <strong>Snapshot v{snapshot.lifecycle.version}</strong> with{' '}
                    <strong>Current Working Copy (v{guide.lifecycle.version})</strong>
                  </div>
                  <Button variant="primary" size="sm" onClick={handleRestore} disabled={restoring}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    {restoring ? 'Restoring...' : `Restore v${snapshot.lifecycle.version}`}
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-[12px] border border-[var(--color-border-subtle)] p-3 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge tone="neutral">Snapshot v{snapshot.lifecycle.version}</Badge>
                      <span>{snapshot.steps.length} steps</span>
                    </div>
                    <div className="font-bold text-sm">{snapshot.locales['en-LK'].title}</div>
                    <p className="text-[var(--color-text-secondary)]">
                      {snapshot.locales['en-LK'].summary}
                    </p>
                    <div className="space-y-1 pt-2 border-t border-[var(--color-border-subtle)]">
                      {snapshot.steps.map((s) => (
                        <div key={s.id} className="truncate">
                          {s.order}. {snapshot.locales['en-LK'].steps[s.id]?.title || '(untitled)'}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[12px] border border-[var(--color-action-primary)]/40 p-3 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge tone="primary">Current v{guide.lifecycle.version}</Badge>
                      <span>{guide.steps.length} steps</span>
                    </div>
                    <div className="font-bold text-sm">{guide.locales['en-LK'].title}</div>
                    <p className="text-[var(--color-text-secondary)]">
                      {guide.locales['en-LK'].summary}
                    </p>
                    <div className="space-y-1 pt-2 border-t border-[var(--color-border-subtle)]">
                      {guide.steps.map((s) => (
                        <div key={s.id} className="truncate">
                          {s.order}. {guide.locales['en-LK'].steps[s.id]?.title || '(untitled)'}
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
