"use client";

// Removed redundant imports of AdminSidebar and AdminTopbar; AdminGuard now only provides auth context.
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
// import AdminSidebar from "./AdminSidebar";
// import AdminTopbar from "./AdminTopbar";
import { hasPermission, type AdminPermission, type AdminRole } from "@/types/admin";
import type { SafeUser } from "@/types/user";
import { cn } from "@/lib/utils/cn";

export type AdminUser = SafeUser & {
  adminRole: AdminRole;
  isAdminActive: boolean;
};

interface AdminContextValue {
  admin: AdminUser;
  permissions: AdminPermission[];
  can: (permission: AdminPermission) => boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export function useAdminAuth() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminGuard");
  }
  return ctx;
}

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [permissions, setPermissions] = useState<AdminPermission[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  const verifyAdmin = useCallback(async () => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/me", { cache: "no-store" });
      if (!res.ok) {
        router.replace(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
        return;
      }
      const data = await res.json();
      if (!data.success || !data.user) {
        router.replace(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
        return;
      }
      setAdmin(data.user);
      setPermissions(data.permissions || []);
    } catch {
      router.replace("/admin/login");
    } finally {
      setLoading(false);
    }
  }, [isLoginPage, pathname, router]);

  useEffect(() => {
    void Promise.resolve().then(() => verifyAdmin());
  }, [verifyAdmin]);

  const logout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      setAdmin(null);
      router.replace("/admin/login");
      router.refresh();
    }
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary mx-auto mb-3" />
          <p className="text-xs font-medium text-text-muted">
            Verifying administrator credentials...
          </p>
        </div>
      </div>
    );
  }

  const can = (permission: AdminPermission) =>
    hasPermission(admin.adminRole, permission);

  // Removed UI rendering from AdminGuard; it now only provides authentication context.
return (
  <AdminContext.Provider
    value={{
      admin,
      permissions,
      can,
      darkMode,
      toggleDarkMode: () => setDarkMode((prev) => !prev),
      logout,
    }}
  >
    {children}
  </AdminContext.Provider>
);

}
