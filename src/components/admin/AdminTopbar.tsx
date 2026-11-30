"use client";

import { useState } from "react";
import { useSidebar } from "@/components/admin/SidebarContext";
import { Bell, Settings, HelpCircle, Search, Calendar, Menu } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminTopbar() {
  const { toggle } = useSidebar();
  const [search, setSearch] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // For now just navigate to a generic search page (could be implemented later)
    if (search.trim()) {
      router.push(`/admin/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:ml-64">
        <button onClick={toggle} className="p-2 rounded-md hover:bg-gray-100"><Menu className="h-5 w-5" /></button>
      {/* Left: Global Search */}
      <form onSubmit={handleSearch} className="flex flex-1 items-center max-w-2xl">
        <div className="relative flex w-full items-center">
          <Search className="absolute left-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-input border pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </form>

      {/* Right: Actions */}
      <div className="flex items-center gap-4">
        {/* Date range selector (placeholder) */}
        <button className="inline-flex items-center gap-1 rounded-input bg-gray-100 px-2 py-1 text-sm">
          <Calendar className="h-4 w-4" />
          <span>Last 7 days</span>
        </button>

        {/* Notifications */}
        <button className="relative rounded-full p-2 hover:bg-gray-100">
          <Bell className="h-5 w-5" />
          {/* Badge – static 0 for now */}
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-xs text-white">0</span>
        </button>

        {/* Help */}
        <Link href="/admin/help" className="rounded-full p-2 hover:bg-gray-100">
          <HelpCircle className="h-5 w-5" />
        </Link>

        {/* Settings */}
        <Link href="/admin/settings" className="rounded-full p-2 hover:bg-gray-100">
          <Settings className="h-5 w-5" />
        </Link>

        {/* Profile dropdown – placeholder simple link */}
        <Link href="/admin/profile" className="flex items-center gap-2 rounded-full px-3 py-1 hover:bg-gray-100">
          <span className="text-sm font-medium">Admin</span>
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </Link>
      </div>
    </header>
  );
}
