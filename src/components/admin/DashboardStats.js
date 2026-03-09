"use client";
import { FiUsers, FiCheckCircle, FiClock } from "react-icons/fi";
import { useEffect, useState } from "react";

export default function DashboardStats() {
  const [stats, setStats] = useState({
    totalVendors: 0,
    approvedVendors: 0,
    pendingVendors: 0,
    rejectedVendors: 0,
  });

  useEffect(() => {
    // Fetch stats from API
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/vendors/stats");
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Vendors",
      value: stats.totalVendors,
      icon: <FiUsers className="w-6 h-6" />,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Approved",
      value: stats.approvedVendors,
      icon: <FiCheckCircle className="w-6 h-6" />,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending",
      value: stats.pendingVendors,
      icon: <FiClock className="w-6 h-6" />,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Rejected",
      value: stats.rejectedVendors,
      icon: (
        <div className="w-6 h-6 flex justify-center items-center text-2xl text-red-500">
          X
        </div>
      ),
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className="rounded-2xl bg-white shadow-lg  p-6 flex items-center justify-between border border-gray-100 "
        >
          <div>
            <p className="text-sm font-medium text-gray-500">{stat.title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {stat.value}
            </p>
          </div>
          <div className={`p-3 rounded-full ${stat.color}`}>{stat.icon}</div>
        </div>
      ))}
    </div>
  );
}
