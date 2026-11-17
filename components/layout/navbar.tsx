"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useProperties } from "@/hooks/useProperty";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Properties", href: "/property" },
  { label: "Contact", href: "/contact" },
];

function PropertyDropdown({ className, onNavigate }: { className: string; onNavigate?: () => void }) {
  const { data, isLoading, isError, refetch } = useProperties();
  const properties = data?.results ?? [];

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className={`${className} inline-flex items-center gap-1.5 text-left outline-none data-[state=open]:text-[var(--kifaru-accent)] focus-visible:ring-2 focus-visible:ring-[var(--kifaru-accent)]`}
      >
        Properties
        <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform [[data-state=open]>&]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={12}
        className="w-[350px] max-w-[calc(100vw-2rem)] border-[var(--border)] bg-[var(--kifaru-body)]/95 p-2 text-white shadow-lg backdrop-blur-md"
      >
        <div className="grid max-h-[min(400px,60vh)] grid-cols-2 gap-2 overflow-y-auto p-1">
          {isLoading ? (
            <div role="status" aria-label="Loading properties" className="col-span-2 grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} aria-hidden="true" className="flex flex-col gap-2 rounded-md bg-white/5 p-3 motion-safe:animate-pulse">
                  <span className="h-3 w-2/3 rounded bg-white/20" />
                  <span className="h-4 w-full rounded bg-white/20" />
                </div>
              ))}
            </div>
          ) : isError && properties.length === 0 ? (
            <div className="col-span-2 p-2">
              <p role="alert" className="text-sm! text-white/80">Unable to load properties.</p>
              <DropdownMenuItem onSelect={(event) => { event.preventDefault(); void refetch(); }} className="mt-2 cursor-pointer text-white focus:bg-white/10 focus:text-white">
                Try again
              </DropdownMenuItem>
            </div>
          ) : properties.length === 0 ? (
            <p className="col-span-2 p-2 text-sm! text-white/80">New destinations are coming soon.</p>
          ) : properties.map((property) => (
            <DropdownMenuItem key={property.id} asChild className="cursor-pointer p-3 text-white focus:bg-[var(--kifaru-accent)]/20 focus:text-white">
              <Link href={`/property/${property.slug ?? property.id}`} onClick={onNavigate} className="flex flex-col items-start gap-1">
                <span className="text-xs font-medium text-white/70">{property.location}</span>
                <span className="text-sm font-semibold">{property.name}</span>
              </Link>
            </DropdownMenuItem>
          ))}
        </div>
        <div className="mt-2 border-t border-white/15 pt-2">
          <DropdownMenuItem asChild className="cursor-pointer px-3 py-2 text-white focus:bg-[var(--kifaru-accent)]/20 focus:text-white">
            <Link href="/property" onClick={onNavigate}>View all properties</Link>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function getUserDisplayName(user: { first_name?: string; last_name?: string; email?: string } | null) {
  if (!user) return "";

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return fullName || user.email || "My Profile";
}

function getUserInitials(name: string) {
  const parts = name
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => Boolean(state.user && state.access && state.refresh));
  const userName = getUserDisplayName(user);
  const userInitials = getUserInitials(userName);
  const profileHref = user?.role === "admin" ? "/admin/profile" : "/profile/booking";

  const linkClass = (href: string) => {
    const isActive = pathname === href || (href === "/property" && pathname.startsWith("/property/"));
    return [
      "px-3 py-2 text-sm font-semibold text-white transition-colors md:py-1 md:text-lg",
      isActive
        ? "text-[var(--kifaru-accent)]"
        : "hover:text-[var(--kifaru-accent)]",
    ].join(" ");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--kifaru-body)]/80 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:h-20">
        <Link
          href="/"
          className="flex shrink-0 items-center"
          onClick={() => setIsOpen(false)}
        >
          <Image
            src="/icons/kifaru.png"
            alt="Kifaru Logo"
            width={80}
            height={80}
            className="h-20 w-20 object-contain"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-4 text-lg md:flex lg:gap-6">
          {navLinks.map((link) => (
            link.href === "/property" ? (
              <PropertyDropdown key={link.href} className={linkClass(link.href)} />
            ) : (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
            )
          ))}
          {isAuthenticated ? (
            <Link
              href={profileHref}
              className="ml-4 inline-flex max-w-[220px] items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm font-semibold text-white transition-colors hover:border-[var(--kifaru-accent)] hover:text-[var(--kifaru-accent)]"
              aria-label={`Open profile for ${userName}`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--kifaru-accent)] text-xs font-bold text-white">
                {userInitials}
              </span>
              <span className="truncate">{userName}</span>
            </Link>
          ) : (
            <div className="ml-2 flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-md border border-white/20 px-4 text-sm font-semibold text-white transition-colors hover:border-[var(--kifaru-accent)] hover:text-[var(--kifaru-accent)]"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-9 items-center justify-center rounded-md bg-[var(--kifaru-accent)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-accent)_88%,black)]"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center text-white transition-colors hover:text-[var(--kifaru-accent)] md:hidden"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isOpen ? (
        <div className="border-t border-[var(--border)] bg-[var(--kifaru-body)]/95 px-4 py-4 shadow-lg backdrop-blur-md md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1">
            {navLinks.map((link) => (
              link.href === "/property" ? (
                <PropertyDropdown key={link.href} className={linkClass(link.href)} onNavigate={() => setIsOpen(false)} />
              ) : (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
              )
            ))}
            {isAuthenticated ? (
              <Link
                href={profileHref}
                className="mt-2 inline-flex items-center gap-3 rounded-md border border-white/20 px-4 py-2.5 text-sm font-semibold text-white"
                onClick={() => setIsOpen(false)}
                aria-label={`Open profile for ${userName}`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--kifaru-accent)] text-xs font-bold text-white">
                  {userInitials}
                </span>
                <span className="truncate">{userName}</span>
              </Link>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="rounded-md border border-white/20 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="rounded-md bg-[var(--kifaru-accent)] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  onClick={() => setIsOpen(false)}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
