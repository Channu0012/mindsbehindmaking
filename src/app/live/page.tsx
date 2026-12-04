import { ArrowUpRight } from "lucide-react";
import { LiveFeedClient } from "@/components/live/LiveFeedClient";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Live",
  description:
    "Live stream of studio dispatches, X posts, and Substack writing from Channu Patil.",
};

export default async function LivePage() {
  const cms = await readCmsData();

  return (
    <div className="py-14 sm:py-20">
      <div className="mbm-wrap max-w-4xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-rule mb-10">
          <div>
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-gold" />
              <span className="mbm-m text-gold">Studio Stream · Live Notes</span>
            </div>
            <h1 className="mbm-display text-[40px] sm:text-[56px] text-ink">
              Live
            </h1>
            <p className="mt-4 text-base text-ink-secondary max-w-xl leading-relaxed">
              Short observations published alongside our builds — mirrored from X, Substack essays, and private studio logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={cms.channel.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mbm-btn bg-elevated border border-rule-strong text-ink hover:border-gold/70 min-h-[40px] px-4 text-xs"
            >
              <span>Follow on X</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-gold" />
            </a>
            <a
              href={cms.channel.substackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright min-h-[40px] px-4 text-xs"
            >
              <span>Substack</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <LiveFeedClient posts={cms.livePosts} />
      </div>
    </div>
  );
}
