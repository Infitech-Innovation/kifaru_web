"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BarChart2,
  Building2,
  Calendar,
  CalendarDays,
  ChevronLeft,
  CreditCard,
  GalleryThumbnails,
  Home,
  LogOut,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  ThumbsUp,
  TicketPercent,
  Users,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutUser } from "@/services/auth.endpoint";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAuthStore } from "@/store/useAuthStore";

export const menu: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/admin", label: "Dashboard", icon: Home },
  { to: "/admin/property", label: "Properties", icon: Building2 },
  { to: "/admin/gallery", label: "Gallery", icon: GalleryThumbnails },
  { to: "/admin/bookings", label: "Bookings", icon: Calendar },
  { to: "/admin/promo", label: "Promo Codes", icon: TicketPercent },
  { to: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/admin/payments", label: "Transactions", icon: CreditCard },
  { to: "/admin/reviews", label: "Reviews", icon: ThumbsUp },
  { to: "/admin/guests", label: "Guests", icon: Users },
  { to: "/admin/reports", label: "Reports", icon: BarChart2 },
];

const navigationSections: { label: string; items: typeof menu }[] = [
  { label: "Workspace", items: menu.slice(0, 1) },
  { label: "Stay management", items: menu.slice(1, 6) },
  { label: "Guest operations", items: menu.slice(6, 9) },
  { label: "Insights", items: menu.slice(9) },
  { label: "Account", items: [{ to: "/admin/profile", label: "My profile", icon: UserRound }] },
];

