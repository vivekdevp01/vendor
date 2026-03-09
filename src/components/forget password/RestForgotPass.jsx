"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AiOutlineMail } from "react-icons/ai";
import CustomButton from "@/utils/CustomButton";
import Image from "next/image";

export default function RestForgotPassword({ email,setEmail,handleSendOTP }) {
  // const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <section className="w-full">
      <div className="w-full">
        <div className="flex justify-center  items-center flex-col md:w-1/2  md:gap-10 md:order-1 order-2 ">
          <h3 className="xl:text-5xl md:text-3xl text-2xl whitespace-nowrap text-gray-700">
            Reset Your Password
          </h3>
          <p className="xl:text-lg md:text-sm text-xs -mb-5 md:-my-6 xl:-my-4 w-[500px] text-center text-gray-500">
            Enter your email to receive a password reset link.
          </p>

          <div className="mt-2 scale-75 md:scale-100">
            {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
            {message && (
              <p className="text-green-500 text-sm mb-2">{message}</p>
            )}
            <div className="relative group" style={{ userSelect: "none" }}>
              <AiOutlineMail
                size={22}
                className="absolute z-10 top-1/2 left-[5%] transform -translate-y-1/2 text-gray-500"
              />
              <input
                type="email"
                name="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-2 border-gray-300 rounded-full py-4 px-12 w-[405px] focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
                placeholder="vendor@yourcompany.com"
              />
            </div>
          </div>
          <div className="scale-75 xl:scale-100 md:-mt-5 xl:mt-0">
            <CustomButton px="130px" size="18px" onClick={handleSendOTP}>
              Send Verification OTP
            </CustomButton>
          </div>
        </div>
      </div>
    </section>
  );
}
