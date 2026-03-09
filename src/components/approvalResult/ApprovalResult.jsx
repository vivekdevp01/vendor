"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function ApprovalResult() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const action = searchParams.get("action");
  const message = searchParams.get("message");

  const getContent = () => {
    switch (status) {
      case "success":
        return (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckIcon />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {action === "approve" ? "Approved!" : "Rejected!"}
            </h2>
            <p className="mt-2 text-gray-600">
              The vendor has been {action === "approve" ? "approved" : "rejected"} successfully.
            </p>
          </div>
        );

      case "info":
        return (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <InfoIcon />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {message || "Already processed"}
            </h2>
          </div>
        );

      case "error":
        return (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <ErrorIcon />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {message || "Error occurred"}
            </h2>
          </div>
        );

      default:
        return (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
              <WarningIcon />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              Invalid Request
            </h2>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="rounded-lg bg-white px-10 py-12 shadow-xl">
          {getContent()}
          <div className="mt-8">
            <Link href="/" className="flex w-full justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
              Return to Home Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// Icon components
function CheckIcon() {
  return (
    <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg className="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}