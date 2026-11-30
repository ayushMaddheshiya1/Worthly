"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const footerLinks = {
  Platform: [
    { label: "Browse Products", href: "/products" },
    { label: "Categories", href: "/categories" },
    { label: "Compare Products", href: "/compare" },
    { label: "Search", href: "/search" },
  ],
  Company: [
    { label: "About Worthly", href: "/about" },
    { label: "How It Works", href: "/how-it-works" },
    { label: "Contact Us", href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Affiliate Disclosure", href: "/affiliate-disclosure" },
    { label: "Cookie Policy", href: "/cookies" },
  ],
};

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }
  return (
    <footer className="border-t border-border bg-white/90 backdrop-blur-md mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">W</span>
              </div>
              <span className="font-bold text-lg text-text-primary">
                Worthly
              </span>
            </Link>
            <p className="text-text-muted text-sm leading-relaxed max-w-xs">
              Helping consumers make smarter purchasing decisions through
              authentic community reviews and AI-powered insights.
            </p>
            <p className="mt-4 text-xs text-text-muted">
              Worthly is a product review and discovery platform. We earn
              commissions through affiliate links at no extra cost to you.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-semibold text-sm text-text-primary mb-4">
                {title}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-muted hover:text-text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} Worthly. All rights reserved.
          </p>
          <p className="text-xs text-text-muted">
            Product information and ratings are community-generated. AI summaries
            are based on actual submitted reviews.
          </p>
        </div>
      </div>
    </footer>
  );
}
