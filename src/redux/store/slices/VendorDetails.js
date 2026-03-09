import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";

export const fetchVendorDetails = createAsyncThunk(
  "vendor/fetchVendorDetails",
  async (id, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/vendor?id=${id}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      console.log(data)
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch vendor details");
      }

      return data;
    } catch (error) {
      console.error("Fetch vendor details error:", error);
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  vendorVerificationStatus: "PENDING",
  isVendorDetailsFetched: false,
  vendorData: null,
  loading: false,
  error: null,
};

const vendorStatusSlice = createSlice({
  name: "vendorDetails",
  initialState,
  reducers: {
    setVendorStatus: (state, action) => {
      state.vendorVerificationStatus = action.payload;
    },
    setVendorStatusFetched: (state, action) => {
      state.isVendorDetailsFetched = action.payload;
    },
    resetVendorStatus: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.isVendorDetailsFetched = true;
        state.vendorData = action.payload;
        state.vendorVerificationStatus = action.payload.status || "PENDING";
      })
      .addCase(fetchVendorDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
        state.vendorData = null;
        state.vendorVerificationStatus = "ERROR";
      });
  },
});

export const { setVendorStatus, setVendorStatusFetched, resetVendorStatus } =
  vendorStatusSlice.actions;

export default vendorStatusSlice.reducer;