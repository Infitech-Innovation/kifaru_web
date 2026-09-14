
"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { logoutUser } from "@/services/auth.endpoint";
import { useAuthStore } from "@/store/useAuthStore";

type KifaruMarkProps = {
  size?: number;
};

export type ProfileNavKey = "booking" | "profile" | "payments";

type ProfileNavbarProps = {
  active: ProfileNavKey;
  onNavigate?: (key: ProfileNavKey) => void;
};

function KifaruMark({ size = 28 }: KifaruMarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <path
        d="M4 27c2-6 6-9 11-9 2-6 6-9 12-9 3.5 0 6 2.2 6 5 0 2.3-2 3.7-4.3 4.3 2 .6 3.3 2 3.3 4 0 2.6-2.5 4.2-6 4.2-1 2.3-3.4 4-6.5 4-1.9 0-3.5-.6-4.6-1.6C11 30.5 6.7 30 4 27Z"
        stroke="var(--kifaru-accent)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="14.5" r="1.1" fill="var(--kifaru-accent)" />
    </svg>
  );
}

export default function ProfileNavbar({ active, onNavigate }: ProfileNavbarProps) {
  const router = useRouter();
  const links: { key: ProfileNavKey; label: string; href: string }[] = [
    { key: "booking", label: "My Booking", href: "/profile/booking" },
    { key: "payments", label: "Payments", href: "/profile/payments" },
    { key: "profile", label: "Profile", href: "/profile/profile" },
  ];

  async function handleLogout() {
    try {
      await logoutUser();
    } catch {
      // Ignore backend logout errors and still clear local auth state.
    }

    useAuthStore.getState().logout();
    router.replace("/login");
  }

  return (
    <header className="border-b border-[color:color-mix(in_srgb,var(--kifaru-primary)_12%,transparent)] bg-[var(--kifaru-surface)]">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4 px-7 py-4 max-sm:px-4">
        <div className="flex items-center gap-2.5">
          <KifaruMark />
          <span className="font-serif text-[22px] font-semibold tracking-[0.02em] text-[var(--kifaru-primary)]">Kifaru</span>
        </div>
        <nav className="flex gap-1 max-sm:gap-0">
          {links.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              className={
                "rounded-full px-4 py-2 text-sm no-underline transition-colors max-sm:px-2.5 max-sm:text-[13px] " +
                (active === l.key
                  ? "bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]"
                  : "text-[var(--kifaru-body)] hover:text-[var(--kifaru-primary)]")
              }
              onClick={() => onNavigate?.(l.key)}
            >
              {l.label}
            </Link>
          ))}
          <button
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:text-red-700 max-sm:px-2.5 max-sm:text-[13px]"
            onClick={handleLogout}
            type="button"
          >
            <LogOut size={16} />
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
