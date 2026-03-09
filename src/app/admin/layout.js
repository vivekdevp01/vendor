import ProtectedLayout from "@/utils/ProtectedRoute";
import "../../css/admin.css";
import Sidebar from "@/components/admin/Sidebar";

// const inter = Inter({ subsets: ['latin'] });

export default function AdminLayout({ children }) {
  return (
    <ProtectedLayout>
      <div className="flex h-screen dashboardcolor">
        <Sidebar />
        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto">{children}</div>
        </div>
      </div>
    </ProtectedLayout>
  );
}
