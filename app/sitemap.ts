import type { MetadataRoute } from "next";
import { getPosts, getCategories, getProjects, getPeople } from "@/lib/cms";
import { published } from "@/lib/publishing";
import { services } from "@/content/services";
import { absoluteUrl, siteUpdatedAt, minPostsToIndexCategory } from "@/lib/site";

export const dynamic = "force-static";
export const revalidate = 3600;

/**
 * Sitemap com datas reais de atualização (Google ignora datas que mudam a cada build).
 * Ficam fora: páginas noindex (categorias vazias, /sites sem projeto real), projetos demonstrativos e rotas privadas.
 * Com o Sanity, o revalidate e o webhook /api/revalidate atualizam o sitemap após cada publicação.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allPosts, categories, projects, people] = await Promise.all([getPosts(), getCategories(), getProjects(), getPeople()]);
  // Fora do sitemap: artigos noindex ou com canonical apontando para outra página
  const posts = allPosts.filter((p) => !p.noindex && (!p.canonical || p.canonical.replace(/^https:\/\/www\.agenciaunaro\.com\.br/, "") === `/blog/${p.slug}`));
  const d = (s?: string) => new Date(s || siteUpdatedAt);
  const latest = (dates: (string | undefined)[]) => d(dates.filter(Boolean).sort().at(-1) || siteUpdatedAt);
  const isSite = (t: string[]) => t.includes("websites") || t.includes("landing-pages");
  const real = projects.filter((p) => !p.demo);
  const realSites = real.filter((p) => isSite(p.types));
  const postDates = posts.map((p) => p.updatedAt || p.publishedAt);
  const site = (path: string, lastModified: Date) => ({ url: absoluteUrl(path), lastModified });

  return [
    site("/", latest([siteUpdatedAt, ...postDates])),
    site("/sobre", d()),
    ...(published.rodPage ? [site("/metodo-rod", d())] : []),
    ...(published.authorPage ? people.map((p) => site(`/autor/${p.slug}`, latest([siteUpdatedAt, ...posts.filter((x) => x.author === p.name || x.reviewer === p.name).map((x) => x.updatedAt || x.publishedAt)]))) : []),
    ...(published.editorialPolicy ? [site("/politica-editorial", d())] : []),
    site("/servicos", d()),
    ...services.map((s) => site(`/servicos/${s.slug}`, d())),
    site("/projetos", latest([siteUpdatedAt, ...real.map((p) => p.publishedAt)])),
    ...(realSites.length ? [site("/sites", latest(realSites.map((p) => p.publishedAt)))] : []),
    ...real.map((p) => site(`${isSite(p.types) ? "/sites" : "/projetos"}/${p.slug}`, d(p.publishedAt))),
    site("/blog", latest(postDates)),
    ...posts.map((p) => site(`/blog/${p.slug}`, d(p.updatedAt || p.publishedAt))),
    ...categories.filter((c) => posts.filter((p) => p.category === c.slug).length >= minPostsToIndexCategory)
      .map((c) => site(`/blog/categoria/${c.slug}`, latest(posts.filter((p) => p.category === c.slug).map((p) => p.updatedAt || p.publishedAt)))),
    site("/contato", d()),
    site("/politica-de-privacidade", d()),
    site("/politica-de-cookies", d()),
  ];
}
