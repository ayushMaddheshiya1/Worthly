"use client";

import Link from "next/link";
import { Sparkles, ShieldCheck, Cpu } from "lucide-react";
import SearchBar from "@/components/search/SearchBar";

export default function HeroSection() {
  return (
    <section id="explore" className="relative overflow-hidden pt-6 pb-20 md:pt-10 md:pb-24 bg-transparent select-none">
      {/* Background ambient glow centered behind search */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-primary/8 blur-[140px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        {/* Mission pill */}
        <div className="flex items-center justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill bg-black/50 border border-white/10 text-xs text-text-secondary shadow-lg backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="font-medium text-text-primary">Not an online store</span>
            <span className="text-white/20">|</span>
            <span>Community reviews & AI review intelligence</span>
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-text-primary mb-6 leading-[1.15] drop-shadow-md">
          Find out if it&apos;s actually{" "}
          <span className="text-primary underline decoration-primary/40 decoration-wavy underline-offset-8">
            worth buying.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed font-light drop-shadow-sm">
          Cut through scattered opinions and fake ratings. Discover genuine experiences,
          compare specifications side-by-side, and read AI-synthesized pros & cons
          before you spend a single rupee.
        </p>

        {/* Prominent Search bar */}
        <div className="max-w-2xl mx-auto mb-6 shadow-2xl">
          <SearchBar
            large
            placeholder="Search phones, laptops, headphones, appliances..."
          />
        </div>

        {/* Popular searches */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-text-muted">
          <span className="font-medium text-text-secondary">Popular searches:</span>
          {[
            { label: "iPhone 16 Pro Max", q: "iPhone 16 Pro" },
            { label: "Sony WH-1000XM5", q: "Sony WH-1000XM5" },
            { label: "MacBook Air M3", q: "MacBook Air" },
            { label: "PlayStation 5", q: "PlayStation 5" },
            { label: "Dyson Vacuum", q: "Dyson" }
          ].map((item) => (
            <Link
              key={item.label}
              href={`/search?q=${encodeURIComponent(item.q)}`}
              className="px-2.5 py-1 rounded-pill bg-black/40 border border-white/10 hover:border-white/25 hover:text-text-primary transition-all backdrop-blur-sm"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* 3 Pillars / Value Props */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 text-left">
          <div className="p-5 rounded-card bg-surface/40 border border-white/10 backdrop-blur-md shadow-xl hover:border-primary/40 transition-all group">
            <div className="h-9 w-9 rounded-input bg-primary/15 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-sm text-text-primary mb-1">
              Transparent Ratings
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Calculated dynamically from real user reviews with strict duplicate & spam moderation.
            </p>
          </div>

          <div className="p-5 rounded-card bg-surface/40 border border-white/10 backdrop-blur-md shadow-xl hover:border-primary/40 transition-all group">
            <div className="h-9 w-9 rounded-input bg-primary/15 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-sm text-text-primary mb-1">
              AI Review Synthesis
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Google Gemini digests hundreds of buyer reviews into punchy pros, cons, and purchase advice.
            </p>
          </div>

          <div className="p-5 rounded-card bg-surface/40 border border-white/10 backdrop-blur-md shadow-xl hover:border-primary/40 transition-all group">
            <div className="h-9 w-9 rounded-input bg-primary/15 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-sm text-text-primary mb-1">
              Unbiased Comparisons
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Pick up to 3 products in any category to view specs, real ratings, and price gaps side-by-side.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
