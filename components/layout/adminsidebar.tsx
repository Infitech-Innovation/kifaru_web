"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart2,
  Building2,
  Calendar,
  CreditCard,
  GalleryThumbnails,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ThumbsUp,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { AUTH_STORAGE_KEY } from "@/data/auth";

export const menu: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/admin", label: "Dashboard", icon: Home },
  { to: "/admin/property", label: "Properties", icon: Building2 },
  { to: "/admin/gallery", label: "Gallery", icon: GalleryThumbnails },
  { to: "/admin/bookings", label: "Bookings", icon: Calendar },
  { to: "/admin/payments", label: "Transactions", icon: CreditCard },
  { to: "/admin/reviews", label: "Reviews", icon: ThumbsUp },
  { to: "/admin/guests", label: "Guests", icon: Users },
  { to: "/admin/reports", label: "Reports", icon: BarChart2 },
];

function isActive(pathname: string, to: string) {
  if (to === "/admin") return pathname === to;
  return pathname === to || pathname.startsWith(to + "/");
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    router.replace("/login");
  }

  return (
    <aside
      className={
        "sticky top-0 z-20 flex h-screen shrink-0 flex-col border-r border-black/10 bg-[var(--kifaru-surface)] px-4 py-5 transition-[width] duration-200 max-lg:h-auto max-lg:w-full max-lg:border-r-0 max-lg:border-b max-lg:px-4 max-lg:py-3 " +
        (collapsed ? "w-[88px]" : "w-[280px]")
      }
    >
      <div className="mb-6 flex items-start justify-between gap-3 px-2 max-lg:mb-0 max-lg:items-center">
        <div className={collapsed ? "lg:hidden" : ""}>
          <p className="mb-1 font-serif text-2xl font-semibold text-[var(--kifaru-primary)]">Kifaru</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--kifaru-body)]">Admin dashboard</p>
        </div>

        <button
          aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white/70 text-[var(--kifaru-primary)] transition-colors hover:bg-white max-lg:flex"
          onClick={() => setMobileOpen((open) => !open)}
          type="button"
        >
          {mobileOpen ? <X size={19} strokeWidth={2} /> : <Menu size={19} strokeWidth={2} />}
        </button>

        <button
          aria-label={collapsed ? "Expand admin sidebar" : "Collapse admin sidebar"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white/70 text-[var(--kifaru-primary)] transition-colors hover:bg-white max-lg:hidden"
          onClick={() => setCollapsed((value) => !value)}
          type="button"
        >
          {collapsed ? <PanelLeftOpen size={19} strokeWidth={2} /> : <PanelLeftClose size={19} strokeWidth={2} />}
        </button>
      </div>

      <nav className={(mobileOpen ? "flex" : "hidden") + " flex-1 flex-col gap-1.5 max-lg:mt-4 lg:flex"}>
        {menu.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.to);

          return (
            <Link
              className={
                "flex items-center gap-3 rounded-lg px-3.5 py-3 text-sm no-underline transition-colors " +
                (collapsed ? "lg:justify-center lg:px-0 " : "") +
                (active
                  ? "bg-[var(--kifaru-primary)] font-semibold text-white"
                  : "text-[var(--kifaru-body)] hover:bg-white/70 hover:text-[var(--kifaru-primary)]")
              }
              href={item.to}
              key={item.to}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="shrink-0" size={18} strokeWidth={2} />
              <span className={collapsed ? "lg:sr-only" : ""}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <button
        aria-label="Logout"
        className={
          (mobileOpen ? "flex" : "hidden") +
          " mt-4 items-center gap-3 rounded-lg border border-black/10 bg-white/70 px-3.5 py-3 text-sm font-semibold text-[var(--kifaru-primary)] transition-colors hover:bg-white max-lg:w-full lg:flex " +
          (collapsed ? "lg:justify-center lg:px-0" : "")
        }
        onClick={handleLogout}
        title={collapsed ? "Logout" : undefined}
        type="button"
      >
        <LogOut className="shrink-0" size={18} strokeWidth={2} />
        <span className={collapsed ? "lg:sr-only" : ""}>Logout</span>
      </button>
    </aside>
  );
}
