import type React from 'react';
import {
  createId,
  deriveBlockOrder,
  resequenceGuideSteps,
  type BlockKind,
  type BlockOrderItem,
  type Guide,
} from '@shared/index';
import type { BlockEditorProps } from './BlockSharedTypes';
import { CalloutBlock } from './CalloutBlock';
import { ContactBlock } from './ContactBlock';
import { DocumentBlock } from './DocumentBlock';
import { FaqBlock } from './FaqBlock';
import { FeeBlock } from './FeeBlock';
import { MediaBlock } from './MediaBlock';
import { StepBlock } from './StepBlock';

/**
 * Maps each BlockKind to its dedicated block editor component.
 * Adding a new block type only requires updating `shared/src/schemas/guide.ts`
 * (`BlockKindSchema`), registering it in `shared/src/blocks.ts`, and adding it here.
 */
export const BLOCK_COMPONENT_MAP: Record<BlockKind, React.ComponentType<BlockEditorProps>> = {
  step: StepBlock,
  faq: FaqBlock,
  callout: CalloutBlock,
  contact: ContactBlock,
  document: DocumentBlock,
  fee: FeeBlock,
  media: MediaBlock,
};

export function addBlockToGuide(guide: Guide, kind: BlockKind): { guide: Guide; refId: string } {
  const currentOrder = deriveBlockOrder(guide);
  const today = new Date().toISOString().slice(0, 10);

  switch (kind) {
    case 'step': {
      const id = createId('step');
      const nextOrder: BlockOrderItem[] = [...currentOrder, { kind: 'step', ref_id: id }];
      const nextGuide = resequenceGuideSteps(
        {
          ...guide,
          steps: [
            ...guide.steps,
            {
              id,
              order: guide.steps.length + 1,
              action: 'prepare',
              channel: 'online',
              link: null,
              contact_ids: [],
              cost: null,
              duration: null,
              media: [],
              applies_when: null,
            },
          ],
          locales: {
            ...guide.locales,
            'en-LK': {
              ...guide.locales['en-LK'],
              steps: {
                ...guide.locales['en-LK'].steps,
                [id]: { title: '', body: '', warnings: [] },
              },
            },
          },
        },
        nextOrder,
      );
      return { guide: nextGuide, refId: id };
    }

    case 'faq': {
      const id = createId('faq');
      const nextOrder: BlockOrderItem[] = [...currentOrder, { kind: 'faq', ref_id: id }];
      return {
        refId: id,
        guide: {
          ...guide,
          block_order: nextOrder,
          locales: {
            ...guide.locales,
            'en-LK': {
              ...guide.locales['en-LK'],
              faqs: [...guide.locales['en-LK'].faqs, { id, q: '', a: '' }],
            },
          },
        },
      };
    }

    case 'callout': {
      const id = createId('callout');
      const nextOrder: BlockOrderItem[] = [...currentOrder, { kind: 'callout', ref_id: id }];
      return {
        refId: id,
        guide: {
          ...guide,
          callouts: [...(guide.callouts ?? []), { id, kind: 'warning' }],
          block_order: nextOrder,
          locales: {
            ...guide.locales,
            'en-LK': {
              ...guide.locales['en-LK'],
              callouts: {
                ...(guide.locales['en-LK'].callouts ?? {}),
                [id]: { title: '', body: '' },
              },
            },
          },
        },
      };
    }

    case 'contact': {
      const id = `ct_unassigned_${Date.now().toString(36)}`;
      const nextOrder: BlockOrderItem[] = [...currentOrder, { kind: 'contact', ref_id: id }];
      return {
        refId: id,
        guide: {
          ...guide,
          contact_ids: [...(guide.contact_ids ?? []), id],
          block_order: nextOrder,
        },
      };
    }

    case 'document': {
      const id = `doc_unassigned_${Date.now().toString(36)}`;
      const nextOrder: BlockOrderItem[] = [...currentOrder, { kind: 'document', ref_id: id }];
      return {
        refId: id,
        guide: {
          ...guide,
          documents: [
            ...guide.documents,
            { document_id: id, requirement: 'required', note_key: null },
          ],
          block_order: nextOrder,
        },
      };
    }

    case 'fee': {
      const id = createId('cost');
      const nextOrder: BlockOrderItem[] = [...currentOrder, { kind: 'fee', ref_id: id }];
      return {
        refId: id,
        guide: {
          ...guide,
          costs: [
            ...guide.costs,
            { id, type: 'fee', amount: '0.00', currency: 'LKR', valid_from: today, valid_to: null },
          ],
          block_order: nextOrder,
        },
      };
    }

    case 'media': {
      const id = createId('media');
      const nextOrder: BlockOrderItem[] = [...currentOrder, { kind: 'media', ref_id: id }];
      return {
        refId: id,
        guide: {
          ...guide,
          media: [...(guide.media ?? []), { id, asset: '', decorative: false }],
          block_order: nextOrder,
        },
      };
    }
  }
}

