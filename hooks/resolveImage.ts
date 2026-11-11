import { getMediaUrl } from "@/lib/media";

export function resolveImageSrc(image: File | string | null | undefined) {
  return typeof image === "string" && image.trim() ? getMediaUrl(image) : "/images/hero-bg.webp";
}
