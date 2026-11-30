"use client";

import { useState, useEffect, useCallback } from "react";
import { ScrollText, Lock, RefreshCw, AlertCircle } from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import { ADMIN_ROLE_LABELS, type AdminLoginLogEntry } from "@/types/admin";
import { cn } from "@/lib/utils/cn";

export default function AdminLoginLogsPage() {
  const { can, darkMode } = useAdminAuth();
  const [logs, setLogs] = useState<(AdminLoginLogEntry & { _id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login-logs", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load login logs.");
      }
      setLogs(data.logs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load login logs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      if (can("login_logs.view")) {
        void fetchLogs();
      } else {
        setLoading(false);
      }
    });
  }, [can, fetchLogs]);

  if (!can("login_logs.view")) {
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
          Only Super Administrators can view admin authentication audit logs.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <ScrollText className="h-5 w-5 text-primary" />
            Admin Login Activity Logs
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Audit trail of administrator logins, logouts, and failed attempts.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-input bg-primary text-white text-xs font-medium hover:bg-primary-dark transition-colors"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-input bg-danger/10 border border-danger/20 flex items-center gap-2 text-xs text-danger">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div
        className={cn(
          "rounded-card border shadow-card overflow-hidden",
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-border"
        )}
      >
        {loading ? (
          <div className="p-12 text-center text-xs text-text-muted">
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-text-muted">
            No administrator login events recorded yet.
          </div>
        ) : (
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
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log._id}
                    className={cn(
                      "border-b last:border-b-0 transition-colors",
                      darkMode
                        ? "border-slate-800 hover:bg-slate-800/40"
                        : "border-border/60 hover:bg-surface-raised/40"
                    )}
                  >
                    <td className="py-3 px-4 font-medium text-xs">{log.email}</td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "text-2xs font-semibold px-2.5 py-0.5 rounded-pill uppercase",
                          log.action === "login" && "bg-success/10 text-success",
                          log.action === "logout" && "bg-info/10 text-info",
                          log.action === "failed" && "bg-danger/10 text-danger"
                        )}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-text-muted">
                      {log.adminRole ? ADMIN_ROLE_LABELS[log.adminRole] : "—"}
                    </td>
                    <td className="py-3 px-4 font-mono text-2xs text-text-muted">
                      {log.ip}
                    </td>
                    <td className="py-3 px-4 text-xs text-text-muted max-w-xs truncate">
                      {log.failReason || log.userAgent}
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-text-muted whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("en-IN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