export function duplicateBlockInGuide(
  guide: Guide,
  kind: BlockKind,
  refId: string,
): { guide: Guide; newRefId: string } | null {
  const currentOrder = deriveBlockOrder(guide);
  const idx = currentOrder.findIndex((b) => b.kind === kind && b.ref_id === refId);
  if (idx < 0) return null;

  const insertAfter = (newRefId: string): BlockOrderItem[] => {
    const next = [...currentOrder];
    next.splice(idx + 1, 0, { kind, ref_id: newRefId });
    return next;
  };

  if (kind === 'step') {
    const src = guide.steps.find((s) => s.id === refId);
    if (!src) return null;
    const newId = createId('step');
    const nextGuide: Guide = {
      ...guide,
      steps: [...guide.steps, { ...src, id: newId }],
      locales: {
        'en-LK': {
          ...guide.locales['en-LK'],
          steps: {
            ...guide.locales['en-LK'].steps,
            ...(guide.locales['en-LK'].steps[refId]
              ? { [newId]: { ...guide.locales['en-LK'].steps[refId] } }
              : {}),
          },
        },
        'si-LK': {
          ...guide.locales['si-LK'],
          steps: {
            ...guide.locales['si-LK'].steps,
            ...(guide.locales['si-LK'].steps[refId]
              ? { [newId]: { ...guide.locales['si-LK'].steps[refId] } }
              : {}),
          },
        },
        'ta-LK': {
          ...guide.locales['ta-LK'],
          steps: {
            ...guide.locales['ta-LK'].steps,
            ...(guide.locales['ta-LK'].steps[refId]
              ? { [newId]: { ...guide.locales['ta-LK'].steps[refId] } }
              : {}),
          },
        },
      },
    };
    return { guide: resequenceGuideSteps(nextGuide, insertAfter(newId)), newRefId: newId };
  }

  if (kind === 'faq') {
    const src = guide.locales['en-LK'].faqs.find((f, i) => (f.id || `faq_${i}`) === refId);
    if (!src) return null;
    const newId = createId('faq');
    return {
      newRefId: newId,
      guide: {
        ...guide,
        block_order: insertAfter(newId),
        locales: {
          ...guide.locales,
          'en-LK': {
            ...guide.locales['en-LK'],
            faqs: [...guide.locales['en-LK'].faqs, { id: newId, q: `${src.q} (copy)`, a: src.a }],
          },
        },
      },
    };
  }

  if (kind === 'fee') {
    const src = guide.costs.find((c) => c.id === refId);
    if (!src) return null;
    const newId = createId('cost');
    return {
      newRefId: newId,
      guide: {
        ...guide,
        costs: [...guide.costs, { ...src, id: newId }],
        block_order: insertAfter(newId),
      },
    };
  }

  if (kind === 'callout') {
    const src = (guide.callouts ?? []).find((c) => c.id === refId);
    if (!src) return null;
    const newId = createId('callout');
    const enCal = guide.locales['en-LK'].callouts?.[refId];
    return {
      newRefId: newId,
      guide: {
        ...guide,
        callouts: [...(guide.callouts ?? []), { ...src, id: newId }],
        block_order: insertAfter(newId),
        locales: {
          ...guide.locales,
          'en-LK': {
            ...guide.locales['en-LK'],
            callouts: {
              ...(guide.locales['en-LK'].callouts ?? {}),
              [newId]: enCal ? { ...enCal } : { title: '', body: '' },
            },
          },
        },
      },
    };
  }

  if (kind === 'media') {
    const src = (guide.media ?? []).find((m) => m.id === refId);
    if (!src) return null;
    const newId = createId('media');
    return {
      newRefId: newId,
      guide: {
        ...guide,
        media: [...(guide.media ?? []), { ...src, id: newId }],
        block_order: insertAfter(newId),
      },
    };
  }

  return null;
}

export function deleteBlockFromGuide(guide: Guide, kind: BlockKind, refId: string): Guide {
  const currentOrder = deriveBlockOrder(guide).filter(
    (b) => !(b.kind === kind && b.ref_id === refId),
  );

  switch (kind) {
    case 'step': {
      const removeStepText = (stepsMap: (typeof guide.locales)['en-LK']['steps']) => {
        const copy = { ...stepsMap };
        delete copy[refId];
        return copy;
      };
      return resequenceGuideSteps(
        {
          ...guide,
          steps: guide.steps.filter((s) => s.id !== refId),
          locales: {
            'en-LK': {
              ...guide.locales['en-LK'],
              steps: removeStepText(guide.locales['en-LK'].steps),
            },
            'si-LK': {
              ...guide.locales['si-LK'],
              steps: removeStepText(guide.locales['si-LK'].steps),
            },
            'ta-LK': {
              ...guide.locales['ta-LK'],
              steps: removeStepText(guide.locales['ta-LK'].steps),
            },
          },
        },
        currentOrder,
      );
    }

    case 'faq':
      return {
        ...guide,
        block_order: currentOrder,
        locales: {
          'en-LK': {
            ...guide.locales['en-LK'],
            faqs: guide.locales['en-LK'].faqs.filter((f, i) => (f.id || `faq_${i}`) !== refId),
          },
          'si-LK': {
            ...guide.locales['si-LK'],
            faqs: guide.locales['si-LK'].faqs.filter((f, i) => (f.id || `faq_${i}`) !== refId),
          },
          'ta-LK': {
            ...guide.locales['ta-LK'],
            faqs: guide.locales['ta-LK'].faqs.filter((f, i) => (f.id || `faq_${i}`) !== refId),
          },
        },
      };

    case 'callout':
      return {
        ...guide,
        callouts: (guide.callouts ?? []).filter((c) => c.id !== refId),
        block_order: currentOrder,
      };

    case 'contact':
      return {
        ...guide,
        contact_ids: (guide.contact_ids ?? []).filter((id) => id !== refId),
        block_order: currentOrder,
      };

    case 'document':
      return {
        ...guide,
        documents: guide.documents.filter((d) => d.document_id !== refId),
        block_order: currentOrder,
      };

    case 'fee':
      return {
        ...guide,
        costs: guide.costs.filter((c) => c.id !== refId),
        block_order: currentOrder,
      };

    case 'media':
      return {
        ...guide,
        media: (guide.media ?? []).filter((m) => m.id !== refId),
        block_order: currentOrder,
      };
  }
}
