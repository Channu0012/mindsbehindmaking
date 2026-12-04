import Link from "next/link";
import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { ThumbnailImage } from "@/components/ui/ThumbnailImage";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Prompts",
  description:
    "Video-matched step-by-step build prompts, concise copyable instructions, and exact apps used in each Minds Behind Making build.",
};

export default async function PromptsPage() {
  const cms = await readCmsData();

  return (
    <div className="py-14 sm:py-20">
      <div className="mbm-wrap">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-rule">
          <div>
            <p className="mbm-m text-gold mb-3">Build Playbooks</p>
            <h1 className="mbm-display text-[40px] sm:text-[56px] text-ink">
              Step-by-Step Prompts
            </h1>
            <p className="mt-4 text-base text-ink-secondary max-w-2xl leading-relaxed">
              Match any episode by its exact video thumbnail. Click inside to follow short sequential prompts in order and open the exact websites or apps used at each step.
            </p>
          </div>
          <Link
            href="/episodes"
            className="mbm-btn bg-elevated border border-rule-strong text-ink hover:border-gold/70 shrink-0"
          >
            <span>Browse Episodes</span>
            <ArrowRight className="w-4 h-4 text-gold" />
          </Link>
        </div>

        {/* Thumbnails linked cleanly to each Prompt Playbook */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {cms.prompts.map((playbook) => (
            <article
              key={playbook.id}
              className="group mbm-card mbm-card-hover rounded-2xl overflow-hidden flex flex-col"
            >
              <Link
                href={`/prompts/${playbook.slug}`}
                className="relative aspect-video w-full overflow-hidden bg-deep border-b border-rule block"
              >
                <ThumbnailImage
                  src={playbook.thumbnailUrl}
                  alt={playbook.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="mbm-m px-2.5 py-1 rounded-full bg-bg/90 border border-rule text-gold">
                    Playbook {playbook.number}
                  </span>
                  <span className="mbm-m px-2.5 py-1 rounded-full bg-bg/90 border border-rule text-ink">
                    {playbook.steps.length} Steps
                  </span>
                </div>
              </Link>

              <div className="p-6 flex-1 flex flex-col">
                <p className="mbm-m text-ink-muted mb-2">{playbook.subtitle}</p>
                <Link href={`/prompts/${playbook.slug}`}>
                  <h2 className="text-lg font-medium tracking-tight text-ink group-hover:text-gold transition-colors">
                    {playbook.title}
                  </h2>
                </Link>

                <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed line-clamp-3">
                  {playbook.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {playbook.stack.slice(0, 4).map((tool) => (
                    <span
                      key={tool}
                      className="inline-flex items-center gap-1 mbm-m text-[10px] px-2.5 py-1 rounded-full bg-recessed border border-rule text-ink-secondary"
                    >
                      <Layers className="w-2.5 h-2.5 text-gold" />
                      {tool}
                    </span>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-rule flex items-center justify-between gap-3">
                  <Link
                    href={`/prompts/${playbook.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:text-gold-bright transition-colors"
                  >
                    <span>Open Steps ({playbook.steps.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href={playbook.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-ink-secondary hover:text-ink transition-colors"
                  >
                    <span>Video</span>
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
