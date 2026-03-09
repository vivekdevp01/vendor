import VendorDetail from "@/components/admin/VendorDetail";

export default async function VendorPage({ params }) {
  const { id } = await params;
  return <VendorDetail vendorId={id} />;
}
