import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { LanguageProvider } from "@/lib/i18n";

const inter = Inter({ subsets: ["latin"] });

export const viewport: Viewport = {
  themeColor: "#001a40",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "PharmCheck — Kerala Drug Control | Drug Quality Verification",
  description: "Official drug quality verification platform by Kerala Drug Control Department. Check if your medicine batch is NSQ, Spurious, or Adulterated.",
  keywords: "drug verification, NSQ, spurious drug, Kerala Drug Control, CDSCO, medicine safety",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PharmCheck",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="bg-cyan-700 text-cyan-50 mt-auto border-t border-cyan-600">
          <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-12 gap-8">
            {/* Brand & Mission */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <svg className="w-7 h-7 text-cyan-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 3h6v3H9z" />
                  <path d="M7 6h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
                  <path d="M12 11v6M9 14h6" />
                </svg>
                <div className="leading-none">
                  <span className="text-lg font-black italic tracking-tight text-white">PharmCheck</span>
                  <div className="text-[9px] text-cyan-200 font-semibold tracking-widest uppercase mt-0.5">
                    Kerala Drug Control
                  </div>
                </div>
              </div>
              <p className="text-cyan-100 text-sm leading-relaxed max-w-sm">
                Helping patients, families, and pharmacists across Kerala verify medicine safety in seconds — backed by official CDSCO and Kerala Drug Control lab records.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="bg-cyan-800/70 border border-cyan-500/40 text-cyan-100 text-xs font-medium px-3 py-1 rounded-full">CDSCO Connected</span>
                <span className="bg-cyan-800/70 border border-cyan-500/40 text-cyan-100 text-xs font-medium px-3 py-1 rounded-full">DPDP Act 2023</span>
                <span className="bg-cyan-800/70 border border-cyan-500/40 text-cyan-100 text-xs font-medium px-3 py-1 rounded-full">14 Kerala Districts</span>
              </div>
            </div>

            {/* Platform Links */}
            <div className="md:col-span-3">
              <div className="text-white text-xs font-bold tracking-wider uppercase mb-4">Platform</div>
              <ul className="space-y-2.5 text-sm text-cyan-100">
                {[
                  { label: "Verify a Medicine", href: "/search" },
                  { label: "Active Recalls", href: "/alerts" },
                  { label: "Official Regulations", href: "/regulations" },
                  { label: "Report an Issue", href: "/report" },
                  { label: "Staff Portal", href: "/staff/login" },
                ].map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="hover:text-white transition-colors">{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Helpline & Office */}
            <div className="md:col-span-4">
              <div className="text-white text-xs font-bold tracking-wider uppercase mb-4">Need Help?</div>
              <ul className="space-y-2.5 text-sm text-cyan-100">
                <li>Drug Control Bhavan, Thiruvananthapuram, Kerala</li>
                <li>
                  <span className="text-cyan-200">Helpline:</span>{' '}
                  <a href="tel:04712320551" className="font-semibold text-white hover:underline">0471-2320551</a>
                </li>
                <li>
                  <span className="text-cyan-200">Email:</span>{' '}
                  <a href="mailto:drugcontrol@kerala.gov.in" className="font-semibold text-white hover:underline">drugcontrol@kerala.gov.in</a>
                </li>
                <li className="pt-2">
                  <span className="inline-flex items-center gap-1.5 bg-cyan-800/70 border border-cyan-500/40 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 bg-cyan-300 rounded-full" />
                    Public Portal Online
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-cyan-600/60 py-5 px-4">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cyan-200">
              <span>© 2026 Kerala Drug Control Department, Government of Kerala.</span>
              <div className="flex items-center gap-4">
                <a href="/regulations" className="hover:text-white transition-colors">Privacy Policy</a>
                <a href="/regulations" className="hover:text-white transition-colors">Terms of Use</a>
              </div>
            </div>
          </div>
        </footer>
        </LanguageProvider>
      </body>
    </html>
  );
}
