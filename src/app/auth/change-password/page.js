"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { FaUserLock } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { setLoading, setMessage } from "@/redux/store/slices/utilSlice";
import CustomButton from "@/utils/CustomButton";
import Image from "next/image";

export default function ChangePassword() {
  const { data: session, status } = useSession();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const router = useRouter();

  const toastMessage = useSelector((state) => state.utils.message);
  const dispatch = useDispatch();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.email) {
      setEmail(session.user.email);
    }
  }, [status, session]);

  async function handleChangePassword(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    dispatch(setLoading(true));
    try {
      const response = await fetch("/api/password/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword: password }),
      });

      const result = await response.json();

      dispatch(setLoading(false));

      if (response.ok) {
        toast.success(result.message);
        signOut({
          // redirect: "/login",
          callbackUrl: "/auth/login"
        });
        router.push(
          session?.user?.isAdmin ? "/admin" : "/dashboard/vendor-details"
        );
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      dispatch(setLoading(false));
      toast.error("An unexpected error occurred.");
    }
  }

  useEffect(() => {
    if (toastMessage) {
      toast.success(toastMessage);
      dispatch(setMessage(null));
    }
  }, [toastMessage]);

  // if (status === "loading") return <p>Loading...</p>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-[#fff7f3] to-[#ff9166]/40">
      <section className="h-screen w-screen relative overflow-hidden bg-gradient-to-br from-white via-[#fff7f3] to-[#ff9166]/40">
        <div className="w-full flex items-start justify-start md:flex-row flex-col lg:px-0 px-12">
          <div className="flex justify-center xl:mt-10 items-center flex-col md:w-1/2 h-full md:gap-10 md:order-1 order-2 xl:pt-16">
            <h3 className="xl:text-5xl md:text-3xl text-2xl text-gray-700">
              Welcome to VendorBook
            </h3>
            <p className="xl:text-lg md:text-sm text-xs -mb-5 md:-my-6 xl:-my-4 w-[500px] text-center text-gray-500">
              Change your password
            </p>

            <div className="mt-2 scale-75 md:scale-100">
              <p className="text-lg font-semibold">
                Email:{" "}
                <span className="font-medium text-base">
                  {email || "Loading email..."}
                </span>
              </p>
              <form onSubmit={handleChangePassword}>
                <div className="relative mt-7 group">
                  <FaUserLock
                    size={22}
                    className="absolute top-1/2 left-[5%] z-10 transform -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border-2 border-gray-300 rounded-full py-4 px-12 w-[340px] focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
                    placeholder="New Password"
                  />
                </div>

                <div className="relative mt-7 group">
                  <FaUserLock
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

                <div className="scale-75 xl:scale-100 mt-5">
                  <CustomButton type="submit" px="105px" size="20px">
                    Change Password
                  </CustomButton>
                </div>
              </form>
            </div>
          </div>

          <div className="md:w-[50vw] md:h-screen md:order-2 order-1">
            <div className="border-3 hidden md:block right-0 xl:right-[20%] border-[#5e5e5e] rotate-45 absolute top-1/2 -translate-y-1/2 rounded-3xl w-1/3 xl:w-[25%] h-1/2"></div>
            <div className="lg:absolute md:mt-0 -mt-10 top-1/3 right-[10%] md:-translate-y-[45%]">
              <Image
                width={720}
                height={720}
                src="/Login/video1.gif"
                alt="Login Illustration"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
