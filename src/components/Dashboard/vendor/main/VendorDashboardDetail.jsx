"use client";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaBuilding, FaMoneyBillWave } from "react-icons/fa";
import { fetchVendorDetails } from "@/redux/store/slices/VendorDetails";
import { toast } from "react-toastify";
import Loading from "@/utils/Loading";
import { setLoading } from "@/redux/store/slices/utilSlice";

const subLinks = [
  {
    name: "Company Details",
    icon: <FaBuilding />,
    href: "/dashboard/vendor-details",
  },
  {
    name: "Business Details",
    icon: <FaBuilding />,
    href: "/dashboard/business-details",
  },
  {
    name: "Bank Details",
    icon: <FaMoneyBillWave />,
    href: "/dashboard/bank-details",
  },
];

const VendorDashboardDetail = () => {
  const { data: session } = useSession();
  const dispatch = useDispatch();
  const pathname = usePathname();
  const indicatorRef = useRef(null);
  const navRef = useRef(null);

  const { vendorData, loading, error, isVendorDetailsFetched } = useSelector(
    (state) => state.vendorDetails || {}
  );

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    gstNumber: "",
    panNumber: "",
    mobileNumber: "",
    orgName: "",
    designation: "",
    streetAddress: "",
    companyEmail: "",
    zipCode: "",
    country: "",
  });
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (session?.user?.id && !isVendorDetailsFetched) {
      dispatch(fetchVendorDetails(session.user.id));
    }
  }, [session, isVendorDetailsFetched, dispatch]);

  useEffect(() => {
    if (vendorData) {
      setFormState({
        name: vendorData.name || "",
        gstNumber: vendorData.gstNumber || "",
        panNumber: vendorData.panNumber || "",
        mobileNumber: vendorData.mobileNumber || "",
        orgName: vendorData.orgName || "",
        designation: vendorData.designation || "",
        streetAddress: vendorData.streetAddress || "",
        companyEmail: vendorData.companyEmail || "",
        zipCode: vendorData.zipCode || "",
        country: vendorData.country || "",
      });
    }
  }, [vendorData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaveLoading(true);
    try {
      const res = await fetch("/api/vendors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: session.user.id,
          ...formState,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update vendor details");
      }

      dispatch(fetchVendorDetails(session.user.id)); // Refresh data
      toast.success("Vendor details updated successfully");
      setIsEditing(false);
    } catch (error) {
      console.error("Update vendor details error:", error);
      toast.error(error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  useEffect(() => {
    if (navRef.current) {
      const activeElement = navRef.current.querySelector(
        `a[href="${pathname}"]`
      );
      if (activeElement && indicatorRef.current) {
        indicatorRef.current.style.width = `${activeElement.offsetWidth}px`;
        indicatorRef.current.style.left = `${activeElement.offsetLeft}px`;
      }
    }
  }, [pathname]);

  return (
    <section className="mx-auto px-4">
      <h1 className="text-2xl font-semibold text-[#2c3e50] mb-4">
        Vendor & Company Details
      </h1>
      <div
        className={`${
          vendorData?.status?.toLowerCase() === "approved"
            ? "bg-green-500"
            : vendorData?.status?.toLowerCase() === "rejected"
            ? "bg-red-500"
            : "bg-amber-500"
        } p-3 flex gap-3 text-white font-semibold w-full rounded-b-xl`}
      >
        <p className="mb-1">Status:</p>
        <p>{loading ? "Loading..." : vendorData?.status || "PENDING"}</p>
      </div>

      {(loading || saveLoading) && (
        <div className="absolute bg-black/80 inset-0 z-[51] flex items-center justify-center">
          <Loading />
        </div>
      )}

      <div className="border rounded-lg mt-6 py-6 px-4 ">
        {/* <div className="flex justify-end mb-4">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-[#3498db] text-white rounded-md hover:bg-[#2980b9] transition"
            disabled={saveLoading}
          >
            {isEditing ? "Cancel" : "Edit"}
          </button>
          {isEditing && (
            <button
              onClick={handleSave}
              className="ml-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
              disabled={saveLoading}
            >
              Save
            </button>
          )}
        </div> */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Vendor Fields */}
          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#2c3e50] mb-1">
              Company Name
            </label>
            <p
              // type="text"
              // name="name"
              // placeholder="Enter vendor name"
              // value={formState.orgName}
              // onChange={handleInputChange}
              // disabled={!isEditing}
              className="py-2"
            >
              {formState.orgName}
            </p>
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#2c3e50] mb-1">
              GST Number
            </label>
            <p
              // type="text"
              // name="gstNumber"
              // placeholder="Enter GST number"
              // value={formState.gstNumber}
              // onChange={handleInputChange}
              // disabled={!isEditing}
              className="py-2"
            >
              {formState.gstNumber}
            </p>
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#2c3e50] mb-1">
              PAN Number
            </label>
            <p
              type="text"
              name="panNumber"
              placeholder="Enter PAN number"
              value={formState.panNumber}
              onChange={handleInputChange}
              disabled={!isEditing}
              className="py-2"
            >
              {formState.panNumber}
            </p>
          </div>
        </div>
      </div>

      <div
        ref={navRef}
        className="relative flex gap-8 md:gap-24 border-b mt-8 border-gray-300"
      >
        {subLinks.map((link) => (
          <Link
            onClick={() => dispatch(setLoading(true))}
            key={link.name}
            href={link.href}
            className={`relative flex items-center gap-2 pb-2 transition-all duration-300 ${
              pathname === link.href
                ? "text-[#3498db] font-medium"
                : "text-[#2c3e50]"
            }`}
          >
            {link.icon} {link.name}
          </Link>
        ))}
        <div
          ref={indicatorRef}
          className="absolute bottom-0 h-[3px] bg-[#3498db] transition-all duration-300"
          style={{ width: "0px", left: "0px" }}
        />
      </div>
    </section>
  );
};

export default VendorDashboardDetail;
