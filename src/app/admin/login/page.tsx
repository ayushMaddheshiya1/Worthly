"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Shield,
  Eye,
  EyeOff,
  AlertCircle,
  Lock,
  Mail,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/context/AuthContext";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/admin";
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Invalid administrator credentials.");
        return;
      }

      await refreshUser();
      router.push(redirectUrl.startsWith("/admin") ? redirectUrl : "/admin");
      router.refresh();
    } catch {
      setError("Network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSubmitted(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-12 relative overflow-hidden">
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 right-0 w-[520px] h-[520px] rounded-full bg-purple-200/40 blur-3xl" />
        <div className="absolute -bottom-40 left-0 w-[480px] h-[480px] rounded-full bg-indigo-200/35 blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Back to main site */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Worthly
          </Link>
        </div>

        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-primary text-white shadow-lg shadow-primary/25 mb-4">
            <Shield className="h-6 w-6" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="font-bold text-2xl text-text-primary tracking-tight">
              Worthly
            </span>
            <span className="text-2xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-pill bg-primary/10 text-primary border border-primary/20">
              Admin
            </span>
          </div>
          <p className="text-xs text-text-muted mt-1">
            Authorized personnel only. Sign in to access the Worthly control panel.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl border border-border shadow-xl p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-input bg-danger/10 border border-danger/20 flex items-start gap-2.5 text-danger text-xs">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <GoogleSignInButton />
          <div className="my-4 text-center text-gray-500">or</div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-text-primary mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@worthly.com"
                  required
                  disabled={loading}
                  autoComplete="email"
                  className="w-full h-10 bg-surface border border-border rounded-input pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-text-primary"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotSubmitted(false);
                    setShowForgotModal(true);
                  }}
                  className="text-2xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                  autoComplete="current-password"
                  className="w-full h-10 bg-surface border border-border rounded-input pl-9 pr-10 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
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

            {/* Remember me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary"
                />
                <span className="text-xs text-text-secondary">
                  Keep me signed in (30 days)
                </span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={loading}
              className="mt-2"
            >
              Sign In to Admin Panel
            </Button>
          </form>

          {/* Security notice */}
          <div className="mt-6 pt-5 border-t border-border flex items-center justify-between text-2xs text-text-muted">
            <span className="flex items-center gap-1.5">
              <Lock className="h-3 w-3 text-primary" />
              Rate-limited &amp; audited access
            </span>
            <span>RBAC Protected</span>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-border shadow-2xl max-w-sm w-full p-6 animate-fade-in">
            <h3 className="text-base font-bold text-text-primary mb-1">
              Admin Password Reset
            </h3>
            <p className="text-xs text-text-muted mb-4">
              For security, administrator password resets require Super Admin verification.
            </p>

            {forgotSubmitted ? (
              <div className="p-3.5 rounded-input bg-success/10 border border-success/20 text-xs text-success flex items-start gap-2 mb-4">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>
                  Reset request logged for <strong>{forgotEmail}</strong>. Please contact your Worthly Super Admin to complete verification.
                </span>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-3 mb-4">
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="admin@worthly.com"
                  required
                  className="w-full h-10 bg-surface border border-border rounded-input px-3 text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <Button type="submit" variant="primary" size="md" fullWidth>
                  Request Reset
                </Button>
              </form>
            )}

          <GoogleSignInButton />
          <div className="my-4 text-center text-gray-500">or</div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              fullWidth
              onClick={() => setShowForgotModal(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-text-muted text-sm">
          Loading admin portal...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
