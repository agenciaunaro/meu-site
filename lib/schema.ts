/**
 * Gerador de dados estruturados (Schema.org / JSON-LD) do site da Unaro.
 *
 * Todas as entidades usam @id fixos, para que Google, Bing e mecanismos de IA
 * entendam que a empresa, o fundador, os serviços, os artigos e os cases
 * são as mesmas entidades em todas as páginas.
 *
 * Regra: só marcar o que está visível no site e é verdadeiro.
 * Nada de avaliações, preços, certificações ou números que não existam.
 */
import { site, absoluteUrl } from "./site";
import { services } from "@/content/services";
import { rodPillars, rodConcept } from "@/content/rod-detail";
import { getPerson, authorPath } from "@/content/people";
import { published } from "./publishing";

type Node = Record<string, unknown>;

export const ids = {
  org: absoluteUrl("/#organizacao"),
  logo: absoluteUrl("/#logo"),
  website: absoluteUrl("/#website"),
  founder: absoluteUrl("/#rodrigo-borges"),
  rod: absoluteUrl("/#metodo-rod"),
};
export const pageId = (path: string) => `${absoluteUrl(path)}#webpage`;
export const breadcrumbId = (path: string) => `${absoluteUrl(path)}#breadcrumb`;
export const serviceId = (slug: string) => `${absoluteUrl(`/servicos/${slug}`)}#servico`;
export const articleId = (slug: string) => `${absoluteUrl(`/blog/${slug}`)}#artigo`;
export const caseId = (path: string) => `${absoluteUrl(path)}#case`;

export const graph = (...nodes: (Node | false | null | undefined)[]) => ({
  "@context": "https://schema.org",
  "@graph": nodes.filter(Boolean),
});

/** Temas em que a Unaro atua, todos presentes nas páginas de serviço, cases ou blog. */
export const expertise = [
  "Marketing digital", "Marketing personalizado", "Tráfego pago", "Google Ads", "Meta Ads",
  "Desenvolvimento de sites", "Landing pages", "SEO", "SEO local", "Perfil da Empresa no Google",
  "Busca por inteligência artificial (GEO)", "Produção de conteúdo", "Produção audiovisual", "CRM",
  "Automação de marketing", "Consultoria de marketing", "Marketing imobiliário",
  "Marketing para revendas de veículos", "Marketing para varejo e moda",
];

/** Entidades globais: empresa, logo, fundador, site e Método ROD. Vai em todas as páginas (layout). */
export function siteGraph() {
  const a = site.address;
  const sameAs = Object.values(site.social).filter(Boolean);
  return graph(
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": ids.org,
      name: site.name,
      alternateName: ["Unaro Marketing Personalizado", "Agência Unaro"],
      url: absoluteUrl("/"),
      description: site.description,
      slogan: "Marketing pensado para o seu negócio.",
      logo: { "@id": ids.logo },
      image: absoluteUrl("/og-default.png"),
      address: {
        "@type": "PostalAddress",
        streetAddress: a.street,
        addressLocality: a.city,
        addressRegion: a.region,
        addressCountry: a.country,
        ...(a.postalCode ? { postalCode: a.postalCode } : {}),
      },
      areaServed: [
        { "@type": "City", name: "Curitiba", containedInPlace: { "@type": "State", name: "Paraná" } },
        { "@type": "State", name: "Paraná" },
        { "@type": "Country", name: "Brasil" },
      ],
      ...(site.phoneDisplay ? { telephone: site.phoneDisplay } : {}),
      ...(site.email ? { email: site.email } : {}),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        ...(site.phoneDisplay ? { telephone: site.phoneDisplay } : {}),
        url: absoluteUrl("/contato"),
        availableLanguage: "pt-BR",
      },
      founder: { "@id": ids.founder },
      knowsAbout: [...expertise, { "@id": ids.rod }],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Serviços da Unaro",
        itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", "@id": serviceId(s.slug), name: s.title, url: absoluteUrl(`/servicos/${s.slug}`) } })),
      },
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      "@type": "ImageObject",
      "@id": ids.logo,
      url: absoluteUrl("/brand/logo-unaro-preto.png"),
      contentUrl: absoluteUrl("/brand/logo-unaro-preto.png"),
      width: 344, height: 123, caption: "Unaro",
    },
    personNode(),
    {
      "@type": "WebSite",
      "@id": ids.website,
      url: absoluteUrl("/"),
      name: site.name,
      description: site.description,
      inLanguage: "pt-BR",
      publisher: { "@id": ids.org },
    },
    {
      "@type": "DefinedTermSet",
      "@id": ids.rod,
      name: "Método ROD",
      description: `${rodConcept} Metodologia estratégica da Unaro que organiza o marketing em três dimensões da decisão do consumidor, Reconhecimento, Orientação e Desejo, sustentadas por uma camada contínua de inteligência de dados.`,
      url: published.rodPage ? absoluteUrl("/metodo-rod") : `${absoluteUrl("/")}#rod-titulo`,
      creator: { "@id": ids.org },
      contributor: { "@id": ids.founder },
      hasDefinedTerm: rodPillars.map((s) => ({ "@type": "DefinedTerm", name: s.title, termCode: s.letter, description: s.goal })),
    },
  );
}

