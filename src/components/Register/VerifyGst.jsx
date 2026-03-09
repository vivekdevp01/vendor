import CustomButton from "@/utils/CustomButton";
import React, { useState, useRef } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { BsPatchCheck } from "react-icons/bs";
import { FaChevronDown } from "react-icons/fa";
import { toast } from "react-toastify";

export default function GSTVerification({
  verifyGst,
  setIsGstVerified,
  setStep,
  isGstVerified,
  gstAddress,
  setGstFile,
  gstNumber,
  setGstNumber,
}) {
  // const [gst, setGst] = useState("");
  const [error, setError] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [optional, setOptional] = useState(false);
  const [fileName, setFilename] = useState("");

  const inputRef = useRef(null);

  const dummyAddresses = [
    "123, ABC Street, Mumbai, India",
    "456, XYZ Avenue, Delhi, India",
    "789, PQR Road, Bangalore, India",
  ];

  const validateGST = (gstNumber) => {
    const gstRegex =
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[A-Z0-9]{1}$/;
    return gstRegex.test(gstNumber);
  };

  const handleInputChange = (e) => {
    setGstNumber(e.target.value.toUpperCase());
    setError("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFilename(file.name);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // reader.result contains the base64 data
        setGstFile(reader.result); // This will be a base64 string
      };
      reader.readAsDataURL(file); // This will give you a base64 string with data:application/pdf;base64, prefix
    }
  };

  const handleVerify = () => {
    if (gstNumber.length === 0) {
      setError("❌ GST field should not be empty!");
      return;
    }
    if (!validateGST(gstNumber)) {
      toast.error("�� Wrong GST Number Format");
      if (inputRef.current) {
        inputRef.current.classList.add("shake");
        setTimeout(() => inputRef.current.classList.remove("shake"), 500);
      }
    } else {
      verifyGst();
    }
  };

  return (
    <div className="flex flex-col items-center p-6">
      {/* Heading */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <BsPatchCheck size={26} />
        <h2 className="md:text-3xl text-xl whitespace-nowrap font-bold  text-gray-800">
          Verify GST Number
        </h2>
      </div>
      <p className="text-gray-600 mb-6 text-xs">
        Enter your GST number and verify.
      </p>

      {/* Animated Error Message */}
      <div
        className={`mb-2 text-lg transition-opacity duration-300 ${
          error ? "text-red-500 opacity-100" : "opacity-0"
        }`}
      >
        {error}
      </div>

      {/* GST Input Field */}
      <div className="relative group w-full max-w-md">
        <FiCheckCircle
          size={22}
          className="absolute z-10 top-1/2 left-[5%] transform -translate-y-1/2 text-gray-500"
        />
        <input
          type="text"
          name="gst"
          id="gst"
          ref={inputRef}
          maxLength={15}
          value={gstNumber}
          onChange={handleInputChange}
          placeholder="Enter GST Number"
          className="border-2 border-gray-300 rounded-full w-full py-2  text-sm md:text-base md:py-4 px-12 md:px-16 focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
        />
      </div>

      {/* File Upload */}
      <div className="mt-4 relative">
        {/* <p className="absolute top-1 text-neutral-600 -left-[28%]">Optional</p> */}
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#FF7F50] file:text-white hover:file:bg-[#FF6347]"
        />
        {/* {gstFile && <p className="text-green-600 mt-2">✅ {fileName}</p>} */}
      </div>

      {/* Address Dropdown */}
      {gstAddress && gstAddress.length > 0 && (
        <div className="relative w-full mt-3 max-w-md">
          {/* Label */}
          <label htmlFor="address" className="block text-gray-700 mb-2">
            Select Address
          </label>

          {/* Custom Dropdown Button */}
          <div
            className="flex items-center justify-between w-full bg-white border-2 border-gray-300 rounded-lg py-3 px-6 cursor-pointer focus:ring-2 focus:ring-[#FFA07A] focus:border-[#FF7F50]"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span className="text-gray-800">
              {selectedAddress || "Choose an address"}
            </span>
            <FaChevronDown
              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </div>

          {/* Dropdown Menu */}
          {isOpen && (
            <ul className="absolute w-full bg-white border border-gray-300 rounded-lg mt-2 shadow-lg z-10">
              {dummyAddresses.map((address, index) => (
                <li
                  key={index}
                  onClick={() => {
                    setSelectedAddress(address);
                    setIsOpen(false);
                  }}
                  className="px-6 py-3 cursor-pointer hover:bg-[#FF7F50] hover:text-white transition"
                >
                  {address}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {/* Verify Button */}
      <div className="flex justify-center mt-6">
        {isGstVerified ? (
          <div onClick={() => setStep((prev) => prev + 1)}>
            <CustomButton>Continue</CustomButton>
          </div>
        ) : (
          <CustomButton onClick={handleVerify}>Verify GST</CustomButton>
        )}
      </div>

      {/* Continue without verification */}
      <div className="mt-4">
        <button
          onClick={() => {
            setIsGstVerified(false);
            setStep((prev) => prev + 1);
          }}
          className="text-[#FF7F50]  cursor-pointer hover:underline text-xs md:text-sm hover:text-[#FF6347] transition"
        >
          Continue without GST verification
        </button>
      </div>

      <style>
        {`
          .shake {
            animation: shake 0.3s ease-in-out;
          }
          @keyframes shake {
            0% { transform: translateX(-5px); }
            25% { transform: translateX(5px); }
            50% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
            100% { transform: translateX(0); }
          }
        `}
      </style>
    </div>
  );
}
