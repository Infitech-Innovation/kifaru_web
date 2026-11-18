import type { Property } from "@/types/property.types";

function propertiesUrl(path = ""): string | undefined {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) return undefined;
  try {
    const url = new URL(`${base.replace(/\/$/, "")}/properties/${path}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export async function getSeoProperty(slug: string): Promise<Property | null> {
  const url = propertiesUrl(encodeURIComponent(slug) + "/");
  if (!url) return null;
  try {
    const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
    return response.ok ? await response.json() as Property : null;
  } catch {
    return null;
  }
}

export async function getSeoPropertyPaths(): Promise<string[]> {
  const base = propertiesUrl();
  if (!base) return [];
  const paths: string[] = [];
  let next: string | null = base;
  const seen = new Set<string>();
  try {
    while (next && !seen.has(next)) {
      const url = new URL(next, base);
      if (url.origin !== new URL(base).origin || url.pathname !== new URL(base).pathname) break;
      seen.add(url.toString());
      const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
      if (!response.ok) break;
      const page: { results: Pick<Property, "id" | "slug">[]; next: string | null } = await response.json();
      if (!Array.isArray(page.results)) break;
      paths.push(...page.results.map((property) => `/property/${encodeURIComponent(property.slug || String(property.id))}`));
      next = page.next;
    }
  } catch {
    // Keep the public static pages and any properties already fetched.
  }
  return paths;
}
