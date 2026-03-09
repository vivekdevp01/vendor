import React from "react";
import { BsEnvelopeFill } from "react-icons/bs";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import CustomButton from "@/utils/CustomButton";

const SendEmail = ({
  registerUser,
  gstNumber,
  email,
  isMsmeSubmitted,
  isPanSubmitted,
}) => {
  return (
    <div className="flex flex-col items-center p-6 -mt-4">
      {/* Heading */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <BsEnvelopeFill size={30} className="text-blue-600" />
        <h2 className="text-3xl font-bold text-gray-800">Send Email</h2>
      </div>
      <p className="text-gray-600 mb-6 text-center">
        Review the details before sending the email.
      </p>

      {/* GST & Email Info Card */}
      <div className="w-full max-w-md bg-white/50  shadow-lg backdrop-blur-md rounded-xl p-6 text-center">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          Business Information
        </h3>
        <div className="flex flex-col items-center gap-2">
          <p className="text-md text-gray-800">
            <strong className="text-gray-700">GST Number:</strong>{" "}
            {gstNumber || "N/A"}
          </p>
          <p className="text-md text-gray-800">
            <strong className="text-gray-700">Email:</strong> {email || "N/A"}
          </p>
        </div>
      </div>

      {/* Submission Status Card */}
      <div className="w-full max-w-md bg-white/50  shadow-lg backdrop-blur-md rounded-xl p-6 mt-4 text-center">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          Submission Status
        </h3>
        <div className="flex flex-col gap-2">
          <p className="flex items-center justify-center text-md text-gray-800">
            <strong className="text-gray-700 mr-2">MSME Certificate:</strong>{" "}
            {isMsmeSubmitted ? (
              <span className="text-green-600 flex items-center">
                <FaCheckCircle className="mr-1" /> Submitted
              </span>
            ) : (
              <span className="text-red-600 flex items-center">
                <FaTimesCircle className="mr-1" /> Not Submitted
              </span>
            )}
          </p>

          <p className="flex items-center justify-center text-md text-gray-800">
            <strong className="text-gray-700 mr-2">PAN Card:</strong>{" "}
            {isPanSubmitted ? (
              <span className="text-green-600 flex items-center">
                <FaCheckCircle className="mr-1" /> Submitted
              </span>
            ) : (
              <span className="text-red-600 flex items-center">
                <FaTimesCircle className="mr-1" /> Not Submitted
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Send Email Button */}
      <div className="flex justify-center mt-6">
        <CustomButton onClick={registerUser}>Submit for Approval</CustomButton>
      </div>
    </div>
  );
};

export default SendEmail;
