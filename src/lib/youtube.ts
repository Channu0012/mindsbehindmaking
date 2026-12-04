const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts a canonical 11-character YouTube video ID from standard watch,
 * share (youtu.be), shorts, live, or embed URLs. Returns empty string if none.
 */
export function extractYouTubeVideoId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";

  if (YOUTUBE_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const candidate = url.pathname.split("/").filter(Boolean)[0] ?? "";
      return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : "";
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const vParam = url.searchParams.get("v");
      if (vParam && YOUTUBE_ID_PATTERN.test(vParam)) {
        return vParam;
      }

      const parts = url.pathname.split("/").filter(Boolean);
      if (
        parts.length >= 2 &&
        ["shorts", "embed", "live", "v"].includes(parts[0]) &&
        YOUTUBE_ID_PATTERN.test(parts[1])
      ) {
        return parts[1];
      }
    }
  } catch {
    return "";
  }

  return "";
}

/**
 * Resolves a YouTube thumbnail URL from a URL or ID, preserving custom/local thumbnails
 * when no YouTube video ID exists.
 */
export function resolveYouTubeThumbnail(
  youtubeUrlOrId: string,
  fallbackThumbnail = "/brand/channel-banner.jpg",
  quality: "maxresdefault" | "hqdefault" = "maxresdefault",
): string {
  const videoId = extractYouTubeVideoId(youtubeUrlOrId);
  if (!videoId) {
    return fallbackThumbnail;
  }
  return `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Allows relative paths (e.g. /episodes/foo) or http/https URLs; blocks javascript: or data: URIs.
 */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(url: string, fallback = "https://www.youtube.com/@mindsbehindmaking"): string {
  const trimmed = url.trim();
  return isSafeUrl(trimmed) ? trimmed : fallback;
}
