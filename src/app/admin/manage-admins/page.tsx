"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  X,
  Lock,
  Power,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import Button from "@/components/ui/Button";
import {
  ADMIN_ROLE_LABELS,
  type AdminRole,
  type AdminUserDTO,
} from "@/types/admin";
import { cn } from "@/lib/utils/cn";

const ROLES: AdminRole[] = [
  "super_admin",
  "product_manager",
  "review_moderator",
  "analyst",
];

export default function ManageAdminsPage() {
  const { admin: currentAdmin, can, darkMode } = useAdminAuth();
  const [admins, setAdmins] = useState<AdminUserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Create modal
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminRole, setAdminRole] = useState<AdminRole>("product_manager");

  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load administrators.");
      }
      setAdmins(data.admins);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load administrators.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      if (can("admins.view")) {
        void fetchAdmins();
      } else {
        setLoading(false);
      }
    });
  }, [can, fetchAdmins]);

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
          Only Super Administrators can manage admin accounts and permissions.
        </p>
      </div>
    );
  }

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, adminRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create admin account.");
      }

      setAdmins((prev) => [data.admin, ...prev]);
      setModalOpen(false);
      setName("");
      setEmail("");
      setPassword("");
      setAdminRole("product_manager");
      setSuccessMsg(`Administrator ${data.admin.email} created successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create admin.");
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (id: string, newRole: AdminRole) => {
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminRole: newRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update role.");
      }
      setAdmins((prev) => prev.map((a) => (a._id === id ? data.admin : a)));
      setSuccessMsg(`Updated role for ${data.admin.email} to ${ADMIN_ROLE_LABELS[newRole]}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role.");
    }
  };

  const handleToggleActive = async (target: AdminUserDTO) => {
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${target._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAdminActive: !target.isAdminActive }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update status.");
      }
      setAdmins((prev) =>
        prev.map((a) => (a._id === target._id ? data.admin : a))
      );
      setSuccessMsg(
        `${data.admin.email} has been ${data.admin.isAdminActive ? "activated" : "deactivated"}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Manage Administrators
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Create administrator accounts, assign roles, and control access status.
          </p>
        </div>

        {can("admins.manage") && (
          <Button
            variant="primary"
            size="md"
            onClick={() => setModalOpen(true)}
          >
            <UserPlus className="h-4 w-4" />
            Add Administrator
          </Button>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-3.5 rounded-input bg-danger/10 border border-danger/20 flex items-center gap-2 text-xs text-danger">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-input bg-success/10 border border-success/20 flex items-center gap-2 text-xs text-success">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Table */}
      <div
        className={cn(
          "rounded-card border shadow-card overflow-hidden",
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-border"
        )}
      >
        {loading ? (
          <div className="p-12 text-center text-xs text-text-muted">
            Loading administrators...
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
                  <th className="py-3 px-4">Administrator</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => {
                  const isSelf = a._id === currentAdmin._id;
                  return (
                    <tr
                      key={a._id}
                      className={cn(
                        "border-b last:border-b-0 transition-colors",
                        darkMode
                          ? "border-slate-800 hover:bg-slate-800/40"
                          : "border-border/60 hover:bg-surface-raised/40"
                      )}
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-sm flex items-center gap-2">
                          {a.name}
                          {isSelf && (
                            <span className="text-2xs px-1.5 py-0.5 rounded-pill bg-primary/10 text-primary font-semibold">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-text-muted">{a.email}</p>
                      </td>

                      <td className="py-3 px-4">
                        {can("admins.manage") && !isSelf ? (
                          <select
                            value={a.adminRole}
                            onChange={(e) =>
                              handleRoleChange(a._id, e.target.value as AdminRole)
                            }
                            className={cn(
                              "text-xs rounded-input border px-2.5 py-1.5 font-medium focus:outline-none focus:ring-1 focus:ring-primary",
                              darkMode
                                ? "bg-slate-800 border-slate-700 text-slate-100"
                                : "bg-surface-raised border-border text-text-primary"
                            )}
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>
                                {ADMIN_ROLE_LABELS[r]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-pill bg-primary/10 text-primary">
                            {ADMIN_ROLE_LABELS[a.adminRole]}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "text-2xs font-semibold px-2.5 py-0.5 rounded-pill",
                            a.isAdminActive
                              ? "bg-success/10 text-success"
                              : "bg-danger/10 text-danger"
                          )}
                        >
                          {a.isAdminActive ? "Active" : "Deactivated"}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-xs text-text-muted">
                        {a.lastAdminLogin
                          ? new Date(a.lastAdminLogin).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Never"}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {can("admins.manage") && !isSelf && (
                          <button
                            onClick={() => handleToggleActive(a)}
                            className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-1 rounded-input text-xs font-medium border transition-colors",
                              a.isAdminActive
                                ? "border-danger/30 text-danger hover:bg-danger/10"
                                : "border-success/30 text-success hover:bg-success/10"
                            )}
                          >
                            <Power className="h-3 w-3" />
                            {a.isAdminActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Admin Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={cn(
              "rounded-2xl border shadow-2xl max-w-md w-full p-6 animate-fade-in",
              darkMode
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-border text-text-primary"
            )}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Create New Administrator</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                  className={cn(
                    "w-full h-10 rounded-input border px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary",
                    darkMode
                      ? "bg-slate-800 border-slate-700"
                      : "bg-surface border-border"
                  )}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="moderator@worthly.com"
                  required
                  className={cn(
                    "w-full h-10 rounded-input border px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary",
                    darkMode
                      ? "bg-slate-800 border-slate-700"
                      : "bg-surface border-border"
                  )}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Temporary Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  required
                  minLength={8}
                  className={cn(
                    "w-full h-10 rounded-input border px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary",
                    darkMode
                      ? "bg-slate-800 border-slate-700"
                      : "bg-surface border-border"
                  )}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Admin Role</label>
                <select
                  value={adminRole}
                  onChange={(e) => setAdminRole(e.target.value as AdminRole)}
                  className={cn(
                    "w-full h-10 rounded-input border px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary",
                    darkMode
                      ? "bg-slate-800 border-slate-700"
                      : "bg-surface border-border"
                  )}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ADMIN_ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={creating}
                >
                  Create Admin
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
