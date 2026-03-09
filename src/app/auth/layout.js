import ProtectedLayout from "@/utils/ProtectedRoute";
import ToastMessageContainer from "@/utils/ToastMessageContainer";

export default async function layout({ children }) {
  return <ToastMessageContainer>{children}</ToastMessageContainer>;
}
