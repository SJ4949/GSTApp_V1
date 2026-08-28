import { API_BASE_URL, resolveImageUrl } from "@/lib/apiConfig";
import { selectCurrentToken } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Linking } from "react-native";

const BASE_URL = API_BASE_URL;

export interface UseImageUploadResult {
  pickAndUpload: () => Promise<string | null>;
  uploading: boolean;
}

/**
 * Picks an image, compresses it to 1200px wide / 80% JPEG, uploads to /upload
 * and returns the public URL — or null if the user cancelled.
 *
 * Every failure is reported to the user. This used to swallow them all
 * (`if (!res.ok) return null; catch { return null }`) with callers that only
 * handled the success branch, so a rejected upload looked like a dead button.
 */
export function useImageUpload(): UseImageUploadResult {
  const [uploading, setUploading] = useState(false);
  const token = useAppSelector(selectCurrentToken);

  async function pickAndUpload(): Promise<string | null> {
    // Photo-library access has to be requested explicitly; without this the
    // picker just returns "cancelled" and the tap appears to do nothing.
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Photo access needed",
        "Allow photo access to upload an image.",
        perm.canAskAgain
          ? [{ text: "OK" }]
          : [
              { text: "Not now", style: "cancel" },
              { text: "Open settings", onPress: () => Linking.openSettings() },
            ],
      );
      return null;
    }

    let asset: ImagePicker.ImagePickerAsset;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: false,
        quality: 1,
      });
      if (result.canceled || result.assets.length === 0) return null;
      asset = result.assets[0];
    } catch (err: any) {
      Alert.alert("Could not open photos", err?.message ?? "Please try again.");
      return null;
    }

    setUploading(true);
    try {
      const compressed = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 1200 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
      );

      const formData = new FormData();
      formData.append("file", {
        uri: compressed.uri,
        name: "upload.jpg",
        type: "image/jpeg",
      } as any);

      const res = await fetch(`${BASE_URL}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        // The API replies { success:false, error:"…" } — show that reason
        // rather than failing mutely.
        let reason = `Upload failed (${res.status})`;
        try {
          const body = await res.json();
          if (body?.error) reason = body.error;
          else if (body?.message) reason = body.message;
        } catch {}
        Alert.alert("Upload failed", reason);
        return null;
      }

      const json = await res.json();
      const url = (json?.data?.url as string) ?? null;
      if (!url) Alert.alert("Upload failed", "The server did not return an image URL.");
      return url ? (resolveImageUrl(url) ?? url) : null;
    } catch (err: any) {
      Alert.alert(
        "Upload failed",
        err?.message
          ? `${err.message}\n\nCheck that the server at ${BASE_URL} is reachable.`
          : "Please check your connection and try again.",
      );
      return null;
    } finally {
      setUploading(false);
    }
  }

  return { pickAndUpload, uploading };
}
