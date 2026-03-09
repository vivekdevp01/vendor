import VendorDashboardDetail from "@/components/Dashboard/vendor/main/VendorDashboardDetail";

export default function layout({ children }) {
  return (
    <main>
      <VendorDashboardDetail />
      <div
        style={{
          height: "calc(100vh - 360px)",
        }}
        className="overflow-y-auto"
      >
        {children}
      </div>
    </main>
  );
}
