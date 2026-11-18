import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Suspense } from "react";
import UserLogin from "../../../features/auth/userlogin";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingSkeleton label="Loading sign in" variant="form" className="max-w-[560px]" />}>
      <UserLogin />
    </Suspense>
  );
}
