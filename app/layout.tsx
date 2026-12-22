import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { GridOverlay } from "@/components/dev/GridOverlay";
import { Intro } from "@/components/providers/Intro";
import { PageTransition } from "@/components/providers/PageTransition";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { LangProvider } from "@/lib/i18n";
import { INTRO_HEAD_SCRIPT } from "@/lib/intro";
import { buildMetadata, SITE_URL } from "@/lib/seo";

// PP Neue Montreal: Book (400) no texto corrido, Medium (500) em títulos,
// nome no header e nomes de projeto; Bold (700) só se precisar de ênfase.
const neueMontreal = localFont({
  src: [
    { path: "./fonts/PPNeueMontreal-Book.otf", weight: "400", style: "normal" },
    { path: "./fonts/PPNeueMontreal-Medium.otf", weight: "500", style: "normal" },
    { path: "./fonts/PPNeueMontreal-Bold.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-neue-montreal",
  display: "swap",
  preload: true,
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export function generateMetadata(): Metadata {
  return {
    ...buildMetadata(),
    metadataBase: new URL(SITE_URL),
  };
}

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={neueMontreal.variable} suppressHydrationWarning>
      <head>
        {/* Decide antes do primeiro paint se a abertura toca (lib/intro.ts). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_HEAD_SCRIPT }} />
      </head>
      <body className="font-sans font-normal text-ink">
        {/* schema.org/Person fica na Home (app/page.tsx) — descreve quem o
            site apresenta, não cada página. */}
        {/* Sem JavaScript, nada fica preso no estado inicial das animações. */}
        <noscript>
          <style>{"[data-motion]{clip-path:none!important;opacity:1!important;transform:none!important}#pb-intro{display:none!important}.hgallery{height:auto}.hgallery-pin{position:static;height:auto;padding:64px 0}.hgallery-view{overflow-x:auto}"}</style>
        </noscript>
        <LangProvider>
          <Intro />
          <SmoothScroll />
          <PageTransition>{children}</PageTransition>
        </LangProvider>
        {process.env.NODE_ENV === "development" && <GridOverlay />}
      </body>
    </html>
  );
}
