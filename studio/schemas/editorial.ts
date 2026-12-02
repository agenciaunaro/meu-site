import { defineField, defineType } from "sanity";
import { clusters, intents } from "./seo";

/** Status internos. Nunca aparecem no site. */
export const editorialStatuses = [
  { title: "Rascunho", value: "rascunho" },
  { title: "Revisão técnica", value: "revisao-tecnica" },
  { title: "Revisão do fundador", value: "revisao-fundador" },
  { title: "Aprovado", value: "aprovado" },
  { title: "Publicado", value: "publicado" },
];
export const segments = [
  { title: "Real Estate", value: "real-estate" }, { title: "Arquitetura e interiores", value: "arquitetura" },
  { title: "Automotivo", value: "automotivo" }, { title: "Varejo", value: "varejo" },
  { title: "Prestadores de serviços", value: "servicos" }, { title: "B2B", value: "b2b" }, { title: "Todos", value: "todos" },
];
const priorities = [{ title: "Alta", value: "alta" }, { title: "Média", value: "media" }, { title: "Baixa", value: "baixa" }];

/** Grupo "Editorial (interno)" usado nos artigos. Nada aqui vai para a página pública. */
export const editorialField = defineField({
  name: "editorial", title: "Editorial (interno, não aparece no site)", type: "object",
  options: { collapsible: true, collapsed: false },
  fields: [
    defineField({ name: "status", title: "Status", type: "string", options: { list: editorialStatuses, layout: "radio", direction: "horizontal" }, initialValue: "rascunho",
      validation: (r) => r.custom((v, ctx) => {
        const id = (ctx.document as { _id?: string })?._id || "";
        return id.startsWith("drafts.") || v === "aprovado" || v === "publicado" || "Conteúdo publicado sem status Aprovado. Confirme a revisão.";
      }).warning() }),
    defineField({ name: "founderValidated", title: "Validado por Rodrigo Borges", type: "boolean", initialValue: false,
      description: "Só marque quando o fundador leu e aprovou. Artigos assinados por ele exigem esta validação." }),
    defineField({ name: "owner", title: "Responsável editorial", type: "reference", to: [{ type: "author" }] }),
    defineField({ name: "priority", title: "Prioridade comercial", type: "string", options: { list: priorities, layout: "radio", direction: "horizontal" } }),
    defineField({ name: "segment", title: "Segmento", type: "string", options: { list: segments } }),
    defineField({ name: "founderInput", title: "Contribuição necessária do fundador", type: "text", rows: 3,
      description: "Ex.: incluir um caso real de imobiliária no trecho sobre qualificação de leads." }),
    defineField({ name: "pendingValidation", title: "Informações pendentes de validação", type: "array", of: [{ type: "string" }],
      description: "Cada item é um dado que ainda precisa de comprovação. Enquanto houver itens, o painel SEO e GEO sinaliza o artigo." }),
    defineField({ name: "evidenceNeeded", title: "Evidências necessárias", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "lastReviewedAt", title: "Data da última revisão", type: "date" }),
    defineField({ name: "nextReview", title: "Próxima revisão sugerida", type: "date" }),
    defineField({ name: "changelog", title: "Histórico de alterações", type: "array", of: [{ type: "object", fields: [
      defineField({ name: "date", title: "Data", type: "date" }), defineField({ name: "change", title: "O que mudou", type: "string" }),
      defineField({ name: "by", title: "Quem", type: "string" }),
    ], preview: { select: { title: "change", subtitle: "date" } } }] }),
  ],
});

/** Calendário editorial: cada pauta é um documento, do planejamento à publicação. */
export const editorialItem = defineType({
  name: "editorialItem", title: "Pauta", type: "document",
  fields: [
    defineField({ name: "title", title: "Título provisório", type: "string", validation: (r) => r.required() }),
    defineField({ name: "kind", title: "Tipo", type: "string", options: { list: [{ title: "Novo artigo", value: "novo" }, { title: "Refinamento", value: "refinamento" }, { title: "Insight de Campo", value: "insight" }, { title: "Estudo próprio", value: "estudo" }] } }),
    defineField({ name: "date", title: "Data sugerida", type: "date" }),
    defineField({ name: "status", title: "Status", type: "string", options: { list: [{ title: "Ideia", value: "ideia" }, { title: "Aprovada", value: "aprovada" }, ...editorialStatuses] }, initialValue: "ideia" }),
    defineField({ name: "cluster", title: "Cluster", type: "string", options: { list: clusters } }),
    defineField({ name: "intent", title: "Intenção de busca", type: "string", options: { list: intents } }),
    defineField({ name: "segment", title: "Segmento", type: "string", options: { list: segments } }),
    defineField({ name: "service", title: "Serviço relacionado", type: "reference", to: [{ type: "service" }] }),
    defineField({ name: "commercialGoal", title: "Objetivo comercial", type: "text", rows: 2 }),
    defineField({ name: "proprietaryKnowledge", title: "Conhecimento próprio necessário", type: "text", rows: 3 }),
    defineField({ name: "sources", title: "Fontes previstas", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "author", title: "Autor", type: "reference", to: [{ type: "author" }] }),
    defineField({ name: "priority", title: "Prioridade", type: "string", options: { list: priorities } }),
    defineField({ name: "video", title: "Precisa de vídeo complementar", type: "boolean", initialValue: false }),
    defineField({ name: "kpis", title: "Indicadores de acompanhamento", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "post", title: "Artigo resultante", type: "reference", to: [{ type: "post" }] }),
  ],
  orderings: [{ title: "Data", name: "date", by: [{ field: "date", direction: "asc" }] }],
  preview: { select: { title: "title", date: "date", status: "status" }, prepare: ({ title, date, status }) => ({ title, subtitle: `${date || "sem data"} · ${status || ""}` }) },
});

/** Menções à Unaro ou ao fundador em fontes externas (portais, podcasts, diretórios). */
export const externalMention = defineType({
  name: "externalMention", title: "Menção externa", type: "document",
  fields: [
    defineField({ name: "source", title: "Veículo ou site", type: "string", validation: (r) => r.required() }),
    defineField({ name: "url", title: "URL", type: "url" }),
    defineField({ name: "date", title: "Data", type: "date" }),
    defineField({ name: "kind", title: "Tipo", type: "string", options: { list: ["Matéria", "Entrevista", "Podcast", "Evento", "Diretório", "Artigo de parceiro", "Avaliação", "Outro"] } }),
    defineField({ name: "mentions", title: "Quem é citado", type: "array", of: [{ type: "string" }], options: { list: ["Unaro", "Rodrigo Borges", "Método ROD"] } }),
    defineField({ name: "link", title: "Tem link para o site?", type: "boolean", initialValue: false }),
    defineField({ name: "status", title: "Status", type: "string", options: { list: ["Prospecção", "Em contato", "Publicada", "Recusada"] } }),
    defineField({ name: "notes", title: "Observações", type: "text", rows: 3 }),
  ],
  preview: { select: { title: "source", subtitle: "date" } },
});
