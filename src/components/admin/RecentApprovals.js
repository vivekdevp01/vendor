"use client";
import { FiCheck, FiX, FiClock } from "react-icons/fi";
import { useState, useEffect } from "react";
import StatusBadge from "./StatusBadge";
import Loading from "@/utils/Loading";

export default function RecentApprovals() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApprovals = async () => {
      try {
        const res = await fetch("/api/admin/approvals/recent");
        const data = await res.json();
        setApprovals(data);
      } catch (error) {
        console.error("Error fetching approvals:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApprovals();
  }, []);

  const getActionIcon = (status) => {
    switch (status) {
      case "APPROVED":
        return <FiCheck className="w-4 h-4 text-green-500" />;
      case "REJECTED":
        return <FiX className="w-4 h-4 text-red-500" />;
      default:
        return <FiClock className="w-4 h-4 text-yellow-500" />;
    }
  };

  if (loading) {
    return (
      <div className="dashboardcard rounded-xl shadow p-6 h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-transparent border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="shadow-lg rounded-xl dashboardcard overflow-hidden h-full">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">
          Recent Approvals
        </h2>
      </div>
      <div className="divide-y divide-gray-200 h-[400px] overflow-y-auto">
        {approvals.length > 0 ? (
          approvals.map((approval) => (
            <div key={approval.id} className="px-6 py-4 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {getActionIcon(approval.status)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {approval.vendorName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(approval.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <StatusBadge status={approval.status} />
                  <span className="text-xs text-gray-500">
                    Level {approval.level}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="px-6 py-12 text-center text-gray-500">
            No recent approvals found
          </div>
        )}
      </div>
    </div>
  );
}