/** Rodrigo Borges como entidade Person: só com dados visíveis na página do autor. */
export function personNode(full = false): Node {
  const p = getPerson("rodrigo-borges")!;
  return {
    "@type": "Person",
    "@id": ids.founder,
    name: p.name,
    ...(p.fullName ? { alternateName: p.fullName } : {}),
    jobTitle: p.role.replace(/ da Unaro$/, ""),
    description: p.headline,
    image: absoluteUrl(p.image || "/images/fundador.webp"),
    url: absoluteUrl(published.authorPage ? authorPath(p.slug) : "/sobre"),
    worksFor: { "@id": ids.org },
    knowsAbout: [...p.expertise, { "@id": ids.rod }],
    ...(full ? {
      alumniOf: p.education.filter((e) => /PUCPR|ESPM/.test(e.institution)).map((e) => ({ "@type": /Universidade/.test(e.institution) ? "CollegeOrUniversity" : "EducationalOrganization", name: e.institution })),
      hasOccupation: { "@type": "Occupation", name: "Estrategista de marketing digital e mídia de performance" },
    } : {}),
    ...(p.sameAs.length ? { sameAs: p.sameAs } : {}),
  };
}

type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "ItemPage" | "ProfilePage";

/** Nó WebPage de cada página, ligado ao site, à empresa e ao breadcrumb. */
export function webPage(o: {
  path: string; name: string; description: string; type?: PageType; image?: string;
  datePublished?: string; dateModified?: string; mainEntity?: string; about?: string[]; breadcrumb?: boolean; reviewedBy?: string; author?: string;
}): Node {
  return {
    "@type": o.type || "WebPage",
    "@id": pageId(o.path),
    url: absoluteUrl(o.path),
    name: o.name,
    description: o.description,
    inLanguage: "pt-BR",
    isPartOf: { "@id": ids.website },
    publisher: { "@id": ids.org },
    about: (o.about?.length ? o.about : [ids.org]).map((id) => ({ "@id": id })),
    ...(o.image ? { primaryImageOfPage: { "@type": "ImageObject", url: o.image.startsWith("http") ? o.image : absoluteUrl(o.image) } } : {}),
    ...(o.datePublished ? { datePublished: o.datePublished } : {}),
    ...(o.dateModified ? { dateModified: o.dateModified } : {}),
    ...(o.mainEntity ? { mainEntity: { "@id": o.mainEntity } } : {}),
    ...(o.reviewedBy ? { reviewedBy: { "@id": o.reviewedBy } } : {}),
    ...(o.author ? { author: { "@id": o.author } } : {}),
    ...(o.breadcrumb === false || o.path === "/" ? {} : { breadcrumb: { "@id": breadcrumbId(o.path) } }),
  };
}

/** Lista de itens de uma página de coleção (blog, serviços, cases). */
export const itemList = (path: string, urls: string[]): Node => ({
  "@type": "ItemList",
  "@id": `${absoluteUrl(path)}#lista`,
  itemListElement: urls.map((u, i) => ({ "@type": "ListItem", position: i + 1, url: u.startsWith("http") ? u : absoluteUrl(u) })),
});

/** O blog Insights Unaro como publicação. */
export const blogNode = (): Node => ({
  "@type": "Blog",
  "@id": `${absoluteUrl("/blog")}#blog`,
  name: "Insights Unaro",
  url: absoluteUrl("/blog"),
  inLanguage: "pt-BR",
  publisher: { "@id": ids.org },
  isPartOf: { "@id": ids.website },
});

/** Serviço da Unaro (página /servicos/[slug]). */
export const serviceNode = (s: { slug: string; title: string; seoDescription: string; short?: string }): Node => ({
  "@type": "Service",
  "@id": serviceId(s.slug),
  name: s.title,
  description: s.seoDescription,
  ...(s.short ? { serviceType: s.short } : {}),
  url: absoluteUrl(`/servicos/${s.slug}`),
  provider: { "@id": ids.org },
  areaServed: [{ "@type": "City", name: "Curitiba" }, { "@type": "State", name: "Paraná" }, { "@type": "Country", name: "Brasil" }],
  availableChannel: { "@type": "ServiceChannel", serviceUrl: absoluteUrl("/contato"), availableLanguage: "pt-BR" },
});

/** Relação entre tipo de projeto e serviço da Unaro. */
export const serviceForProjectType: Record<string, string> = {
  "websites": "criacao-de-sites", "landing-pages": "criacao-de-sites", "trafego-pago": "trafego-pago",
  "conteudo": "conteudo-e-audiovisual", "branding": "consultoria-de-marketing", "estrategia": "consultoria-de-marketing",
};

/** Perguntas frequentes visíveis na página. */
export const faqNode = (path: string, items: { q: string; a: string }[]): Node => ({
  "@type": "FAQPage",
  "@id": `${absoluteUrl(path)}#perguntas`,
  isPartOf: { "@id": pageId(path) },
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** Autor do artigo: pessoa (quando o artigo é assinado) ou a própria Unaro. */
export function authorRef(author?: string) {
  if (author && author.trim().toLowerCase() === site.founder.name.toLowerCase()) return { "@id": ids.founder };
  return { "@id": ids.org };
}
