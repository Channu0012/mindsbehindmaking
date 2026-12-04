import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getStorageStatus,
  normalizeCmsData,
  readCmsData,
  ReadOnlyStorageError,
  writeCmsData,
} from "@/lib/cms-store";
import { extractYouTubeVideoId, resolveYouTubeThumbnail, sanitizeExternalUrl, slugify } from "@/lib/youtube";
import type { CmsData } from "@/types/cms";

export const dynamic = "force-dynamic";

function sanitizeCmsPayload(raw: Partial<CmsData>): CmsData {
  const normalized = normalizeCmsData(raw);

  return {
    ...normalized,
    channel: {
      ...normalized.channel,
      youtubeUrl: sanitizeExternalUrl(normalized.channel.youtubeUrl),
      subscribeUrl: sanitizeExternalUrl(normalized.channel.subscribeUrl),
      xUrl: sanitizeExternalUrl(normalized.channel.xUrl, "https://x.com"),
      substackUrl: sanitizeExternalUrl(normalized.channel.substackUrl, "https://substack.com"),
    },
    episodes: normalized.episodes.map((ep, idx) => {
      const youtubeUrl = sanitizeExternalUrl(ep.youtubeUrl, normalized.channel.youtubeUrl);
      const videoId = extractYouTubeVideoId(youtubeUrl) || ep.videoId || "";
      const thumbnailUrl = ep.thumbnailUrl?.trim()
        ? ep.thumbnailUrl.trim()
        : resolveYouTubeThumbnail(videoId, "/brand/channel-banner.jpg");

      return {
        ...ep,
        id: ep.id || `ep-${Date.now()}-${idx}`,
        slug: slugify(ep.slug || ep.title) || `episode-${idx + 1}`,
        youtubeUrl,
        videoId,
        thumbnailUrl,
        takeaways: Array.isArray(ep.takeaways) ? ep.takeaways.filter(Boolean) : [],
        tags: Array.isArray(ep.tags) ? ep.tags.filter(Boolean) : [],
      };
    }),
    prompts: normalized.prompts.map((prm, idx) => {
      const youtubeUrl = sanitizeExternalUrl(prm.youtubeUrl, normalized.channel.youtubeUrl);
      const linkedEpisode = normalized.episodes.find((ep) => ep.slug === prm.episodeSlug);
      const fallbackThumb = linkedEpisode?.thumbnailUrl || "/brand/channel-banner.jpg";
      const thumbnailUrl = prm.thumbnailUrl?.trim()
        ? prm.thumbnailUrl.trim()
        : resolveYouTubeThumbnail(youtubeUrl, fallbackThumb);

      return {
        ...prm,
        id: prm.id || `prm-${Date.now()}-${idx}`,
        slug: slugify(prm.slug || prm.title) || `playbook-${idx + 1}`,
        youtubeUrl,
        thumbnailUrl,
        stack: Array.isArray(prm.stack) ? prm.stack.filter(Boolean) : [],
        steps: Array.isArray(prm.steps)
          ? prm.steps.map((step, sIdx) => ({
              ...step,
              id: step.id || `step-${Date.now()}-${sIdx}`,
              stepNumber: sIdx + 1,
              toolUrl: sanitizeExternalUrl(step.toolUrl, "https://www.youtube.com"),
            }))
          : [],
      };
    }),
    livePosts: normalized.livePosts.map((post, idx) => ({
      ...post,
      id: post.id || `live-${Date.now()}-${idx}`,
      url: post.url?.trim() ? sanitizeExternalUrl(post.url) : undefined,
    })),
    partners: normalized.partners.map((partner, idx) => ({
      ...partner,
      id: partner.id || `prt-${Date.now()}-${idx}`,
      websiteUrl: sanitizeExternalUrl(partner.websiteUrl, "https://mindsbehindmaking.com"),
      monogram: (partner.monogram || partner.name.slice(0, 1) || "P").slice(0, 2).toUpperCase(),
    })),
  };
}

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await readCmsData();
  return NextResponse.json({
    data,
    storage: getStorageStatus(),
  });
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<CmsData>;
    const sanitized = sanitizeCmsPayload(body);
    const saved = await writeCmsData(sanitized);

    revalidatePath("/", "layout");

    return NextResponse.json({
      ok: true,
      data: saved,
      storage: getStorageStatus(),
    });
  } catch (error) {
    if (error instanceof ReadOnlyStorageError) {
      return NextResponse.json(
        { error: error.message, readOnly: true },
        { status: 503 },
      );
    }

    console.error("[api/admin/cms] Save error:", error);
    return NextResponse.json({ error: "Failed to save CMS update." }, { status: 500 });
  }
}
