"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car,
  ConciergeBell,
  Leaf,
  Palette,
  Wifi,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { motion, type Variants } from "framer-motion";

const rhino = "/images/rhino.webp";
const techandbedLogo = "/images/techandbed-logo.webp";
const oceankifaru = "/images/ocean-kifaru-logo.webp";
const msambwenikifaru = "/images/msabweni.webp";
const closethegap = "/images/jet_skiing.webp";
const nyali = "/images/nyali.webp";

const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export default function AboutSection() {
  const pathname = usePathname();
  const aboutRoute = pathname.startsWith("/about");

  return (
    <div>
      <div className="about-kifaru flex flex-col lg:flex-row justify-center items-center gap-6 lg:gap-8 p-4 md:p-8 w-full">
        {!aboutRoute ? (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-content flex flex-col gap-4 max-w-lg w-full"
          >
            <h2 className="font-bold text-2xl md:text-3xl lg:text-4xl leading-tight">
              A Recognizable Experience, Wherever You Land
            </h2>

            <p className="text-base md:text-xl leading-relaxed mt-2">
              Whether you are working, resting, or reconnecting, Kifaru ensures
              you feel at home anywhere in the world. Each stay is thoughtfully
              curated to include relevant meetings, intimate gatherings,
              networking opportunities, and purpose-driven connections aligned
              with the guest’s personal and professional journey.
            </p>

            <p className="text-base md:text-xl">
              Each Kifaru location reflects a shared standard of conscious
              luxury:
            </p>

            {/* Icon + Word */}
            <motion.div
              className="grid grid-cols-3 sm:grid-cols-5 gap-6 mt-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.1 },
                },
              }}
            >
              {[
                { icon: Palette, label: "Design" },
                { icon: Leaf, label: "Sustainability" },
                { icon: Wifi, label: "Connectivity" },
                { icon: ConciergeBell, label: "Care" },
                { icon: Car, label: "Transportation" },
              ].map(({ icon: Icon, label }) => (
                <motion.div
                  key={label}
                  className="flex flex-col items-center text-center gap-1"
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Icon className="w-8 h-8 md:w-9 md:h-9 text-primary" />
                  <span className="text-xs md:text-sm font-medium tracking-wide">
                    {label}
                  </span>
                </motion.div>
              ))}
            </motion.div>

            <Link href="/about" className={buttonVariants({ className: "w-full sm:w-60 mt-6 text-base md:text-lg" })}>
              Learn More
            </Link>
          </motion.div>
        ) : (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-content flex flex-col gap-4 md:gap-6 lg:gap-10 max-w-lg order-1 w-full"
          >
            <h2 className="text-foreground font-bold text-2xl md:text-3xl lg:text-4xl">
              Our Story
            </h2>

            <p className="text-foreground/80 text-base md:text-xl leading-relaxed">
              Debbie and Olivier are the inspirers behind Kifaru Tech & Bed.
              Guided by compassion, curiosity, and connection, their journey
              spans continents with a mission to create opportunity where it is
              least accessible.
            </p>

            <p className="text-muted-foreground text-base md:text-xl leading-relaxed">
              Kifaru—meaning “rhino” in Swahili—is a place of inspiration where
              work, rest, and discovery meet. Small in scale, big in impact.
              African soul, European calm.
            </p>
          </motion.div>
        )}

        <div
          className="order-1 grid w-full max-w-xs grid-cols-3 grid-rows-3 gap-2 sm:max-w-sm md:max-w-md lg:max-w-lg"
        >
          {/* Side K vertical line */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.5 }}
            className="relative col-start-1 row-start-1 w-full aspect-square overflow-hidden rounded-sm"
          >
            <Image
              src={techandbedLogo}
              alt="Kifaru Tech & Bed"
              fill
              sizes="(min-width: 1024px) 165px, (min-width: 768px) 144px, (min-width: 640px) 122px, 101px"
              loading="lazy"
              className="w-full h-full object-contain"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.5 }}
            className="relative col-start-1 row-start-2 w-full aspect-square overflow-hidden rounded-sm"
          >
            <Image
              src={oceankifaru}
              alt="Ocean Kifaru"
              fill
              sizes="(min-width: 1024px) 165px, (min-width: 768px) 144px, (min-width: 640px) 122px, 101px"
              loading="lazy"
              className="w-full h-full object-contain"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.5 }}
            className="relative col-start-1 row-start-3 w-full aspect-square overflow-hidden rounded-sm"
          >
            <Image
              src={msambwenikifaru}
              alt="Msambweni Kifaru"
              fill
              sizes="(min-width: 1024px) 165px, (min-width: 768px) 144px, (min-width: 640px) 122px, 101px"
              loading="lazy"
              className="w-full h-full object-contain"
            />
          </motion.div>

          {/* Top diagonal of K */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.5 }}
            className="relative col-start-3 row-start-1 w-full aspect-square overflow-hidden rounded-sm rounded-br-full"
          >
            <Image
              src={nyali}
              alt="Nyali Kifaru"
              fill
              sizes="(min-width: 1024px) 165px, (min-width: 768px) 144px, (min-width: 640px) 122px, 101px"
              loading="lazy"
              className="w-full h-full object-contain"
            />
          </motion.div>

          {/* Middle joint */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.5 }}
            className="relative col-start-2 row-start-2 w-full aspect-square overflow-hidden rounded-sm"
          >
            <Image
              src={rhino}
              fill
              sizes="(min-width: 1024px) 165px, (min-width: 768px) 144px, (min-width: 640px) 122px, 101px"
              loading="lazy"
              alt="Kifaru Tech & Bed"
              className="w-full h-full object-contain"
            />
          </motion.div>

          {/* Bottom diagonal of K */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.5 }}
            className="relative col-start-3 row-start-3 w-full aspect-square overflow-hidden rounded-lg rounded-tr-full"
          >
            <Image
              src={closethegap}
              alt="Close the Gap Kifaru"
              fill
              sizes="(min-width: 1024px) 165px, (min-width: 768px) 144px, (min-width: 640px) 122px, 101px"
              loading="lazy"
              className="w-full h-full object-contain"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
