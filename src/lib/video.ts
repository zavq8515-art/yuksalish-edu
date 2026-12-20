/**
 * YouTube, youtu.be yoki Vimeo havolasini xavfsiz embed (iframe) manziliga aylantiradi.
 */
export function getEmbedVideoUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    // YouTube: youtube.com/watch?v=...
    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
      if (parsed.pathname.startsWith("/embed/")) return trimmed;
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/")[2];
        if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
      }
    }

    // Short YouTube: youtu.be/VIDEO_ID
    if (host === "youtu.be") {
      const id = parsed.pathname.replace("/", "").trim();
      if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
    }

    // Vimeo: vimeo.com/123456789
    if (host === "vimeo.com") {
      const id = parsed.pathname.replace("/", "").trim();
      if (/^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }

    if (host === "player.vimeo.com" || host.endsWith("mediadelivery.net")) {
      return trimmed;
    }

    return null;
  } catch {
    return null;
  }
}
