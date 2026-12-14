import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { PiProvider } from "@/components/PiProvider";
import { Header } from "@/components/Header";

// Two families, three voices: Archivo at expanded width proclaims, Archivo at
// normal width runs the interface, JetBrains Mono counts (numbers, handles, ids).
const sans = Archivo({ subsets: ["latin", "latin-ext", "vietnamese"], variable: "--font-sans", axes: ["wdth"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext", "vietnamese"], variable: "--font-mono", display: "swap" });

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: "Headcount — polls where every vote is a real person", template: "%s · Headcount" },
  description: "Ask a question and get an answer from real people. Each Pi account gets one vote, and results stay sealed until you vote.",
  openGraph: { siteName: "Headcount", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#F3F0E8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <PiProvider>
          <a href="#main" className="skip">
            Skip to content
          </a>
          <p className="proof-line ledger">
            <span className="proof-wide">One Pi account, one vote · enforced by the database, not by trust ·</span>
            <span className="proof-narrow">One Pi account, one vote ·</span> <Link href="/about">how it works →</Link>
          </p>
          <Header />
          <main id="main" className="frame">
            {children}
          </main>
          <footer className="site-footer">
            <div className="frame footer-row">
              <p className="ledger">No trackers · No ads · No email or phone collected</p>
              <nav aria-label="Legal" className="footer-nav">
                <Link href="/about">How it works</Link>
                <Link href="/privacy">Privacy</Link>
                <Link href="/terms">Terms</Link>
              </nav>
              <p className="small muted">
                This app works on the Pi Network. PI&trade; and PI NETWORK&trade; are trademarks of PI Community Company. Headcount
                is an independent app and is not made by Pi Network.
              </p>
            </div>
          </footer>
        </PiProvider>
      </body>
    </html>
  );
}
