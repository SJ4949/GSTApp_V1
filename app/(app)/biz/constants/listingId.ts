// Every listing type issues the owner a permanent public ID, and they all
// share one shape: <TYPE>-IN-<5 digits>-XX. They used to be defined ad hoc per
// wizard — three generated from Formik initial values with different suffixes
// (-AM, -VK), four hardcoded and duplicated between the type step and the
// review step, where they could drift apart.

/** `HTL-IN-48213-XX` — the one format used by every listing type. */
export function makeListingId(prefix: string) {
  return `${prefix}-IN-${Math.floor(10000 + Math.random() * 89999)}-XX`;
}

/**
 * Placeholder IDs for the wizards whose ID is not yet part of form state.
 * The backend issues the real one on submit; these are shown read-only, so a
 * single source keeps the type step and the review step in agreement.
 */
export const PLACEHOLDER_LISTING_ID = {
  adventure: "ADV-IN-07231-XX",
  taxi: "DRV-IN-14726-XX",
  agent: "AGT-IN-20489-XX",
  trek: "TRK-IN-08312-XX",
} as const;
