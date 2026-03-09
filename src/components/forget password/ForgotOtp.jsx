"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import CustomButton from "@/utils/CustomButton";
import Image from "next/image";

export default function ForgotOtpVerification({otp, setOtp, handleVerifyOTP }) {

  const inputRefs = useRef([]);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleInput = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length === 1) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (index < 5) inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleFocus = (e) => e.target.select();

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6).split("");
    setOtp([...pastedData, ...Array(6 - pastedData.length).fill("")]);
  };

  return (
    <section>
      <div className="w-full md:flex-row flex-col px-12">
        <div className="flex justify-center xl:mt-10 items-center flex-col md:w-1/2 h-full md:gap-10 md:order-1 order-2 ">
          <h3 className="xl:text-5xl md:text-3xl text-2xl whitespace-nowrap text-gray-700">
            OTP Verification
          </h3>
          <p className="xl:text-lg md:text-sm text-xs -mb-5 md:-my-6 xl:-my-4 w-[500px] text-center text-gray-500">
            Enter the 6-digit verification code sent to your email.
          </p>

          <form id="otp-form" className="flex gap-3 justify-center mt-5">
            {otp.map((digit, index) => (
              <input
                key={index}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleInput(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onFocus={handleFocus}
                onPaste={handlePaste}
                ref={(el) => (inputRefs.current[index] = el)}
                className="w-[64px] h-[64px] text-center text-2xl font-medium text-gray-700 outline-none bg-white border border-gray-300 rounded-lg transition-all duration-300 shadow-[0_0_8px_#ff9166] focus:shadow-[0_0_15px_#ff9166] focus:scale-105 hover:shadow-[0_0_12px_#ff9166] dark:border-dark-3 dark:bg-white/5"
              />
            ))}
          </form>

          <div className="scale-75 xl:scale-100 md:-mt-5 xl:mt-0">
            <CustomButton px="150px" size="20px" onClick={handleVerifyOTP}>
              Verify OTP
            </CustomButton>
          </div>
        </div>
      </div>
    </section>
  );
}
