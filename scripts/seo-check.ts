/**
 * Verificação automática de SEO e GEO do conteúdo (local ou Sanity).
 * Uso: npm run seo:check        (falha com código 1 se houver erro)
 *
 * Confere: títulos e descrições ausentes ou repetidos, URLs duplicadas, canonical, noindex,
 * autoria, datas, links internos, links quebrados para artigos/serviços, capas e FAQ.
 * São verificações internas de qualidade, não métricas do Google nem das IAs.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getPosts, getProjects, getCategories } from "../lib/cms";
import { services } from "../content/services";

type Level = "ERRO" | "ALERTA" | "SUGESTÃO";
const issues: { level: Level; where: string; text: string }[] = [];
const add = (level: Level, where: string, text: string) => issues.push({ level, where, text });
const SITE = "https://www.agenciaunaro.com.br";

async function main() {
  const [posts, projects, categories] = await Promise.all([getPosts(), getProjects(), getCategories()]);
  const postSlugs = new Set(posts.map((p) => p.slug));
  const serviceSlugs = new Set(services.map((s) => s.slug));
  const projectSlugs = new Set(projects.map((p) => p.slug));
  const today = new Date().toISOString().slice(0, 10);

  // Títulos e descrições efetivos de todas as páginas indexáveis
  const pages: { path: string; title: string; description: string }[] = [
    ...posts.filter((p) => !p.noindex).map((p) => ({ path: `/blog/${p.slug}`, title: p.seoTitle || p.title, description: p.seoDescription || p.excerpt })),
    ...services.map((s) => ({ path: `/servicos/${s.slug}`, title: s.seoTitle, description: s.seoDescription })),
    ...projects.filter((p) => !p.demo).map((p) => ({ path: `/projetos/${p.slug}`, title: `${p.client} | Projeto Unaro`, description: p.summary })),
  ];
  const dup = (key: "title" | "description") => {
    const m = new Map<string, string[]>();
    for (const p of pages) { const k = p[key].trim().toLowerCase(); if (k) m.set(k, [...(m.get(k) || []), p.path]); }
    for (const [k, paths] of m) if (paths.length > 1) add("ERRO", paths.join(", "), `${key === "title" ? "Título" : "Descrição"} repetido: "${k.slice(0, 70)}"`);
  };
  dup("title"); dup("description");
  for (const p of pages) {
    const full = /\bunaro\b/i.test(p.title) ? p.title : `${p.title} | Unaro`;
    if (!p.title) add("ERRO", p.path, "Sem título.");
    if (full.length > 65) add("ALERTA", p.path, `Título com ${full.length} caracteres (pode ser cortado no Google).`);
    if (!p.description) add("ERRO", p.path, "Sem meta description.");
    else if (p.description.length > 165) add("ALERTA", p.path, `Descrição com ${p.description.length} caracteres.`);
    else if (p.description.length < 70) add("ALERTA", p.path, `Descrição curta (${p.description.length} caracteres).`);
  }

  // Palavra-chave repetida (canibalização)
  const kw = new Map<string, string[]>();
  for (const p of posts) if (p.keyword) { const k = p.keyword.toLowerCase().trim(); kw.set(k, [...(kw.get(k) || []), p.slug]); }
  for (const [k, slugs] of kw) if (slugs.length > 1) add("ALERTA", slugs.join(", "), `Mesma palavra-chave principal "${k}" em mais de um artigo.`);

  for (const p of posts) {
    const where = `/blog/${p.slug}`;
    const text = JSON.stringify(p.body) + JSON.stringify(p.faq || []);
    const links = [...text.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]);
    if (!p.author) add("ALERTA", where, "Sem autor identificado.");
    if (p.publishedAt > today) add("ALERTA", where, "Data de publicação no futuro.");
    if (p.updatedAt && p.updatedAt.slice(0, 10) < p.publishedAt) add("ERRO", where, "Atualização anterior à publicação.");
    if (!categories.some((c) => c.slug === p.category)) add("ERRO", where, `Categoria inexistente: ${p.category}.`);
    if (!serviceSlugs.has(p.serviceCta)) add("ERRO", where, `Serviço do CTA inexistente: ${p.serviceCta}.`);
    if (links.length === 0) add("ALERTA", where, "Nenhum link interno no texto.");
    for (const l of links) {
      const [base] = l.split("#");
      const ok = base === "/" || ["/sobre", "/servicos", "/projetos", "/sites", "/blog", "/contato", "/metodo-rod", "/autor/rodrigo-borges"].includes(base)
        || (base.startsWith("/blog/") && postSlugs.has(base.slice(6)))
        || (base.startsWith("/servicos/") && serviceSlugs.has(base.slice(10)))
        || (base.startsWith("/projetos/") && projectSlugs.has(base.slice(10)))
        || base.startsWith("/blog/categoria/");
      if (!ok) add("ERRO", where, `Link interno quebrado: ${l}`);
    }
    for (const r of p.related || []) if (!postSlugs.has(r)) add("ERRO", where, `Artigo relacionado inexistente: ${r}`);
    if (p.canonical && !p.canonical.replace(SITE, "").startsWith("/")) add("ERRO", where, "Canonical para outro domínio.");
    if (p.canonical && p.canonical.replace(SITE, "") !== where) add("ALERTA", where, `Canonical aponta para ${p.canonical}.`);
    if (p.noindex) add("ALERTA", where, "Marcado como noindex (fora do Google e do sitemap).");
    if (!p.cover?.alt) add("ALERTA", where, "Capa sem texto alternativo.");
    if (p.cover?.src?.startsWith("/") && !existsSync(join(process.cwd(), "public", p.cover.src))) add("ERRO", where, `Capa não encontrada: ${p.cover.src}`);
    if (!p.faq?.length) add("SUGESTÃO", where, "Sem perguntas frequentes.");
    if (!p.sources?.length) add("SUGESTÃO", where, "Sem referências verificáveis.");
    if (!p.keyword) add("SUGESTÃO", where, "Sem palavra-chave principal definida.");
    // Padrão editorial da Unaro: sem travessões, sem dois-pontos, sem clichês e sem marcas internas na página pública
    const pub = [p.title, p.subtitle, p.excerpt, p.seoTitle, p.seoDescription, ...(p.faq || []).flatMap((f) => [f.q, f.a]),
      ...p.body.flatMap((b) => ("text" in b ? [b.text] : "items" in b ? b.items : "rows" in b ? b.rows.flat() : []))].filter(Boolean).join(" \n ")
      .replace(/\]\([^)]*\)/g, "]").replace(/https?:\/\/\S+/g, "");
    if (/[—–]/.test(pub)) add("ALERTA", where, "Travessão em texto público.");
    const colon = pub.match(/[^\d\s]:\s/g); if (colon) add("ALERTA", where, `${colon.length} dois-pontos em texto público.`);
    const cliche = pub.match(/no cenário digital atual|cada vez mais conectado|na era da transformação digital|é fundamental destacar|é importante ressaltar|neste artigo, vamos|mergulhe no|desbloqueie|próximo nível|transforme desafios|mais do que uma estratégia|não se trata apenas|cada vez mais competitivo|em suma|em conclusão/gi);
    if (cliche) add("ALERTA", where, `Expressão genérica: ${[...new Set(cliche)].join(", ")}.`);
    if (/\[A CONFIRMAR|\[SUA EXPERIÊNCIA/i.test(pub)) add("ERRO", where, "Marca interna de pendência no texto público.");
  }

  // Páginas de serviço: artigos relacionados precisam existir
  for (const s of services) for (const r of s.relatedPosts) if (!postSlugs.has(r)) add("ERRO", `/servicos/${s.slug}`, `Artigo relacionado inexistente: ${r}`);

  const order: Level[] = ["ERRO", "ALERTA", "SUGESTÃO"];
  issues.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  for (const i of issues) console.log(`[${i.level}] ${i.where}: ${i.text}`);
  const n = (l: Level) => issues.filter((i) => i.level === l).length;
  console.log(`\n${pages.length} páginas verificadas · ${n("ERRO")} erros · ${n("ALERTA")} alertas · ${n("SUGESTÃO")} sugestões`);
  console.log("Verificações internas de qualidade. Não são métricas do Google nem das IAs.");
  process.exit(n("ERRO") ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
