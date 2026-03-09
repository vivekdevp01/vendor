"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AiOutlineMail } from "react-icons/ai";
import { FaUserLock } from "react-icons/fa";
import CustomButton from "@/utils/CustomButton";
import Image from "next/image";
import { signIn, useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { redirect } from "next/navigation";
import { useDispatch } from "react-redux";
import { setLoading, setMessage } from "@/redux/store/slices/utilSlice";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [year, setYear] = useState(new Date().getFullYear());
  // const router = useRouter();

  const dispatch = useDispatch();

  const { data: session, status } = useSession();

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSignIn = async (e) => {
    // e.preventDefault();

    dispatch(setLoading(true));
    setError(null);

    try {
      await signIn("credentials", {
        redirect: false,
        email,
        password,
      });
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Failed to sign in. Please try again.");
      // setError("Something went wrong. Please try again.");
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      if (session.user.forcePasswordChange) {
        dispatch(setMessage("Change your Password."));
        redirect("/auth/change-password");
      } else {
        if (session.user.isAdmin) {
          redirect("/admin");
        }
        redirect("/dashboard/vendor-details");
      }
    }
  }, [status]);

  return (
    <section className="h-screen w-screen relative overflow-hidden bg-gradient-to-br from-white via-[#fff7f3] to-[#ff9166]/40">
      <div className="w-full flex justify-between items-center border-b-[#454545fe] border-b border-black p-3 md:p-6">
        <div className="px-2">
          <Image
            src={"/login1.png"}
            alt="vendor Book"
            width={120}
            height={100}
            loading="eager"
            priority
            className="w-[55px]  md:w-[120px] md:h-[30px]"
          />
        </div>
        <div className="flex  text-[10px] whitespace-nowrap   md:text-base justify-between items-center gap-3 md:gap-5">
          <div>Don't have an account?</div>
          <Link href="/auth/register">
            <CustomButton py="3px" size="12px" onClick={() => {}}>
              Register
            </CustomButton>
          </Link>
        </div>
      </div>
      <div className="w-full flex items- justify-start md:flex-row flex-col lg:px-0 px-12">
        <div className="flex justify-center xl:mt-10 items-center flex-col md:w-1/2 h-full md:gap-10 md:order-1 order-2 xl:pt-16">
          <h3 className="xl:text-5xl  md:text-3xl text-2xl whitespace-nowrap text-gray-700">
            Welcome to VendorBook
          </h3>
          <p className="xl:text-lg md:text-sm text-xs -mb-5 md:-my-6 xl:-my-4 w-[500px] text-center text-gray-500">
            Quick, Easy, Seamless Vendor Onboarding
          </p>

          <div className="mt-2 scale-75 md:scale-100">
            {/* {error && <p className="text-red-500 text-sm mb-2">{error}</p>} */}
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
                className="border-2 border-gray-300 rounded-full py-4 px-12 w-[340px] focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
                placeholder="vendor@yourcompany.com"
              />
            </div>
            <div className="relative mt-7 group" style={{ userSelect: "none" }}>
              <FaUserLock
                size={22}
                className="absolute top-1/2 left-[5%] z-10 transform -translate-y-1/2 text-gray-500"
              />
              <input
                type="password"
                name="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-2 border-gray-300 rounded-full py-4 px-12 w-[340px] focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
                placeholder="Enter your password"
              />
            </div>
            <p className="mt-2 text-right cursor-pointer text-gray-600 hover:underline">
              <Link href={"/auth/forgot-password"}>Forgot Password?</Link>
            </p>
          </div>
          <div className="scale-75 xl:scale-100  md:-mt-5 xl:mt-0">
            <CustomButton px="150px" size="20px" onClick={handleSignIn}>
              Login
            </CustomButton>
          </div>
        </div>
        <div className="md:w-[50vw]  md:h-screen md:order-2 order-1">
          <div className="border-3 hidden md:block right-0 xl:right-[20%] border-[#5e5e5e] rotate-45 absolute top-1/2 -translate-y-1/2 rounded-3xl w-1/3 xl:w-[25%] h-1/2"></div>
          <div className="lg:absolute md:mt-0 -mt-10 top-1/3 right-[10%] md:-translate-y-[45%]">
            <Image
              width={720}
              height={720}
              src="/Login/video1.gif"
              alt="Login Illustration"
              className=""
            />
          </div>
        </div>
      </div>
      <div className="absolute  text-xs md:text-sm text-neutral-800   bottom-[2%] right-5">
        VendorBook &#169; {year} Powered by -
        <Link
          className="text-black hover:text-neutral-800 hover:underline"
          target="__blank"
          href="https://www.steploops.com/"
        >
          www.steploops.com
        </Link>
      </div>
    </section>
  );
}
