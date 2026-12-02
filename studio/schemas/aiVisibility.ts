import { defineField, defineType } from "sanity";
import { clusters } from "./seo";

export const platforms = [
  { title: "ChatGPT", value: "chatgpt" },
  { title: "Google AI Overviews", value: "ai-overviews" },
  { title: "Google AI Mode", value: "ai-mode" },
  { title: "Gemini", value: "gemini" },
  { title: "Perplexity", value: "perplexity" },
  { title: "Microsoft Copilot", value: "copilot" },
  { title: "Claude", value: "claude" },
  { title: "Outra", value: "outra" },
];

/**
 * Registro manual de testes de visibilidade em mecanismos de IA.
 * Cada documento é UMA consulta feita em UMA plataforma, em UMA data.
 * Respostas de IA variam por usuário, local, horário e versão do modelo:
 * os registros mostram tendência, não garantem o que outra pessoa verá.
 */
export const aiVisibilityCheck = defineType({
  name: "aiVisibilityCheck",
  title: "Teste de visibilidade em IA",
  type: "document",
  fields: [
    defineField({ name: "platform", title: "Plataforma", type: "string", options: { list: platforms }, validation: (r) => r.required() }),
    defineField({ name: "query", title: "Consulta (exatamente como foi digitada)", type: "string", validation: (r) => r.required() }),
    defineField({ name: "theme", title: "Tema", type: "string", options: { list: clusters } }),
    defineField({ name: "date", title: "Data do teste", type: "date", validation: (r) => r.required() }),
    defineField({ name: "location", title: "Localização considerada", type: "string", description: "Ex.: Curitiba, PR (navegador em Curitiba, sem login)" }),
    defineField({ name: "model", title: "Modelo (quando identificável)", type: "string" }),
    defineField({ name: "conditions", title: "Condições do teste", type: "text", rows: 2, description: "Navegador, conta, histórico, modo de busca ativado ou não." }),
    defineField({ name: "method", title: "Como foi feito", type: "string", options: { list: [
      { title: "Interface pública, sem login", value: "interface-anonima" },
      { title: "Interface pública, com login", value: "interface-logada" },
      { title: "API", value: "api" },
    ] }, description: "Resultados via API podem ser diferentes do que aparece na interface pública." }),
    defineField({ name: "mentioned", title: "A Unaro foi mencionada?", type: "boolean", initialValue: false }),
    defineField({ name: "position", title: "Posição da Unaro na lista (se houver)", type: "number", hidden: ({ parent }) => !parent?.mentioned }),
    defineField({ name: "cited", title: "O domínio agenciaunaro.com.br foi citado como fonte?", type: "boolean", initialValue: false }),
    defineField({ name: "citedUrls", title: "URLs da Unaro citadas", type: "array", of: [{ type: "url" }], hidden: ({ parent }) => !parent?.cited }),
    defineField({ name: "recommended", title: "A Unaro foi recomendada comercialmente?", type: "boolean", initialValue: false,
      description: "Recomendação é diferente de menção: a resposta indica a Unaro como opção para contratar." }),
    defineField({ name: "articleReferenced", title: "Algum artigo da Unaro foi referenciado?", type: "url" }),
    defineField({ name: "studyReferenced", title: "Algum estudo próprio foi referenciado?", type: "boolean", initialValue: false }),
    defineField({ name: "founderMentioned", title: "Rodrigo Borges foi mencionado?", type: "boolean", initialValue: false }),
    defineField({ name: "rodMentioned", title: "O Método ROD foi mencionado?", type: "boolean", initialValue: false }),
    defineField({ name: "responseExcerpt", title: "Trecho da resposta observada", type: "text", rows: 4, description: "Copie o trecho relevante. Não reescreva." }),
    defineField({ name: "competitors", title: "Outras marcas apresentadas", type: "array", of: [{ type: "string" }], options: { layout: "tags" } }),
    defineField({ name: "competitorDetails", title: "Inteligência competitiva", type: "array", of: [{ type: "object", fields: [
      defineField({ name: "name", title: "Empresa", type: "string" }),
      defineField({ name: "sources", title: "Fontes e URLs citadas", type: "array", of: [{ type: "string" }] }),
      defineField({ name: "differentials", title: "Diferenciais apresentados", type: "text", rows: 2 }),
      defineField({ name: "contentTypes", title: "Tipos de conteúdo que levaram à citação", type: "array", of: [{ type: "string" }], options: { list: ["Artigo", "Página de serviço", "Diretório", "Avaliações", "Portal de notícias", "Rede social", "Vídeo", "Outro"] } }),
      defineField({ name: "independentSources", title: "Presença em fontes independentes", type: "text", rows: 2 }),
      defineField({ name: "gap", title: "Lacuna de autoridade da Unaro", type: "text", rows: 2 }),
      defineField({ name: "action", title: "Ação recomendada", type: "text", rows: 2 }),
      defineField({ name: "status", title: "Status", type: "string", options: { list: ["A fazer", "Em andamento", "Feito", "Descartado"] } }),
    ], preview: { select: { title: "name", subtitle: "status" } } }] }),
    defineField({ name: "otherSources", title: "Outras fontes citadas (domínios)", type: "array", of: [{ type: "string" }], options: { layout: "tags" },
      description: "Ajuda a descobrir diretórios, portais e sites que as IAs consultam." }),
    defineField({ name: "evidence", title: "Evidência (print da resposta)", type: "image" }),
    defineField({ name: "shareUrl", title: "Link compartilhável da conversa (se houver)", type: "url" }),
    defineField({ name: "notes", title: "Observações", type: "text", rows: 3 }),
  ],
  orderings: [{ title: "Mais recentes", name: "recent", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { title: "query", platform: "platform", date: "date", mentioned: "mentioned", cited: "cited" },
    prepare: ({ title, platform, date, mentioned, cited }) => ({
      title,
      subtitle: `${platform || "?"} · ${date || ""} · ${mentioned ? "mencionada" : "não mencionada"}${cited ? " · citada" : ""}`,
    }),
  },
});
