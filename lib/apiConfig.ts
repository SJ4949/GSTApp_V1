import Constants from "expo-constants";

// The backend port. The Go server listens on :8080 on all interfaces.
const API_PORT = 8080;

// Fallback host used when the Expo dev-server host cannot be determined
// (e.g. a production/standalone build). Update this to your LAN IP or
// deployed hostname. During Expo development the host is derived
// automatically from the dev server the device connected to, so DHCP IP
// changes do not require editing any code.
const FALLBACK_HOST = "136.65.45.243"; // "192.168.0.101";

/**
 * Resolve the dev machine's host (IP or hostname) from Expo.
 * The device already knows this address — it's where it downloaded the JS
 * bundle from — so reusing it for API calls keeps things working even when
 * the LAN IP changes between sessions.
 */
function resolveHost(): string {
  const c = Constants as any;
  const hostUri: string | undefined =
    c.expoConfig?.hostUri ??
    c.expoGoConfig?.debuggerHost ??
    c.manifest2?.extra?.expoClient?.hostUri ??
    c.manifest?.debuggerHost ??
    c.manifest?.hostUri;

  if (hostUri) {
    // hostUri looks like "192.168.0.100:8081" — strip the Metro port.
    const host = hostUri.split(":")[0]?.trim();
    if (host) return host;
  }
  return FALLBACK_HOST;
}

// Production/standalone builds set EXPO_PUBLIC_API_URL to the full public
// origin of the deployed backend, e.g. "https://your-app.duckdns.org".
// When present it wins outright (correct scheme, no :8080). When absent we
// fall back to the Expo dev-server LAN host on :8080 for local development.
const PROD_ORIGIN = (process.env.EXPO_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

export const API_HOST = resolveHost();
export const API_ORIGIN = PROD_ORIGIN || `http://${API_HOST}:${API_PORT}`;
export const API_BASE_URL = `${API_ORIGIN}/api/v1`;
export const UPLOADS_BASE_URL = `${API_ORIGIN}/uploads`;

/**
 * Resolves any image URL string (relative path, localhost URL, internal/stale IP URL)
 * into a fully qualified URL pointing to the active API server (API_ORIGIN).
 */
export function resolveImageUrl(uri?: string | null): string | undefined {
  if (!uri) return undefined;
  const trimmed = uri.trim();
  if (!trimmed) return undefined;

  // Local data, file, blob, or asset URIs stay untouched
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("file:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("ph:")
  ) {
    return trimmed;
  }

  // Relative URL (e.g. "/uploads/seed/foo.jpg")
  if (trimmed.startsWith("/")) {
    return `${API_ORIGIN}${trimmed}`;
  }

  // Absolute http(s) URL
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    // If the URL contains "/uploads/", extract path starting from "/uploads/"
    // and rewrite origin to API_ORIGIN so server image assets resolve to the connected backend.
    const uploadsIdx = trimmed.indexOf("/uploads/");
    if (uploadsIdx !== -1) {
      const relPath = trimmed.slice(uploadsIdx);
      return `${API_ORIGIN}${relPath}`;
    }
  }

  return trimmed;
}

