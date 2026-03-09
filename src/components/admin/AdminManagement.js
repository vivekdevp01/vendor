"use client";
import { useState, useEffect } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import Link from "next/link";
import Loading from "@/utils/Loading";
import { useSession } from "next-auth/react";
import { AddAdminModal } from "./AddAdminModal";

export default function AdminManagement() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const { data: session } = useSession();
  const [newAdmin, setNewAdmin] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    designation: "",
  });

  // Fetch admins on mount
  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const res = await fetch("/api/admin/admins");
        if (!res.ok) throw new Error("Failed to fetch admins");
        const data = await res.json();
        setAdmins(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAdmins();
  }, []);

  // Handle form submission for creating a new admin
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAdmin),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create admin");
      }
      const createdAdmin = await res.json();
      setAdmins([...admins, createdAdmin]);
      setNewAdmin({ name: "", email: "", phoneNumber: "", designation: "" });
      setShowForm(false);
      alert(
        "Admin created successfully! A temporary password has been sent to their email."
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle admin deletion
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this admin?")) return;
    try {
      const res = await fetch(`/api/admin/admins?id=${id}`, {
        method: "DELETE",
        headers: { "x-admin-id": "current-admin-id" }, // Replace with actual admin ID from auth
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to delete admin");
      }
      setAdmins(admins.filter((admin) => admin.id !== id));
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
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Admin Management</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center px-4 py-2 bg-[#ADFF2F] rounded-md hover:scale-105 transition"
        >
          <FiPlus className="mr-1" /> Add Admin
        </button>
      </div>

      {/* New Admin Form */}
      {showForm && (
        <AddAdminModal
          newAdmin={newAdmin}
          setNewAdmin={setNewAdmin}
          handleSubmit={handleSubmit}
          setShowForm={setShowForm}
          showForm={showForm}
        />
      )}

      {/* Admins List */}
      <div className="p-6">
        {admins?.length === 0 ? (
          <p className="text-gray-500 text-center">No admins found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Designation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {admins.map((admin) => (
                  <tr key={admin.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {admin.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {admin.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {admin.phoneNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {admin.designation}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex space-x-2">
                      <Link
                        href={`/admin/admins/${admin.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </Link>
                      {session.user.email !== admin.email && (
                        <button
                          onClick={() => handleDelete(admin.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      )}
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
