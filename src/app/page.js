import Loading from "@/utils/Loading";
import ProtectedRoute from "@/utils/ProtectedRoute";

export default function Home() {
  return (
    <>
      <ProtectedRoute>
        <Loading/>
      </ProtectedRoute>
    </>
  );
}
