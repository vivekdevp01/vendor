import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  loading: false,
  isEdit: false,
  registerStep: 0,
  message: null,
};

const utilSlice = createSlice({
  name: "utils",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    resetLoading: (state) => {
      state.loading = false;
    },
    setIsEdit: (state, action) => {
      state.isEdit = action.payload;
    },
    setRegisterStep: (state, action) => {
      state.registerStep = action.payload;
    },
    setMessage: (state, action) => {
      state.message = action.payload;
    },
  },
});

export const {
  setLoading,
  resetLoading,
  setIsEdit,
  setRegisterStep,
  setMessage,
} = utilSlice.actions;
export default utilSlice.reducer;
