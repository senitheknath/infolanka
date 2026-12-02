import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Check, Copy, GripVertical, MessageSquare, Send, Trash2 } from 'lucide-react';
import { BLOCK_TYPES, createId, type BlockKind, type ReviewComment } from '@shared/index';
import { useApp } from '../../../contexts/appContextStore';
import { Badge, INPUT_CLASS } from '../../common/UiPrimitives';

interface SortableBlockWrapperProps {
  sortableId: string;
  kind: BlockKind;
  refId: string;
  stepOrder?: number;
  draggable?: boolean;
  active: boolean;
  onFocusBlock: () => void;
  onDuplicate?: () => void;
  onDelete: () => void;
  comments: ReviewComment[];
  onAddComment: (comment: ReviewComment) => void;
  onToggleResolveComment: (commentId: string) => void;
  children: React.ReactNode;
}

export function SortableBlockWrapper({
  sortableId,
  kind,
  refId,
  stepOrder,
  draggable = true,
  active,
  onFocusBlock,
  onDuplicate,
  onDelete,
  comments,
  onAddComment,
  onToggleResolveComment,
  children,
}: SortableBlockWrapperProps) {
  const { actor, t } = useApp();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [draftComment, setDraftComment] = useState('');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sortableId,
    disabled: !draggable,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
  };

  const meta = BLOCK_TYPES.find((b) => b.kind === kind);
  const blockLabel =
    kind === 'step' && stepOrder ? `${t('citizen.stepLabel')} ${stepOrder}` : (meta?.label ?? kind);
  const unresolvedCount = comments.filter((c) => !c.resolved).length;

  const submitComment = () => {
    if (!draftComment.trim()) return;
    onAddComment({
      id: createId('comment'),
      block_id: refId,
      block_label: blockLabel,
      author: actor.name,
      role: actor.role,
      body: draftComment.trim(),
      resolved: false,
      created_at: new Date().toISOString(),
    });
    setDraftComment('');
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-block-id={refId}
      onClick={onFocusBlock}
      className={`rounded-[14px] border bg-[var(--color-bg-surface)] transition-all ${
        active
          ? 'border-[var(--color-action-primary)] ring-2 ring-[var(--color-action-primary-soft)]'
          : 'border-[var(--color-border-subtle)]'
      }`}
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]/70 px-3 py-2 rounded-t-[14px]">
        <div className="flex items-center gap-2">
          {draggable && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              aria-label={`${t('editor.dragBlock')} ${blockLabel}`}
              className="rounded p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface)] hover:text-[var(--color-text-primary)] cursor-grab active:cursor-grabbing"
            >
              <GripVertical className="h-4 w-4" strokeWidth={1.8} />
            </button>
          )}
          <Badge tone={kind === 'step' ? 'primary' : kind === 'callout' ? 'warning' : 'neutral'}>
            {blockLabel}
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCommentsOpen((prev) => !prev);
            }}
            aria-label={`${t('editor.toggleNotes')} ${blockLabel}`}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium cursor-pointer ${
              unresolvedCount > 0
                ? 'bg-[var(--color-semantic-info-purple-soft)] text-[var(--color-semantic-info-purple)]'
                : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface)]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.8} />
            {comments.length > 0 && <span>{comments.length}</span>}
          </button>

          {onDuplicate && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate();
              }}
              aria-label={`${t('actions.duplicate')} ${blockLabel}`}
              className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label={`${t('actions.remove')} ${blockLabel}`}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-semantic-danger-soft)] hover:text-[var(--color-semantic-danger)] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">{children}</div>

      {/* Block review comments */}
      {commentsOpen && (
        <div
          className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)]/50 px-4 py-3 space-y-2.5 rounded-b-[14px]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {t('editor.blockComments', { count: comments.length })}
          </div>

          {comments.map((c) => (
            <div
              key={c.id}
              className={`rounded-[10px] border p-2.5 text-xs ${
                c.resolved
                  ? 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] opacity-70'
                  : 'border-[var(--color-semantic-info-purple)]/40 bg-[var(--color-bg-surface)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--color-text-primary)]">
                  {c.author}{' '}
                  <span className="text-[10px] uppercase text-[var(--color-text-muted)]">
                    ({c.role})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onToggleResolveComment(c.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-semantic-success)] cursor-pointer"
                >
                  <Check className="h-3 w-3" />
                  {c.resolved ? t('actions.reopen') : t('actions.resolve')}
                </button>
              </div>
              <p className="mt-1 text-[var(--color-text-secondary)]">{c.body}</p>
            </div>
          ))}

          <div className="flex gap-2">
            <input
              type="text"
              value={draftComment}
              onChange={(e) => setDraftComment(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitComment();
                }
              }}
              placeholder={t('editor.blockNotePlaceholder')}
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={submitComment}
              className="inline-flex items-center gap-1 rounded-[12px] bg-[var(--color-action-primary)] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {t('actions.postNote')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
