"use client";
import React from "react";
import Loading from "./Loading";
import { useSelector } from "react-redux";

const LoadingComponent = ({ children }) => {
  const loading = useSelector((state) => state.utils.loading);
  return (
    <>
      {children}
      {loading && (
        <div className="flex items-center justify-center absolute inset-0 bg-black/50">
          <Loading />
        </div>
      )}
    </>
  );
};

export default LoadingComponent;
