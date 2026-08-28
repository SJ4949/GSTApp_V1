import { Alert } from "react-native";
import {
  useCreateDraftMutation,
  useSetListingImagesMutation,
  useSubmitDraftMutation,
} from "@/store/apiSlice";
import { selectCurrentToken } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { uploadImageUri } from "@/lib/uploadImage";

export type ListingPhoto = { uri: string; isCover?: boolean };

// A URI is already a hosted URL (nothing to upload) when it points at http(s).
// Local picks are file://, ph://, content:// or bare paths — those must be
// uploaded to /upload first so the stored image URLs resolve on every device.
function isRemoteUrl(uri: string): boolean {
  return /^https?:\/\//i.test(uri);
}

/**
 * Shared submit flow for every add-<listing-type> screen:
 * create onboarding draft → submit draft (creates the listing in "review")
 * → upload each locally-picked photo to /upload, then persist the ordered
 * image URLs (cover photo first).
 *
 * `photos` accepts either plain URI strings or { uri, isCover } objects.
 * Returns true on success (after the user dismisses the alert, `onDone` runs).
 */
export function useSubmitListing(listingType: string) {
  const [createDraft] = useCreateDraftMutation();
  const [submitDraft] = useSubmitDraftMutation();
  const [setListingImages] = useSetListingImagesMutation();
  const token = useAppSelector(selectCurrentToken);

  return async function submitListing(opts: {
    formData: Record<string, any>;
    photos?: (ListingPhoto | string)[];
    currentStep?: number;
    onDone?: () => void;
  }): Promise<boolean> {
    const { formData, photos = [], currentStep = 1, onDone } = opts;
    try {
      const draftRes = await createDraft({
        listingType,
        formData,
        currentStep,
      }).unwrap();
      const draftId: string = draftRes?.data?.id ?? draftRes?.id;

      const submitRes = await submitDraft(draftId).unwrap();
      const listingId: string | undefined =
        submitRes?.data?.listing?.id ?? submitRes?.data?.id;

      if (listingId) {
        const normalized: ListingPhoto[] = photos.map((p) =>
          typeof p === "string" ? { uri: p } : p
        );
        const cover = normalized.find((p) => p.isCover);
        const rest = normalized.filter((p) => !p.isCover);
        const orderedUris = [...(cover ? [cover] : []), ...rest]
          .map((p) => p.uri)
          .filter(Boolean);

        // Upload any local URIs to /upload, preserving order. A single failed
        // upload skips that one photo rather than aborting the whole listing
        // (which is already created and in review at this point).
        const imageUrls: string[] = [];
        for (const uri of orderedUris) {
          if (isRemoteUrl(uri)) {
            imageUrls.push(uri);
            continue;
          }
          if (!token) continue; // no auth token — cannot upload; skip
          try {
            imageUrls.push(await uploadImageUri(uri, token));
          } catch (uploadErr) {
            console.warn("listing photo upload failed, skipping:", uploadErr);
          }
        }

        if (imageUrls.length > 0) {
          await setListingImages({ id: listingId, images: imageUrls }).unwrap();
        }
      }

      Alert.alert(
        "Listing Submitted!",
        "Your listing is under review and will go live within 24 hours.",
        [{ text: "OK", onPress: onDone }]
      );
      return true;
    } catch (err: any) {
      Alert.alert("Submission Failed", err?.data?.message ?? "Please try again.");
      return false;
    }
  };
}
