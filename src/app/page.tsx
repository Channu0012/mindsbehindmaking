import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Layers, Radio, Sparkles } from "lucide-react";
import { MbmMark } from "@/components/brand/MbmMark";
import { RevealBlock } from "@/components/ui/MotionPrimitives";
import { ThumbnailImage } from "@/components/ui/ThumbnailImage";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cms = await readCmsData();
  const featuredEpisodes = cms.episodes.slice(0, 3);
  const featuredPlaybooks = cms.prompts.slice(0, 3);
  const featuredPartners = cms.partners.slice(0, 4);

  return (
    <div className="relative">
      {/* Subtle obsidian drafting background in top fold */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] mbm-draft-grid opacity-55" />

      {/* 1. Channel Identity & Official Banner */}
      <section className="relative pt-14 sm:pt-20 pb-16 sm:pb-24">
        <div className="mbm-wrap">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-3 rounded-full border border-rule bg-elevated/90 px-4 py-2 mb-7">
              <MbmMark size={18} />
              <span className="mbm-m text-ink-secondary">
                {cms.channel.youtubeHandle} · {cms.channel.hostName}
              </span>
            </div>

            <h1 className="mbm-display text-[42px] sm:text-[62px] lg:text-[74px] text-ink max-w-3xl">
              {cms.channel.heroHeadline}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl">
              {cms.channel.heroSubline}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/episodes"
                className="mbm-btn bg-ink text-obsidian hover:bg-ink/90"
              >
                <span>Explore Episodes</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/prompts"
                className="mbm-btn bg-elevated border border-rule-strong text-ink hover:border-gold/70"
              >
                <span>Build Prompts</span>
              </Link>
              <a
                href={cms.channel.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mbm-btn bg-transparent border border-rule text-ink-secondary hover:text-ink hover:border-rule-strong"
              >
                <span>YouTube Channel</span>
                <ArrowUpRight className="w-4 h-4 text-gold mbm-arr" />
              </a>
            </div>
          </div>

          {/* Official YouTube Channel Banner blended seamlessly into Obsidian canvas */}
          <RevealBlock delay={0.08} className="mt-12 sm:mt-16">
            <div className="relative overflow-hidden rounded-2xl border border-rule bg-bg">
              <Image
                src="/brand/channel-banner.jpg"
                alt="Minds Behind Making — Powered by Channu Patil"
                width={1536}
                height={864}
                priority
                className="w-full h-auto max-h-[420px] object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/20"
              />
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* 2. Latest Episodes (Thumbnail-first catalog) */}
      <section className="py-16 sm:py-20 border-t border-rule">
        <div className="mbm-wrap">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="mbm-m text-gold mb-2">Channel Index</p>
              <h2 className="mbm-display text-[32px] sm:text-[42px] text-ink">
                Latest Episodes
              </h2>
            </div>
            <Link
              href="/episodes"
              className="inline-flex items-center gap-2 text-sm text-ink-secondary hover:text-ink transition-colors"
            >
              <span>All episodes ({cms.episodes.length})</span>
              <ArrowRight className="w-4 h-4 text-gold" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredEpisodes.map((episode) => (
              <Link
                key={episode.id}
                href={`/episodes/${episode.slug}`}
                className="group mbm-card mbm-card-hover rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-deep border-b border-rule">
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
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-lg font-medium tracking-tight text-ink group-hover:text-gold transition-colors line-clamp-2">
                    {episode.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed line-clamp-2">
                    {episode.summary}
                  </p>
                  <div className="mt-5 pt-4 border-t border-rule flex items-center justify-between">
                    <span className="mbm-m text-ink-muted">{episode.publishedAt}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-gold">
                      <span>View Notes</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Studio Pillars: Prompts, Live & Partners */}
      <section className="py-16 sm:py-20 border-t border-rule bg-elevated/40">
        <div className="mbm-wrap">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/prompts"
              className="group mbm-card mbm-card-hover rounded-2xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-recessed border border-rule flex items-center justify-center text-gold mb-6">
                  <Sparkles className="w-4 h-4" />
                </div>
                <p className="mbm-m text-ink-muted mb-2">
                  Playbooks ({featuredPlaybooks.length})
                </p>
                <h3 className="text-xl font-medium text-ink">Step-by-Step Prompts</h3>
                <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
                  Exact build prompts mapped to each episode thumbnail, broken into numbered copyable steps with tool links.
                </p>
              </div>
              <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-gold">
                <span>Open Prompt Library</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/live"
              className="group mbm-card mbm-card-hover rounded-2xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-recessed border border-rule flex items-center justify-center text-gold mb-6">
                  <Radio className="w-4 h-4" />
                </div>
                <p className="mbm-m text-ink-muted mb-2">
                  Feed ({cms.livePosts.length} Dispatches)
                </p>
                <h3 className="text-xl font-medium text-ink">Live X & Substack Log</h3>
                <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
                  Daily studio writing, architecture thoughts from X, and longer-form Substack dispatches in one quiet stream.
                </p>
              </div>
              <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-gold">
                <span>Read Live Feed</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/partners"
              className="group mbm-card mbm-card-hover rounded-2xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-recessed border border-rule flex items-center justify-center text-gold mb-6">
                  <Layers className="w-4 h-4" />
                </div>
                <p className="mbm-m text-ink-muted mb-2">
                  Ecosystem ({cms.partners.length} Partners)
                </p>
                <h3 className="text-xl font-medium text-ink">Brand Partners</h3>
                <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
                  Companies and software platforms featured inside Minds Behind Making builds and channel episodes.
                </p>
              </div>
              <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-gold">
                <span>Explore Partners</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Compact Brand Seal + Partners Strip */}
      <section className="py-16 sm:py-20 border-t border-rule">
        <div className="mbm-wrap">
          <div className="mbm-card rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex items-start sm:items-center gap-5">
              <div className="w-16 h-16 shrink-0 overflow-hidden rounded-2xl border border-rule bg-bg">
                <Image
                  src="/brand/mbm-logo.jpg"
                  alt="Minds Behind Making Official Logo"
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="mbm-m text-gold mb-1.5">Direct Collaboration</p>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-ink">
                  Build, sponsor, or pitch a story.
                </h2>
                <p className="mt-1.5 text-sm text-ink-secondary max-w-xl">
                  Currently partnered across {featuredPartners.map((p) => p.name).join(" · ")}.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
