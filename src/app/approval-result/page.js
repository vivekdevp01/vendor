import { Suspense } from "react";
import ApprovalResult from "@/components/approvalResult/ApprovalResult";
import LoadingComponent from "@/utils/LoadingComponent";

export default function ApprovalResultPage() {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <ApprovalResult />
    </Suspense>
  );
}
