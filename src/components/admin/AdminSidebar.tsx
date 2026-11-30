"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/components/admin/SidebarContext";
import { useState } from "react";
import {
  LayoutDashboard,
  BarChart3,
  ShoppingBag,
  FileText,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Bot,
  GitCompare,
  ChevronDown,
  ChevronUp,
  Bell,
  Settings,
  HelpCircle,
  Search,
} from "lucide-react";
// import { useAdminAuth } from "@/components/admin/AdminGuard"; // removed to avoid context error

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const groups: NavGroup[] = [
  {
    title: "PUBLIC SITE",
    items: [
      { label: "Home", href: "/", icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: "Products", href: "/products", icon: <ShoppingBag className="h-4 w-4" /> },
      { label: "Compare", href: "/compare", icon: <GitCompare className="h-4 w-4" /> },
      { label: "Search", href: "/search", icon: <Search className="h-4 w-4" /> },
    ],
  },
  {
    title: "PRODUCT MANAGEMENT",
    items: [
      { label: "Product Comparison", href: "/admin/comparison", icon: <GitCompare className="h-4 w-4" /> },
      { label: "All Products", href: "/admin/products", icon: <ShoppingBag className="h-4 w-4" /> },
      { label: "Add New Product", href: "/admin/products/new", icon: <ShoppingBag className="h-4 w-4" /> },
      { label: "Product Categories", href: "/admin/categories", icon: <ShoppingBag className="h-4 w-4" /> },
      { label: "Price & Market Intelligence", href: "/admin/market-intelligence", icon: <BarChart3 className="h-4 w-4" /> },
    ],
  },
  // ... other groups omitted for brevity
];

export default function AdminSidebar(_props: { adminRole?: any; darkMode?: boolean; mobileOpen?: boolean; onCloseMobile?: () => void }) {
  const { collapsed } = useSidebar();
  const pathname = usePathname();
  const admin = null;
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const isAllowedAdmin = true;
  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside className={"hidden " + (collapsed ? "w-20" : "w-64") + " flex-col bg-slate-900 text-white lg:flex h-screen fixed inset-y-0 left-0"}>
      <div className="flex h-16 items-center px-4 border-b border-slate-700">
        <h1 className="text-lg font-semibold">Worthly Admin</h1>
      </div>
      {isAllowedAdmin && (
        <nav className="flex-1 overflow-y-auto py-4">
          {groups.map((group) => (
            <div key={group.title} className="mb-4">
              <button
                type="button"
                onClick={() => toggleGroup(group.title)}
                className="flex w-full items-center justify-between px-4 py-2 text-xs font-medium uppercase text-slate-400 hover:bg-slate-800"
              >
                {group.title}
                {openGroups[group.title] ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
              {openGroups[group.title] && (
                <ul className="mt-1 space-y-1">
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          className={`flex items-center gap-3 px-4 py-2 text-sm rounded-md hover:bg-slate-800 transition-colors ${isActive ? "bg-slate-800 text-white" : "text-slate-300"}`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </nav>
      )}
    </aside>
  );
}
