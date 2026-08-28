import * as ImageManipulator from "expo-image-manipulator";
import { API_BASE_URL, resolveImageUrl } from "@/lib/apiConfig";

/**
 * Compress a local image URI to max 1200px wide / 80% JPEG, upload it to the
 * backend's /upload endpoint, and return the public URL.
 *
 * Throws on network/server failure (so callers can keep the item queued and
 * retry when connectivity returns). Works with any local URI — camera capture
 * or gallery pick.
 */
export async function uploadImageUri(uri: string, token: string): Promise<string> {
  let fileUri = uri;
  try {
    const compressed = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1200 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    );
    fileUri = compressed.uri;
  } catch {
    // If manipulation fails, upload the original.
  }

  const formData = new FormData();
  formData.append("file", { uri: fileUri, name: "upload.jpg", type: "image/jpeg" } as any);

  const res = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error(`upload failed: ${res.status}`);

  const json = await res.json();
  const url = json?.data?.url as string | undefined;
  if (!url) throw new Error("upload returned no url");
  return resolveImageUrl(url) ?? url;
}
