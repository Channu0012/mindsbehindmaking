import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MbmMark } from "@/components/brand/MbmMark";
import type { ChannelSettings } from "@/types/cms";

interface SiteFooterProps {
  channel: ChannelSettings;
}

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/episodes", label: "Episodes" },
  { href: "/prompts", label: "Prompts" },
  { href: "/live", label: "Live" },
  { href: "/partners", label: "Partners" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter({ channel }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-rule bg-deep mt-24">
      <div className="mbm-wrap py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-rule">
          <div className="md:col-span-5 flex flex-col items-start gap-5">
            <Link
              href="/"
              aria-label="Minds Behind Making"
              className="inline-flex items-center gap-3 group"
            >
              <MbmMark size={30} />
            </Link>
            <p className="text-sm leading-relaxed text-ink-secondary max-w-sm">
              Where curious minds turn ideas into shipped software. Powered by{" "}
              <span className="text-ink font-medium">{channel.hostName}</span>.
            </p>
            <a
              href={channel.subscribeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mbm-btn bg-elevated border border-rule-strong text-ink hover:border-gold/60 text-[13px] min-h-[40px] px-5"
            >
              <span>Subscribe on YouTube</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-gold mbm-arr" />
            </a>
          </div>

          <div className="md:col-span-4">
            <p className="mbm-m text-ink-muted mb-4">Index</p>
            <ul className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm">
              {FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-secondary hover:text-ink transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="mbm-m text-ink-muted mb-4">Dispatches</p>
            <ul className="flex flex-col gap-3 text-sm">
              <li>
                <a
                  href={channel.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-ink transition-colors"
                >
                  <span>YouTube ({channel.youtubeHandle})</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
                </a>
              </li>
              <li>
                <a
                  href={channel.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-ink transition-colors"
                >
                  <span>X ({channel.xHandle})</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
                </a>
              </li>
              <li>
                <a
                  href={channel.substackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-ink transition-colors"
                >
                  <span>Substack Notes</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${channel.email}`}
                  className="text-ink-secondary hover:text-gold transition-colors"
                >
                  {channel.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="mbm-m text-ink-muted">
            © {year} {channel.channelName}
          </p>
          <p className="mbm-m text-ink-muted">{channel.location}</p>
        </div>
      </div>
    </footer>
  );
}
