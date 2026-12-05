import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import "@/styles/globals.css";

// Keep the existing three typefaces while loading licensed local files at build time.
// This avoids a build-time Google Fonts fetch and retains the CSS variable names used by the site.
const cinzel = localFont({
  src: "../assets/fonts/Cinzel-wght.ttf",
  weight: "400 900",
  style: "normal",
  variable: "--ff-cinzel",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const gloock = localFont({
  src: "../assets/fonts/Gloock-Regular.ttf",
  weight: "400",
  style: "normal",
  variable: "--ff-gloock",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const instrument = localFont({
  src: "../assets/fonts/InstrumentSans-wdth-wght.ttf",
  weight: "400 700",
  style: "normal",
  variable: "--ff-instrument",
  display: "swap",
  adjustFontFallback: "Arial",
});

// GATE HUB's own carved-capital typeface (Tech Gates), used only for GATE HUB's name and figures on the homepage.
const gatehubDisplay = localFont({
  src: "../assets/fonts/GateHubDisplay.woff2",
  weight: "400",
  style: "normal",
  variable: "--ff-gatehub",
  display: "swap",
  preload: false,
});

// StratScope's serif, used only for its wordmark on the homepage (SIL OFL, src/assets/fonts/OFL-PlayfairDisplay.txt).
const playfair = localFont({
  src: "../assets/fonts/PlayfairDisplay-latin.woff2",
  weight: "400 900",
  style: "normal",
  variable: "--ff-playfair",
  display: "swap",
  preload: false,
});

const title = "AgentDaemon — Incident Agent, Arbiter, GATE HUB and StratScope";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.description,
  alternates: { canonical: "/" },
  applicationName: site.name,
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title,
    description: site.shortDescription,
    locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "AgentDaemon and its ecosystem" }],
  },
  twitter: { card: "summary_large_image", title, description: site.shortDescription, images: ["/og.png"] },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/apple-touch-icon.png",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#09070c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cinzel.variable} ${gloock.variable} ${instrument.variable} ${gatehubDisplay.variable} ${playfair.variable}`}>
      <head>
        {/* lets CSS hide not-yet-revealed content only when JavaScript will reveal it */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body id="top">
        {children}
        <AnalyticsTracker />
        <ChatWidget />
      </body>
    </html>
  );
}
