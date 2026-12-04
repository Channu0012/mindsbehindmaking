import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Partners",
  description:
    "Brand partners, infrastructure platforms, and creative allies aligned with Minds Behind Making.",
};

export default async function PartnersPage() {
  const cms = await readCmsData();

  return (
    <div className="py-14 sm:py-20">
      <div className="mbm-wrap">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-rule">
          <div>
            <p className="mbm-m text-gold mb-3">Ecosystem & Brand Partners</p>
            <h1 className="mbm-display text-[40px] sm:text-[56px] text-ink">
              Partners
            </h1>
            <p className="mt-4 text-base text-ink-secondary max-w-2xl leading-relaxed">
              The software teams, developer tools, and companies whose craft aligns with the builds shown on Minds Behind Making.
            </p>
          </div>

          <Link
            href="/contact"
            className="mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright shrink-0"
          >
            <span>Become a Partner</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {cms.partners.map((partner) => (
            <article
              key={partner.id}
              className="group mbm-card mbm-card-hover rounded-2xl p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-7">
                  {/* Architectural Logo / Monogram Plate */}
                  <div className="w-14 h-14 rounded-2xl bg-deep border border-rule-strong flex items-center justify-center overflow-hidden shrink-0">
                    {partner.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={partner.logoUrl}
                        alt={`${partner.name} logo`}
                        className="w-9 h-9 object-contain"
                      />
                    ) : (
                      <span className="font-mono text-xl font-semibold text-ink tracking-tight">
                        {partner.monogram || partner.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <span className="mbm-m px-3 py-1 rounded-full bg-recessed border border-rule text-ink-secondary">
                    {partner.category}
                  </span>
                </div>

                <h2 className="text-2xl font-medium tracking-tight text-ink">
                  {partner.name}
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
                  {partner.description}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-rule flex items-center justify-between">
                <span className="mbm-m text-ink-muted">Official Partner</span>
                <a
                  href={partner.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gold hover:text-gold-bright transition-colors"
                >
                  <span>Visit Website</span>
                  <ArrowUpRight className="w-4 h-4 mbm-arr" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
