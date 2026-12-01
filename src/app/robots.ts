import type { MetadataRoute } from "next";
import { getSiteOrigin, isPreviewDeployment } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (isPreviewDeployment()) return { rules: { userAgent: "*", disallow: "/" } };

  const origin = getSiteOrigin();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: origin ? new URL("/sitemap.xml", origin).href : undefined,
  };
}
