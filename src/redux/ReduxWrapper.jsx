"use client";
import { store } from "@/redux/store/store";
import { Provider } from "react-redux";
import { ToastContainer } from "react-toastify";
import React from "react";

const ReduxWrapper = ({ children }) => {
  return (
    <Provider store={store}>
      <ToastContainer position="top-right" autoClose={3000} />
      {children}
    </Provider>
  );
};

export default ReduxWrapper;
