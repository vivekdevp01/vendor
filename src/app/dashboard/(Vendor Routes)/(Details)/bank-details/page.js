"use client";
import { setIsEdit, setLoading } from "@/redux/store/slices/utilSlice";
import EditButton from "@/utils/EditButton";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchVendorDetails } from "@/redux/store/slices/VendorDetails";
import Loading from "@/utils/Loading";

const bankFields = [
  {
    label: "Account Number",
    type: "text",
    placeholder: "Enter account number",
    serverLabel: "accountNumber",
  },
  {
    label: "IFSC Code",
    type: "text",
    placeholder: "Enter IFSC code",
    serverLabel: "ifscCode",
  },
  {
    label: "Bank Name",
    type: "text",
    placeholder: "Enter bank name",
    serverLabel: "bankName",
  },
  {
    label: "Bank Holder Name",
    type: "text",
    placeholder: "Enter bank holder name",
    serverLabel: "bankHolderName",
  },
  {
    label: "Bank State",
    type: "text",
    placeholder: "Enter bank state",
    serverLabel: "bankState",
  },
  {
    label: "Bank Address",
    type: "text",
    placeholder: "Enter bank address",
    serverLabel: "bankAddress",
  },
  {
    label: "Bank Branch",
    type: "text",
    placeholder: "Enter bank branch",
    serverLabel: "bankBranch",
  },
  {
    label: "MICR Code",
    type: "text",
    placeholder: "Enter MICR code",
    serverLabel: "micrCode",
  },
  // {
  //   label: "MSME Number",
  //   type: "text",
  //   placeholder: "Enter MSME number",
  //   serverLabel: "msmeNumber",
  // },
];

const BankForm = () => {
  const dispatch = useDispatch();
  const { isEdit } = useSelector((state) => state.utils);
  const { vendorData, loading } = useSelector((state) => state.vendorDetails);

  const [formState, setFormState] = useState({
    accountNumber: "",
    ifscCode: "",
    bankName: "",
    bankHolderName: "",
    bankState: "",
    bankAddress: "",
    bankBranch: "",
    micrCode: "",
    msmeNumber: "",
  });
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    dispatch(setIsEdit(false));
    dispatch(setLoading(false));
  }, [dispatch]);

  useEffect(() => {
    if (vendorData) {
      setFormState({
        accountNumber: vendorData.accountNumber || "",
        ifscCode: vendorData.ifscCode || "",
        bankName: vendorData.bankName || "",
        bankHolderName: vendorData.bankHolderName || "",
        bankState: vendorData.bankState || "",
        bankAddress: vendorData.bankAddress || "",
        bankBranch: vendorData.bankBranch || "",
        micrCode: vendorData.micrCode || "",
        msmeNumber: vendorData.msmeNumber || "",
      });
    }
  }, [vendorData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaveLoading(true);
    try {
      const res = await fetch("/api/vendor", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: vendorData.id,
          ...formState,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update bank details");
      }

      dispatch(fetchVendorDetails(vendorData.id)); // Refresh data
      toast.success("Bank details updated successfully");
      dispatch(setIsEdit(false));
    } catch (error) {
      console.error("Update bank details error:", error);
      toast.error(error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-semibold text-[#2c3e50]">
          Bank Details Form
        </h2>
        {!isEdit ? (
          <EditButton onClick={() => dispatch(setIsEdit(true))} />
        ) : (
          <div className="w-[40px] h-[30px] opacity-0"></div>
        )}
      </div>
      {(loading || saveLoading) && (
        <div className="absolute bg-black/80 inset-0 z-[51] flex items-center justify-center">
          <Loading />
        </div>
      )}
      <form className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
        {bankFields.map((field) => (
          <div key={field.serverLabel} className="flex flex-col">
            <label className="font-medium text-[#2c3e50] mb-1">
              {field.label}
            </label>
            <input
              type={field.type}
              name={field.serverLabel}
              placeholder={field.placeholder}
              value={formState[field.serverLabel] || ""}
              onChange={handleInputChange}
              disabled={!isEdit}
              className={`border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#3498db] transition ${
                isEdit ? "border-[#2c3e50]" : "border-0"
              }`}
            />
          </div>
        ))}
      </form>
      {isEdit && (
        <div className="mt-6 flex gap-5 justify-center">
          <button
            onClick={() => dispatch(setIsEdit(false))}
            className="bg-red-500 rounded-md text-white p-2 w-[150px] hover:bg-red-600 transition"
            disabled={saveLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="bg-green-500 rounded-md text-white p-2 w-[150px] hover:bg-green-600 transition"
            disabled={saveLoading}
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
};

export default BankForm;
