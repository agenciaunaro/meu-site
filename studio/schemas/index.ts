import { defineField, defineType, defineArrayMember } from "sanity";
import { seoField as seo } from "./seo";
import { aiVisibilityCheck } from "./aiVisibility";
import { editorialField, editorialItem, externalMention, segments } from "./editorial";

const imageWithAlt = (name: string, title: string, required = false) => defineField({
  name, title, type: "image", options: { hotspot: true },
  fields: [defineField({ name: "alt", title: "Texto alternativo", type: "string", validation: (r) => r.required().error("Descreva a imagem para acessibilidade e SEO") })],
  validation: required ? (r) => r.required() : undefined,
});

const body = defineField({ name: "body", title: "Conteúdo", type: "array", of: [
  defineArrayMember({ type: "block", styles: [
    { title: "Parágrafo", value: "normal" }, { title: "Subtítulo (H2)", value: "h2" }, { title: "Subtítulo (H3)", value: "h3" }, { title: "Citação", value: "blockquote" },
  ], lists: [{ title: "Lista", value: "bullet" }],
    marks: { annotations: [{ name: "link", type: "object", title: "Link", fields: [defineField({ name: "href", type: "string", title: "URL (interna /blog/... ou externa https://)" })] }] } }),
  defineArrayMember({ name: "callout", title: "Destaque", type: "object", fields: [
    defineField({ name: "title", title: "Rótulo", type: "string" }), defineField({ name: "text", title: "Texto", type: "text", rows: 3 }),
  ] }),
  defineArrayMember({ type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", title: "Texto alternativo", type: "string" })] }),
] });

export const schemaTypes = [
  defineType({ name: "post", title: "Artigo", type: "document", fields: [
    defineField({ name: "title", title: "Título", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "URL", type: "slug", options: { source: "title", maxLength: 80 }, validation: (r) => r.required() }),
    defineField({ name: "subtitle", title: "Subtítulo", type: "string" }),
    defineField({ name: "excerpt", title: "Resumo (cards e busca)", type: "text", rows: 3, validation: (r) => r.required().max(240) }),
    defineField({ name: "category", title: "Categoria", type: "reference", to: [{ type: "category" }], validation: (r) => r.required() }),
    defineField({ name: "author", title: "Autor", type: "reference", to: [{ type: "author" }],
      validation: (r) => r.required().warning("Artigos com autor identificado transmitem mais confiança (E-E-A-T). Sem autor, o site mostra a Equipe Unaro.").custom((v, ctx) => {
        const d = ctx.document as { editorial?: { founderValidated?: boolean } };
        return !v || (v as { _ref?: string })._ref !== "author-rodrigo-borges" || d?.editorial?.founderValidated === true || "Para assinar como Rodrigo Borges, marque \"Validado por Rodrigo Borges\" no grupo Editorial.";
      }) }),
    defineField({ name: "reviewer", title: "Revisor", type: "reference", to: [{ type: "author" }], description: "Quem revisou o conteúdo, quando diferente do autor." }),
    defineField({ name: "contributors", title: "Colaboradores", type: "array", of: [{ type: "reference", to: [{ type: "author" }] }] }),
    defineField({ name: "experts", title: "Especialistas consultados", type: "array", of: [{ type: "object", fields: [
      defineField({ name: "name", title: "Nome", type: "string" }), defineField({ name: "role", title: "Função e empresa", type: "string" }),
      defineField({ name: "authorized", title: "Autorizou ser citado", type: "boolean" }),
    ], preview: { select: { title: "name", subtitle: "role" } } }] }),
    defineField({ name: "publishedAt", title: "Data de publicação", type: "date", validation: (r) => r.required() }),
    defineField({ name: "updatedAt", title: "Data da última atualização real", type: "date",
      description: "Preencha só quando o conteúdo for revisado de verdade (dados, trechos, recomendações). Correção de vírgula não conta.",
      validation: (r) => r.custom((v, ctx) => { const p = (ctx.document as { publishedAt?: string })?.publishedAt; return !v || !p || v >= p || "A atualização não pode ser anterior à publicação"; }) }),
    imageWithAlt("cover", "Imagem de capa", true),
    body,
    defineField({ name: "faq", title: "Perguntas frequentes", type: "array", of: [{ type: "object", fields: [
      defineField({ name: "q", title: "Pergunta", type: "string" }), defineField({ name: "a", title: "Resposta", type: "text", rows: 4 }),
    ] }] }),
    defineField({ name: "sources", title: "Referências", type: "array", of: [{ type: "object", fields: [
      defineField({ name: "title", title: "Título", type: "string" }), defineField({ name: "url", title: "URL", type: "url" }),
    ] }] }),
    defineField({ name: "keyword", title: "Palavra-chave principal", type: "string" }),
    defineField({ name: "relatedTerms", title: "Termos relacionados", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "related", title: "Artigos relacionados", type: "array", of: [{ type: "reference", to: [{ type: "post" }] }], validation: (r) => r.max(3) }),
    defineField({ name: "serviceCta", title: "Serviço do CTA contextual", type: "reference", to: [{ type: "service" }] }),
    seo,
    editorialField,
  ], orderings: [{ title: "Mais recentes", name: "recent", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "cover" } } }),

  defineType({ name: "category", title: "Categoria", type: "document", fields: [
    defineField({ name: "title", title: "Nome", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "URL", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "description", title: "Descrição", type: "text", rows: 2 }),
  ] }),

  // Cadastro central do autor: alimenta a página /autor/[slug] e o bloco "Sobre o autor" de todos os artigos.
  defineType({ name: "author", title: "Autor", type: "document", groups: [
    { name: "perfil", title: "Perfil", default: true }, { name: "trajetoria", title: "Trajetória" }, { name: "autoridade", title: "Autoridade" },
  ], fields: [
    defineField({ name: "name", title: "Nome de assinatura", type: "string", group: "perfil", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "URL da página do autor", type: "slug", group: "perfil", options: { source: "name" }, description: "Preencha só para autores com página pública (biografia validada)." }),
    defineField({ name: "fullName", title: "Nome completo", type: "string", group: "perfil" }),
    defineField({ name: "role", title: "Cargo", type: "string", group: "perfil" }),
    defineField({ name: "headline", title: "Especialidade em uma linha", type: "string", group: "perfil" }),
    { ...imageWithAlt("photo", "Fotografia profissional (real, autorizada)"), group: "perfil" },
    defineField({ name: "shortBio", title: "Bio do bloco de autoria (com tempo de experiência)", type: "text", rows: 4, group: "perfil", validation: (r) => r.max(420) }),
    defineField({ name: "shortBioWithoutExperience", title: "Bio do bloco de autoria (sem tempo de experiência)", type: "text", rows: 4, group: "perfil",
      description: "Usada enquanto o tempo de experiência não estiver validado." }),
    defineField({ name: "experience", title: "Tempo de experiência", type: "object", group: "perfil", fields: [
      defineField({ name: "text", title: "Texto", type: "string" }), defineField({ name: "validated", title: "Validado", type: "boolean", initialValue: false }),
    ] }),
    defineField({ name: "intro", title: "Apresentação (página do autor)", type: "array", of: [{ type: "text" }], group: "perfil" }),
    defineField({ name: "sameAs", title: "Perfis oficiais confirmados", type: "array", of: [{ type: "url" }], group: "perfil" }),
    defineField({ name: "career", title: "Trajetória profissional", type: "array", group: "trajetoria", of: [{ type: "object", fields: [
      defineField({ name: "company", title: "Empresa", type: "string" }), defineField({ name: "role", title: "Cargo", type: "string" }),
      defineField({ name: "period", title: "Período", type: "string" }), defineField({ name: "text", title: "Atuação", type: "text", rows: 2 }),
    ], preview: { select: { title: "company", subtitle: "period" } } }] }),
    defineField({ name: "education", title: "Formação", type: "array", group: "trajetoria", of: [{ type: "object", fields: [
      defineField({ name: "title", title: "Curso", type: "string" }), defineField({ name: "institution", title: "Instituição", type: "string" }), defineField({ name: "detail", title: "Detalhe", type: "string" }),
    ], preview: { select: { title: "title", subtitle: "institution" } } }] }),
    defineField({ name: "platforms", title: "Plataformas com que trabalha", type: "array", of: [{ type: "string" }], options: { layout: "tags" }, group: "trajetoria",
      description: "Experiência de uso. Certificações só em Indicadores ou Formação, com vigência confirmada." }),
    defineField({ name: "expertise", title: "Especialidades", type: "array", of: [{ type: "string" }], options: { layout: "tags" }, group: "autoridade" }),
    defineField({ name: "indicators", title: "Indicadores profissionais", type: "array", group: "autoridade", of: [{ type: "object", fields: [
      defineField({ name: "value", title: "Valor", type: "string" }), defineField({ name: "label", title: "Descrição", type: "string" }),
      defineField({ name: "context", title: "Contexto e período", type: "string" }),
      defineField({ name: "validated", title: "Validado com documentação", type: "boolean", initialValue: false, description: "Só aparece no site quando marcado." }),
    ], preview: { select: { title: "value", subtitle: "label" } } }] }),
    defineField({ name: "segments", title: "Experiência por segmento", type: "array", group: "autoridade", of: [{ type: "object", fields: [
      defineField({ name: "segment", title: "Segmento", type: "string" }), defineField({ name: "text", title: "Atuação", type: "text", rows: 2 }),
    ], preview: { select: { title: "segment" } } }] }),
    defineField({ name: "rodRole", title: "Relação com o Método ROD", type: "text", rows: 2, group: "autoridade" }),
    defineField({ name: "appearances", title: "Vídeos, entrevistas, podcasts e palestras", type: "array", group: "autoridade", of: [{ type: "object", fields: [
      defineField({ name: "kind", title: "Tipo", type: "string", options: { list: ["video", "entrevista", "podcast", "palestra", "artigo"] } }),
      defineField({ name: "title", title: "Título", type: "string" }), defineField({ name: "url", title: "Link", type: "url" }),
      defineField({ name: "date", title: "Data", type: "string" }), defineField({ name: "description", title: "Descrição", type: "text", rows: 2 }),
    ], preview: { select: { title: "title", subtitle: "kind" } } }], description: "Seção só aparece na página quando houver ao menos um item real." }),
  ], preview: { select: { title: "name", subtitle: "role", media: "photo" } } }),

  defineType({ name: "project", title: "Projeto", type: "document", fields: [
    defineField({ name: "client", title: "Nome da empresa", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "URL", type: "slug", options: { source: "client" }, validation: (r) => r.required() }),
    defineField({ name: "segment", title: "Segmento", type: "string", validation: (r) => r.required() }),
    defineField({ name: "location", title: "Localização", type: "string", description: "Somente quando confirmada. Ex.: Curitiba, PR" }),
    defineField({ name: "headline", title: "Título do case", type: "string", description: "Frase que representa o projeto desenvolvido", validation: (r) => r.max(110) }),
    defineField({ name: "order", title: "Ordem de exibição", type: "number", description: "Menor número aparece primeiro" }),
    defineField({ name: "types", title: "Tipos de serviço (filtros)", type: "array", of: [{ type: "string" }], options: { list: [
      { title: "Websites", value: "websites" }, { title: "Landing pages", value: "landing-pages" }, { title: "Tráfego pago", value: "trafego-pago" },
      { title: "Conteúdo", value: "conteudo" }, { title: "Branding e comunicação", value: "branding" }, { title: "Estratégia digital", value: "estrategia" },
    ] }, validation: (r) => r.required().min(1) }),
    defineField({ name: "siteType", title: "Tipo de site/trabalho", type: "string", description: "Ex.: Site institucional, Landing page de campanha" }),
    defineField({ name: "services", title: "Serviços realizados", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "summary", title: "Descrição breve", type: "text", rows: 3, validation: (r) => r.required() }),
    defineField({ name: "challenge", title: "Desafio (resumo para a home)", type: "text", rows: 3, description: "Necessidade real apresentada pelo cliente" }),
    defineField({ name: "context", title: "Contexto do projeto", type: "text", rows: 4 }),
    defineField({ name: "objective", title: "Objetivo", type: "text", rows: 3 }),
    defineField({ name: "solution", title: "Solução e abordagem", type: "text", rows: 5 }),
    defineField({ name: "identity", title: "Identidade visual", type: "object", fields: [
      defineField({ name: "colors", title: "Cores (hex)", type: "array", of: [{ type: "string" }] }),
      defineField({ name: "typography", title: "Tipografia", type: "string" }),
      defineField({ name: "direction", title: "Direção de arte", type: "text", rows: 2 }),
    ] }),
    defineField({ name: "features", title: "Principais funcionalidades", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "results", title: "Resultados comprovados", type: "array", of: [{ type: "string" }], description: "Somente resultados com comprovação e autorização do cliente." }),
    defineField({ name: "caseStudy", title: "Estudo de caso (autoridade)", type: "object", options: { collapsible: true, collapsed: true },
      description: "Estrutura completa do case. Preencha só com informações reais e autorizadas pelo cliente.", fields: [
      defineField({ name: "problem", title: "Problema", type: "text", rows: 3 }),
      defineField({ name: "strategy", title: "Estratégia", type: "text", rows: 4 }),
      defineField({ name: "rod", title: "Como o Método ROD foi aplicado", type: "object", fields: [
        defineField({ name: "r", title: "R · Reconhecimento", type: "text", rows: 3 }),
        defineField({ name: "o", title: "O · Orientação", type: "text", rows: 3 }),
        defineField({ name: "d", title: "D · Desejo", type: "text", rows: 3 }),
      ] }),
      defineField({ name: "execution", title: "Execução", type: "text", rows: 4 }),
      defineField({ name: "metrics", title: "Métricas reais", type: "array", of: [{ type: "object", fields: [
        defineField({ name: "metric", title: "Indicador", type: "string", validation: (r) => r.required() }),
        defineField({ name: "value", title: "Resultado", type: "string", validation: (r) => r.required() }),
        defineField({ name: "period", title: "Período analisado", type: "string", validation: (r) => r.required().error("Toda métrica precisa de período") }),
        defineField({ name: "context", title: "Contexto (base de comparação, investimento, sazonalidade)", type: "text", rows: 2 }),
        defineField({ name: "source", title: "Fonte do dado", type: "string", description: "Ex.: Google Ads, GA4, CRM do cliente" }),
        defineField({ name: "authorized", title: "Cliente autorizou a divulgação", type: "boolean", validation: (r) => r.custom((v) => v === true || "Só publique métricas autorizadas") }),
      ], preview: { select: { title: "metric", subtitle: "value" } } }] }),
      defineField({ name: "learnings", title: "Aprendizados", type: "text", rows: 3 }),
      defineField({ name: "clientNameAuthorized", title: "Cliente autorizou citar o nome da empresa", type: "boolean", initialValue: false }),
    ] }),
    defineField({ name: "url", title: "Link do site publicado", type: "url", description: "Somente quando autorizado pelo cliente." }),
    imageWithAlt("cover", "Imagem de capa", true),
    defineField({ name: "desktop", title: "Telas desktop (1440×900)", type: "array", of: [{ type: "image", fields: [defineField({ name: "alt", title: "Texto alternativo", type: "string" })] }] }),
    defineField({ name: "mobile", title: "Telas mobile (390×844)", type: "array", of: [{ type: "image", fields: [defineField({ name: "alt", title: "Texto alternativo", type: "string" })] }] }),
    defineField({ name: "gallery", title: "Galeria editorial (fotos reais)", type: "array", of: [{ type: "image", options: { hotspot: true }, fields: [
      defineField({ name: "alt", title: "Texto alternativo", type: "string" }), defineField({ name: "caption", title: "Legenda", type: "string" }),
    ] }] }),
    defineField({ name: "materials", title: "Materiais produzidos", type: "array", of: [{ type: "object", fields: [
      defineField({ name: "kind", title: "Tipo", type: "string", options: { list: [{ title: "Vídeo", value: "video" }, { title: "Peça / imagem", value: "image" }, { title: "Captura de site", value: "site" }] } }),
      defineField({ name: "image", title: "Imagem", type: "image" }),
      defineField({ name: "file", title: "Arquivo de vídeo (mp4)", type: "file", options: { accept: "video/mp4" } }),
      defineField({ name: "url", title: "Link (YouTube, Instagram ou site)", type: "url" }),
      defineField({ name: "alt", title: "Descrição", type: "string" }),
      defineField({ name: "caption", title: "Legenda", type: "string" }),
    ], preview: { select: { title: "alt", subtitle: "kind", media: "image" } } }] }),
    defineField({ name: "featured", title: "Destacar na home (até 3)", type: "boolean", initialValue: false }),
    defineField({ name: "publishedAt", title: "Data", type: "date", validation: (r) => r.required() }),
    seo,
  ], preview: { select: { title: "client", subtitle: "segment", media: "cover" } } }),

  defineType({ name: "service", title: "Serviço", type: "document", fields: [
    defineField({ name: "title", title: "Nome", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "URL", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "homeSummary", title: "Resumo na home", type: "text", rows: 3 }),
    defineField({ name: "intro", title: "Introdução", type: "array", of: [{ type: "text" }] }),
    defineField({ name: "faq", title: "Perguntas frequentes", type: "array", of: [{ type: "object", fields: [
      defineField({ name: "q", title: "Pergunta", type: "string" }), defineField({ name: "a", title: "Resposta", type: "text", rows: 4 }),
    ] }] }),
    defineField({ name: "whatsappMessage", title: "Mensagem do WhatsApp", type: "string" }),
    seo,
  ] }),

  defineType({ name: "testimonial", title: "Depoimento", type: "document", fields: [
    defineField({ name: "author", title: "Nome", type: "string", validation: (r) => r.required() }),
    defineField({ name: "company", title: "Empresa e cargo", type: "string" }),
    defineField({ name: "quote", title: "Depoimento", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "authorized", title: "Autorizado pelo cliente", type: "boolean", validation: (r) => r.required().custom((v) => v === true || "Publique só depoimentos reais e autorizados") }),
    defineField({ name: "project", title: "Projeto relacionado", type: "reference", to: [{ type: "project" }] }),
    defineField({ name: "segment", title: "Segmento", type: "string", options: { list: segments } }),
    defineField({ name: "service", title: "Serviço contratado", type: "reference", to: [{ type: "service" }] }),
    defineField({ name: "source", title: "Fonte original", type: "string", options: { list: ["Google", "WhatsApp", "E-mail", "Vídeo", "LinkedIn", "Reunião", "Outro"] } }),
    defineField({ name: "sourceUrl", title: "Link externo (avaliação pública)", type: "url" }),
    defineField({ name: "date", title: "Data do depoimento", type: "date" }),
    defineField({ name: "evidence", title: "Evidência (print ou arquivo)", type: "image" }),
  ] }),

  editorialItem,
  externalMention,

  aiVisibilityCheck,

  defineType({ name: "siteSettings", title: "Configurações do site", type: "document", fields: [
    defineField({ name: "whatsapp", title: "WhatsApp oficial (só dígitos, com 55 e DDD)", type: "string" }),
    defineField({ name: "email", title: "E-mail comercial", type: "string" }),
    defineField({ name: "phone", title: "Telefone", type: "string" }),
    defineField({ name: "address", title: "Endereço", type: "text", rows: 2 }),
    defineField({ name: "instagram", title: "Instagram", type: "url" }),
    defineField({ name: "linkedin", title: "LinkedIn", type: "url" }),
    defineField({ name: "founderBio", title: "Texto do fundador", type: "array", of: [{ type: "text" }] }),
    imageWithAlt("founderPhoto", "Foto do fundador"),
  ] }),
];
