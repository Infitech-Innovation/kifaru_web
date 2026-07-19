"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AUTH_STORAGE_KEY } from "@/data/auth";

type ProfileAuthGateProps = {
  children: React.ReactNode;
};

export default function ProfileAuthGate({ children }: ProfileAuthGateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const session = window.localStorage.getItem(AUTH_STORAGE_KEY);

    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    setIsChecking(false);
  }, [pathname, router]);

  if (isChecking) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--kifaru-surface)] px-4 text-center text-[var(--kifaru-body)]">
        Checking your Kifaru session...
      </div>
    );
  }

  return children;
}
