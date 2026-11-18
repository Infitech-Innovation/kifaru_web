import type { Metadata } from "next";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://oceankifaru.ke";

export const siteUrl = (() => {
  if (!configuredSiteUrl) return undefined;
  try {
    const url = new URL(configuredSiteUrl);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : undefined;
  } catch {
    return undefined;
  }
})();

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = siteUrl ? new URL(path, siteUrl).toString() : undefined;
  return {
    title,
    description,
    ...(url && { alternates: { canonical: url } }),
    openGraph: { title: `${title} | Kifaru Impact Retreat`, description, ...(url && { url }), ...(siteUrl && { images: [new URL("/images/hero-bg.webp", siteUrl).toString()] }) },
    twitter: { card: "summary_large_image", title: `${title} | Kifaru Impact Retreat`, description, ...(siteUrl && { images: [new URL("/images/hero-bg.webp", siteUrl).toString()] }) },
  };
}
