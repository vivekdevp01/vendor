"use client";
import { setIsEdit, setLoading } from "@/redux/store/slices/utilSlice";
import EditButton from "@/utils/EditButton";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchVendorDetails } from "@/redux/store/slices/VendorDetails";
import Loading from "@/utils/Loading";

const formFields = [
  {
    label: "Street Address",
    type: "text",
    placeholder: "Enter street address",
    serverLabel: "streetAddress",
  },
  {
    label: "Address 1",
    type: "text",
    placeholder: "Enter address 1",
    serverLabel: "address1",
  },
  {
    label: "Address 2",
    type: "text",
    placeholder: "Enter address 2",
    serverLabel: "address2",
  },
  {
    label: "Address 3",
    type: "text",
    placeholder: "Enter address 3",
    serverLabel: "address3",
  },
  {
    label: "Country",
    type: "text",
    placeholder: "Enter country",
    serverLabel: "country",
  },
  {
    label: "State & City",
    type: "text",
    placeholder: "Enter state & city",
    serverLabel: "stateAndCity",
  },
  {
    label: "Zip Code",
    type: "text",
    placeholder: "Enter zip code",
    serverLabel: "zipCode",
  },
  {
    label: "Phone Number",
    type: "text",
    placeholder: "Enter phone number",
    serverLabel: "phoneNumber",
  },
  {
    label: "Website",
    type: "text",
    placeholder: "Enter website URL",
    serverLabel: "website",
  },
  {
    label: "Payment Methods",
    type: "text",
    placeholder: "Enter payment methods",
    serverLabel: "paymentMethods",
  },
  {
    label: "CIN Number",
    type: "text",
    placeholder: "Enter CIN number",
    serverLabel: "cinNumber",
  },
  {
    label: "Company Email",
    type: "email",
    placeholder: "Enter company email",
    serverLabel: "companyEmail",
  },
];

const CompanyDetails = () => {
  const dispatch = useDispatch();
  const { isEdit } = useSelector((state) => state.utils);
  const { vendorData, loading } = useSelector((state) => state.vendorDetails);

  const [formState, setFormState] = useState({
    streetAddress: "",
    address1: "",
    address2: "",
    address3: "",
    country: "",
    stateAndCity: "",
    zipCode: "",
    phoneNumber: "",
    website: "",
    paymentMethods: "",
    cinNumber: "",
    companyEmail: "",
  });
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    dispatch(setIsEdit(false));
    dispatch(setLoading(false));
  }, [dispatch]);

  useEffect(() => {
    if (vendorData) {
      setFormState({
        streetAddress: vendorData.streetAddress || "",
        address1: vendorData.address1 || "",
        address2: vendorData.address2 || "",
        address3: vendorData.address3 || "",
        country: vendorData.country || "",
        stateAndCity: vendorData.stateAndCity || "",
        zipCode: vendorData.zipCode || "",
        phoneNumber: vendorData.phoneNumber || "",
        website: vendorData.website || "",
        paymentMethods: vendorData.paymentMethods || "",
        cinNumber: vendorData.cinNumber || "",
        companyEmail: vendorData.companyEmail || "",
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
        throw new Error(data.error || "Failed to update company details");
      }
      dispatch(fetchVendorDetails(vendorData.id)); // Refresh data
      toast.success("Company details updated successfully");
      dispatch(setIsEdit(false));
    } catch (error) {
      console.error("Update company details error:", error);
      toast.error(error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-semibold text-[#2c3e50]">
          Company Details Form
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
        {formFields.map((field) => (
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
              className={`border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#ffb8a9] transition ${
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

export default CompanyDetails;
