import { ArrowUpRight, Mail } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { CopyButton } from "@/components/ui/CopyButton";
import { readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact",
  description:
    "Reach Minds Behind Making & Channu Patil for brand sponsorships, channel collaborations, or episode pitches.",
};

export default async function ContactPage() {
  const cms = await readCmsData();

  return (
    <div className="py-14 sm:py-20">
      <div className="mbm-wrap">
        <div className="pb-10 border-b border-rule mb-12">
          <p className="mbm-m text-gold mb-3">Direct Desk · {cms.channel.hostName}</p>
          <h1 className="mbm-display text-[40px] sm:text-[56px] text-ink max-w-2xl">
            Let&apos;s build something meaningful together.
          </h1>
          <p className="mt-4 text-base text-ink-secondary max-w-xl leading-relaxed">
            For YouTube sponsorships, authentic software tool integrations, episode pitches, or founder collaborations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Direct Channels Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="mbm-card rounded-2xl p-7">
              <p className="mbm-m text-ink-muted mb-3">Direct Email</p>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-recessed border border-rule flex items-center justify-center text-gold shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <a
                  href={`mailto:${cms.channel.email}`}
                  className="text-base sm:text-lg font-medium text-ink hover:text-gold transition-colors break-all"
                >
                  {cms.channel.email}
                </a>
              </div>
              <CopyButton value={cms.channel.email} label="Copy Email" copiedLabel="Email Copied" />
            </div>

            <div className="mbm-card rounded-2xl p-7 space-y-4">
              <p className="mbm-m text-ink-muted">Official Channels</p>

              <a
                href={cms.channel.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-3 border-b border-rule text-sm text-ink hover:text-gold transition-colors"
              >
                <span>YouTube ({cms.channel.youtubeHandle})</span>
                <ArrowUpRight className="w-4 h-4 text-gold" />
              </a>

              <a
                href={cms.channel.xUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-3 border-b border-rule text-sm text-ink hover:text-gold transition-colors"
              >
                <span>X ({cms.channel.xHandle})</span>
                <ArrowUpRight className="w-4 h-4 text-gold" />
              </a>

              <a
                href={cms.channel.substackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between pt-2 text-sm text-ink hover:text-gold transition-colors"
              >
                <span>{cms.channel.substackName}</span>
                <ArrowUpRight className="w-4 h-4 text-gold" />
              </a>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm fallbackEmail={cms.channel.email} />
          </div>
        </div>
      </div>
    </div>
  );
}
