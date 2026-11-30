"use client";

import { useState, useEffect, useCallback } from "react";
import {
  KeyRound,
  ShieldCheck,
  ShieldAlert,
  Lock,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Copy,
  Check,
  Search,
  RefreshCw,
  Mail,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import Button from "@/components/ui/Button";
import { ADMIN_ROLE_LABELS, type AdminRole } from "@/types/admin";
import { cn } from "@/lib/utils/cn";

interface AllowlistEntry {
  email: string;
  isRegisteredAdmin: boolean;
}

interface AdminAccessRow {
  _id: string;
  name: string;
  email: string;
  adminRole: AdminRole;
  isAdminActive: boolean;
  envPermitted: boolean;
}

interface TestResult {
  email: string;
  envPermitted: boolean;
  strictMode: boolean;
  hasAdminAccount: boolean;
  isAdminActive: boolean;
  adminRole: AdminRole | null;
}

export default function PrivateAccessPage() {
  const { can, darkMode } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [strictMode, setStrictMode] = useState(false);
  const [allowedEmails, setAllowedEmails] = useState<AllowlistEntry[]>([]);
  const [admins, setAdmins] = useState<AdminAccessRow[]>([]);
  const [currentAdminEmail, setCurrentAdminEmail] = useState("");

  // .env.local snippet builder
  const [draftEmails, setDraftEmails] = useState<string[]>([]);
  const [newEmailInput, setNewEmailInput] = useState("");
  const [copied, setCopied] = useState(false);

  // Email tester
  const [testEmail, setTestEmail] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);

  const fetchPrivateAccess = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/private-access", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load private access settings.");
      }
      setStrictMode(Boolean(data.strictMode));
      setAllowedEmails(data.allowedEmails || []);
      setAdmins(data.admins || []);
      setCurrentAdminEmail(data.currentAdminEmail || "");
      const initialList = (data.allowedEmails || []).map(
        (e: AllowlistEntry) => e.email
      );
      setDraftEmails(
        initialList.length > 0
          ? initialList
          : data.currentAdminEmail
          ? [data.currentAdminEmail]
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load private access."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      if (can("admins.view")) {
        void fetchPrivateAccess();
      } else {
        setLoading(false);
      }
    });
  }, [can, fetchPrivateAccess]);

  if (!can("admins.view")) {
    return (
      <div
        className={cn(
          "rounded-card border p-10 text-center",
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-border"
        )}
      >
        <Lock className="h-10 w-10 text-danger mx-auto mb-3" />
        <h2 className="text-lg font-bold">Access Restricted</h2>
        <p className="text-xs text-text-muted mt-1">
          Only Super Administrators can view `.env` private access controls.
        </p>
      </div>
    );
  }

  const handleAddDraftEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmailInput.trim().toLowerCase();
    if (!cleaned || !cleaned.includes("@")) return;
    if (!draftEmails.includes(cleaned)) {
      setDraftEmails((prev) => [...prev, cleaned]);
    }
    setNewEmailInput("");
  };

  const handleRemoveDraftEmail = (email: string) => {
    setDraftEmails((prev) => prev.filter((item) => item !== email));
  };

  const envSnippet = `ADMIN_ALLOWED_EMAILS=${draftEmails.join(",")}\nADMIN_STRICT_ALLOWLIST=true`;

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(envSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail.trim()) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/private-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult(data);
      }
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" />
            Private Admin Access (.env Allowlist)
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Restrict `/admin` and `/api/admin/*` exclusively to Gmail / email IDs listed in `.env.local`.
          </p>
        </div>

        <button
          onClick={fetchPrivateAccess}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-input bg-primary text-white text-xs font-medium hover:bg-primary-dark transition-colors self-start"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh Status
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-input bg-danger/10 border border-danger/20 text-xs text-danger">
          {error}
        </div>
      )}

      {/* Status Banner */}
      <div
        className={cn(
          "rounded-card border p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4",
          strictMode
            ? darkMode
              ? "bg-emerald-950/30 border-emerald-800/60"
              : "bg-success/5 border-success/25"
            : darkMode
            ? "bg-amber-950/30 border-amber-800/60"
            : "bg-warning/10 border-warning/30"
        )}
      >
        <div className="flex items-start gap-3">
          {strictMode ? (
            <ShieldCheck className="h-6 w-6 text-success flex-shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="h-6 w-6 text-warning flex-shrink-0 mt-0.5" />
          )}
          <div>
            <h2 className="text-sm font-bold">
              {strictMode
                ? "Private Allowlist Active — Only Permitted Emails Can Access /admin"
                : "Allowlist Not Configured Yet — Currently Open to All DB Admins"}
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              {strictMode
                ? `${allowedEmails.length} email(s) are currently authorized in ADMIN_ALLOWED_EMAILS. All other emails are blocked at login, API, and middleware layers.`
                : "Add ADMIN_ALLOWED_EMAILS to your .env.local file and restart the server to lock down admin access strictly to your Gmail IDs."}
            </p>
          </div>
        </div>

        <span
          className={cn(
            "text-2xs font-bold uppercase tracking-wider px-3 py-1 rounded-pill self-start sm:self-center",
            strictMode
              ? "bg-success/15 text-success"
              : "bg-warning/20 text-warning"
          )}
        >
          {strictMode ? "Locked Down" : "Setup Required"}
        </span>
      </div>

      {/* Main Grid: .env.local Generator + Email Access Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* .env.local Allowlist Configurator */}
        <div
          className={cn(
            "rounded-card border p-5 shadow-card space-y-4",
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-border"
          )}
        >
          <div>
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              1. Build Your `.env.local` Gmail Allowlist
            </h3>
            <p className="text-2xs text-text-muted mt-1">
              Add the Gmail IDs you want to permit, copy the generated `.env.local` snippet, paste it into `.env.local`, and restart `npm run dev`.
            </p>
          </div>

          <form onSubmit={handleAddDraftEmail} className="flex gap-2">
            <input
              type="email"
              value={newEmailInput}
              onChange={(e) => setNewEmailInput(e.target.value)}
              placeholder="yourname@gmail.com"
              className={cn(
                "flex-1 h-9 rounded-input border px-3 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary",
                darkMode
                  ? "bg-slate-800 border-slate-700"
                  : "bg-surface border-border"
              )}
            />
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Add Gmail
            </Button>
          </form>

          {/* Draft email chips */}
          <div className="flex flex-wrap gap-2">
            {draftEmails.map((em) => (
              <span
                key={em}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill text-xs border",
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-200"
                    : "bg-surface-raised border-border text-text-primary"
                )}
              >
                <span>{em}</span>
                {em === currentAdminEmail && (
                  <span className="text-2xs text-primary font-semibold">(You)</span>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveDraftEmail(em)}
                  className="text-text-muted hover:text-danger"
                  aria-label={`Remove ${em}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
            {draftEmails.length === 0 && (
              <p className="text-2xs text-text-muted italic">
                No emails added yet. Add at least one Gmail ID above.
              </p>
            )}
          </div>

          {/* Copyable .env.local snippet */}
          <div
            className={cn(
              "rounded-input border p-3 font-mono text-2xs relative",
              darkMode
                ? "bg-slate-950 border-slate-800 text-emerald-300"
                : "bg-slate-900 border-slate-800 text-emerald-300"
            )}
          >
            <pre className="whitespace-pre-wrap break-all pr-16">{envSnippet}</pre>
            <button
              type="button"
              onClick={handleCopySnippet}
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-2xs transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Email Permission Tester */}
        <div
          className={cn(
            "rounded-card border p-5 shadow-card space-y-4",
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-border"
          )}
        >
          <div>
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Search className="h-4 w-4 text-primary" />
              2. Test Any Gmail ID Against Server `.env`
            </h3>
            <p className="text-2xs text-text-muted mt-1">
              Verify whether a specific email address is currently permitted by the running server&apos;s `.env.local` and MongoDB admin status.
            </p>
          </div>

          <form onSubmit={handleTestEmail} className="flex gap-2">
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="check-email@gmail.com"
              required
              className={cn(
                "flex-1 h-9 rounded-input border px-3 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary",
                darkMode
                  ? "bg-slate-800 border-slate-700"
                  : "bg-surface border-border"
              )}
            />
            <Button type="submit" variant="secondary" size="sm" isLoading={testing}>
              Check Access
            </Button>
          </form>

          {testResult && (
            <div
              className={cn(
                "p-4 rounded-input border text-xs space-y-2",
                testResult.envPermitted && testResult.hasAdminAccount && testResult.isAdminActive
                  ? "bg-success/5 border-success/25"
                  : "bg-danger/5 border-danger/25"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold">{testResult.email}</span>
                <span
                  className={cn(
                    "text-2xs font-bold px-2 py-0.5 rounded-pill",
                    testResult.envPermitted && testResult.hasAdminAccount && testResult.isAdminActive
                      ? "bg-success/15 text-success"
                      : "bg-danger/15 text-danger"
                  )}
                >
                  {testResult.envPermitted && testResult.hasAdminAccount && testResult.isAdminActive
                    ? "CAN ACCESS /admin"
                    : "BLOCKED"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-2xs pt-1">
                <div className="flex items-center gap-1.5">
                  {testResult.envPermitted ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-danger" />
                  )}
                  <span>.env Allowlist: {testResult.envPermitted ? "Permitted" : "Blocked"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {testResult.hasAdminAccount ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-danger" />
                  )}
                  <span>
                    DB Admin: {testResult.hasAdminAccount ? "Yes" : "Not an admin"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Currently Active .env Allowlist Summary */}
          <div className="pt-2 border-t border-border">
            <p className="text-2xs font-semibold text-text-muted uppercase mb-2">
              Active Server Allowlist ({allowedEmails.length})
            </p>
            {allowedEmails.length === 0 ? (
              <p className="text-xs text-text-muted">
                No emails set in `ADMIN_ALLOWED_EMAILS` yet.
              </p>
            ) : (
              <div className="space-y-1.5">
                {allowedEmails.map((entry) => (
                  <div
                    key={entry.email}
                    className={cn(
                      "flex items-center justify-between px-3 py-1.5 rounded-input text-xs",
                      darkMode ? "bg-slate-800" : "bg-surface-raised"
                    )}
                  >
                    <span className="font-mono">{entry.email}</span>
                    <span
                      className={cn(
                        "text-2xs font-semibold px-2 py-0.5 rounded-pill",
                        entry.isRegisteredAdmin
                          ? "bg-success/10 text-success"
                          : "bg-warning/15 text-warning"
                      )}
                    >
                      {entry.isRegisteredAdmin ? "Admin Account Ready" : "Create in Manage Admins"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cross-Check Table of MongoDB Admin Accounts */}
      <div
        className={cn(
          "rounded-card border shadow-card overflow-hidden",
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-border"
        )}
      >
        <div className="px-5 py-4 border-b border-border">
          <h3 className="text-sm font-bold">
            Admin Accounts vs `.env.local` Permission Matrix
          </h3>
          <p className="text-2xs text-text-muted mt-0.5">
            An admin can only enter `/admin` if BOTH their DB account is Active AND their email is permitted by `.env.local`.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr
                className={cn(
                  "border-b text-left text-2xs font-semibold uppercase tracking-wider",
                  darkMode
                    ? "bg-slate-800/50 border-slate-800 text-slate-400"
                    : "bg-surface-raised/60 border-border text-text-muted"
                )}
              >
                <th className="py-3 px-4">Administrator</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">DB Status</th>
                <th className="py-3 px-4">.env Allowlist</th>
                <th className="py-3 px-4 text-right">Effective Access</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => {
                const effective = a.isAdminActive && a.envPermitted;
                return (
                  <tr
                    key={a._id}
                    className={cn(
                      "border-b last:border-b-0",
                      darkMode ? "border-slate-800" : "border-border/60"
                    )}
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-xs">{a.name}</p>
                      <p className="text-2xs text-text-muted font-mono">{a.email}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {ADMIN_ROLE_LABELS[a.adminRole]}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "text-2xs font-semibold px-2 py-0.5 rounded-pill",
                          a.isAdminActive
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger"
                        )}
                      >
                        {a.isAdminActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "text-2xs font-semibold px-2 py-0.5 rounded-pill",
                          a.envPermitted
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger"
                        )}
                      >
                        {a.envPermitted ? "Permitted" : "Not in .env"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={cn(
                          "text-2xs font-bold px-2.5 py-0.5 rounded-pill",
                          effective
                            ? "bg-primary/10 text-primary"
                            : "bg-danger/10 text-danger"
                        )}
                      >
                        {effective ? "Allowed" : "Blocked"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
