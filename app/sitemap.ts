import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { getSeoPropertyPaths } from "@/lib/seo-properties";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl) return [];
  const properties = await getSeoPropertyPaths();
  return ["/", "/about", "/contact", "/property", ...properties].map((path) => ({
    url: new URL(path, siteUrl).toString(),
  }));
}
