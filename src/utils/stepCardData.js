import {
  FaEnvelope,
  FaKey,
  FaCheckCircle,
  FaFileInvoice,
  FaIdCard, // For PAN Card Information
  FaBuilding, // For MESE Information
  FaPaperPlane, // For Confirm & Send Email
} from "react-icons/fa";

export const stepsData = [
  {
    icon: <FaEnvelope />,
    title: "Enter Email",
    description: "OTP will be sent to your email",
  },
  {
    icon: <FaCheckCircle />,
    title: "Verify OTP",
    description: "Enter the OTP received in your email",
  },
  {
    icon: <FaFileInvoice />,
    title: "Vendor Information",
    description: "Provide your details",
  },
  {
    icon: <FaFileInvoice />,
    title: "GST Verification",
    description: "Provide your GST details for verification",
  },
  {
    icon: <FaIdCard />, // Added icon for PAN Card Information
    title: "PAN Card Information",
    description: "Provide your PAN card details for verification",
  },
  {
    icon: <FaBuilding />, // Added icon for MESE Information
    title: "MSME Information",
    description: "Provide your MSME information for verification",
  },
  {
    icon: <FaKey />,
    title: "Bank Account Information",
    description: "Add your bank account information",
  },
  {
    icon: <FaPaperPlane />, // Added icon for Confirm & Send Email
    title: "Confirm for Sending Email",
    description: "Confirm the details and send the email",
  },

  // {
  //   icon: <FaKey />,
  //   title: "Set Password",
  //   description: "Create a strong password for your account",
  // },
];
