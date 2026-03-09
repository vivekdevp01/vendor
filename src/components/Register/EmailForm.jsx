import { useState, useEffect } from "react";
import CustomButton from "@/utils/CustomButton";
import { AiOutlineMail } from "react-icons/ai";
import { MdEmail } from "react-icons/md";
import Loading from "@/utils/Loading";
import { useSelector } from "react-redux";

export default function EmailForm({ email, setEmail, sendOtp, isMobile }) {
  return (
    <div className="flex flex-col gap-7 items-center justify-center mb-16 p-6 pt-16 w-full">
      {/* Heading */}
      <div className="text-center">
        <h2 className="text-xl whitespace-nowrap sm:text-5xl font-bold">
          Create your Vendor Account
        </h2>
        <div className="text-gray-500 text-sm sm:text-xl mt-4 flex gap-3 items-center justify-center">
          <MdEmail />
          <p>Provide your email</p>
        </div>
      </div>

      {/* Form */}
      <div className="relative group w-full md:mr-0 mr-16 md:max-w-sm max-w-lg md:px-4">
        <AiOutlineMail
          size={22}
          className="absolute z-10 top-1/2 md:left-9 left-3 transform -translate-y-1/2 text-gray-500"
        />
        <input
          type="email"
          name="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border-2 md:text-base text-sm border-gray-300 rounded-full md:w-full py-2 md:py-4 pl-12 md:pl-16 pr-10 focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
          placeholder="vendor@yourcompany.com"
        />
      </div>

      {/* Button */}
      <div className="w-full flex justify-center">
        <CustomButton onClick={sendOtp} px={isMobile ? "50px" : "125px"}>
          Send OTP
        </CustomButton>
      </div>
    </div>
  );
}
