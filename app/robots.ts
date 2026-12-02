import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { searchCrawlers, userRequestedFetchers, trainingCrawlers, privatePaths } from "@/lib/crawlers";

export const dynamic = "force-static";

/** Busca e acessos de usuários liberados; treinamento de modelos bloqueado. Detalhes em lib/crawlers.ts. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      { userAgent: [...searchCrawlers, ...userRequestedFetchers], allow: "/", disallow: privatePaths },
      { userAgent: trainingCrawlers, disallow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
