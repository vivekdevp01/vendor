"use client";

import { setMessage } from "@/redux/store/slices/utilSlice";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

const ToastMessageContainer = ({ children }) => {
  const dispatch = useDispatch();

  const tokenMessage = useSelector((state) => state.utils.message);

  useEffect(() => {
    if (tokenMessage) {
      toast.error(tokenMessage);
      dispatch(setMessage(null));
    }
  }, []);

  return <>{children}</>;
};

export default ToastMessageContainer;
