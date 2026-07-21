"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Properties", href: "/property" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const linkClass = (href: string) => {
    const isActive = pathname === href;
    return [
      "px-3 py-2 text-sm font-semibold text-white transition-colors",
      isActive
        ? "text-[var(--kifaru-accent)]"
        : "hover:text-[var(--kifaru-accent)]",
    ].join(" ");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--kifaru-primary)]/90 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:h-20">
        <Link
          href="/"
          className="flex items-center gap-2"
          onClick={() => setIsOpen(false)}
        >
          <Image
            src="/icons/kifaru.png"
            alt="Kifaru Logo"
            width={80}
            height={80}
            className="h-16 w-16 object-contain md:h-20 md:w-20"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-3 text-lg md:flex lg:gap-5">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
          <Link
            href="/login"
            className="ml-2 rounded-md border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[var(--kifaru-accent)] hover:text-[var(--kifaru-accent)]"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-[var(--kifaru-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-accent)_88%,black)]"
          >
            Sign Up
          </Link>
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
        <div className="border-t border-white/10 bg-[var(--kifaru-primary)]/95 px-4 py-4 shadow-lg backdrop-blur-md md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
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
          </nav>
        </div>
      ) : null}
    </header>
  );
}
