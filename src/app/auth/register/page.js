"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import "@/css/Button.css";
import CustomButton from "@/utils/CustomButton";
import Image from "next/image";
import Link from "next/link";
import StepperCard from "@/components/Register/StepCard";
import CustomBackButton from "@/utils/CustomBackButton";
import EmailForm from "@/components/Register/EmailForm";
import OtpVerification from "@/components/Register/OtpVerification";
import GSTVerification from "@/components/Register/VerifyGst";
import { stepsData } from "@/utils/stepCardData";
import PanCardVerification from "@/components/Register/PanCard";
import MsmeVerification from "@/components/Register/Msme";
import SendEmail from "@/components/Register/SendEmail";
import BankDetails from "@/components/Register/BankInformation";
import VendorDetail from "@/components/Register/VendorInformation";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { setLoading, setRegisterStep } from "@/redux/store/slices/utilSlice";

export default function Register() {
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");

  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [otpToken, setOtpToken] = useState("");

  const [isGstVerified, setIsGstVerified] = useState(false);
  const [gstNumber, setGstNumber] = useState("");
  const [gstFile, setGstFile] = useState(null);
  const [gstAddress, setGstAddress] = useState([]);

  const [panFile, setPanFile] = useState(null);
  const [panNumber, setPanNumber] = useState(null);
  const [isPanSubmitted, setIsPanSubmitted] = useState(false);

  const [msmeFile, setMsmeFile] = useState(null);
  const [isMsmeSubmitted, setIsMsmeSubmitted] = useState(false);
  const [msmeNumber, setMsmeNumber] = useState("");

  const [bankDetails, setBankDetails] = useState({
    accountNumber: "",
    bankName: "",
    ifscCode: "",
    accountHolderName: "",
    bankState: "",
    bankAddress: "",
    bankBranch: "",
    micrCode: "",
    cancelCheque: null,
  });
  const [canceledChequeFile, setCanceledChequeFile] = useState(null);

  const [timer, setTimer] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    organization: "",
    designation: "",
    mobile: "",
  });
  const [isMobile, setIsMobile] = useState(false);
  const dispatch = useDispatch();

  const router = useRouter();

  const memoizedGstAddress = useMemo(() => gstAddress, [gstAddress]);

  useEffect(() => {
    let interval;
    if (isOtpSent && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev === 1) {
            clearInterval(interval);
            setIsOtpSent(false);
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer, isOtpSent]);

  // send otp
  // const sendOtp = useCallback(async () => {
  //   if (isOtpSent) return;
  //   dispatch(setLoading(true));
  //   setIsOtpSent(true);
  //   setTimer(60);

  //   try {
  //     const res = await fetch("/api/otp/send-otp", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ email }),
  //     });
  //     const data = await res.json();
  //     setOtpToken(data.token);
  //     localStorage.setItem("otp_token", data.token);

  //     if (res.status === 409) {
  //       toast.error("User already exists");
  //       dispatch(setLoading(false));
  //       return;
  //     }

  //     if (!res.ok) throw new Error("Error sending OTP");
  //     else {
  //       setStep(2);
  //       dispatch(setLoading(false));
  //     }

  //     toast.success("OTP sent successfully!");
  //     setGstAddress([]);
  //   } catch (error) {
  //     toast.error(error.message);
  //     setIsOtpSent(false);
  //   } finally {
  //     dispatch(setLoading(false));
  //   }
  // }, [email, isOtpSent, dispatch]);
  const sendOtp = useCallback(async () => {
    if (isOtpSent) return;

    // console.log("📩 Sending OTP for:", email);

    dispatch(setLoading(true));
    setIsOtpSent(true);
    setTimer(60);

    try {
      const res = await fetch("/api/otp/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      // console.log("📡 Response status:", res.status);

      const text = await res.text();
      // console.log("📦 Raw response:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        // console.error("❌ Response is not JSON:", text);
        throw new Error("Server returned invalid response");
      }

      // console.log("✅ Parsed response:", data);

      setOtpToken(data.token);
      localStorage.setItem("otp_token", data.token);

      if (res.status === 409) {
        toast.error("User already exists");
        return;
      }

      if (!res.ok) {
        throw new Error(data.message || "Error sending OTP");
      }

      setStep(2);
      toast.success("OTP sent successfully!");
    } catch (error) {
      console.error("❌ OTP Error:", error);
      toast.error(error.message);
      setIsOtpSent(false);
    } finally {
      dispatch(setLoading(false));
    }
  }, [email, isOtpSent, dispatch]);

  // Verify OTP
  const verifyOtp = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const token = localStorage.getItem("otp_token");
      console.log(token);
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

      if (!res.ok) throw new Error("Invalid or Expired OTP, try again!");

      setStep(3);
      toast.success("OTP verified successfully!");
    } catch (error) {
      toast.error(error.message);
    } finally {
      dispatch(setLoading(false));
    }
  }, [otp, email, dispatch]);

  // Verify GST

  const verifyGst = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const res = await fetch("/api/verify/gst", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gstNumber, email }),
      });

      if (!res.ok) throw new Error("Invalid GST number!");

      setIsGstVerified(true);
      toast.success("GST Verified successfully!");
      setStep((prev) => prev + 1);
    } catch (error) {
      toast.error(error.message);
    } finally {
      dispatch(setLoading(false));
    }
  }, [gstNumber, email, dispatch]);

  // Verify PAN (Memoized)

  const verifyPan = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const res = await fetch("/api/verify/pan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ panNumber, email }),
      });

      if (!res.ok) throw new Error("Invalid PAN number!");

      setIsPanSubmitted(true);
      toast.success("PAN Verified successfully!");
      setStep(6);
    } catch (error) {
      toast.error(error.message);
    } finally {
      dispatch(setLoading(false));
    }
  }, [panNumber, email]);

  // Verify MSME
  const verifyMsme = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const res = await fetch("/api/verify/msme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ msmeNumber, email }),
      });

      if (!res.ok) throw new Error("Invalid MSME number!");

      setIsMsmeSubmitted(true);
      toast.success("MSME Verified successfully!");
      setStep(7);
    } catch (error) {
      toast.error(error.message);
    } finally {
      dispatch(setLoading(false));
    }
  }, [msmeNumber, email]);

  // Register User
  const registerUser = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const res = await fetch("/api/register-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          gstNumber,
          gstFile,
          panNumber,
          panFile,
          // gstAddress: memoizedGstAddress,
          gstAddress: null,
          name: formData.name,
          orgName: formData.organization,
          designation: formData.designation,
          mobileNumber: formData.mobile,
          msmeNumber,
          msmeFile,
          accountNumber: bankDetails.accountNumber,
          ifscCode: bankDetails.ifscCode,
          bankName: bankDetails.bankName,
          bankHolderName: bankDetails.accountHolderName,
          bankState: bankDetails.bankState,
          bankAddress: bankDetails.bankAddress,
          bankBranch: bankDetails.bankBranch,
          micrCode: bankDetails.micrCode,
          canceledChequeFile,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      toast.success(
        "Registration successful! Check your email for a temporary password.",
      );
      dispatch(setLoading(false));
      router.push("/auth/login");
    } catch (error) {
      dispatch(setLoading(false));
      toast.error(error.message);
    }
  }, [
    email,
    gstNumber,
    gstFile,
    panNumber,
    panFile,
    memoizedGstAddress,
    formData,
    msmeNumber,
    msmeFile,
    bankDetails,
    canceledChequeFile,
    router,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    // Function to check screen width
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768); // Mobile if width < 768px
    };

    handleResize(); // Set initial state
    window.addEventListener("resize", handleResize); // Listen for resize

    return () => window.removeEventListener("resize", handleResize); // Cleanup
  }, []);

  useEffect(() => {
    if (step !== 1) {
      dispatch(setRegisterStep(step - 1));
    }
  }, [step]);

  return (
    <section className="h-screen w-screen relative overflow-hidden bg-gradient-to-br from-white via-[#fff7f3] to-[#ff9166]/40">
      {/* Navbar */}

      <div className="w-full flex flex-col md:flex-row justify-between items-center border-b-[#454545fe] border-b border-black p-4 md:p-6">
        <div className="px-6">
          <Image
            src={"/login1.png"}
            alt="vendor Book"
            width={110}
            height={90}
            loading="eager"
            priority
          />
        </div>
        <div className="flex mt-3 justify-between items-center gap-3 md:gap-5">
          <h1 className="text-xs md:text-base whitespace-nowrap text-center">
            Already have an account?
          </h1>
          <Link href="/auth/login">
            <CustomButton py="3px" size="xl">
              Login
            </CustomButton>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full md:h-auto h-full flex flex-col md:flex-row items-center">
        {/* Sidebar (Stepper for Desktop) */}
        <div className="p-2 w-full md:w-[25%] px-8 hidden md:flex justify-center h-[84vh] shadow-2xl rounded-2xl">
          <StepperCard />
          <div className="absolute left-8 bottom-4">
            <CustomBackButton>Back to Home</CustomBackButton>
          </div>
        </div>

        {/* Right Section (Forms) */}
        <div className="flex pt-10 items-center   flex-1 flex-col w-full max-w-[90%] md:max-w-full">
          <div className="h-[65vh] w-full px-4">
            {step === 1 && (
              <EmailForm
                email={email}
                setEmail={setEmail}
                sendOtp={sendOtp}
                isMobile={isMobile}
              />
            )}
            {step === 2 && (
              <OtpVerification
                otp={otp}
                setOtp={setOtp}
                verifyOtp={verifyOtp}
                timer={timer}
                sendOtp={sendOtp}
              />
            )}
            {step === 3 && (
              <VendorDetail
                formData={formData}
                setFormData={setFormData}
                setStep={setStep}
                isMobile={isMobile}
              />
            )}
            {step === 4 && (
              <GSTVerification
                gstFile={gstFile}
                setGstFile={setGstFile}
                verifyGst={verifyGst}
                setStep={setStep}
                setIsGstVerified={setIsGstVerified}
                isGstVerified={isGstVerified}
                gstAddress={gstAddress}
                setGstNumber={setGstNumber}
                gstNumber={gstNumber}
              />
            )}
            {step === 5 && (
              <PanCardVerification
                panFile={panFile}
                setPanFile={setPanFile}
                verifyPan={verifyPan}
                setStep={setStep}
                isGstVerified={isGstVerified}
                setIsPanSubmitted={setIsPanSubmitted}
                setPanNumber={setPanNumber}
                panNumber={panNumber}
                isMobile={isMobile}
                gstNumber={gstNumber}
                // verifyPan={verifyPan}
              />
            )}
            {step === 6 && (
              <MsmeVerification
                msmeNumber={msmeNumber}
                msmeFile={msmeFile}
                verifyMsme={verifyMsme}
                setMsmeFile={setMsmeFile}
                setMsmeNumber={setMsmeNumber}
                setIsMsmeSubmitted={setIsMsmeSubmitted}
                setStep={setStep}
              />
            )}
            {step === 7 && (
              <BankDetails
                setBankDetails={setBankDetails}
                setStep={setStep}
                canceledChequeFile={canceledChequeFile}
                setCanceledChequeFile={setCanceledChequeFile}
              />
            )}
            {step === 8 && (
              <SendEmail
                registerUser={registerUser}
                gstNumber={gstNumber}
                email={email}
                isMsmeSubmitted={isMsmeSubmitted}
                isPanSubmitted={isPanSubmitted}
              />
            )}
          </div>

          {/* Stepper Progress */}
          <div className="flex items-center  justify-center w-full py-6">
            <div className="flex gap-2 md:gap-5">
              {Array.from({ length: stepsData.length }).map((_, index) => (
                <div
                  key={index}
                  className={`rounded-full  w-7 h-[5px] md:w-20 ${
                    step === index + 1 ? "bg-black" : "bg-[#FDFAF6]"
                  }`}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
