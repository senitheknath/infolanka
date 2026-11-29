import { strings, type AppStrings } from './strings';

/**
 * Returns localized UI copy.
 * Stage 1 returns the single English strings dictionary regardless of selectedLanguage;
 * Stage 2+ can look up locale dictionaries here without changing components or screens.
 */
export function useStrings(): AppStrings {
  return strings;
}
