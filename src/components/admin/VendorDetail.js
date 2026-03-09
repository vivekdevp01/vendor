"use client";

import { useState, useEffect } from "react";
import { FiArrowLeft, FiSave, FiTrash2 } from "react-icons/fi";
import { FaBan } from "react-icons/fa";
import { useRouter } from "next/navigation";
import StatusBadge from "./StatusBadge";
import DocumentViewer from "../documentViewer/DocumentViewer";
import { toast } from "react-toastify";
import Loading from "@/utils/Loading";
import EditButton from "@/utils/EditButton";
import { z } from "zod";

const vendorSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  email: z.string().email("Invalid email").optional(),
  mobileNumber: z
    .string()
    .regex(/^\+?\d{10,15}$/, "Invalid mobile number")
    .optional(),
  orgName: z.string().optional(),
  designation: z.string().optional(),
  gstNumber: z
    .string()
    .regex(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      "Invalid GST number"
    )
    .optional(),
  panNumber: z
    .string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number")
    .optional(),
  blocklisted: z.boolean().optional(),
  gstFileUrl: z.string().url("Invalid URL").optional(),
  msmeNumber: z.string().optional(),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  ifscCode: z
    .string()
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code")
    .optional(),
  bankHolderName: z.string().optional(),
  bankState: z.string().optional(),
  bankAddress: z.string().optional(),
  bankBranch: z.string().optional(),
  micrCode: z
    .string()
    .regex(/^\d{9}$/, "Invalid MICR code")
    .optional(),
  msmeFileUrl: z.string().url("Invalid URL").optional(),
  canceledChequeFileUrl: z.string().url("Invalid URL").optional(),
  streetAddress: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  address3: z.string().optional(),
  country: z.string().optional(),
  stateAndCity: z.string().optional(),
  zipCode: z
    .string()
    .regex(/^\d{5,6}$/, "Invalid zip code")
    .optional(),
  phoneNumber: z
    .string()
    .regex(/^\+?\d{10,15}$/, "Invalid phone number")
    .optional(),
  website: z.string().url("Invalid URL").optional(),
  paymentMethods: z.string().optional(),
  cinNumber: z
    .string()
    .regex(/^[A-Z0-9]{21}$/, "Invalid CIN number")
    .optional(),
  companyEmail: z.string().email("Invalid email").optional(),
  companyFoundedYear: z
    .string()
    .regex(/^\d{4}$/, "Invalid year")
    .optional(),
  directorName: z.string().optional(),
  nameOfBusiness: z.string().optional(),
  businessType: z.string().optional(),
  otherGroupCompanies: z.string().optional(),
  msmeType: z.string().optional(),
  businessMsmeNumber: z.string().optional(),
});

