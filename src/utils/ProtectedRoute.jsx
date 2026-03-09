"use client";
import withAuthCheck from "./Hoc";

function ProtectedRoute({ children }) {
  return <>{children}</>;
}

export default withAuthCheck(ProtectedRoute);
