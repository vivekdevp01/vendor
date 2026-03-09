import CustomButton from "@/utils/CustomButton";
import React, { useState } from "react";
import { FiLock, FiCheckCircle } from "react-icons/fi";

export default function PasswordVerification({ registerUser }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    setError("");

    if (value.length < 6 && value.length > 0) {
      setPasswordError("⚠️ Password should be at least 6 characters long!");
    } else {
      setPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
    setError("");
  };

  const handlePasswordBlur = () => {
    if (password.length < 6 && password.length > 0) {
      setPasswordError("⚠️ Password should be at least 6 characters long!");
    }
  };

  const handleVerify = () => {
    if (!password || !confirmPassword) {
      setError("⚠️ Please fill in both fields!");
    } else if (password.length < 6 || confirmPassword.length < 6) {
      setError("⚠️ Password should be at least 6 characters long!");
    } else if (password !== confirmPassword) {
      setError("❌ Passwords do not match!");
    } else {
      registerUser();
    }
  };

  return (
    <div className="flex flex-col items-center p-8">
      {/* Heading with Icon */}
      <h2 className="text-3xl font-bold text-gray-800 mb-3 flex items-center gap-2">
        <FiLock className="text-[#ff9166]" /> Set Your Password
      </h2>
      <p className="text-gray-600 mb-4">
        Enter and confirm your password to proceed.
      </p>

      {/* Error Message (Above the Inputs) */}
      <div
        className={`mb-2 text-lg transition-opacity duration-300 ${
          error.includes("❌") || error.includes("⚠️")
            ? "text-red-500"
            : "text-green-600"
        } ${error ? "opacity-100" : "opacity-0"}`}
      >
        {error}
      </div>

      {/* Password Length Error (Above Set Password Input) */}
      <div
        className={`text-red-500 text-sm mb-1 transition-opacity duration-500 ${
          passwordError ? "opacity-100" : "opacity-0"
        }`}
      >
        {passwordError}
      </div>

      {/* Password Input Field */}

      <div className="relative group" style={{ userSelect: "none" }}>
        <FiLock
          size={22}
          className="absolute z-10 top-1/2 left-[5%] transform -translate-y-1/2 text-gray-500"
        />
        <input
          type="password"
          placeholder="Set Password"
          value={password}
          onChange={handlePasswordChange}
          onBlur={handlePasswordBlur}
          className="border-2 border-gray-300 rounded-full w-full py-4 px-16  focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
        />
      </div>

      {/* Confirm Password Input Field */}

      <div className="relative group mt-4" style={{ userSelect: "none" }}>
        <FiCheckCircle
          size={22}
          className="absolute z-10 top-1/2 left-[5%] transform -translate-y-1/2 text-gray-500"
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
          disabled={password.length < 6} // ✅ Confirm Password is disabled until password is 6+ characters
          className="border-2 border-gray-300 rounded-full w-full py-4 px-16  focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
        />
      </div>

      {/* Verify Button */}
      <div
        className={`mt-6 ${
          password.length < 6 || confirmPassword.length < 6
            ? "pointer-events-none opacity-40"
            : "pointer-events-auto"
        }`}
      >
        <CustomButton
          onClick={handleVerify}
          disabled={password.length < 6 || confirmPassword.length < 6}
        >
          Set Password
        </CustomButton>
      </div>
    </div>
  );
}
