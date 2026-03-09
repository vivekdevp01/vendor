"use client";
import Loading from "@/utils/Loading";
import { useState, useEffect } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import AddApprovalModal from "./AddApprovalModal";

export default function ApproverManagement() {
  const [approvers, setApprovers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newApprover, setNewApprover] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    level: 1,
  });

  // Fetch approvers on mount
  useEffect(() => {
    const fetchApprovers = async () => {
      try {
        const res = await fetch("/api/admin/approvers");
        if (!res.ok) throw new Error("Failed to fetch approvers");
        const data = await res.json();
        setApprovers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchApprovers();
  }, []);

  // Handle form submission for creating a new approver
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/approvers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newApprover),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create approver");
      }
      const createdApprover = await res.json();
      setApprovers([
        ...approvers,
        { ...createdApprover, totalApprovals: 0, approvedCount: 0 },
      ]);
      setNewApprover({ name: "", email: "", phoneNumber: "", level: 1 });
      setShowForm(false);
      alert("Approver created successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle approver deletion
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this approver?")) return;
    try {
      const res = await fetch(`/api/admin/approvers?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to delete approver");
      }
      setApprovers(approvers.filter((approver) => approver.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="absolute inset-0 bg-black/50 flex items-center  justify-center">
        <Loading />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 text-center py-12">{error}</div>;
  }

  return (
    <div className="overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Approver Management</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex cursor-pointer items-center px-4 py-2 text-sm font-medium rounded-md transition-all duration-300 ease-in-out transform hover:scale-105 hover:bg-green-600"
          style={{ backgroundColor: "#ADFF2F", color: "#000" }}
        >
          <FiPlus className="mr-2" /> Add Approver
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <AddApprovalModal
          newApprover={newApprover}
          setNewApprover={setNewApprover}
          handleSubmit={handleSubmit}
          setShowForm={setShowForm}
        />
      )}

      {/* Table */}
      <div className="p-6">
        {approvers.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No approvers found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className=" text-gray-600 uppercase text-xs font-medium tracking-wider">
                <tr>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Email</th>
                  <th className="px-6 py-3 text-left">Phone</th>
                  <th className="px-6 py-3 text-left">Level</th>
                  <th className="px-6 py-3 text-left">Total Approvals</th>
                  <th className="px-6 py-3 text-left">Approved</th>
                  <th className="px-6 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {approvers.map((approver) => (
                  <tr key={approver.id} className="hover:">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {approver.name}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {approver.email}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {approver.phoneNumber}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {approver.level}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {approver.totalApprovals}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {approver.approvedCount}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDelete(approver.id)}
                        className="text-red-600 hover:text-red-800 cursor-pointer transition"
                        title="Delete"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
