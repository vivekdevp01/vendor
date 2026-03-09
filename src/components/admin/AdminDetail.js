"use client";
import { useState, useEffect } from "react";
import { FiArrowLeft, FiSave, FiEdit3 } from "react-icons/fi";
import { useRouter } from "next/navigation";
import Loading from "@/utils/Loading";
import EditButton from "@/utils/EditButton";

export default function AdminDetail({ adminId }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await fetch(`/api/admin/admins?id=${adminId}`);
        if (!res.ok) throw new Error("Failed to fetch admin");
        const data = await res.json();
        if (!data) throw new Error("Admin not found");
        setAdmin(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAdmin();
  }, [adminId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/admins", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: adminId, ...admin }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update admin");
      }
      alert("Admin updated successfully!");
      setIsEditing(false);
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error || !admin) {
    return (
      <div className="text-red-500 text-center py-12">
        {error || "Admin not found"}
      </div>
    );
  }

  return (
    <div className="rounded-xl shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <button
          onClick={() => router.push("/admin/admins")}
          className="flex items-center text-gray-600 hover:text-gray-900 cursor-pointer"
        >
          <FiArrowLeft className="mr-2" /> Back to Admins
        </button>
        <div className="flex items-center h-[30px] gap-3">
          {!isEditing ? (
            <div
              onClick={() => setIsEditing(true)}
              className="flex items-center text-white px-4 py-2 cursor-pointer"
            >
              <EditButton />
            </div>
          ) : (
            <>
              <button
                onClick={() => {
                  setIsEditing(false);
                  router.refresh(); // reset form if needed
                }}
                className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                form="admin-form"
                type="submit"
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                <FiSave className="mr-2" /> Save
              </button>
            </>
          )}
        </div>
      </div>

      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Admin Details: {admin.name}
        </h2>

        <form
          id="admin-form"
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {[
            { label: "Name", type: "text", key: "name" },
            { label: "Email", type: "email", key: "email" },
            { label: "Phone Number", type: "tel", key: "phoneNumber" },
            { label: "Designation", type: "text", key: "designation" },
          ].map(({ label, type, key }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {label}
              </label>
              <input
                type={type}
                value={admin[key] || ""}
                onChange={(e) => setAdmin({ ...admin, [key]: e.target.value })}
                className="w-full border px-3 py-2 rounded disabled:border-0"
                disabled={!isEditing}
                required
              />
            </div>
          ))}
        </form>
      </div>
    </div>
  );
}