function isActive(pathname: string, to: string) {
  if (to === "/admin") return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  async function handleLogout() {
    try {
      await logoutUser();
      toast.success("Signed out successfully");
    } catch (error) {
      toast.error("Server logout failed", { description: getApiErrorMessage(error) });
    }

    useAuthStore.getState().logout();
    router.replace("/login");
  }

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "hidden shrink-0 transition-[width] duration-300 lg:block",
          collapsed ? "w-20" : "w-[280px]",
        )}
      />

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          className="fixed inset-0 z-40 cursor-default bg-stone-950/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="admin-sidebar"
        aria-label="Admin sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(18rem,calc(100vw-2rem))] flex-col border-r border-[#e3dbce] bg-[#faf8f5] text-[#1c1c1c] shadow-[12px_0_40px_-24px_rgba(29,43,33,0.2)] transition-[width,transform] duration-300 ease-out motion-reduce:transition-none lg:w-[280px] lg:shadow-none",
          collapsed && "lg:w-20",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-[#e3dbce] px-5">
          <Link
            href="/admin"
            aria-label="Kifaru admin dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#3f4a3c] focus-visible:ring-offset-2"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-[#3f4a3c] text-lg font-bold tracking-tight text-[#f9f7ef] shadow-sm">
              K
            </span>
            <span className={cn("min-w-0 flex-1 lg:block", collapsed && "lg:hidden")}>
              <span className="block truncate text-[17px] font-semibold leading-5 tracking-[-0.03em]">
                Kifaru
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase leading-3 tracking-[0.16em] text-[#6b6b6b]">
                Admin console
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setMobileOpen(false)}
            className="grid size-9 shrink-0 place-items-center rounded-xl text-[#6b6b6b] transition hover:bg-[#f1ece3] hover:text-[#1c1c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f4a3c] lg:hidden"
          >
            <X className="size-[18px]" aria-hidden="true" />
          </button>
        </div>

        <nav
          id="admin-navigation"
          aria-label="Admin navigation"
          className="min-h-0 flex-1 overflow-y-auto px-3.5 py-5 [scrollbar-width:thin] [scrollbar-color:#d6d5ca_transparent]"
        >
          <div className="space-y-5">
            {navigationSections.map((section) => (
              <section key={section.label} aria-label={section.label}>
                <h6
                  className={cn(
                    "mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6b6b6b]",
                    collapsed && "lg:sr-only",
                  )}
                >
                  {section.label}
                </h6>
                <ul className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(pathname, item.to);

                    return (
                      <li key={item.to}>
                        <Link
                          href={item.to}
                          onClick={() => setMobileOpen(false)}
                          aria-current={active ? "page" : undefined}
                          title={collapsed ? item.label : undefined}
                          className={cn(
                            "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f4a3c] focus-visible:ring-offset-2",
                            collapsed && "lg:justify-center lg:px-0",
                            active
                              ? "bg-[#eeeee9] text-[#1c1c1c] shadow-[inset_0_0_0_1px_rgba(65,99,74,0.08)]"
                              : "text-[#6b6b6b] hover:bg-[#f1ece3] hover:text-[#1c1c1c]",
                          )}
                        >
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-r-full bg-[#3f4a3c]"
                            />
                          )}
                          <Icon
                            className={cn(
                              "size-[18px] shrink-0 transition-colors",
                              active
                                ? "text-[#3f4a3c]"
                                : "text-[#6b6b6b] group-hover:text-[#6b6b6b]",
                            )}
                            strokeWidth={active ? 2 : 1.8}
                            aria-hidden="true"
                          />
                          <span
                            className={cn(
                              "min-w-0 flex-1 truncate",
                              collapsed && "lg:hidden",
                            )}
                          >
                            {item.label}
                          </span>
                          {active && !collapsed && (
                            <span
                              aria-hidden="true"
                              className="size-1.5 shrink-0 rounded-full bg-[#3f4a3c] lg:block"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </nav>

        <div className="shrink-0 border-t border-[#e3dbce] p-3.5">
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            title={collapsed ? "View website" : undefined}
            className={cn(
              "mb-2 flex min-h-10 items-center gap-3 rounded-xl px-3 text-[12px] font-medium text-[#6b6b6b] transition hover:bg-[#f1ece3] hover:text-[#1c1c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f4a3c] focus-visible:ring-offset-2",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <ArrowUpRight className="size-[17px] shrink-0 text-[#6b6b6b]" aria-hidden="true" />
            <span className={cn("flex-1", collapsed && "lg:hidden")}>View website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? "Sign out" : undefined}
            className={cn(
              "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[13px] font-medium text-[#6b6b6b] transition hover:bg-[#f1ece3] hover:text-[#8f493d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f493d] focus-visible:ring-offset-2",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <LogOut className="size-[18px] shrink-0" aria-hidden="true" />
            <span className={cn("flex-1 text-left", collapsed && "lg:hidden")}>Sign out</span>
          </button>

          <button
            type="button"
            aria-label={collapsed ? "Expand admin sidebar" : "Collapse admin sidebar"}
            aria-expanded={!collapsed}
            aria-controls="admin-navigation"
            onClick={() => setCollapsed((previous) => !previous)}
            className={cn(
              "mt-3 hidden min-h-10 w-full items-center gap-3 rounded-xl border border-[#e3dbce] px-3 text-[12px] font-medium text-[#6b6b6b] transition hover:border-[#e3dbce] hover:bg-white hover:text-[#1c1c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f4a3c] focus-visible:ring-offset-2 lg:flex",
              collapsed ? "justify-center px-0" : "justify-start",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[17px] shrink-0" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="size-[17px] shrink-0" aria-hidden="true" />
                <span className="flex-1 text-left">Collapse sidebar</span>
                <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </aside>

      <button
        type="button"
        aria-label="Open admin navigation"
        aria-expanded={mobileOpen}
        aria-controls="admin-sidebar"
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 right-5 z-30 flex h-12 items-center gap-2 rounded-full bg-[#3f4a3c] px-4 text-sm font-medium text-white shadow-[0_8px_24px_-8px_rgba(27,48,35,0.55)] transition hover:bg-[#30392e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f4a3c] focus-visible:ring-offset-2 motion-reduce:transition-none lg:hidden"
      >
        <MenuIcon className="size-[18px]" aria-hidden="true" />
        <span>Menu</span>
      </button>
    </>
  );
}
