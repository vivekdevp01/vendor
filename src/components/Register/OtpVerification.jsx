import CustomButton from "@/utils/CustomButton";
import React, { useRef, useState } from "react";
import { BsShieldCheck } from "react-icons/bs";

export default function OtpVerification({
  otp,
  setOtp,
  verifyOtp,
  timer,
  sendOtp,
}) {
  // const [otp, setOtp] = useState(Array(6).fill(""));
  const inputRefs = useRef([]);

  const handleKeyDown = (e) => {
    const index = inputRefs.current.indexOf(e.target);

    if (
      !/^[0-9]{1}$/.test(e.key) &&
      e.key !== "Backspace" &&
      e.key !== "Delete" &&
      e.key !== "Tab" &&
      !e.metaKey
    ) {
      e.preventDefault();
    }

    if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault(); // Prevent default behavior

      setOtp((prevOtp) => {
        const newOtp = [...prevOtp];

        if (newOtp[index] !== "") {
          // If current input has a value, just clear it
          newOtp[index] = "";
        } else if (index > 0) {
          // If empty, move focus to the previous input and clear it
          newOtp[index - 1] = "";
          inputRefs.current[index - 1].focus();
        }

        return newOtp;
      });
    }
  };

  const handleInput = (e) => {
    const { target } = e;
    const index = inputRefs.current.indexOf(target);
    if (target.value) {
      setOtp((prevOtp) => [
        ...prevOtp.slice(0, index),
        target.value,
        ...prevOtp.slice(index + 1),
      ]);
      if (index < otp.length - 1) {
        inputRefs.current[index + 1].focus();
      }
    }
  };

  const handleFocus = (e) => {
    e.target.select();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text");
    if (!new RegExp(`^[0-9]{${otp.length}}$`).test(text)) {
      return;
    }
    const digits = text.split("");
    setOtp(digits);
  };

  return (
    <section className="mb-16 p-6 pt-16 flex flex-col items-center">
      <div className="container text-center">
        {/* Heading */}
        <div className="flex gap-4 items-center justify-center mb-4">
          <BsShieldCheck size={25} />
          <h2 className="text-3xl font-bold text-gray-800">Verify OTP</h2>
        </div>

        {/* Subheading */}
        <p className="text-gray-600 mb-7 text-xs">
          Enter the 6-digit code sent to your registered email.
        </p>

        {/* OTP Input Fields */}
        <form id="otp-form" className="flex gap-3  justify-center">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              maxLength={1}
              value={digit}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onPaste={handlePaste}
              ref={(el) => (inputRefs.current[index] = el)}
              className=" w-[40px] h-[50px] md:w-[64px] md:h-[64px] text-center text-2xl font-medium text-gray-700 outline-none bg-white border border-gray-300 rounded-lg transition-all duration-300 shadow-[0_0_8px_#ff9166] focus:shadow-[0_0_15px_#ff9166] focus:scale-105 hover:shadow-[0_0_12px_#ff9166] dark:border-dark-3 dark:bg-white/5"
            />
          ))}
        </form>
        {/* Verify Button */}
        <div className="mt-12 flex justify-center">
          <CustomButton onClick={verifyOtp}>Verify OTP</CustomButton>
        </div>
      </div>
      {timer ? (
        <p className="text-orange-600 mt-4">Resend otp in: {timer} </p>
      ) : (
        <p onClick={sendOtp} className="text-orange-600 cursor-pointer mt-4">
          Resend otp
        </p>
      )}
    </section>
  );
}
