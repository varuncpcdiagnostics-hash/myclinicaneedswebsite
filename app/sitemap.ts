import type { MetadataRoute } from "next";
import { healthcareServices } from "../lib/services";
import { isDemoProduct } from "../lib/demo";
import { siteUrl } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  if (!origin) return [];
  const paths = ["/", "/contact", "/live-demo",
    ...healthcareServices.map(({ id }) => `/products/${id}`),
    ...healthcareServices.filter(({ id }) => isDemoProduct(id)).map(({ id }) => `/live-demo/${id}`),
  ];
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}
