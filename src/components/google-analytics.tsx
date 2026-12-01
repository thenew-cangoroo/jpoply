import Script from "next/script";
import { getSiteOrigin, isPreviewDeployment } from "@/lib/seo";

export function GoogleAnalytics() {
  const origin = getSiteOrigin();
  const measurementId = process.env.JPLY_GA4_MEASUREMENT_ID?.trim();
  if (!origin || !measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)
    || isPreviewDeployment() || process.env.NODE_ENV !== "production") return null;

  return (
    <Script id="jply-ga4" strategy="afterInteractive">
      {`
        if (window.location.origin === ${JSON.stringify(origin)}) {
          window.dataLayer = window.dataLayer || [];
          window.gtag = function () { window.dataLayer.push(arguments); };
          window.gtag("js", new Date());
          window.gtag("config", ${JSON.stringify(measurementId)});

          const googleTag = document.createElement("script");
          googleTag.src = "https://www.googletagmanager.com/gtag/js?id=" + ${JSON.stringify(measurementId)};
          googleTag.async = true;
          document.head.append(googleTag);
        }
      `}
    </Script>
  );
}
