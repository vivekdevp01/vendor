import React, { useState } from "react";
import { FiUpload } from "react-icons/fi";
import { BsPatchCheck } from "react-icons/bs";
import CustomButton from "@/utils/CustomButton";
import { AiOutlineMail } from "react-icons/ai";
import { toast } from "react-toastify";

export default function MsmeVerification({
  msmeFile,
  setMsmeFile,
  verifyMsme,
  msmeNumber,
  setMsmeNumber,
  setStep,
  setIsMsmeSubmitted,
}) {
  const [error, setError] = useState("");
  const [fileName, setFilename] = useState("");
  // const [skippedVerification, setSkippedVerification] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFilename(file.name);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // reader.result contains the base64 data
        setMsmeFile(reader.result); // This will be a base64 string
      };
      reader.readAsDataURL(file);
    }
  };
  const handleSubmit = (event) => {
    // event.preventDefault();
    if (msmeNumber.length === 0) {
      toast.error("�� Please enter your MSME number.");
      return;
    }
    if (!msmeFile) {
      toast.error("�� Please upload an MSME certificate PDF.");
      // setError("❌ Please upload an MSME certificate PDF before submitting.");
      return;
    }
    verifyMsme();
    setIsMsmeSubmitted(true);
    toast.success("MSME information submitted successfully.");
    // alert(`Uploaded: ${msmeFile.name}`);
  };

  return (
    <div className="flex flex-col justify-center items-center p-6">
      {/* Heading */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <BsPatchCheck size={26} />
        <h2 className="md:text-3xl text-xl font-bold text-gray-800">
          MSME Information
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
          name="msme"
          id="msme"
          value={msmeNumber}
          onChange={(e) => setMsmeNumber(e.target.value)}
          className="border-2 border-gray-300 rounded-full md:text-base text-sm md:w-full py-4 px-10 md:px-16  text-center focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
          placeholder="Enter your Msme number"
        />
      </div>
      <p className="text-gray-600 mb-4 md:mb-6 whitespace-nowrap text-xs">
        Upload your MSME certificate here.
      </p>

      {/* Error Message */}
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {/* File Upload Button */}
      <label htmlFor="msmeUpload" className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 cursor-pointer bg-[#FF7F50] text-white py-3 px-6 rounded-full transition hover:bg-[#FF6347]">
          <FiUpload size={20} />
          <span>{msmeFile ? "Change File" : "Choose a File"}</span>
        </div>
        <input
          id="msmeUpload"
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {/* File Preview */}
      {msmeFile && <p className="text-green-600 mt-2">✅ {fileName}</p>}

      {/* Submit Button */}
      <div className="flex justify-center mt-6">
        <CustomButton onClick={handleSubmit} disabled={!msmeFile}>
          Submit
        </CustomButton>
      </div>

      {/* Continue without verification */}
      <div className="mt-4">
        <button
          className="text-[#FF7F50] cursor-pointer  hover:underline text-sm hover:text-[#FF6347] transition"
          onClick={() => setStep((prev) => prev + 1)}
        >
          Dont have MSME certificate?
        </button>
      </div>

      {/* Show message if user skips verification
      {skippedVerification && (
        <p className="text-gray-600 mt-2 italic">
          You chose to continue without MSME verification.
        </p>
      )} */}
    </div>
  );
}
