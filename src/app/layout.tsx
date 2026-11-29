import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Worthly — Multi-Category Product Review & AI Intelligence",
    template: "%s | Worthly",
  },
  description:
    "Helping consumers make smarter purchasing decisions through authentic community reviews, transparent ratings, product comparisons, and AI-powered insights.",
  keywords: [
    "product reviews",
    "product comparison",
    "consumer reviews",
    "buying guide",
    "product ratings",
    "AI review summary",
  ],
  authors: [{ name: "Worthly" }],
  creator: "Worthly",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Worthly",
    title: "Worthly — Is It Worth It?",
    description:
      "Genuine community reviews, AI insights, and product comparisons to help you decide.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#0a0b0d] text-text-primary antialiased flex flex-col font-sans relative overflow-x-hidden selection:bg-primary/20">
        {/* ============================================================ */}
        {/* GLOBAL LUXURY METALLIC RIBBON WALLPAPER LAYER                */}
        {/* Runs persistently across entire site with zero distortion   */}
        {/* ============================================================ */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          {/* Base Image Layer from User's uploaded design */}
          <div
            className="absolute inset-0 bg-cover bg-right-top md:bg-center bg-no-repeat transition-opacity duration-1000"
            style={{
              backgroundImage: "url('/images/bg-metallic.jpg')",
              filter: "contrast(1.15) brightness(0.88)",
              opacity: 0.48,
            }}
          />

          {/* Luxury Metallic Lighting & Specular Curves Overlays */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0a0b0d] via-transparent to-[#16181d]/50" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,_rgba(255,255,255,0.06),_transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_90%,_rgba(245,166,35,0.03),_transparent_50%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#0a0b0d]" />
        </div>

        {/* Dynamic App Content */}
        <AuthProvider>
          <div className="relative z-10 flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
