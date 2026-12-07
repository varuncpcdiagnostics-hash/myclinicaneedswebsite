import type { Metadata } from "next";

export function siteUrl() {
  const origin = process.env.SITE_URL;
  if (!origin) return undefined;
  try {
    const url = new URL(origin);
    return ["https:", "http:"].includes(url.protocol) ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const origin = siteUrl();
  return {
    title,
    description,
    openGraph: { title, description, type: "website", siteName: "MyClinicalNeed", url: origin && new URL(path, origin) },
    alternates: origin ? { canonical: new URL(path, origin) } : undefined,
  };
}
