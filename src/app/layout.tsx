import type { Metadata, Viewport } from "next";
import { Cinzel, Gloock, Instrument_Sans } from "next/font/google";
import { site } from "@/content/site";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import "@/styles/globals.css";

// The three typefaces of the existing Agent Daemon site (theme.py v5): Cinzel for the wordmark and small capitals,
// Gloock for headings, Instrument Sans for reading. next/font self-hosts them at build time (no request to Google
// from the visitor's browser) and sizes the fallback fonts to avoid layout shift.
const cinzel = Cinzel({ subsets: ["latin"], weight: ["500", "600"], variable: "--ff-cinzel", display: "swap" });
const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--ff-gloock", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--ff-instrument", display: "swap" });

const title = "Agent Daemon — makers of Agent Daemon and Arbiter";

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
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Agent Daemon" }],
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
    <html lang="en" suppressHydrationWarning className={`${cinzel.variable} ${gloock.variable} ${instrument.variable}`}>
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
