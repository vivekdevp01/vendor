"use client";
import { useState, useEffect } from "react";
import { FiArrowLeft, FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { IoIosArrowDown } from "react-icons/io";
import Link from "next/link";
import StatusBadge from "./StatusBadge";
import Loading from "@/utils/Loading";

export default function VendorsList() {
  const [vendors, setVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [nameFilter, setNameFilter] = useState("");
  const [appliedNameFilter, setAppliedNameFilter] = useState("");
  const [combinedFilter, setCombinedFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const totalPages = Math.ceil(total / limit);

  useEffect(() => {
    const fetchVendors = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });

        if (combinedFilter.startsWith("STATUS_"))
          query.append("status", combinedFilter.replace("STATUS_", ""));
        if (combinedFilter.startsWith("BLOCK_"))
          query.append("blocklisted", combinedFilter.replace("BLOCK_", ""));
        if (appliedNameFilter)
          query.append("name", appliedNameFilter);

        const res = await fetch(`/api/admin/vendors?${query.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch vendors");
        const { data, total } = await res.json();
        setVendors(data);
        setTotal(total);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, [page, appliedNameFilter, combinedFilter]);

  const handleSearch = () => {
    setAppliedNameFilter(nameFilter);
    setPage(1);
  };

  if (loading)
    return (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
        <Loading />
      </div>
    );

  if (error)
    return <div className="text-red-500 text-center py-12">{error}</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center border-b pb-4 mb-4">
        <h1 className="text-2xl font-semibold text-gray-800">
          Vendor Management
        </h1>
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative w-full md:w-60">
            <input
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search by name..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-lime-400"
            />
            <FiSearch className="absolute left-3 top-2.5 text-gray-400" />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              className="bg-lime-400 cursor-pointer hover:bg-lime-500 transition px-4 py-2 rounded-lg text-sm font-medium text-gray-900 flex items-center"
            >
              <FiSearch className="mr-2" /> Search
            </button>
            {nameFilter && (
              <button
                onClick={() => {
                  setNameFilter("");
                  setAppliedNameFilter("");
                }}
                className="bg-gray-200 hover:bg-gray-300 transition px-4 py-2 rounded-lg text-sm font-medium text-gray-700 flex items-center"
              >
                <FiX className="mr-2" /> Clear
              </button>
            )}
          </div>
          <div className="relative w-full md:w-56">
            <select
              value={combinedFilter}
              onChange={(e) => {
                setCombinedFilter(e.target.value);
                setPage(1);
              }}
              className="w-full pl-4 pr-10 py-2 rounded-lg border border-gray-300 bg-white shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-lime-400"
            >
              <option value="">All Filters</option>
              <option value="STATUS_PENDING">Status: Pending</option>
              <option value="STATUS_APPROVED">Status: Approved</option>
              <option value="STATUS_REJECTED">Status: Rejected</option>
              <option value="BLOCK_true">Blocklisted</option>
              <option value="BLOCK_false">Not Blocklisted</option>
            </select>
            <IoIosArrowDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-100">
        {vendors.length === 0 ? (
          <div className="h-[50vh] flex items-center justify-center text-gray-500 text-xl">
            No vendors found.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="">
              <tr>
                {[
                  "Name",
                  "Email",
                  "Organization",
                  "Status",
                  "Blocklisted",
                  "Created At",
                  "Actions",
                ].map((title) => (
                  <th
                    key={title}
                    className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                  >
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300">
              {vendors.map((vendor) => (
                <tr key={vendor.id}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {vendor.name || "Unnamed Vendor"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {vendor.email}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {vendor.orgName || "N/A"}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <StatusBadge status={vendor.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {vendor.blocklisted ? "Yes" : "No"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(vendor.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm flex gap-2 items-center">
                    <Link
                      href={`/admin/vendors/${vendor.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      View/Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 0 && (
        <div className="mt-6 flex justify-between items-center">
          <p className="text-sm text-gray-500">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)}{" "}
            of {total} vendors
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => page > 1 && setPage(page - 1)}
              disabled={page === 1}
              className={`px-3 py-1 border rounded-lg ${
                page === 1
                  ? "bg-gray-100 text-gray-400"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
            >
              <FiArrowLeft />
            </button>
            <button
              onClick={() => page < totalPages && setPage(page + 1)}
              disabled={page === totalPages}
              className={`px-3 py-1 border rounded-lg ${
                page === totalPages
                  ? "bg-gray-100 text-gray-400"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
            >
              <FiArrowRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}