// store/adminStatusSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Async thunk to fetch vendor details
export const fetchAllVendorDetails = createAsyncThunk(
  "admin/fetchAllVendorDetails",
  async ({ rejectWithValue }) => {
    try {
      const res = await fetch("/api/vendor/get-vendor");

      const data = await res.json();

      if (!res.ok)
        throw new Error(data.message || "Failed to fetch vendor details");

      return data.user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


const initialState = {
  vendorsData: null,
  error: null,
  loading: null,
};

const AdminSlice = createSlice({
  name: "admin details",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllVendorDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllVendorDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.vendorsData = action.payload;
      })
      .addCase(fetchAllVendorDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.vendorsData = null;
      });
  },
});

// export const {} = AdminSlice.actions;
export default AdminSlice.reducer;
