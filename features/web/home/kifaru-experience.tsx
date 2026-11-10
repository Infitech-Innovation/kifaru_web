"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Play } from "lucide-react";

const slides = [
  {
    id: 1,
    video: "",
    fallbackImage: "/images/jet_skiing.webp",
    words: ["Easy &", "Transparent Booking"],
  },
  {
    id: 2,
    video: "",
    fallbackImage: "/images/aboutbg.webp",
    words: ["24/7 Care", "& Support"],
  },
  {
    id: 3,
    video: "",
    fallbackImage: "/images/jet_skiing.webp",
    words: ["Dedicated", "Account Managers"],
  },
];

const isVideoSource = (src: string) =>
  /\.(mp4|webm|ogg)(\?.*)?$/i.test(src) || src.includes("/video/upload/");

export default function KifaruExperience() {
  const [index, setIndex] = useState(0);
  const currentSlide = slides[index];
  const shouldShowVideo =
    currentSlide.video && isVideoSource(currentSlide.video);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 30000);

    return () => window.clearInterval(slideTimer);
  }, []);

  return (
    <section className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden bg-white p-4 sm:p-8 md:min-h-screen">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 flex select-none flex-col items-center justify-between py-4 opacity-10 md:py-12 md:opacity-20">
        <div className="text-[22vw] font-black leading-none tracking-tighter text-black 2xl:text-[20rem]">
          KIFARU
        </div>
        <div className="text-center text-[15vw] font-black leading-none tracking-tighter text-black 2xl:text-[14rem]">
          EXPERIENCE
        </div>
      </div>

      <div className="relative z-10 aspect-[3/4] w-full max-w-[280px] min-[400px]:max-w-[320px] sm:max-w-[400px] lg:max-w-[450px]">
        <div className="absolute inset-0 translate-x-2 translate-y-1 -rotate-3 rounded-[1.5rem] bg-indigo-200 shadow-lg sm:translate-x-4 sm:translate-y-2 sm:-rotate-6 sm:rounded-[2rem]" />
        <div className="absolute inset-0 -translate-x-1 rotate-2 rounded-[1.5rem] bg-pink-200 shadow-lg sm:-translate-x-2 sm:rotate-3 sm:rounded-[2rem]" />

        <div className="absolute inset-0 overflow-hidden rounded-[1.5rem] border-[4px] border-white bg-black shadow-2xl sm:rounded-[2rem] sm:border-[8px]">
          <Image
            src={currentSlide.fallbackImage}
            alt={currentSlide.words.join(" ")}
            fill
            sizes="(min-width: 1024px) 450px, (min-width: 640px) 400px, (min-width: 400px) 320px, (max-width: 311px) calc(100vw - 32px), 280px"
            loading="lazy"
            decoding="async"
            className="object-cover"
          />

          {shouldShowVideo ? (
            <video
              key={currentSlide.video}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={currentSlide.fallbackImage}
              className="absolute inset-0 h-full w-full object-cover"
            >
              <source src={currentSlide.video} type="video/mp4" />
            </video>
          ) : null}

          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30" />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="group flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-white/30 bg-white/10 backdrop-blur-md transition-transform hover:scale-110 sm:h-20 sm:w-20">
              <Play className="ml-1 h-6 w-6 fill-white text-white sm:h-8 sm:w-8" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
