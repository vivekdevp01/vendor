"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setMessage } from "@/redux/store/slices/utilSlice";
import Loading from "./Loading";

const withAuthCheck = (WrappedComponent) => {
  return function ProtectedRoute(props) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const dispatch = useDispatch();
    const [isAllowed, setIsAllowed] = useState(false);
    const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
    const [noAdmins, setNoAdmins] = useState(false);

    useEffect(() => {
      const checkAdminStatus = async () => {
        try {
          const response = await fetch("/api/admin/check", {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });
          const result = await response.json();
          if (response.ok && result.isEmpty) {
            setNoAdmins(true);
          } else {
            setNoAdmins(false);
          }
        } catch (err) {
          setNoAdmins(false);
        } finally {
          setIsCheckingAdmin(false);
        }
      };

      checkAdminStatus();
    }, []);

    useEffect(() => {
      if (status === "loading" || isCheckingAdmin) return;

      const currentPath = window.location.pathname;
   

      // Redirect unauthenticated users to login for other protected routes
      if (!session) {
        dispatch(setMessage("Login first to access the pages"));
        router.replace("/auth/login");
        return;
      }

      // Blocklisted user
      if (session.user?.blockListed) {
        dispatch(setMessage("You are BlockListed"));
        router.replace("/auth/login");
        return;
      }

      // Root path handling
      if (currentPath === "/") {
        if (status === "authenticated" && session.user?.isAdmin) {
          router.replace("/admin");
          return;
        } else if (status === "authenticated" && !session.user?.isAdmin) {
          router.replace("/dashboard/vendor-details");
          return;
        } else {
          router.replace("/auth/login");
          return;
        }
      }

      // Restrict auth routes for authenticated users
      if (
        currentPath === "/auth/login" ||
        currentPath === "/auth/forgot-password" ||
        currentPath === "/auth/register"
      ) {
        dispatch(setMessage("Logout first"));
        router.replace("/dashboard/vendor-details");
        return;
      }

      // Admin page access check
      if (currentPath.includes("admin") && !session.user?.isAdmin) {
        router.replace("/not-found");
        return;
      }

      if (currentPath.includes("dashboard") && session.user?.isAdmin) {
        router.replace("/not-found");
        return;
      }
      if (currentPath === "/register-admin" && noAdmins && !session) {
        setIsAllowed(true);
        return;
      }

      // Redirect authenticated users away from /register-admin
      if (currentPath === "/register-admin" && session) {
        dispatch(setMessage("Logout first to register a new admin"));
        router.replace(session.user?.isAdmin ? "/admin" : "/dashboard/vendor-details");
        return;
      }
      
      if (
        currentPath.includes("password") &&
        !session.user?.forcePasswordChange
      ) {
        dispatch(setMessage("Cannot change password now."));
        router.replace("/dashboard/vendor-details");
        return;
      }

      if (
        !currentPath.includes("password") &&
        session.user?.forcePasswordChange
      ) {
        dispatch(
          setMessage(
            "Change your password once before moving towards dashboard"
          )
        );
        router.replace("/change-password");
        return;
      }

      // All checks passed
      setIsAllowed(true);
    }, [session, status, router, dispatch, isCheckingAdmin, noAdmins]);

    // Block rendering until session and admin check are complete
    if (status === "loading" || isCheckingAdmin || !isAllowed) {
      return <Loading />;
    }

    return <WrappedComponent {...props} />;
  };
};

export default withAuthCheck;