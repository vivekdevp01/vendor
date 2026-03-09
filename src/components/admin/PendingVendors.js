"use client";
import { FiUser, FiMail, FiPhone, FiClock } from "react-icons/fi";
import { useState, useEffect } from "react";
import Link from "next/link";
import Loading from "@/utils/Loading";

export default function PendingVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPendingVendors = async () => {
      try {
        const res = await fetch("/api/admin/vendors?status=PENDING");
        const data = await res.json();
        setVendors(data.data);
      } catch (error) {
        console.error("Error fetching pending vendors:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPendingVendors();
  }, []);

  if (loading) {
    return (
      <div className="dashboardcard rounded-xl shadow p-6 h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-transparent border-b-2 border-blue-500"></div>
      </div>
    );
  }
  return (
    <div className=" rounded-xl dashboardcard shadow-lg bg- overflow-hidden h-full">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Pending Approvals
        </h2>
        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
          {vendors?.length} Pending
        </span>
      </div>
      <div className="divide-y divide-gray-200 h-[400px] overflow-y-auto">
        {vendors?.length > 0 ? (
          vendors?.map((vendor) => (
            <Link
              key={vendor.id}
              href={`/admin/vendors/${vendor.id}`}
              className="block px-6 py-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FiUser className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {vendor.name || "Unnamed Vendor"}
                  </p>
                  <p className="text-sm text-gray-500 truncate flex items-center">
                    <FiMail className="mr-1.5 h-3.5 w-3.5 flex-shrink-0" />
                    {vendor.email}
                  </p>
                  {vendor.mobileNumber && (
                    <p className="text-xs text-gray-500 truncate flex items-center mt-1">
                      <FiPhone className="mr-1.5 h-3 w-3 flex-shrink-0" />
                      {vendor.mobileNumber}
                    </p>
                  )}
                </div>
                <div className="inline-flex items-center text-xs text-yellow-600">
                  <FiClock className="mr-1.5 h-3.5 w-3.5" />
                  Pending
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="px-6 py-12 text-center text-gray-500">
            No pending vendors found
          </div>
        )}
      </div>
    </div>
  );
}
