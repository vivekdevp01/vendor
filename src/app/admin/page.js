"use client";

import DashboardStats from "@/components/admin/DashboardStats";
import PendingVendors from "@/components/admin/PendingVendors";
import RecentApprovals from "@/components/admin/RecentApprovals";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>

      <DashboardStats />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentApprovals />
        <PendingVendors />
      </div>
    </div>
  );
}
