import AdminDetail from "@/components/admin/AdminDetail";

export default function AdminPage({ params }) {
  return <AdminDetail adminId={params.id} />;
}
