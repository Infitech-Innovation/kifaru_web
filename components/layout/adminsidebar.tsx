"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart2,
  Building2,
  Calendar,
  CalendarDays,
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
import { cn } from "@/lib/utils";
import { logoutUser } from "@/services/auth.endpoint";
import { useAuthStore } from "@/store/useAuthStore";

export const menu: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/admin", label: "Dashboard", icon: Home },
  { to: "/admin/property", label: "Properties", icon: Building2 },
  { to: "/admin/gallery", label: "Gallery", icon: GalleryThumbnails },
  { to: "/admin/bookings", label: "Bookings", icon: Calendar },
  { to: "/admin/calendar", label: "Calendar", icon: CalendarDays },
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
    <>
      {/* Mobile Backdrop overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "sticky top-0 z-50 flex h-screen shrink-0 flex-col border-r border-slate-200/80 bg-[var(--kifaru-surface)] transition-all duration-300 ease-in-out",
          "max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-72 max-lg:-translate-x-full max-lg:shadow-xl",
          mobileOpen && "max-lg:translate-x-0",
          collapsed ? "lg:w-[84px] lg:px-3" : "lg:w-[270px] lg:px-4",
          "px-4 py-5"
        )}
      >
        {/* Brand Header */}
        <div className="mb-6 flex items-center justify-between px-2 pt-1">
          <div className={cn("transition-opacity duration-200", collapsed && "lg:hidden")}>
            <p className="font-serif text-2xl font-bold tracking-tight text-[var(--kifaru-primary)]">
              Kifaru
            </p>
            <p className="mt-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--kifaru-body)] opacity-70">
              Admin Dashboard
            </p>
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            aria-label={collapsed ? "Expand admin sidebar" : "Collapse admin sidebar"}
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white/80 text-[var(--kifaru-primary)] shadow-sm transition-all hover:bg-white hover:text-black lg:flex"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          {/* Mobile Close Toggle */}
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto pr-0.5">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.to);

            return (
              <Link
                key={item.to}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "group relative flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150",
                  collapsed && "lg:justify-center lg:px-0 lg:py-3",
                  active
                    ? "bg-[var(--kifaru-primary)] text-white shadow-sm"
                    : "text-[var(--kifaru-body)] hover:bg-white/80 hover:text-[var(--kifaru-primary)]"
                )}
              >
                <Icon
                  size={19}
                  className={cn(
                    "shrink-0 transition-transform duration-150 group-hover:scale-105",
                    active ? "text-white" : "text-slate-500 group-hover:text-[var(--kifaru-primary)]"
                  )}
                />
                <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer / Logout */}
        <div className="mt-auto border-t border-slate-200/60 pt-4">
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? "Logout" : undefined}
            className={cn(
              "flex w-full items-center gap-3.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-all hover:bg-red-100 hover:text-red-700 shadow-sm",
              collapsed && "lg:justify-center lg:px-0 lg:py-3"
            )}
          >
            <LogOut size={19} className="shrink-0" />
            <span className={cn("truncate", collapsed && "lg:hidden")}>Logout</span>
          </button>
        </div>
      </aside>

      {/* Floating Mobile Menu Button */}
      <button
        type="button"
        aria-label="Open admin menu"
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-[var(--kifaru-primary)] text-white shadow-lg lg:hidden"
      >
        <Menu size={22} />
      </button>
    </>
  );
}