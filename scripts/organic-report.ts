/**
 * Relatório de crescimento orgânico com dados REAIS do Google Search Console e do GA4.
 * Roda fora do site (linha de comando ou GitHub Actions): nenhuma credencial vai para o navegador.
 *
 * Uso: npm run organic:report
 * Saída: reports/organico-AAAA-MM-DD.md
 *
 * Variáveis (arquivo .env.local ou ambiente):
 *   GOOGLE_SERVICE_ACCOUNT_JSON  conteúdo do JSON da conta de serviço (ou caminho em GOOGLE_APPLICATION_CREDENTIALS)
 *   GSC_SITE_URL                 propriedade do Search Console. Ex.: sc-domain:agenciaunaro.com.br
 *   GA4_PROPERTY_ID              ID numérico da propriedade GA4 (Administrador > Detalhes da propriedade). Não é o G-VDK4W0ZJ5G.
 *
 * Sem credenciais, o script explica como configurar e não gera números.
 */
import { createSign } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { services } from "../content/services";
import { posts } from "../content/posts";

type SA = { client_email: string; private_key: string };
type Row = { keys: string[]; clicks: number; impressions: number; ctr: number; position: number };

const DAYS = Number(process.env.REPORT_DAYS || 28);
const MIN_IMPR = Number(process.env.REPORT_MIN_IMPRESSIONS || 100);
const AI_SOURCES = "chatgpt|openai|perplexity|gemini|bard|copilot|claude|deepseek|meta\\.ai|you\\.com";

function loadEnvFile() {
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const line of readFileSync(f, "utf8").split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

function credentials(): SA | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON
    || (process.env.GOOGLE_APPLICATION_CREDENTIALS && existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS) ? readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, "utf8") : "");
  if (!raw) return null;
  const json = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  return JSON.parse(json) as SA;
}

async function token(sa: SA, scope: string) {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: sa.client_email, scope, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(sa.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }),
  });
  if (!res.ok) throw new Error(`Falha na autenticação Google: ${res.status} ${await res.text()}`);
  return (await res.json()).access_token as string;
}

const day = (offset: number) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
// O Search Console tem ~2 a 3 dias de atraso
const cur = { startDate: day(DAYS + 2), endDate: day(3) };
const prev = { startDate: day(DAYS * 2 + 2), endDate: day(DAYS + 3) };

async function gsc(tok: string, site: string, dims: string[], range: { startDate: string; endDate: string }): Promise<Row[]> {
  const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    method: "POST", headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...range, dimensions: dims, rowLimit: 5000, dataState: "final" }),
  });
  if (!res.ok) throw new Error(`Search Console ${res.status}: ${await res.text()}`);
  return ((await res.json()).rows || []) as Row[];
}

