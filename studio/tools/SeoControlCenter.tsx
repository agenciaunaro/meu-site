import { useEffect, useMemo, useState } from "react";
import { Card, Stack, Text, Heading, Flex, Badge, Box, Button, Spinner, Grid } from "@sanity/ui";
import { useClient } from "sanity";
import { IntentLink } from "sanity/router";

/**
 * Central de SEO e GEO: verificações editoriais e técnicas do conteúdo publicado.
 * São indicadores internos de qualidade, não métricas do Google nem das IAs.
 */
type Doc = {
  _id: string; _type: "post" | "project" | "service"; title?: string; slug?: string; excerpt?: string;
  seo?: { title?: string; description?: string; canonical?: string; noindex?: boolean; keyword?: string; intent?: string; cluster?: string };
  author?: string; authorId?: string; publishedAt?: string; updatedAt?: string; coverAlt?: string; hrefs?: (string | null)[]; faq?: number; sources?: number;
  editorial?: { status?: string; founderValidated?: boolean; founderInput?: string; pendingValidation?: string[]; nextReview?: string };
  text?: string; subtitle?: string; faqText?: { q?: string; a?: string }[]; projects?: number; serviceCta?: string;
};
type Issue = { level: "erro" | "alerta" | "sugestão"; doc: Doc; text: string };

const SITE = "https://www.agenciaunaro.com.br";
const path = (d: Doc) => `${d._type === "post" ? "/blog/" : d._type === "project" ? "/projetos/" : "/servicos/"}${d.slug || ""}`;
const QUERY = `*[_type in ["post","project","service"] && !(_id in path("drafts.**"))]{
  _id, _type, "title": coalesce(title, client), "slug": slug.current, "excerpt": coalesce(excerpt, summary), seo,
  "author": author->name, "authorId": author._ref, publishedAt, updatedAt, "coverAlt": cover.alt, editorial,
  subtitle, "faqText": faq[]{q, a},
  "projects": count(seo.relatedProjects), "serviceCta": serviceCta._ref,
  "hrefs": body[].markDefs[].href, "faq": count(faq), "sources": count(sources)
}`;

