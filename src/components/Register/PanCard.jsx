import React, { useState } from "react";
import { FiUpload } from "react-icons/fi";
import { BsPatchCheck } from "react-icons/bs";
import CustomButton from "@/utils/CustomButton";
import { AiOutlineMail } from "react-icons/ai";
import { toast } from "react-toastify";

export default function PanCardVerification({
  panFile,
  setPanFile,
  verifyPan,
  isGstVerified,
  setStep,
  setIsPanSubmitted,
  setPanNumber,
  panNumber,
  isMobile,
  gstNumber,
}) {
  const [error, setError] = useState("");
  const [fileName, setFilename] = useState("");

  const panFromGst = !isGstVerified
    ? null
    : setPanNumber(gstNumber.substr(2, 10));

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFilename(file.name);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // reader.result contains the base64 data
        setPanFile(reader.result); // This will be a base64 string
      };
      reader.readAsDataURL(file); // This will give you a base64 string with data:application/pdf;base64, prefix
    }
  };

  const handleSubmit = (event) => {
    // event.preventDefault();
    console.log("reached");
    if (!panNumber && panNumber.length === 0) {
      toast.error("Please enter PAN card number");
      return;
    }
    if (!isGstVerified && !panFile) {
      setError("❌ Please upload a PAN card PDF before submitting.");
      return;
    }
    verifyPan();
    setIsPanSubmitted(true);
    toast.success("Pan card uploaded successfully!");
    // alert(`Uploaded: ${panFile.name}`);
  };

  return (
    <div className="flex flex-col justify-center h-full md:-mt-12 items-center p-6">
      {/* Heading */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <BsPatchCheck size={26} />
        <h2 className="md:text-3xl text-xl whitespace-nowrap font-bold text-gray-800">
          PAN Card Detail
        </h2>
      </div>
      <div
        className="relative group mb-4 md:w-[400px]"
        style={{ userSelect: "none" }}
      >
        <AiOutlineMail
          size={22}
          className="absolute z-10 top-1/2 left-[5%] transform -translate-y-1/2 text-gray-500"
        />
        <input
          type="text"
          name="pancard"
          id="pancard"
          value={panNumber}
          onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
          className="border-2 border-gray-300 rounded-full md:text-base text-sm md:w-full py-4 px-10 md:px-16  text-center focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
          placeholder="Enter your pancard number"
        />
      </div>
      <p className="text-gray-600  mb-3 md:text-base text-sm">
        Upload your PAN card here.
      </p>

      {/* Error Message */}
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {/* File Upload Button */}
      <label htmlFor="fileUpload" className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 cursor-pointer bg-[#FF7F50] text-white py-3 px-6 rounded-full transition hover:bg-[#FF6347]">
          <FiUpload size={20} />
          <span>{panFile ? "Change File" : "Choose a File"}</span>
        </div>
        <input
          id="fileUpload"
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {/* File Preview */}
      {panFile && <p className="text-green-600 mt-2">✅ {fileName}</p>}

      {/* Submit Button */}
      <div onClick={handleSubmit} className="flex justify-center mt-6">
        <CustomButton px={isMobile ? "60px" : "160px"}>Submit</CustomButton>
      </div>

      {/* Continue without verification */}
      {isGstVerified && (
        <div className="mt-4">
          <button
            onClick={() => setStep((prev) => prev + 1)}
            className="text-[#FF7F50]  cursor-pointer hover:underline text-xs md:text-sm hover:text-[#FF6347] transition"
          >
            Continue without Filling PanCard Detail
          </button>
        </div>
      )}
    </div>
  );
}
