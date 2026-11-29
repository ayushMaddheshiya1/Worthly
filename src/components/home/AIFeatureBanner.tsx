import Link from "next/link";
import { ArrowRight, Sparkles, CheckCircle2, XCircle, ThumbsUp } from "lucide-react";
import Button from "@/components/ui/Button";

export default function AIFeatureBanner() {
  return (
    <section className="py-16 border-b border-white/5 bg-surface/30 backdrop-blur-sm relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Text */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-primary/15 border border-primary/30 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Powered by Google Gemini</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-text-primary tracking-tight leading-tight">
              Don&apos;t read 500 reviews. Let AI read them for you.
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed font-light">
              Worthly runs sentiment extraction on hundreds of authentic buyer opinions.
              Recurring issues, hidden hardware quirks, and standout features are summarized
              into honest bullet points you can absorb in 15 seconds.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link href="/products/apple-iphone-16-pro-max">
                <Button variant="primary" size="md">
                  See AI Summary in Action
                </Button>
              </Link>
              <Link href="/compare">
                <Button variant="secondary" size="md">
                  Compare Products
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Visual preview card */}
          <div className="lg:col-span-6">
            <div className="p-5 sm:p-6 rounded-card bg-surface border border-border shadow-xl relative">
              <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-input bg-primary/20 text-primary flex items-center justify-center">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-text-primary">
                      AI Review Consensus
                    </h3>
                    <p className="text-2xs text-text-muted">
                      Synthesized from 342 verified reviews
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-pill bg-success/15 text-success border border-success/30 text-2xs font-medium">
                  Overwhelmingly Positive
                </span>
              </div>

              <p className="text-xs text-text-secondary leading-relaxed mb-4 italic">
                &ldquo;Users celebrate benchmark battery life (&gt;36 hours) and clean pro video capture.
                The camera control button has a learning curve, and 27W wired charging remains the only recurring complaint.&rdquo;
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-input bg-surface-raised border border-border">
                  <span className="font-semibold text-success flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Key Strengths
                  </span>
                  <ul className="space-y-1 text-2xs text-text-secondary">
                    <li>• Class-leading battery longevity</li>
                    <li>• Consistent 5x optical telephoto</li>
                    <li>• Grade 5 titanium is noticeably light</li>
                  </ul>
                </div>

                <div className="p-3 rounded-input bg-surface-raised border border-border">
                  <span className="font-semibold text-danger flex items-center gap-1.5 mb-2">
                    <XCircle className="h-3.5 w-3.5" />
                    Cons To Consider
                  </span>
                  <ul className="space-y-1 text-2xs text-text-secondary">
                    <li>• Slow 27W peak wired charging</li>
                    <li>• Premium international MSRP</li>
                    <li>• Camera control button placement</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
