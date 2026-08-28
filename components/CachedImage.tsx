import { resolveImageUrl } from "@/lib/apiConfig";
import { Image } from "expo-image";
import React from "react";
import { StyleProp, ImageStyle } from "react-native";

interface CachedImageProps {
  uri?: string | null;
  style?: StyleProp<ImageStyle>;
  contentFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  fallback?: React.ReactNode;
  /** fires when the URL exists but won't load, so callers can show `fallback` */
  onError?: () => void;
}

/**
 * Thin wrapper around expo-image that enforces memory+disk caching across
 * all image displays in the app.  Falls back to `fallback` when no URI
 * is available (so emoji / initials placeholders still show).
 */
export default function CachedImage({
  uri,
  style,
  contentFit = "cover",
  fallback = null,
  onError,
}: CachedImageProps) {
  const resolved = resolveImageUrl(uri);
  if (!resolved) return <>{fallback}</>;

  return (
    <Image
      source={{ uri: resolved }}
      style={style}
      contentFit={contentFit}
      cachePolicy="memory-disk"
      transition={200}
      onError={onError}
    />
  );
}
