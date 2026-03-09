"use client";
import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FaEnvelope, FaPhone, FaUserTie, FaMapMarkerAlt, FaUser } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { setLoading } from "@/redux/store/slices/utilSlice";
import CustomButton from "@/utils/CustomButton";
import Image from "next/image";

const fields = [
  {
    name: "email",
    placeholder: "Admin email address",
    icon: <FaEnvelope size={22} />,
    type: "email",
  },
  {
    name: "name",
    placeholder: "Admin name",
    icon: <FaUser size={22} />,
    type: "text",
  },
  {
    name: "mobileNumber",
    placeholder: "Phone number",
    icon: <FaPhone size={22} />,
    type: "tel",
  },
  {
    name: "designation",
    placeholder: "Admin designation",
    icon: <FaUserTie size={22} />,
    type: "text",
  },
  {
    name: "address",
    placeholder: "Office address",
    icon: <FaMapMarkerAlt size={22} />,
    type: "text",
  },
];

function InputField({ icon, value, onChange, placeholder, type }) {
  return (
    <div className="relative mt-7 group">
      <div className="absolute top-1/2 left-[5%] z-10 transform -translate-y-1/2 text-gray-500">
        {icon}
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        className="border-2 border-gray-300 rounded-full py-4 px-12 w-[340px] focus:border-[#FF7F50] focus:ring-2 focus:ring-[#FFA07A] outline-none bg-white/50 backdrop-blur-md"
        placeholder={placeholder}
      />
    </div>
  );
}

export default function AdminRegistration() {
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    mobileNumber: "",
    designation: "",
    address: "",
  });
  const [isChecking, setIsChecking] = useState(true);
  const [canRegister, setCanRegister] = useState(false);

  const router = useRouter();
  const dispatch = useDispatch();

  // Check if admin table is empty
  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const response = await fetch("/api/admin/check", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        const result = await response.json();

        if (response.ok && result.isEmpty) {
          setCanRegister(true);
        } else {
          toast.error("Admin already exists. Please log in.");
          router.replace("/auth/login");
        }
      } catch (err) {
        toast.error("Failed to check admin status. Please try again.");
        router.replace("/auth/login");
      } finally {
        setIsChecking(false);
      }
    };

    checkAdminStatus();
  }, [router]);

  const handleChange = (key) => (e) => {
    setFormData((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleAdminRegister = useCallback(async () => {
    dispatch(setLoading(true));

    try {
      const payload = {
        email: formData.email,
        name: formData.name || "Admin",
        mobileNumber: formData.mobileNumber,
        officeAddress: formData.address,
      };

      const response = await fetch("/api/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        dispatch(setLoading(false));
        toast.success(result.message || "Admin registered successfully!");
        router.push("/auth/login");
      } else {
        dispatch(setLoading(false));
        toast.error(result.message || "Failed to register admin");
      }
    } catch (err) {
      dispatch(setLoading(false));
      toast.error("Network error occurred. Please try again.");
    }
  }, [formData, dispatch, router]);

  if (isChecking) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!canRegister) {
    return null; // Redirect handled in useEffect
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-[#fff7f3] to-[#ff9166]/40">
      <section className="h-screen w-screen relative overflow-hidden">
        <div className="w-full flex items-start justify-start md:flex-row flex-col lg:px-0 px-12">
          <div className="flex justify-center xl:mt-10 ml-0 md:ml-8 items-center flex-col md:w-1/2 h-full md:gap-10 md:order-1 order-2 xl:pt-16">
            <h3 className="xl:text-5xl md:text-3xl text-2xl text-gray-700">
              Admin Registration
            </h3>
            <p className="xl:text-lg md:text-sm text-xs -mb-5 md:-my-6 xl:-my-4 w-[500px] text-center text-gray-500">
              Please fill in the details to register as an administrator
            </p>

            <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-8 scale-75 md:scale-100">
              {fields.map(({ name, icon, placeholder, type }) => (
                <InputField
                  key={name}
                  icon={icon}
                  value={formData[name]}
                  onChange={handleChange(name)}
                  placeholder={placeholder}
                  type={type}
                />
              ))}
            </div>

            <div className="scale-75 xl:scale-100 md:-mt-5 xl:mt-0">
              <CustomButton
                px="100px"
                size="20px"
                onClick={handleAdminRegister}
              >
                Register Admin
              </CustomButton>
            </div>
          </div>

          <div className="md:w-[50vw] md:h-screen md:order-2 order-1">
            <div className="border-3 hidden md:block right-0 xl:right-[15%] border-[#5e5e5e] rotate-45 absolute top-1/2 -translate-y-1/2 rounded-3xl w-1/3 xl:w-[25%] h-1/2"></div>
            <div className="lg:absolute md:mt-0 -mt-10 top-1/3 right-[5%] md:-translate-y-[45%]">
              <Image
                width={720}
                height={720}
                src="/Login/video1.gif"
                alt="Admin Registration Illustration"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}