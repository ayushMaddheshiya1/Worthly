import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { AuthProvider } from "@/context/AuthContext";
import { CompareProvider } from "@/context/CompareContext";
import { AiChatProvider } from "@/context/AiChatContext";
import FloatingCompareBar from "@/components/compare/FloatingCompareBar";
import CompareShareModal from "@/components/compare/CompareShareModal";
import WorthlyAiChatbot from "@/components/ai/WorthlyAiChatbot";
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
      <body className="min-h-screen bg-[#F8FAFC] text-text-primary antialiased flex flex-col font-sans relative overflow-x-hidden selection:bg-primary/20">
        {/* Soft Light Modern SaaS Ambient Background */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-[#F5F3FF] via-[#F8FAFC] to-[#EEF2FF]" />
          <div className="absolute -top-40 right-0 w-[600px] h-[600px] rounded-full bg-purple-200/35 blur-3xl" />
          <div className="absolute bottom-0 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-200/30 blur-3xl" />
        </div>

        {/* Dynamic App Content */}
        <AuthProvider>
          <CompareProvider>
            <AiChatProvider>
              <div className="relative z-10 flex flex-col min-h-screen">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
              <FloatingCompareBar />
              <CompareShareModal />
              <WorthlyAiChatbot />
            </AiChatProvider>
          </CompareProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
