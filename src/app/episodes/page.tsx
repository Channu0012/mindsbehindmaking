import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ThumbnailImage } from "@/components/ui/ThumbnailImage";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Episodes",
  description: "Browse YouTube episodes with build summaries, takeaways, and direct watch links.",
};

export default async function EpisodesPage() {
  const cms = await readCmsData();

  return (
    <div className="py-14 sm:py-20">
      <div className="mbm-wrap">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-rule">
          <div>
            <p className="mbm-m text-gold mb-3">
              YouTube Index · {cms.channel.youtubeHandle}
            </p>
            <h1 className="mbm-display text-[40px] sm:text-[56px] text-ink">
              Episodes
            </h1>
            <p className="mt-4 text-base text-ink-secondary max-w-xl leading-relaxed">
              Every release appears as a crisp thumbnail and architectural summary. Select an episode to read about what was built, then jump directly to YouTube to watch.
            </p>
          </div>
          <a
            href={cms.channel.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mbm-btn bg-elevated border border-rule-strong text-ink hover:border-gold/70 shrink-0"
          >
            <span>Open Channel on YouTube</span>
            <ArrowUpRight className="w-4 h-4 text-gold mbm-arr" />
          </a>
        </div>

        {/* Episode Thumbnails Grid (strictly thumbnail-only — no video embeds on site) */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {cms.episodes.map((episode) => (
            <article
              key={episode.id}
              className="group mbm-card mbm-card-hover rounded-2xl overflow-hidden flex flex-col"
            >
              <Link
                href={`/episodes/${episode.slug}`}
                className="relative aspect-video w-full overflow-hidden bg-deep border-b border-rule block"
              >
                <ThumbnailImage
                  src={episode.thumbnailUrl}
                  alt={episode.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="mbm-m px-2.5 py-1 rounded-full bg-bg/90 border border-rule text-ink">
                    {episode.season} · EP {episode.number}
                  </span>
                  <span className="mbm-m px-2.5 py-1 rounded-full bg-bg/90 border border-rule text-ink-secondary">
                    {episode.duration}
                  </span>
                </div>
              </Link>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {episode.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="mbm-m text-[10px] px-2.5 py-0.5 rounded-full bg-recessed border border-rule text-ink-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <Link href={`/episodes/${episode.slug}`}>
                  <h2 className="text-lg font-medium tracking-tight text-ink group-hover:text-gold transition-colors leading-snug">
                    {episode.title}
                  </h2>
                </Link>

                <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed line-clamp-3">
                  {episode.summary}
                </p>

                <div className="mt-6 pt-4 border-t border-rule flex items-center justify-between gap-3">
                  <Link
                    href={`/episodes/${episode.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:text-gold transition-colors"
                  >
                    <span>About Video</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href={episode.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-gold hover:text-gold-bright transition-colors"
                  >
                    <span>Watch on YouTube</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
