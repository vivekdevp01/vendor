import { configureStore } from "@reduxjs/toolkit";
import utilReducer from "./slices/utilSlice";
import VendorDetailsReducer from "./slices/VendorDetails";
import AdminDetailReducer from "./slices/AdminDetails";

export const store = configureStore({
  reducer: {
    utils: utilReducer,
    vendorDetails: VendorDetailsReducer,
    adminDetail: AdminDetailReducer,
  },
});
