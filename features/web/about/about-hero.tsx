"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export default function AboutHero() {
  return (
    <section className="relative h-[60vh] overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/aboutbg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/50 to-background" />
      </div>

      <div className="relative z-10 flex h-full items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="flex flex-col items-center gap-6 text-center"
        >
          <h1 className="text-4xl! font-bold! tracking-wide! text-white drop-shadow-lg md:text-5xl!">
            About Us
          </h1>
          <p className="max-w-2xl text-lg! font-light! text-white/90 drop-shadow md:text-2xl!">
            Blending luxury, nature, and African culture into unforgettable
            experiences
          </p>
        </motion.div>
      </div>
    </section>
  );
}
