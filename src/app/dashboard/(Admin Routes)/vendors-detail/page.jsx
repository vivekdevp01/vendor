"use client";

import { fetchAllVendorDetails } from "@/redux/store/slices/AdminDetails";
import React, { useEffect } from "react";
import { useDispatch } from "react-redux";

const page = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchAllVendorDetails());
  }, []);

  return <div>vendor details</div>;
};

export default page;
