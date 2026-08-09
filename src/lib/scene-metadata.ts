import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";
import type { ScenePageConfig } from "@/lib/scene-registry";

export function metadataForScene(config: ScenePageConfig): Metadata {
  const pageUrl = `${SITE_URL}${config.path}`;
  const imageUrl = `${SITE_URL}/api/og?m=${config.durationMinutes}&mode=${config.theme}`;

  return {
    title: config.title,
    description: config.metaDescription,
    keywords: config.keywords.join(", "),
    category: config.theme === "fall" ? "Productivity" : "Entertainment",
    alternates: { canonical: pageUrl },
    openGraph: {
      title: config.title,
      description: config.metaDescription,
      url: pageUrl,
      siteName: "Timer with Music",
      locale: "en_US",
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: config.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: config.title,
      description: config.metaDescription,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}
