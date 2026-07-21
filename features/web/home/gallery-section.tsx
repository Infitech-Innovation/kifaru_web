import Image from "next/image";
import { galleryItems, type GalleryItem } from "@/data/web-home";

function GalleryRow({
  items,
  reverse,
}: {
  items: GalleryItem[];
  reverse?: boolean;
}) {
  return (
    <div className="overflow-hidden">
      <div
        className={[
          "flex w-max gap-4",
          reverse
            ? "animate-[galleryReverse_34s_linear_infinite]"
            : "animate-[gallery_30s_linear_infinite]",
        ].join(" ")}
      >
        {[...items, ...items].map((item, index) => (
          <div
            key={`${item.id}-${index}`}
            className={`relative h-64 shrink-0 overflow-hidden rounded-md bg-zinc-100 md:h-80 ${item.wide ? "w-[420px] md:w-[520px]" : "w-72 md:w-88"} max-sm:w-64`}
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="420px"
              className="object-cover transition duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition duration-300 hover:bg-black/35 hover:opacity-100">
              <p className="px-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-white">
                {item.title}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function GallerySection() {
  const half = Math.ceil(galleryItems.length / 2);
  const firstRow = galleryItems.slice(0, half);
  const secondRow = galleryItems.slice(half);

  return (
    <section className="overflow-hidden bg-white py-20">
      <div className="mb-10 flex items-baseline gap-5 px-4 md:px-10">
        <h2 className="font-serif text-4xl font-bold uppercase tracking-tight text-black">
          Kifaru Gallery
        </h2>
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-400">
          Archive 2026
        </span>
        <div className="hidden h-px flex-1 bg-zinc-100 md:block" />
      </div>
      <div className="space-y-4">
        <GalleryRow items={firstRow} />
        <GalleryRow items={secondRow} reverse />
      </div>
    </section>
  );
}
