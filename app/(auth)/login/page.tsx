import { Suspense } from "react";
import UserLogin from "../../../features/auth/userlogin";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-[var(--kifaru-surface)] text-[var(--kifaru-body)]">Loading login...</div>}>
      <UserLogin />
    </Suspense>
  );
}
