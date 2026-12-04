import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MbmMark } from "@/components/brand/MbmMark";

export default function NotFound() {
  return (
    <div className="py-24 sm:py-32">
      <div className="mbm-wrap max-w-xl text-center flex flex-col items-center">
        <div className="w-14 h-14 rounded-2xl bg-elevated border border-rule flex items-center justify-center mb-7">
          <MbmMark size={28} />
        </div>
        <p className="mbm-m text-gold mb-3">404 · Not Found</p>
        <h1 className="mbm-display text-[36px] sm:text-[48px] text-ink">
          Page not in this archive.
        </h1>
        <p className="mt-4 text-sm sm:text-base text-ink-secondary">
          The route you requested has moved or does not exist.
        </p>
        <Link
          href="/"
          className="mt-8 mbm-btn bg-ink text-obsidian hover:bg-ink/90"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
