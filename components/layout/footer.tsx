"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProperties } from "@/hooks/useProperty";
import { motion } from "framer-motion";
import { useMemo } from "react";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/property", label: "Properties" },
  { to: "/contact", label: "Contact" },
];

export default function Footer() {
  const pathname = usePathname();
  const propertyRoute = pathname.startsWith("/property/") ? pathname.split("/")[2] : undefined;

  const { data } = useProperties();
  const propertyList = useMemo(() => data?.results || [], [data]);

  const trimWords = (text: string, wordCount: number) => {
    return text.split(" ").slice(0, wordCount).join(" ") + "...";
  };

  const defaultFooterRoutes = [
    "/",
    "/about",
    "/property",
    "/contact",
  ];

  const isDefaultFooterRoute = defaultFooterRoutes.includes(pathname);
  const currentProperty = propertyList.find((p) => p.slug === propertyRoute);
  const footerImage = typeof currentProperty?.background_image === "string"
    ? currentProperty.background_image.trim()
    : "";
  const hasPropertyFooterImage = !isDefaultFooterRoute && Boolean(footerImage);

  // Animation Variants
  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const linkHover = { scale: 1.05, color: "#F59E0B" };

  return (
    <motion.footer
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
      className="relative w-full overflow-hidden bg-[var(--kifaru-body)] pt-12 pb-6 text-white"
      style={
        hasPropertyFooterImage
          ? undefined
          : { backgroundColor: "var(--kifaru-body)" }
      }
    >
      {hasPropertyFooterImage && (
        <Image
          src={footerImage}
          fill
          unoptimized
          sizes="100vw"
          alt=""
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Overlay for property footers */}
      {hasPropertyFooterImage && (
        <div className="absolute inset-0 bg-black/75"></div>
      )}

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4">
        {isDefaultFooterRoute ? (
          <motion.div
            className="mb-10 grid grid-cols-1 items-start gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.75fr_0.95fr_1.35fr]"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
          >
            {/* Brand */}
            <motion.div variants={fadeUp} className="flex min-w-0 flex-col gap-4">
              <div className="flex min-h-16 items-center gap-2">
                <Image
                  src="/icons/kifaru.png"
                  width={64}
                  height={64}
                  alt="Kifaru Logo"
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 shrink-0 object-contain"
                />
                <h2 className="text-3xl font-bold text-white">Kifaru</h2>
              </div>
              <p className="text-lg text-gray-300 leading-relaxed">
                Blending luxury, nature, and African culture into unforgettable
                experiences.
              </p>
            </motion.div>

            {/* Quick Links */}
            <motion.div variants={fadeUp} className="flex min-w-0 flex-col gap-4">
              <h3 className="flex min-h-16 items-center text-lg font-semibold text-white">
                Quick Links
              </h3>
              <ul className="flex flex-col gap-2 leading-7">
                {navLinks.map((link) => (
                  <motion.li
                    key={link.to}
                    whileHover={linkHover}
                    className="origin-left transition-colors"
                  >
                    <Link href={link.to}>{link.label}</Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Destinations */}
            <motion.div variants={fadeUp} className="flex min-w-0 flex-col gap-4">
              <h3 className="flex min-h-16 items-center text-lg font-semibold text-white">
                Destinations
              </h3>
              <ul className="flex flex-col gap-2 leading-7">
                {propertyList.slice(0, 5).map((property) => (
                  <motion.li
                    key={property.id}
                    whileHover={linkHover}
                    className="origin-left transition-colors"
                  >
                    <Link href={`/property/${property.slug ?? property.id}`}>
                      {property.name}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Contact Info */}
            <motion.div variants={fadeUp} className="flex min-w-0 flex-col gap-4">
              <h3 className="flex min-h-16 items-center text-lg font-semibold text-white">Contact</h3>
              <ul className="flex flex-col gap-2 leading-7 text-gray-300">
                <li className="flex min-w-0 flex-col gap-1">
                  <span>Email:</span>
                  <a href="mailto:requests@techbedkifaru.be" className="break-words hover:underline">requests@techbedkifaru.be</a>
                </li>
              </ul>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div className="flex flex-col items-center gap-6 text-center" variants={fadeUp}>
            <h2 className="text-2xl font-bold text-white">
              {currentProperty?.name || "Kifaru"}
            </h2>
            <p className="w-full max-w-md text-lg text-gray-300">
              {(currentProperty?.description &&
                trimWords(currentProperty.description, 15)) ||
                "Experience luxury and nature in our exclusive properties."}
            </p>

            <motion.ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              {navLinks.map((link) => (
                <motion.li
                  key={link.to}
                  className="list-none"
                  whileHover={linkHover}
                >
                  <Link
                    href={link.to}
                    className="text-lg transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>

            <div className="w-full border-t border-gray-600 pt-6">
              <p className="text-sm text-gray-400">
                © {new Date().getFullYear()} Kifaru. All rights reserved.
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </motion.footer>
  );
}
