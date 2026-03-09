"use client";

import ForgotOtpVerification from "@/components/forget password/ForgotOtp";
import RestForgotPassword from "@/components/forget password/RestForgotPass";
import ResetPassword from "@/components/forget password/RestPassword";
import CustomButton from "@/utils/CustomButton";
import Loading from "@/utils/Loading";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [otpToken, setOtpToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSendOTP = async () => {
    // setStep((prev) => prev + 1);
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/password/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setOtpToken(data.token);
      localStorage.setItem("otp_token", data.token);
      // setMessage(data.message);
      if (res.ok) {
        setStep(2);
        toast.success("OTP sent successfully");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const handleVerifyOTP = async () => {
    // setStep((prev) => prev + 1);

    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("otp_token");
      const joinedOtp = otp.join("");
      const res = await fetch("/api/otp/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: joinedOtp,
          token: otpToken || token,
        }),
      });

      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        toast.success("OTP verified successfully");
        setStep(3);
      }
    } catch (error) {
      toast.error("Invalid OTP. Please try again.");
      setMessage("Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("otp_token");
      const res = await fetch("/api/password/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword, token: otpToken || token }),
      });

      const data = await res.json();
      setMessage(data.message);
      if (res.ok) router.push("/auth/login");
    } catch (error) {
      toast.error("Failed to reset password. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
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
        <div className="mt-[20vh]">
          <>
            {step === 1 && (
              <RestForgotPassword
                email={email}
                setEmail={setEmail}
                handleSendOTP={handleSendOTP}
              />
            )}

            {step === 2 && (
              <ForgotOtpVerification
                otp={otp}
                setOtp={setOtp}
                handleVerifyOTP={handleVerifyOTP}
              />
            )}

            {step === 3 && (
              <ResetPassword
                newPassword={newPassword}
                setNewPassword={setNewPassword}
                handleResetPassword={handleResetPassword}
              />
            )}
          </>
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

      {message && (
        <p
          className={`mt-4 text-sm ${
            step === 3 ? "text-green-500" : "text-red-500"
          }`}
        >
          {message}
        </p>
      )}
      {loading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <Loading />
        </div>
      )}
    </>
  );
}
