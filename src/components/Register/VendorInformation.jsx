import CustomButton from "@/utils/CustomButton";
import React, { useState } from "react";
import { FaUser, FaBuilding, FaBriefcase, FaPhone } from "react-icons/fa";

const fieldData = [
  { label: "Full Name *", name: "name", icon: <FaUser /> },
  { label: "Organization Name *", name: "organization", icon: <FaBuilding /> },
  { label: "Designation *", name: "designation", icon: <FaBriefcase /> },
  { label: "Mobile Number *", name: "mobile", icon: <FaPhone /> },
];

const VendorDetail = ({ formData, setFormData, setStep, isMobile }) => {
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });

    // Remove error when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };
  const validateForm = () => {
    let newErrors = {};

    Object.keys(formData).forEach((key) => {
      if (!formData[key].trim()) {
        newErrors[key] = "Required";
      }
    });
    console.log(formData);
    if (formData.mobile && !/^\d{10}$/.test(formData.mobile.trim())) {
      newErrors.mobile = "Phone number must be exactly 10 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("reached");
    if (validateForm()) {
      setStep((prev) => prev + 1);
    }
    // setStep((prev) => prev + 1);
  };

  return (
    <div className="flex flex-col items-center px-4 sm:px-6 py-6 rounded-xl max-w-2xl mx-auto">
      {/* Header */}
      <h2 className="text-lg sm:text-3xl font-bold text-gray-800 flex items-center gap-2 mb-6">
        <FaUser size={28} className="text-blue-600" />
        Enter Details
      </h2>

      {/* User Details Form */}
      <form onSubmit={handleSubmit} className="w-full">
        <h3 className="text-sm md:text-base text-gray-600 mb-4 text-center font-medium">
          Personal Info
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          {fieldData.map((field) => (
            <div key={field.name} className="flex flex-col gap-1">
              <label className="text-gray-700 text-sm font-medium">
                {field.label}
              </label>
              <input
                type={field.name === "mobile" ? "number" : "text"}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={field.label}
                className={`border rounded-lg text-sm w-full py-2 px-3 outline-none bg-white transition
                ${
                  errors[field.name]
                    ? "border-red-500 focus:ring-1 focus:ring-red-300"
                    : "border-gray-300 focus:border-blue-400 focus:ring-1 focus:ring-blue-200"
                }`}
              />
              {errors[field.name] && (
                <p className="text-red-500 text-xs mt-1">
                  {errors[field.name]}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Next Button */}
        <div className="flex items-center justify-center mt-6">
          <CustomButton
            onClick={() => {}}
            py="10px"
            px={isMobile ? "60px" : "150px"}
          >
            Next
          </CustomButton>
        </div>
      </form>
    </div>
  );
};

export default VendorDetail;