export function SeoControlCenter() {
  const client = useClient({ apiVersion: "2025-02-19" });
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [filter, setFilter] = useState<Issue["level"] | "todos">("todos");
  const load = () => { setDocs(null); client.fetch<Doc[]>(QUERY).then((rows) => setDocs(rows.map((d) => ({ ...d, text: [d.title, d.subtitle, d.excerpt, d.seo?.title, d.seo?.description, ...(d.faqText || []).flatMap((f) => [f.q, f.a])].filter(Boolean).join(" ") })))); };
  useEffect(load, [client]);

  const issues = useMemo<Issue[]>(() => {
    if (!docs) return [];
    const out: Issue[] = [];
    const effTitle = (d: Doc) => (d.seo?.title || d.title || "").trim().toLowerCase();
    const effDesc = (d: Doc) => (d.seo?.description || d.excerpt || "").trim().toLowerCase();
    const count = (fn: (d: Doc) => string) => docs.reduce<Record<string, number>>((m, d) => { const k = fn(d); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});
    const titles = count(effTitle), descs = count(effDesc), slugs = count((d) => `${d._type}:${d.slug || ""}`), keywords = count((d) => (d.seo?.keyword || "").trim().toLowerCase());
    for (const d of docs) {
      const t = d.seo?.title || d.title || "";
      const desc = d.seo?.description || d.excerpt || "";
      if (!d.slug) out.push({ level: "erro", doc: d, text: "Sem URL (slug)." });
      if (!t) out.push({ level: "erro", doc: d, text: "Sem título." });
      if (t && titles[effTitle(d)] > 1) out.push({ level: "erro", doc: d, text: `Título repetido em outra página: "${t}".` });
      if (desc && descs[effDesc(d)] > 1) out.push({ level: "erro", doc: d, text: "Meta description repetida em outra página." });
      if (d.slug && slugs[`${d._type}:${d.slug}`] > 1) out.push({ level: "erro", doc: d, text: "URL duplicada." });
      if (!desc) out.push({ level: "alerta", doc: d, text: "Sem meta description nem resumo." });
      if (t.length > 62) out.push({ level: "alerta", doc: d, text: `Título com ${t.length} caracteres (pode ser cortado).` });
      if (desc.length > 160) out.push({ level: "alerta", doc: d, text: `Descrição com ${desc.length} caracteres.` });
      if (d.seo?.noindex) out.push({ level: "alerta", doc: d, text: "Marcado como noindex: não aparece no Google nem no sitemap. Confirme se é intencional." });
      if (d.seo?.canonical) {
        const c = d.seo.canonical.replace(SITE, "");
        if (!c.startsWith("/")) out.push({ level: "erro", doc: d, text: "Canonical aponta para outro domínio." });
        else if (c !== path(d)) out.push({ level: "alerta", doc: d, text: `Canonical aponta para ${c}: esta página não será indexada como principal.` });
      }
      if (d.seo?.keyword && keywords[d.seo.keyword.trim().toLowerCase()] > 1) out.push({ level: "alerta", doc: d, text: `Palavra-chave "${d.seo.keyword}" usada em mais de um conteúdo (risco de canibalização).` });
      if (d._type === "post") {
        const internal = (d.hrefs || []).filter((h): h is string => Boolean(h) && (h!.startsWith("/") || h!.startsWith(SITE)));
        if (!d.author) out.push({ level: "alerta", doc: d, text: "Artigo sem autor identificado." });
        if (d.authorId === "author-rodrigo-borges" && !d.editorial?.founderValidated) out.push({ level: "erro", doc: d, text: "Assinado por Rodrigo Borges sem a validação do fundador." });
        if (d.editorial?.status && !["aprovado", "publicado"].includes(d.editorial.status)) out.push({ level: "alerta", doc: d, text: `Publicado com status interno "${d.editorial.status}".` });
        if (d.editorial?.pendingValidation?.length) out.push({ level: "alerta", doc: d, text: `${d.editorial.pendingValidation.length} informação(ões) pendente(s) de validação.` });
        if (d.editorial?.founderInput) out.push({ level: "sugestão", doc: d, text: `Contribuição do fundador pendente: ${d.editorial.founderInput}` });
        if (d.editorial?.nextReview && d.editorial.nextReview < new Date().toISOString().slice(0, 10)) out.push({ level: "alerta", doc: d, text: "Revisão programada vencida (dados podem estar desatualizados)." });
        if (!d.serviceCta && !d.projects) out.push({ level: "sugestão", doc: d, text: "Sem relação com serviço ou case." });
        if (/\s[—–]\s|—/.test(d.text || "")) out.push({ level: "alerta", doc: d, text: "Travessão no título, resumo, SEO ou FAQ (padrão editorial da Unaro)." });
        if (/[^\d\s/]:\s/.test(d.text || "")) out.push({ level: "alerta", doc: d, text: "Dois-pontos no título, resumo, SEO ou FAQ (padrão editorial da Unaro)." });
        if (/no cenário digital atual|cada vez mais conectado|transformação digital|é fundamental destacar|é importante ressaltar|neste artigo, vamos|mergulhe no|desbloqueie|próximo nível|transforme desafios|mais do que uma estratégia|não se trata apenas|cada vez mais competitivo|em suma|em conclusão/i.test(d.text || "")) out.push({ level: "alerta", doc: d, text: "Expressão genérica da lista proibida." });
        if (internal.length === 0) out.push({ level: "alerta", doc: d, text: "Nenhum link interno no texto (serviços, cases ou outros artigos)." });
        if (!d.coverAlt) out.push({ level: "alerta", doc: d, text: "Capa sem texto alternativo." });
        if (d.updatedAt && d.publishedAt && d.updatedAt < d.publishedAt) out.push({ level: "erro", doc: d, text: "Data de atualização anterior à publicação." });
        if (d.publishedAt && d.publishedAt > new Date().toISOString().slice(0, 10)) out.push({ level: "alerta", doc: d, text: "Data de publicação no futuro." });
        if (!d.seo?.keyword) out.push({ level: "sugestão", doc: d, text: "Defina a palavra-chave principal." });
        if (!d.seo?.intent || !d.seo?.cluster) out.push({ level: "sugestão", doc: d, text: "Defina intenção de busca e cluster temático." });
        if (!d.faq) out.push({ level: "sugestão", doc: d, text: "Sem perguntas frequentes (úteis para respostas diretas em buscas e IAs)." });
        if (!d.sources) out.push({ level: "sugestão", doc: d, text: "Sem referências verificáveis." });
      }
    }
    return out;
  }, [docs]);

  const tone = (l: Issue["level"]) => (l === "erro" ? "critical" : l === "alerta" ? "caution" : "primary");
  const shown = issues.filter((i) => filter === "todos" || i.level === filter);
  const n = (l: Issue["level"]) => issues.filter((i) => i.level === l).length;

  return (
    <Box padding={5} style={{ maxWidth: 1100, margin: "0 auto" }}>
      <Stack space={5}>
        <Stack space={3}>
          <Heading size={3}>Central de SEO e GEO</Heading>
          <Text muted size={1}>Verificações internas do conteúdo publicado. Não são métricas oficiais do Google nem das inteligências artificiais.</Text>
        </Stack>
        {!docs ? <Spinner /> : (
          <>
            <Grid columns={[2, 4]} gap={3}>
              <Card padding={4} radius={2} shadow={1}><Stack space={2}><Text size={1} muted>Conteúdos analisados</Text><Heading size={2}>{docs.length}</Heading></Stack></Card>
              <Card padding={4} radius={2} shadow={1} tone="critical"><Stack space={2}><Text size={1}>Erros</Text><Heading size={2}>{n("erro")}</Heading></Stack></Card>
              <Card padding={4} radius={2} shadow={1} tone="caution"><Stack space={2}><Text size={1}>Alertas</Text><Heading size={2}>{n("alerta")}</Heading></Stack></Card>
              <Card padding={4} radius={2} shadow={1} tone="primary"><Stack space={2}><Text size={1}>Sugestões</Text><Heading size={2}>{n("sugestão")}</Heading></Stack></Card>
            </Grid>
            <Flex gap={2} wrap="wrap">
              {(["todos", "erro", "alerta", "sugestão"] as const).map((f) => <Button key={f} mode={filter === f ? "default" : "ghost"} text={f} onClick={() => setFilter(f)} />)}
              <Button mode="bleed" text="Atualizar" onClick={load} />
            </Flex>
            <Stack space={2}>
              {shown.length === 0 && <Card padding={4} tone="positive" radius={2}><Text>Nenhum item neste filtro.</Text></Card>}
              {shown.map((i, k) => (
                <Card key={k} padding={3} radius={2} shadow={1}>
                  <Flex gap={3} align="center">
                    <Badge tone={tone(i.level)}>{i.level}</Badge>
                    <Stack space={2} flex={1}>
                      <Text size={1} weight="semibold">{i.doc.title || i.doc._id} <span style={{ fontWeight: 400, opacity: 0.6 }}>{path(i.doc)}</span></Text>
                      <Text size={1}>{i.text}</Text>
                    </Stack>
                    <IntentLink intent="edit" params={{ id: i.doc._id, type: i.doc._type }}><Button mode="ghost" text="Abrir" fontSize={1} /></IntentLink>
                  </Flex>
                </Card>
              ))}
            </Stack>
            <Card padding={4} radius={2} tone="transparent" border>
              <Stack space={3}>
                <Heading size={1}>Checklist editorial antes de publicar</Heading>
                {CHECKLIST.map((c) => <Text key={c} size={1}>☐ {c}</Text>)}
              </Stack>
            </Card>
          </>
        )}
      </Stack>
    </Box>
  );
}

const CHECKLIST = [
  "O título responde à pergunta que a pessoa digitaria no Google (uma intenção por página).",
  "Os primeiros parágrafos trazem a resposta direta, sem rodeios.",
  "O texto mostra experiência prática da Unaro (situações reais, sem nomes de clientes não autorizados).",
  "Números, preços e estatísticas têm fonte verificável ou foram removidos.",
  "Tem links internos para o serviço relacionado e para pelo menos um artigo ou case.",
  "Tem autor identificado e data de publicação. Data de atualização só se houve revisão real.",
  "A capa tem texto alternativo descritivo.",
  "Perguntas frequentes respondem dúvidas reais, com respostas curtas e completas.",
  "Sem travessões nem dois-pontos em títulos, subtítulos, textos, FAQ e SEO. Sem frases genéricas, sem promessa de posição ou de recomendação por IA.",
  "Assinatura de Rodrigo Borges somente com o campo \"Validado por Rodrigo Borges\" marcado.",
  "Meta description diferente das outras páginas e com até 155 caracteres.",
  "Depois de publicar: inspecionar a URL no Search Console e pedir indexação.",
];
