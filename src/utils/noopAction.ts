export type UnimplementedActionKey =
  | 'avatar'
  | 'notifications'
  | 'voiceSearch'
  | 'searchFilter'
  | 'allGuides'
  | 'emergency'
  | 'offices'
  | 'gazettesLibrary'
  | 'faq'
  | 'feedback'
  | 'serviceDetail';

/**
 * Centralized no-op press handler for Stage 1 controls without a designed
 * destination screen. Preserves tactile and accessibility feedback without
 * inventing unapproved navigation targets or requesting runtime permissions.
 */
export function handleUnimplementedAction(_action: UnimplementedActionKey): void {
  // TODO(stage-2): Implement destination screen or native action once designed.
}