export default function VendorDetail({ vendorId }) {
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const router = useRouter();

  useEffect(() => {
    if (!vendorId || vendorId === "undefined") {
      console.error("VendorDetail: vendorId is undefined or invalid", {
        vendorId,
      });
      setError("Invalid vendor ID");
      setLoading(false);
      return;
    }

    const fetchVendor = async () => {
      try {
        console.log("VendorDetail: Fetching vendor with ID:", vendorId);
        const res = await fetch(`/api/admin/vendors?id=${vendorId}`);
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(
            errorData.error || `Failed to fetch vendor: ${res.status}`
          );
        }
        const data = await res.json();
        console.log("VendorDetail: API response:", data);
        if (!data) {
          throw new Error("Vendor not found");
        }
        setVendor(data);
      } catch (err) {
        console.error("VendorDetail: Error fetching vendor:", err);
        setError(err.message);
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchVendor();
  }, [vendorId]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    setValidationErrors({});

    try {
      // Validate vendor data
      const result = vendorSchema.safeParse(vendor);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        setValidationErrors(errors);
        toast.error("Please fix validation errors before saving");
        setSaveLoading(false);
        return;
      }

      const payload = { id: vendorId, ...vendor };
      console.log("VendorDetail: Sending update payload:", payload);

      const res = await fetch("/api/vendors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update vendor");
      }
      const updatedVendor = await res.json();
      setVendor(updatedVendor);
      setEditMode(false);
      toast.success("Vendor updated successfully!");
    } catch (err) {
      console.error("VendorDetail: Error updating vendor:", err);
      toast.error(err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleToggleBlocklist = async () => {
    const newBlocklisted = !vendor.blocklisted;
    const action = newBlocklisted ? "blocklist" : "unblock";
    if (!confirm(`Are you sure you want to ${action} this vendor?`)) return;

    setSaveLoading(true);
    try {
      const payload = { id: vendorId, blocklisted: newBlocklisted };
      console.log("VendorDetail: Toggling blocklist:", payload);

      const res = await fetch("/api/vendors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Failed to ${action} vendor`);
      }
      const updatedVendor = await res.json();
      setVendor(updatedVendor);
      toast.success(
        `Vendor ${newBlocklisted ? "blocklisted" : "unblocked"} successfully!`
      );
    } catch (err) {
      console.error("VendorDetail: Error toggling blocklist:", err);
      toast.error(err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this vendor?")) return;
    setSaveLoading(true);
    try {
      const res = await fetch(`/api/vendors?id=${vendorId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to delete vendor");
      }
      toast.success("Vendor deleted successfully!");
      router.push("/admin/vendors");
    } catch (err) {
      console.error("VendorDetail: Error deleting vendor:", err);
      toast.error(err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-[51]">
        <Loading />
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="text-red-500 text-center py-12 font-['Segoe_UI',Arial,sans-serif]">
        {error || "Vendor not found. Please check the vendor ID or try again."}
      </div>
    );
  }

  return (
    <div className="overflow-hidden border border-gray-200 rounded">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <button
          onClick={() => router.push("/admin/vendors")}
          className="flex items-center text-[#2c3e50] hover:text-[#3498db] cursor-pointer transition"
        >
          <FiArrowLeft className="mr-2" /> Back to Vendors
        </button>
        <div className="flex space-x-3">
          <button
            onClick={() => setEditMode(!editMode)}
            className="flex items-center px-4 py-2 rounded-md"
            disabled={saveLoading}
          >
            {!editMode ? (
              <EditButton />
            ) : (
              <p className="h-[30px] bg-[#3498db] hover:bg-[#2980b9] text-white px-4 cursor-pointer rounded-md">
                Cancel
              </p>
            )}
          </button>
          <button
            onClick={handleToggleBlocklist}
            className={`flex items-center px-4 py-2 cursor-pointer rounded-md transition ${
              vendor.blocklisted
                ? "bg-green-100 text-green-700 hover:bg-green-200"
                : "bg-red-100 text-red-600 hover:bg-red-200"
            }`}
            disabled={saveLoading}
          >
            <FaBan className="mr-1" />
            {vendor.blocklisted ? "Unblock" : "Blocklist"}
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center cursor-pointer px-4 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200 transition"
            disabled={saveLoading}
          >
            <FiTrash2 className="mr-1" /> Delete
          </button>
        </div>
      </div>

      <div className="p-6">
        {saveLoading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-[51]">
            <Loading />
          </div>
        )}
        {/* Header */}
        <div className="flex items-start mb-6">
          <div className="h-16 w-16 rounded-full bg-[#3498db]/10 flex items-center justify-center text-[#3498db] text-2xl font-bold shadow">
            {vendor.name?.charAt(0) || "V"}
          </div>
          <div className="ml-4">
            <h2 className="text-2xl font-semibold text-[#2c3e50]">
              {editMode ? (
                <input
                  type="text"
                  value={vendor.name || ""}
                  onChange={(e) =>
                    setVendor({ ...vendor, name: e.target.value })
                  }
                  className={`border border-gray-300 rounded-md px-3 py-1.5 w-full focus:outline-none focus:ring-2 focus:ring-[#3498db] ${
                    validationErrors.name ? "border-red-500" : ""
                  }`}
                />
              ) : (
                vendor.name || "Unnamed Vendor"
              )}
              {validationErrors.name && (
                <p className="text-red-500 text-sm mt-1">
                  {validationErrors.name[0]}
                </p>
              )}
            </h2>
            <div className="mt-2">
              <StatusBadge status={vendor.status} />
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div>
            <Section title="Basic Information">
              <InputField
                label="Email"
                value={vendor.email}
                editable={editMode}
                onChange={(v) => setVendor({ ...vendor, email: v })}
                error={validationErrors.email}
              />
              <InputField
                label="Organization"
                value={vendor.orgName}
                editable={editMode}
                onChange={(v) => setVendor({ ...vendor, orgName: v })}
              />
              <InputField
                label="Designation"
                value={vendor.designation}
                editable={editMode}
                onChange={(v) => setVendor({ ...vendor, designation: v })}
              />
              <InputField
                label="Mobile Number"
                value={vendor.mobileNumber}
                editable={editMode}
                onChange={(v) => setVendor({ ...vendor, mobileNumber: v })}
                error={validationErrors.mobileNumber}
              />
              <InputField
                label="GST Number"
                value={vendor.gstNumber}
                editable={editMode}
                onChange={(v) => setVendor({ ...vendor, gstNumber: v })}
                error={validationErrors.gstNumber}
              />
              <InputField
                label="PAN Number"
                value={vendor.panNumber}
                editable={editMode}
                onChange={(v) => setVendor({ ...vendor, panNumber: v })}
                error={validationErrors.panNumber}
              />
              {editMode ? (
                <div className="flex items-center space-x-2 mt-2">
                  <input
                    type="checkbox"
                    checked={vendor.blocklisted || false}
                    onChange={(e) =>
                      setVendor({ ...vendor, blocklisted: e.target.checked })
                    }
                    className="h-5 w-5 text-[#3498db] rounded focus:ring-[#3498db]"
                  />
                  <label className="text-sm text-[#2c3e50]">
                    Blocklist Vendor
                  </label>
                </div>
              ) : (
                <InputField
                  label="Blocklisted"
                  value={vendor.blocklisted ? "Yes" : "No"}
                  editable={false}
                />
              )}
            </Section>
          </div>

          {/* Documents */}
          <div>
            <Section title="Documents">
              <DocumentViewer title="GST Certificate" url={vendor.gstFileUrl} />
              <DocumentViewer
                title="MSME Certificate"
                url={vendor.msmeFileUrl}
              />
              <DocumentViewer
                title="Canceled Cheque"
                url={vendor.canceledChequeFileUrl}
              />
            </Section>
          </div>

          {/* Bank Details */}
          <div>
            <Section title="Bank Details">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="MSME Number"
                  value={vendor.msmeNumber}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, msmeNumber: v })}
                />
                <InputField
                  label="Bank Name"
                  value={vendor.bankName}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, bankName: v })}
                />
                <InputField
                  label="Account Number"
                  value={vendor.accountNumber}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, accountNumber: v })}
                />
                <InputField
                  label="IFSC Code"
                  value={vendor.ifscCode}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, ifscCode: v })}
                  error={validationErrors.ifscCode}
                />
                <InputField
                  label="Account Holder Name"
                  value={vendor.bankHolderName}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, bankHolderName: v })}
                />
                <InputField
                  label="Bank State"
                  value={vendor.bankState}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, bankState: v })}
                />
                <InputField
                  label="Bank Address"
                  value={vendor.bankAddress}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, bankAddress: v })}
                />
                <InputField
                  label="Bank Branch"
                  value={vendor.bankBranch}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, bankBranch: v })}
                />
                <InputField
                  label="MICR Code"
                  value={vendor.micrCode}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, micrCode: v })}
                  error={validationErrors.micrCode}
                />
              </div>
            </Section>
          </div>

          {/* Company Details */}
          <div>
            <Section title="Company Details">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Street Address"
                  value={vendor.streetAddress}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, streetAddress: v })}
                />
                <InputField
                  label="Address 1"
                  value={vendor.address1}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, address1: v })}
                />
                <InputField
                  label="Address 2"
                  value={vendor.address2}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, address2: v })}
                />
                <InputField
                  label="Address 3"
                  value={vendor.address3}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, address3: v })}
                />
                <InputField
                  label="Country"
                  value={vendor.country}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, country: v })}
                />
                <InputField
                  label="State & City"
                  value={vendor.stateAndCity}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, stateAndCity: v })}
                />
                <InputField
                  label="Zip Code"
                  value={vendor.zipCode}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, zipCode: v })}
                  error={validationErrors.zipCode}
                />
                <InputField
                  label="Phone Number"
                  value={vendor.phoneNumber}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, phoneNumber: v })}
                  error={validationErrors.phoneNumber}
                />
                <InputField
                  label="Website"
                  value={vendor.website}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, website: v })}
                  error={validationErrors.website}
                />
                <InputField
                  label="Payment Methods"
                  value={vendor.paymentMethods}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, paymentMethods: v })}
                />
                <InputField
                  label="CIN Number"
                  value={vendor.cinNumber}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, cinNumber: v })}
                  error={validationErrors.cinNumber}
                />
                <InputField
                  label="Company Email"
                  value={vendor.companyEmail}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, companyEmail: v })}
                  error={validationErrors.companyEmail}
                />
              </div>
            </Section>
          </div>

          {/* Business Details */}
          <div>
            <Section title="Business Details">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Company Founded Year"
                  value={vendor.companyFoundedYear}
                  editable={editMode}
                  onChange={(v) =>
                    setVendor({ ...vendor, companyFoundedYear: v })
                  }
                  error={validationErrors.companyFoundedYear}
                />
                <InputField
                  label="Director Name"
                  value={vendor.directorName}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, directorName: v })}
                />
                <InputField
                  label="Name of Business"
                  value={vendor.nameOfBusiness}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, nameOfBusiness: v })}
                />
                <InputField
                  label="Business Type"
                  value={vendor.businessType}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, businessType: v })}
                />
                <InputField
                  label="Other Group Companies"
                  value={vendor.otherGroupCompanies}
                  editable={editMode}
                  onChange={(v) =>
                    setVendor({ ...vendor, otherGroupCompanies: v })
                  }
                />
                <InputField
                  label="MSME Type"
                  value={vendor.msmeType}
                  editable={editMode}
                  onChange={(v) => setVendor({ ...vendor, msmeType: v })}
                />
                <InputField
                  label="Business MSME Number"
                  value={vendor.businessMsmeNumber}
                  editable={editMode}
                  onChange={(v) =>
                    setVendor({ ...vendor, businessMsmeNumber: v })
                  }
                />
              </div>
            </Section>
          </div>
        </div>

        {/* Save/Cancel */}
        {editMode && (
          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={() => {
                setEditMode(false);
                setValidationErrors({});
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-[#2c3e50] hover:bg-gray-100"
              disabled={saveLoading}
            >
              Cancel
            </button>
            <button
              onClick={handleUpdate}
              className="px-4 py-2 bg-[#3498db] text-white rounded-md hover:bg-[#2980b9] flex items-center"
              disabled={saveLoading}
            >
              <FiSave className="mr-1" /> Save Changes
            </button>
          </div>
        )}
      </div>
      <div className="mt-8 px-6 pb-4">
        <Section title="Approval History">
          {vendor.approvals.length > 0 ? (
            <div className="space-y-4">
              {vendor.approvals.map((approval) => (
                <div
                  key={approval.id}
                  className="p-4 bg-gray-50 border rounded-lg shadow-sm"
                >
                  <div className="flex justify-between">
                    <div>
                      <p className="font-medium">
                        {approval.approver?.name || "Unknown"}
                      </p>
                      <p className="text-sm text-gray-500">
                        Level {approval.level}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        approval.status === "APPROVED"
                          ? "text-green-600"
                          : approval.status === "REJECTED"
                          ? "text-red-600"
                          : "text-yellow-600"
                      }`}
                    >
                      {approval.status}
                    </span>
                  </div>
                  {approval.comments && (
                    <p className="mt-2 text-sm text-gray-700">
                      "{approval.comments}"
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(approval.updatedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 py-1">No approval history found</p>
          )}
        </Section>
      </div>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div>
    <h3 className="text-lg font-semibold text-[#2c3e50] mb-4">{title}</h3>
    <div className="space-y-4">{children}</div>
  </div>
);

const InputField = ({ label, value, editable, onChange, error }) => (
  <div>
    <label className="block text-sm font-medium text-[#2c3e50] mb-1">
      {label}
    </label>
    {editable ? (
      <>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3498db] transition ${
            error ? "border-red-500" : ""
          }`}
        />
        {error && <p className="text-red-500 text-sm mt-1">{error[0]}</p>}
      </>
    ) : (
      <p className="text-sm text-[#2c3e50]">{value || "N/A"}</p>
    )}
  </div>
);
