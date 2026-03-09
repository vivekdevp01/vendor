"use client";
import React, { useState } from "react";
import { FaLock } from "react-icons/fa";
import CustomButton from "@/utils/CustomButton";
import { toast } from "react-toastify";

export default function ResetPassword({
  newPassword,
  setNewPassword,
  handleResetPassword,
}) {
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const handleSubmit = (e) => {
    // e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    } else handleResetPassword();
  };
  return (
    <section>
      <div className="w-full  md:flex-row flex-col -mt-8">
        <div className="flex flex-col items-center md:w-1/2 h-full md:gap-10">
          <h3 className="xl:text-5xl md:text-3xl text-2xl text-gray-700">
            Reset Your Password
          </h3>
          <p className="xl:text-lg md:text-sm text-xs text-center text-gray-500">
            Enter your new password below.
          </p>
          <div className="mt-2">
            {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
            {success && (
              <p className="text-green-500 text-sm mb-2">{success}</p>
            )}
            <div className="relative group">
              <FaLock
                size={22}
                className="absolute z-10 top-1/2 left-[5%] transform -translate-y-1/2 text-gray-500"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="border-2 border-gray-300 rounded-full py-4 px-12 w-[340px] focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
                placeholder="New Password"
              />
            </div>
            <div className="relative mt-5 group">
              <FaLock
                size={22}
                className="absolute top-1/2 left-[5%] z-10 transform -translate-y-1/2 text-gray-500"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="border-2 border-gray-300 rounded-full py-4 px-12 w-[340px] focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
                placeholder="Confirm Password"
              />
            </div>
          </div>
          <div className="mt-5">
            <CustomButton px="150px" size="20px" onClick={handleSubmit}>
              Reset Password
            </CustomButton>
          </div>
        </div>
      </div>
    </section>
  );
}
