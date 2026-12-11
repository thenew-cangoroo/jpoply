import "server-only";
import type { Metadata } from "next";

export const siteName = "제이플리";

export function getSiteOrigin(): string | undefined {
  const publicDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const configuredUrl = process.env.JPLY_SITE_URL?.trim();
  const value = configuredUrl || (publicDomain ? "https://" + publicDomain : "");
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

export function isPreviewDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

export function withKoreanName(original: string, korean?: string): string {
  return korean && original !== korean ? original + " (" + korean + ")" : original;
}

export function pageMetadata({ title, description, path, image }: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const origin = getSiteOrigin();
  const url = origin ? new URL(path, origin).href : undefined;
  const isHome = path === "/";
  const shareTitle = isHome ? `${siteName} | ${title}` : `${title} | ${siteName}`;
  const verification = isHome ? process.env.JPLY_GOOGLE_SITE_VERIFICATION?.trim() : undefined;
  return {
    title: isHome ? { absolute: shareTitle } : title,
    description,
    alternates: url ? { canonical: url } : undefined,
    verification: verification ? { google: verification } : undefined,
    robots: isPreviewDeployment() ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName,
      title: shareTitle,
      description,
      url,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: shareTitle,
      description,
      images: image ? [image] : undefined,
    },
  };
}
