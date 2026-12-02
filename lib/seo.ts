import type { Metadata } from "next";
import { site, absoluteUrl } from "./site";

/**
 * Metadados de cada página.
 * - Título: a marca só entra uma vez (o template "%s | Unaro" é ignorado quando o título já cita a Unaro).
 * - Canonical absoluto por página (pode ser sobrescrito pelo CMS).
 * - Robots: indexável por padrão, com prévia grande de imagem e trecho sem limite.
 */
export function buildMetadata({ title, description, path, image, type = "website", publishedTime, modifiedTime, noindex, canonical, section, tags }:
  { title: string; description: string; path: string; image?: string; type?: "website" | "article"; publishedTime?: string; modifiedTime?: string; noindex?: boolean; canonical?: string; section?: string; tags?: string[] }): Metadata {
  const url = canonical ? (canonical.startsWith("http") ? canonical : absoluteUrl(canonical)) : absoluteUrl(path);
  const og = image ? (image.startsWith("http") ? image : absoluteUrl(image)) : absoluteUrl("/og-default.png");
  const hasBrand = /\bunaro\b/i.test(title);
  const fullTitle = hasBrand ? title : `${title} | ${site.name}`;
  return {
    title: hasBrand ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: {
      title: fullTitle, description, url, siteName: site.name, locale: site.locale, type,
      images: [{ url: og, width: 1200, height: 630 }],
      ...(type === "article" ? { publishedTime, modifiedTime, section, tags } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [og] },
  };
}
