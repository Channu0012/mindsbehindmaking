"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { MbmMark } from "@/components/brand/MbmMark";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/episodes", label: "Episodes" },
  { href: "/prompts", label: "Prompts" },
  { href: "/live", label: "Live" },
  { href: "/partners", label: "Partners" },
  { href: "/contact", label: "Contact" },
];

interface SiteHeaderProps {
  subscribeUrl: string;
}

export function SiteHeader({ subscribeUrl }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-rule/80 bg-bg/85 backdrop-blur-xl">
      <div className="mbm-wrap h-[72px] flex items-center justify-between gap-4">
        {/* Left: Pure brand mark only (no wordmark text beside logo) */}
        <Link
          href="/"
          aria-label="Minds Behind Making — Home"
          className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-transparent hover:border-rule transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <MbmMark size={30} />
        </Link>

        {/* Center: Primary navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-rule bg-elevated/85 p-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-ink text-obsidian"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Channel Subscribe CTA + mobile menu toggle */}
        <div className="flex items-center gap-2">
          <a
            href={subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-gold text-obsidian text-[13px] font-semibold transition-transform duration-150 active:scale-[0.97] hover:bg-gold-bright"
          >
            <span>Subscribe</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-rule bg-elevated text-ink hover:border-rule-strong transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-rule bg-bg px-5 py-6">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between min-h-[46px] px-4 rounded-xl text-[15px] font-medium border transition-colors ${
                    active
                      ? "bg-elevated border-gold/50 text-ink"
                      : "bg-transparent border-rule/70 text-ink-secondary hover:text-ink"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-gold" />}
                </Link>
              );
            })}

            <a
              href={subscribeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-gold text-obsidian text-[14px] font-semibold"
            >
              <span>Subscribe on YouTube</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
