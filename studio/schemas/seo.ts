import { defineField } from "sanity";
import { SeoInput } from "../components/SeoInput";

/** Listas usadas no planejamento editorial (cluster e intenção de busca). */
export const clusters = [
  { title: "Marketing imobiliário", value: "imobiliario" },
  { title: "Desenvolvimento de sites", value: "sites" },
  { title: "Tráfego pago", value: "trafego" },
  { title: "SEO e GEO", value: "seo-geo" },
  { title: "Marketing automotivo", value: "automotivo" },
  { title: "Varejo", value: "varejo" },
  { title: "Estratégia e Método ROD", value: "estrategia" },
  { title: "CRM e relacionamento", value: "crm" },
];
export const intents = [
  { title: "Informacional (quer aprender)", value: "informacional" },
  { title: "Comercial (compara opções)", value: "comercial" },
  { title: "Transacional (quer contratar)", value: "transacional" },
  { title: "Navegacional (procura a Unaro)", value: "navegacional" },
];

type Ctx = { document?: { _id?: string; _type?: string }; getClient: (o: { apiVersion: string }) => { fetch: (q: string, p: Record<string, unknown>) => Promise<number> } };

/** Bloqueia títulos e descrições SEO repetidos em outros documentos publicados. */
const unique = (field: "title" | "description", label: string) => async (value: unknown, ctx: unknown) => {
  if (!value || typeof value !== "string") return true;
  const c = ctx as Ctx;
  const id = (c.document?._id || "").replace(/^drafts\./, "");
  const n = await c.getClient({ apiVersion: "2025-02-19" }).fetch(
    `count(*[defined(seo.${field}) && lower(seo.${field}) == lower($v) && !(_id in [$id, "drafts." + $id]) && !(_id in path("drafts.**"))])`,
    { v: value, id },
  );
  return n > 0 ? `Outro conteúdo publicado já usa este ${label}. Cada página precisa de um ${label} exclusivo.` : true;
};

/** Grupo "SEO e GEO" usado em artigos, projetos e serviços. */
export const seoField = defineField({
  name: "seo",
  title: "SEO e GEO",
  type: "object",
  options: { collapsible: true, collapsed: false },
  components: { input: SeoInput },
  fields: [
    defineField({ name: "title", title: "Título SEO", type: "string", description: "Aparece na aba e no Google. Se vazio, usa o título do conteúdo.",
      validation: (r) => [r.max(65).warning("Ideal até 60 caracteres para não ser cortado"), r.custom(unique("title", "título SEO"))] }),
    defineField({ name: "description", title: "Meta description", type: "text", rows: 3, description: "Resumo do resultado de busca. Se vazio, usa o resumo do conteúdo.",
      validation: (r) => [r.min(70).warning("Descrições muito curtas costumam ser reescritas pelo Google"), r.max(165).warning("Ideal até 155 caracteres"), r.custom(unique("description", "meta description"))] }),
    defineField({ name: "keyword", title: "Palavra-chave principal", type: "string", description: "Uma intenção por página. Evite repetir a mesma palavra-chave em outro conteúdo (canibalização)." }),
    defineField({ name: "intent", title: "Intenção de busca", type: "string", options: { list: intents, layout: "radio" } }),
    defineField({ name: "cluster", title: "Cluster temático", type: "string", options: { list: clusters } }),
    defineField({ name: "entities", title: "Entidades relacionadas", type: "array", of: [{ type: "string" }], options: { layout: "tags" },
      description: "Ex.: Google Ads, Curitiba, mercado imobiliário, Método ROD. Ajuda a planejar links e dados estruturados." }),
    defineField({ name: "relatedServices", title: "Serviços relacionados", type: "array", of: [{ type: "reference", to: [{ type: "service" }] }] }),
    defineField({ name: "relatedProjects", title: "Cases relacionados", type: "array", of: [{ type: "reference", to: [{ type: "project" }] }] }),
    defineField({ name: "ogImage", title: "Imagem de compartilhamento (1200×630)", type: "image", description: "Se vazia, usa a capa." }),
    defineField({ name: "canonical", title: "Canonical (avançado)", type: "string",
      description: "Deixe vazio. Use só se esta página copia outra e a original deve ser indexada. Ex.: /blog/outro-artigo",
      validation: (r) => r.custom((v) => !v || (typeof v === "string" && (v.startsWith("/") || v.startsWith("https://www.agenciaunaro.com.br/"))) || "Use um caminho interno (/blog/...) ou o domínio www.agenciaunaro.com.br").warning() }),
    defineField({ name: "noindex", title: "Ocultar do Google (noindex)", type: "boolean", initialValue: false,
      description: "Remove a página do Google e do sitemap. Use só em páginas privadas, de teste ou duplicadas.",
      validation: (r) => r.custom((v) => (v ? "Atenção: esta página não vai aparecer no Google nem no sitemap." : true)).warning() }),
  ],
});
