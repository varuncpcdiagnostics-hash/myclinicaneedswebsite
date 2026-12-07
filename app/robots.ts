import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/seo";

export default function robots(): MetadataRoute.Robots {
  const origin = siteUrl();
  return origin
    ? { rules: { userAgent: "*", allow: "/", disallow: ["/workspace", "/sign-in", "/login"] }, sitemap: new URL("/sitemap.xml", origin).href }
    : { rules: { userAgent: "*", disallow: "/" } };
}

