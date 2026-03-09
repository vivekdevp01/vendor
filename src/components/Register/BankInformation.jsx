import CustomButton from "@/utils/CustomButton";
import React, { useState } from "react";
import { FaUniversity } from "react-icons/fa";
import { FiCheckCircle } from "react-icons/fi";
import { toast } from "react-toastify";

const BankDetailsForm = ({
  canceledChequeFile,
  setCanceledChequeFile,
  setBankDetails,
  setStep,
}) => {
  const [formData, setFormData] = useState({
    accountNumber: "",
    bankName: "",
    ifscCode: "",
    accountHolderName: "",
    bankState: "",
    bankAddress: "",
    bankBranch: "",
    micrCode: "",
  });

  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFilename] = useState("");

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === "ifscCode" && value.length === 11) {
      fetchBankDetails(value);
    }
  };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFilename(file.name);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // reader.result contains the base64 data
        setCanceledChequeFile(reader.result); // This will be a base64 string
      };
      reader.readAsDataURL(file); // This will give you a base64 string with data:application/pdf;base64, prefix
    }
  };
  console.log(canceledChequeFile);
  // Fetch Bank Details from IFSC API
  const fetchBankDetails = async (ifsc) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`https://ifsc.razorpay.com/${ifsc}`);
      if (!response.ok) {
        throw new Error("Invalid IFSC Code. Please check again.");
      }
      const data = await response.json();

      // Update form with API data
      setFormData((prev) => ({
        ...prev,
        bankName: data.BANK || "",
        bankBranch: data.BRANCH || "",
        bankState: data.STATE || "",
        bankAddress: data.ADDRESS || "",
        micrCode: data.MICR || "",
      }));
    } catch (err) {
      toast.error(err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setBankDetails(formData);
    const isEmptyField = Object.values(formData).some(
      (val) => val.trim() === ""
    );
    if (isEmptyField) {
      toast.error("Please fill in all fields before proceeding.");
      // alert("Please fill in all fields before proceeding.");
      return;
    }
    toast.success("Bank details submitted successfully!");
    setStep((prev) => prev + 1);
  };

  return (
    <div className="flex flex-col items-center  px-4 -mt-10 sm:px-6 ">
      {/* Header */}
      <div className="flex items-center -mt-3 gap-3">
        <FaUniversity size={32} className="text-blue-600" />
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Bank Details
        </h2>
      </div>

      {/* Bank Details Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-3xl p-3 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">
          Enter Bank Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { label: "Account No *", name: "accountNumber" },
            { label: "Account Holder Name *", name: "accountHolderName" },
            { label: "IFSC Code *", name: "ifscCode" },
            { label: "Bank Name *", name: "bankName", disabled: true },
            { label: "Bank State *", name: "bankState", disabled: true },
            { label: "Bank Address *", name: "bankAddress", disabled: false },
            { label: "Bank Branch *", name: "bankBranch", disabled: false },
            { label: "MICR Code *", name: "micrCode", disabled: false },
          ].map((field) => (
            <div key={field.name} className="flex flex-col gap-1">
              {/* Label with Error */}
              <div className="flex items-center justify-between">
                <label
                  htmlFor={field.name}
                  className="text-gray-700 text-xs font-medium"
                >
                  {field.label}
                </label>
                {errors[field.name] && (
                  <span className="text-red-500 text-xs">
                    {errors[field.name]}
                  </span>
                )}
              </div>

              {/* Input Field */}
              <div className="relative w-full">
                <FiCheckCircle
                  size={18}
                  className="absolute z-10 top-1/2 left-3 transform -translate-y-1/2 text-gray-500"
                />
                <input
                  type="text"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  id={field.name}
                  placeholder={`Enter ${field.label}`}
                  className={`border rounded-lg w-full py-3 px-8 text-sm outline-none bg-white ${
                    errors[field.name]
                      ? "border-red-500"
                      : "border-gray-300 focus:border-[#FF7F50] focus:ring-1 focus:ring-[#FFA07A]"
                  }`}
                  // disabled={field.disabled}
                  // className={`border-2 border-gray-300 rounded-full w-full py-3 px-16 focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md ${
                  //   field.disabled ? "bg-gray-200 cursor-not-allowed" : ""
                  // }`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Cancel Cheque Upload */}
        <div className="mt-4">
          {/* Label with Error */}
          <div className="flex items-center justify-between">
            <label className="text-gray-700 text-xs font-medium">
              Upload Canceled Cheque
            </label>
            {errors.cancelCheque && (
              <span className="text-red-500 text-xs">
                {errors.cancelCheque}
              </span>
            )}
          </div>

          {/* File Upload Field */}
          <div
            className={`relative border rounded-md w-full py-2 px-4 flex items-center gap-2 bg-white shadow-sm cursor-pointer hover:border-[#FF7F50] ${
              errors.cancelCheque ? "border-red-500" : "border-gray-300"
            }`}
          >
            {/* <IoCloudUploadOutline size={20} className="text-gray-500" /> */}
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <span className="text-gray-600 text-xs truncate">
              {fileName || "Choose file..."}
            </span>
          </div>
          {canceledChequeFile && (
            <p className="text-xs text-green-600 mt-1">
              File uploaded: {fileName}
            </p>
          )}
        </div>

        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        {loading && (
          <p className="text-blue-500 text-sm mt-2">Fetching bank details...</p>
        )}

        <div className="flex items-center gap-16 justify-center mt-8">
          <CustomButton onClick={() => {}} px="80px">
            Continue
          </CustomButton>
          {/* <button
            type="button"
            onClick={() => setStep((prev) => prev + 1)}
            className="text-[#FF7F50] cursor-pointer hover:underline text-sm hover:text-[#FF6347] transition"
          >
            Fill the details later?
          </button> */}
        </div>
      </form>
    </div>
  );
};

export default BankDetailsForm;
