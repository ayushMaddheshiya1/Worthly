"use client";

import { useAdminAuth } from "@/components/admin/AdminGuard";
import DashboardClient from "@/components/dashboard/DashboardClient";

export default function AdminHomePage() {
  const { admin } = useAdminAuth();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Welcome, {admin?.name}</h1>
      <DashboardClient embeddedInAdmin />
    </div>
  );
}
