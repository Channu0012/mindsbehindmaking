import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { MotionConfig } from "motion/react";
import "./globals.css";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { readCmsData } from "@/lib/cms-store";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Minds Behind Making · Powered by Channu Patil",
    template: "%s · Minds Behind Making",
  },
  description:
    "Official studio showcase, YouTube episode notes, step-by-step build prompts, live dispatches, and brand partners — powered by Channu Patil.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cms = await readCmsData();

  return (
    <html
      lang="en"
      className={`${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-bg text-ink">
        <MotionConfig reducedMotion="user">
          <SiteHeader subscribeUrl={cms.channel.subscribeUrl} />
          <main className="flex-1">{children}</main>
          <SiteFooter channel={cms.channel} />
        </MotionConfig>
      </body>
    </html>
  );
}