async function ga4(tok: string, property: string, body: object) {
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, {
    method: "POST", headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`GA4 ${res.status}: ${await res.text()}`);
  const j = await res.json() as { rows?: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }[] };
  return (j.rows || []).map((r) => ({ d: r.dimensionValues.map((v) => v.value), m: r.metricValues.map((v) => Number(v.value)) }));
}

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const pathOf = (url: string) => { try { return new URL(url).pathname; } catch { return url; } };
const table = (head: string[], rows: (string | number)[][]) => rows.length
  ? [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n")
  : "_Sem dados suficientes no período._";

/** Serviço a que cada URL pertence (página de serviço ou artigo com CTA daquele serviço). */
function serviceOf(path: string) {
  const s = services.find((x) => path === `/servicos/${x.slug}`);
  if (s) return s.title;
  const p = posts.find((x) => path === `/blog/${x.slug}`);
  return p ? services.find((x) => x.slug === p.serviceCta)?.title || "Outros" : path === "/" ? "Home" : "Institucional";
}

async function main() {
  loadEnvFile();
  const sa = credentials();
  const site = process.env.GSC_SITE_URL;
  const property = process.env.GA4_PROPERTY_ID;
  if (!sa || (!site && !property)) {
    console.log(`Credenciais não configuradas. Nenhum dado foi gerado.

Como conectar (uma vez):
1. Google Cloud Console > crie um projeto > ative "Google Search Console API" e "Google Analytics Data API".
2. Crie uma conta de serviço e baixe a chave JSON.
3. Search Console > Configurações > Usuários e permissões > adicione o e-mail da conta de serviço (permissão Restrita).
4. GA4 > Administrador > Gerenciamento de acesso à propriedade > adicione o mesmo e-mail como Leitor.
5. Em .env.local (nunca no GitHub):
   GOOGLE_SERVICE_ACCOUNT_JSON={"client_email":"...","private_key":"..."}
   GSC_SITE_URL=sc-domain:agenciaunaro.com.br
   GA4_PROPERTY_ID=123456789
6. Rode: npm run organic:report`);
    return;
  }

  const out: string[] = [`# Relatório orgânico da Unaro`, ``, `Período: ${cur.startDate} a ${cur.endDate} (comparado com ${prev.startDate} a ${prev.endDate}).`, `Fontes: Google Search Console e GA4, via API oficial. Números de API podem diferir levemente das telas por arredondamento e anonimização.`, ``];

  if (site) {
    const tok = await token(sa, "https://www.googleapis.com/auth/webmasters.readonly");
    const [pages, pagesPrev, queries, pq] = await Promise.all([
      gsc(tok, site, ["page"], cur), gsc(tok, site, ["page"], prev), gsc(tok, site, ["query"], cur), gsc(tok, site, ["page", "query"], cur),
    ]);
    const sum = (rows: Row[], k: "clicks" | "impressions") => rows.reduce((n, r) => n + r[k], 0);
    const clicks = sum(pages, "clicks"), impr = sum(pages, "impressions");
    out.push(`## Visão geral (Search Console)`, ``, table(["Indicador", "Atual", "Anterior"], [
      ["Cliques", clicks, sum(pagesPrev, "clicks")], ["Impressões", impr, sum(pagesPrev, "impressions")],
      ["CTR", pct(impr ? clicks / impr : 0), pct(sum(pagesPrev, "impressions") ? sum(pagesPrev, "clicks") / sum(pagesPrev, "impressions") : 0)],
    ]), ``);

    // CTR de referência por faixa de posição, calculado com os dados do próprio site
    const band = (p: number) => (p <= 3 ? "1-3" : p <= 6 ? "4-6" : p <= 10 ? "7-10" : "11+");
    const ref: Record<string, { c: number; i: number }> = {};
    for (const q of queries) { const b = band(q.position); ref[b] ||= { c: 0, i: 0 }; ref[b].c += q.clicks; ref[b].i += q.impressions; }
    const lowCtr = queries.filter((q) => q.impressions >= MIN_IMPR && q.position <= 10 && ref[band(q.position)].i > 0 && q.ctr < 0.5 * (ref[band(q.position)].c / ref[band(q.position)].i))
      .sort((a, b) => b.impressions - a.impressions).slice(0, 20);
    out.push(`## Muitas impressões, poucos cliques`, `Consultas na primeira página com CTR abaixo da metade do CTR médio do próprio site na mesma faixa de posição. Ação: revisar título, descrição e se a página responde a intenção da busca.`, ``,
      table(["Consulta", "Impressões", "CTR", "Posição"], lowCtr.map((q) => [q.keys[0], q.impressions, pct(q.ctr), q.position.toFixed(1)])), ``);

    const striking = pq.filter((r) => r.position >= 8 && r.position <= 20 && r.impressions >= Math.max(30, MIN_IMPR / 3)).sort((a, b) => b.impressions - a.impressions).slice(0, 20);
    out.push(`## Perto da primeira página (posição 8 a 20)`, `Ação: reforçar o conteúdo da página para essa consulta, links internos e dados atualizados.`, ``,
      table(["Página", "Consulta", "Impressões", "Posição"], striking.map((r) => [pathOf(r.keys[0]), r.keys[1], r.impressions, r.position.toFixed(1)])), ``);

    const prevMap = new Map(pagesPrev.map((r) => [r.keys[0], r]));
    const changes = pages.map((r) => ({ page: r.keys[0], now: r.clicks, before: prevMap.get(r.keys[0])?.clicks || 0 })).filter((c) => Math.abs(c.now - c.before) >= 10);
    out.push(`## Páginas em crescimento`, ``, table(["Página", "Cliques atuais", "Anteriores"], changes.filter((c) => c.now > c.before).sort((a, b) => (b.now - b.before) - (a.now - a.before)).slice(0, 10).map((c) => [pathOf(c.page), c.now, c.before])), ``);
    out.push(`## Páginas em queda`, `Ação: verificar mudanças na página, concorrência, indexação e intenção da busca.`, ``, table(["Página", "Cliques atuais", "Anteriores"], changes.filter((c) => c.now < c.before).sort((a, b) => (a.now - a.before) - (b.now - b.before)).slice(0, 10).map((c) => [pathOf(c.page), c.now, c.before])), ``);

    const bySvc: Record<string, { c: number; i: number }> = {};
    for (const r of pages) { const s = serviceOf(pathOf(r.keys[0])); bySvc[s] ||= { c: 0, i: 0 }; bySvc[s].c += r.clicks; bySvc[s].i += r.impressions; }
    out.push(`## Tráfego orgânico por serviço`, `Páginas de serviço + artigos ligados àquele serviço.`, ``, table(["Serviço", "Cliques", "Impressões"], Object.entries(bySvc).sort((a, b) => b[1].c - a[1].c).map(([k, v]) => [k, v.c, v.i])), ``);
  }

  if (property) {
    const tok = await token(sa, "https://www.googleapis.com/auth/analytics.readonly");
    const range = [{ startDate: cur.startDate, endDate: cur.endDate }];
    const [channels, aiRef, landing] = await Promise.all([
      ga4(tok, property, { dateRanges: range, dimensions: [{ name: "sessionDefaultChannelGroup" }], metrics: [{ name: "sessions" }, { name: "keyEvents" }] }),
      ga4(tok, property, { dateRanges: range, dimensions: [{ name: "sessionSource" }], metrics: [{ name: "sessions" }, { name: "keyEvents" }],
        dimensionFilter: { filter: { fieldName: "sessionSource", stringFilter: { matchType: "FULL_REGEXP", value: `.*(${AI_SOURCES}).*`, caseSensitive: false } } } }),
      ga4(tok, property, { dateRanges: range, dimensions: [{ name: "landingPage" }, { name: "sessionDefaultChannelGroup" }], metrics: [{ name: "sessions" }, { name: "keyEvents" }], limit: 500 }),
    ]);
    out.push(`## Canais e conversões (GA4)`, `"Eventos principais" são as conversões marcadas no GA4 (formulário, WhatsApp). Só contam visitantes que aceitaram cookies de análise.`, ``,
      table(["Canal", "Sessões", "Conversões"], channels.map((r) => [r.d[0], r.m[0], r.m[1]])), ``);
    out.push(`## Visitas vindas de plataformas de IA`, ``, table(["Origem", "Sessões", "Conversões"], aiRef.map((r) => [r.d[0], r.m[0], r.m[1]])), ``);
    const noConv = landing.filter((r) => /^\/servicos\//.test(r.d[0]) && r.d[1] === "Organic Search" && r.m[0] >= 30 && r.m[1] === 0);
    out.push(`## Páginas comerciais com visitas orgânicas e sem contato`, `Ação: revisar oferta, prova, chamadas para contato e velocidade da página (CRO).`, ``,
      table(["Página", "Sessões orgânicas", "Conversões"], noConv.map((r) => [r.d[0], r.m[0], r.m[1]])), ``);
  }

  mkdirSync("reports", { recursive: true });
  const file = `reports/organico-${new Date().toISOString().slice(0, 10)}.md`;
  writeFileSync(file, out.join("\n"));
  console.log(`Relatório gerado: ${file}`);
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
