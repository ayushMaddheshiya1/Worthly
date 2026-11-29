"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({ name, email, password });
      if (result.success) {
        router.push(redirectUrl);
        router.refresh();
      } else {
        setError(result.error || "Registration failed. Please check the form.");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-16rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand Link */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shadow-md shadow-primary/20">
              <span className="text-black font-extrabold text-sm">W</span>
            </div>
            <span className="font-bold text-xl text-text-primary tracking-tight">
              Worthly
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Join the Worthly Community
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Help fellow consumers make smarter purchasing decisions
          </p>
        </div>

        {/* Card */}
        <div className="p-6 sm:p-8 rounded-card bg-surface border border-border shadow-xl">
          {error && (
            <div className="mb-5 p-3 rounded-input bg-danger/10 border border-danger/20 flex items-center gap-2.5 text-danger text-xs animate-shake">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              required
              disabled={loading}
              autoComplete="name"
            />

            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              disabled={loading}
              autoComplete="email"
            />

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Create Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 chars, 1 uppercase & 1 number"
                  required
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Password guidance */}
            <div className="space-y-1 text-3xs text-text-muted">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className={`h-3 w-3 ${password.length >= 8 ? "text-success" : "text-text-muted"}`} />
                <span>At least 8 characters</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className={`h-3 w-3 ${/[A-Z]/.test(password) ? "text-success" : "text-text-muted"}`} />
                <span>At least one uppercase letter</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className={`h-3 w-3 ${/[0-9]/.test(password) ? "text-success" : "text-text-muted"}`} />
                <span>At least one number</span>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          {/* Terms note */}
          <p className="text-2xs text-text-muted text-center mt-4 leading-relaxed">
            By signing up, you agree to our{" "}
            <Link href="/terms" className="text-text-secondary underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-text-secondary underline">
              Privacy Policy
            </Link>
            .
          </p>

          {/* Footer note */}
          <p className="text-center text-xs text-text-muted mt-6 pt-4 border-t border-border">
            Already have an account?{" "}
            <Link
              href={redirectUrl !== "/" ? `/login?redirect=${encodeURIComponent(redirectUrl)}` : "/login"}
              className="text-primary font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-text-muted">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
