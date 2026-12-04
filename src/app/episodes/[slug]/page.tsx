import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { ThumbnailImage } from "@/components/ui/ThumbnailImage";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export default async function EpisodeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cms = await readCmsData();
  const episode = cms.episodes.find((ep) => ep.slug === slug);

  if (!episode) {
    notFound();
  }

  const matchingPlaybook = cms.prompts.find(
    (prm) => prm.episodeSlug === episode.slug || prm.youtubeUrl === episode.youtubeUrl,
  );

  return (
    <div className="py-12 sm:py-18">
      <div className="mbm-wrap max-w-5xl">
        <Link
          href="/episodes"
          className="inline-flex items-center gap-2 text-sm text-ink-secondary hover:text-ink transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Episodes</span>
        </Link>

        {/* Header metadata */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="mbm-m px-3 py-1 rounded-full bg-gold-soft border border-gold/40 text-gold">
            {episode.season} · Episode {episode.number}
          </span>
          <span className="mbm-m text-ink-muted">{episode.publishedAt}</span>
          <span className="mbm-m text-ink-muted">Duration: {episode.duration}</span>
        </div>

        <h1 className="mbm-display text-[34px] sm:text-[48px] text-ink leading-[1.03]">
          {episode.title}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-3xl">
          {episode.summary}
        </p>

        {/* Clickable YouTube Thumbnail Poster (never embeds player on site) */}
        <a
          href={episode.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-9 block relative aspect-video w-full overflow-hidden rounded-2xl border border-rule bg-deep"
        >
          <ThumbnailImage
            src={episode.thumbnailUrl}
            alt={episode.title}
            priority
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/85 via-bg/10 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-wrap items-center justify-between gap-4">
            <span className="mbm-m text-ink-secondary">
              Opens externally on YouTube
            </span>
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold text-obsidian text-xs sm:text-sm font-semibold shadow-lg transition-transform duration-150 group-hover:bg-gold-bright">
              <span>Watch Video on YouTube</span>
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </a>

        {/* Primary Action Bar */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={episode.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright"
          >
            <span>Watch on YouTube</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          {matchingPlaybook && (
            <Link
              href={`/prompts/${matchingPlaybook.slug}`}
              className="mbm-btn bg-elevated border border-rule-strong text-ink hover:border-gold/70"
            >
              <Sparkles className="w-4 h-4 text-gold" />
              <span>View Step-by-Step Build Prompts</span>
            </Link>
          )}
        </div>

        {/* About this Episode */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 border-t border-rule">
          <div className="lg:col-span-7">
            <p className="mbm-m text-gold mb-3">About This Video</p>
            <p className="text-base text-ink-secondary leading-[1.75] whitespace-pre-line">
              {episode.description}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="mbm-card rounded-2xl p-6">
              <p className="mbm-m text-ink-muted mb-4">Key Takeaways</p>
              <ul className="space-y-3.5">
                {episode.takeaways.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-ink-secondary">
                    <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>

              {episode.tags.length > 0 && (
                <div className="mt-6 pt-5 border-t border-rule flex flex-wrap gap-2">
                  {episode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="mbm-m text-[10px] px-2.5 py-1 rounded-full bg-recessed border border-rule text-ink-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
