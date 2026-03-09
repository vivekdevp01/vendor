import Sidebar from "@/components/Dashboard/vendor/sidebar/Sidebar";
import ProtectedRoute from "@/utils/ProtectedRoute";

export default async function layout({ children }) {
  return (
    <ProtectedRoute>
      <section className="flex bg-gradient-to-br from-white via-[#ffe1d2]/60 to-[#ff9166]/20 overflow-hidden">
        <Sidebar />
        <div className="flex-1 h-full p-7 text-black">{children}</div>
      </section>
    </ProtectedRoute>
  );
}
