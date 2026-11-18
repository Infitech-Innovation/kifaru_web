"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { logoutUser } from "@/services/auth.endpoint";
import { useAuthStore } from "@/store/useAuthStore";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-error";

export type ProfileNavKey = "explore" | "booking" | "profile" | "payments";

type ProfileNavbarProps = {
  active: ProfileNavKey;
  onNavigate?: (key: ProfileNavKey) => void;
};

export default function ProfileNavbar({ active, onNavigate }: ProfileNavbarProps) {
  const router = useRouter();
  const links: { key: ProfileNavKey; label: string; href: string; disabled?: boolean }[] = [
    { key: "explore", label: "Explore", href: "/" },
    { key: "booking", label: "My Booking", href: "/profile/booking" },
    // the payments page is disabled for now
    { key: "payments", label: "Payments", href: "/profile/payments", disabled: true },
    { key: "profile", label: "Profile", href: "/profile/profile" },
  ];

  async function handleLogout() {
    try {
      await logoutUser();
    } catch (error) {
      toast.error("Server logout failed", { description: getApiErrorMessage(error) });
    }

    useAuthStore.getState().logout();
    router.replace("/login");
  }

  return (
    <header className="border-b border-[color:color-mix(in_srgb,var(--kifaru-primary)_12%,transparent)] bg-[var(--kifaru-surface)]">
      <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-4 px-7 py-4 max-sm:px-4">
        <Link href="/" className="inline-flex shrink-0 items-center" aria-label="Kifaru home">
          <Image
            src="/icons/kifaru.png"
            alt="Kifaru Logo"
            width={64}
            height={64}
            className="h-16 w-16 object-contain"
          />
        </Link>
        <nav aria-label="Profile navigation" className="flex flex-wrap items-center gap-1 max-sm:order-last max-sm:w-full max-sm:justify-center max-sm:gap-0">
          {links.map((l) => l.disabled ? (
            <button key={l.key} type="button" disabled className="cursor-not-allowed rounded-full px-4 py-2 text-sm text-[var(--kifaru-body)] opacity-50 max-sm:px-2.5 max-sm:text-[13px]">
              {l.label}
            </button>
          ) : (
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
