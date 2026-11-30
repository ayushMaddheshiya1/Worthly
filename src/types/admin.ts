/* ==========================================================================
   Admin Types & Permission System — Worthly
   ========================================================================== */

/** Granular admin roles within the admin panel */
export type AdminRole =
  | "super_admin"
  | "product_manager"
  | "review_moderator"
  | "analyst";

/** Permission keys for the admin panel */
export type AdminPermission =
  | "dashboard.view"
  | "products.view"
  | "products.manage"
  | "categories.view"
  | "categories.manage"
  | "brands.view"
  | "brands.manage"
  | "reviews.view"
  | "reviews.manage"
  | "users.view"
  | "users.manage"
  | "admins.view"
  | "admins.manage"
  | "analytics.view"
  | "settings.view"
  | "settings.manage"
  | "login_logs.view";

/** Maps each admin role to its granted permissions */
export const ADMIN_ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  super_admin: [
    "dashboard.view",
    "products.view",
    "products.manage",
    "categories.view",
    "categories.manage",
    "brands.view",
    "brands.manage",
    "reviews.view",
    "reviews.manage",
    "users.view",
    "users.manage",
    "admins.view",
    "admins.manage",
    "analytics.view",
    "settings.view",
    "settings.manage",
    "login_logs.view",
  ],
  product_manager: [
    "dashboard.view",
    "products.view",
    "products.manage",
    "categories.view",
    "categories.manage",
    "brands.view",
    "brands.manage",
    "analytics.view",
  ],
  review_moderator: [
    "dashboard.view",
    "reviews.view",
    "reviews.manage",
    "analytics.view",
  ],
  analyst: [
    "dashboard.view",
    "products.view",
    "categories.view",
    "brands.view",
    "reviews.view",
    "analytics.view",
  ],
};

/** Human-readable labels for admin roles */
export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  product_manager: "Product Manager",
  review_moderator: "Review Moderator",
  analyst: "Analyst",
};

/** Check if a role has a specific permission */
export function hasPermission(
  role: AdminRole | null | undefined,
  permission: AdminPermission
): boolean {
  if (!role) return false;
  const perms = ADMIN_ROLE_PERMISSIONS[role];
  return perms ? perms.includes(permission) : false;
}

/** Check if a role has ALL of the specified permissions */
export function hasAllPermissions(
  role: AdminRole | null | undefined,
  permissions: AdminPermission[]
): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

/** Check if a role has ANY of the specified permissions */
export function hasAnyPermission(
  role: AdminRole | null | undefined,
  permissions: AdminPermission[]
): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

/** Admin login log entry */
export interface AdminLoginLogEntry {
  userId: string;
  email: string;
  adminRole: AdminRole | null;
  ip: string;
  userAgent: string;
  action: "login" | "logout" | "failed";
  failReason?: string;
  createdAt: string;
}

/** Admin user DTO for the admin management UI */
export interface AdminUserDTO {
  _id: string;
  name: string;
  email: string;
  adminRole: AdminRole;
  isAdminActive: boolean;
  lastAdminLogin: string | null;
  createdAt: string;
}

/** Sidebar nav item for admin panel */
export interface AdminNavItem {
  label: string;
  href: string;
  icon: string;
  permission: AdminPermission;
}

/** Sidebar nav section */
export interface AdminNavSection {
  title: string;
  items: AdminNavItem[];
}

/** Admin sidebar navigation config */
export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    title: "Main",
    items: [
      { label: "Dashboard", href: "/admin", icon: "LayoutDashboard", permission: "dashboard.view" },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Products", href: "/admin/products", icon: "Package", permission: "products.view" },
      { label: "Categories", href: "/admin/categories", icon: "FolderTree", permission: "categories.view" },
      { label: "Brands", href: "/admin/brands", icon: "Tags", permission: "brands.view" },
      { label: "Reviews", href: "/admin/reviews", icon: "MessageSquare", permission: "reviews.view" },
    ],
  },
  {
    title: "Users",
    items: [
      { label: "All Users", href: "/admin/users", icon: "Users", permission: "users.view" },
      { label: "Manage Admins", href: "/admin/manage-admins", icon: "ShieldCheck", permission: "admins.view" },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { label: "Analytics", href: "/admin/analytics", icon: "BarChart3", permission: "analytics.view" },
      { label: "Login Logs", href: "/admin/login-logs", icon: "ScrollText", permission: "login_logs.view" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Private Access (.env)", href: "/admin/private-access", icon: "KeyRound", permission: "admins.view" },
      { label: "Settings", href: "/admin/settings", icon: "Settings", permission: "settings.view" },
    ],
  },
];
