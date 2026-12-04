import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { ThumbnailImage } from "@/components/ui/ThumbnailImage";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export default async function PromptDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cms = await readCmsData();
  const playbook = cms.prompts.find((p) => p.slug === slug);

  if (!playbook) {
    notFound();
  }

  return (
    <div className="py-12 sm:py-18">
      <div className="mbm-wrap max-w-5xl">
        <Link
          href="/prompts"
          className="inline-flex items-center gap-2 text-sm text-ink-secondary hover:text-ink transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Build Prompts</span>
        </Link>

        {/* Reference Video Thumbnail Header Card */}
        <div className="mbm-card rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-5">
            <a
              href={playbook.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block relative aspect-video overflow-hidden rounded-xl border border-rule bg-deep"
            >
              <ThumbnailImage
                src={playbook.thumbnailUrl}
                alt={playbook.title}
                priority
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-bg/90 border border-rule text-[11px] font-medium text-ink">
                <span>YouTube</span>
                <ArrowUpRight className="w-3 h-3 text-gold" />
              </span>
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="mbm-m px-3 py-1 rounded-full bg-gold-soft border border-gold/40 text-gold">
                Playbook {playbook.number} · {playbook.steps.length} Steps
              </span>
              <span className="mbm-m text-ink-muted">{playbook.publishedAt}</span>
            </div>

            <h1 className="mbm-display text-[30px] sm:text-[40px] text-ink">
              {playbook.title}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed">
              {playbook.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={playbook.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright min-h-[40px] px-4 text-xs"
              >
                <span>Watch Reference Video</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              {playbook.episodeSlug && (
                <Link
                  href={`/episodes/${playbook.episodeSlug}`}
                  className="mbm-btn bg-recessed border border-rule-strong text-ink hover:border-gold/60 min-h-[40px] px-4 text-xs"
                >
                  <span>Read Episode Notes</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Ordered Sequential Prompts */}
        <div className="mt-12 space-y-6">
          <div className="flex items-center justify-between border-b border-rule pb-4">
            <h2 className="text-lg font-medium text-ink">
              Run These Steps In Order
            </h2>
            <span className="mbm-m text-ink-muted">Click Copy on any step</span>
          </div>

          {playbook.steps.map((step, index) => (
            <section
              key={step.id || `${playbook.id}-step-${index}`}
              className="mbm-card rounded-2xl p-6 sm:p-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-rule">
                <div className="flex items-center gap-3.5">
                  <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-gold-soft border border-gold/40 mbm-m text-gold">
                    Step {String(step.stepNumber || index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-lg font-medium text-ink">{step.title}</h3>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={step.toolUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-deep border border-rule hover:border-gold/60 text-xs font-medium text-ink-secondary hover:text-ink transition-colors"
                  >
                    <span>Use: {step.toolName}</span>
                    <ExternalLink className="w-3 h-3 text-gold" />
                  </a>

                  <CopyButton
                    value={step.prompt}
                    label={`Copy Step ${String(step.stepNumber || index + 1).padStart(2, "0")}`}
                  />
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-recessed border border-rule p-4 sm:p-5">
                <pre className="whitespace-pre-wrap font-mono text-[13px] sm:text-sm leading-relaxed text-ink">
                  {step.prompt}
                </pre>
              </div>

              {step.note && (
                <p className="mt-4 text-xs sm:text-sm text-ink-secondary">
                  <span className="mbm-m text-gold mr-2">Studio Note</span>
                  {step.note}
                </p>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
