/**
 * Origem da visita (Google orgânico, Bing, ChatGPT, Perplexity, Gemini etc.).
 *
 * Guarda só a categoria da origem (ex.: "chatgpt / ia"), sem identificar o visitante.
 * Fica na memória da página; vai para o sessionStorage (até fechar a aba) apenas com consentimento de análise. O valor acompanha os eventos de conversão no dataLayer
 * (form_submit, cliques de WhatsApp) e o envio do formulário para o CRM.
 * O GA4 só recebe esses eventos conforme o consentimento (Consent Mode do GTM).
 */
export type TrafficSource = { source: string; medium: string; ai: boolean; landing: string };

const KEY = "unaro-origem";

const AI: [RegExp, string][] = [
  [/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$|^openai\.com$/, "chatgpt"],
  [/(^|\.)perplexity\.ai$/, "perplexity"],
  [/^gemini\.google\.com$|^bard\.google\.com$/, "gemini"],
  [/^copilot\.microsoft\.com$|^copilot\.cloud\.microsoft$|^edgeservices\.bing\.com$/, "copilot"],
  [/(^|\.)claude\.ai$/, "claude"],
  [/(^|\.)deepseek\.com$/, "deepseek"],
  [/(^|\.)meta\.ai$/, "meta-ai"],
  [/(^|\.)you\.com$/, "you"],
];
const SEARCH: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)search\.yahoo\.com$|(^|\.)yahoo\.com$/, "yahoo"],
  [/(^|\.)ecosia\.org$/, "ecosia"],
  [/(^|\.)search\.brave\.com$/, "brave"],
];
const SOCIAL: [RegExp, string][] = [
  [/instagram\.com$/, "instagram"], [/facebook\.com$|^fb\.me$|^l\.facebook\.com$/, "facebook"],
  [/linkedin\.com$|^lnkd\.in$/, "linkedin"], [/tiktok\.com$/, "tiktok"], [/youtube\.com$|^youtu\.be$/, "youtube"],
  [/^t\.co$|(^|\.)x\.com$|twitter\.com$/, "x"], [/whatsapp\.com$|^wa\.me$/, "whatsapp"],
];

const match = (host: string, list: [RegExp, string][]) => list.find(([r]) => r.test(host))?.[1];

/** Classifica a origem a partir dos parâmetros UTM e do referenciador. */
export function classify(url: URL, referrer: string): Omit<TrafficSource, "landing"> {
  const q = url.searchParams;
  const utmSource = (q.get("utm_source") || "").toLowerCase();
  const utmMedium = (q.get("utm_medium") || "").toLowerCase();
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid")) return { source: "google", medium: "cpc", ai: false };
  if (utmSource) {
    const host = utmSource.replace(/^https?:\/\//, "");
    const ai = match(host, AI) || match(`${host}.com`, AI);
    if (ai) return { source: ai, medium: "ia", ai: true };
    return { source: utmSource, medium: utmMedium || "utm", ai: false };
  }
  let host = "";
  try { host = referrer ? new URL(referrer).hostname.toLowerCase() : ""; } catch { host = ""; }
  if (!host) return { source: "direto", medium: "nenhum", ai: false };
  if (host === url.hostname) return { source: "interno", medium: "interno", ai: false };
  const ai = match(host, AI); if (ai) return { source: ai, medium: "ia", ai: true };
  const se = match(host, SEARCH); if (se) return { source: se, medium: "organico", ai: false };
  const so = match(host, SOCIAL); if (so) return { source: so, medium: "social", ai: false };
  return { source: host.replace(/^www\./, ""), medium: "referencia", ai: false };
}

/** Lê a origem da sessão; na primeira página da sessão, detecta e guarda. */
let current: TrafficSource | null | undefined;

const analyticsConsent = () => {
  try { return Boolean(JSON.parse(localStorage.getItem("unaro-consentimento") || "null")?.analytics); } catch { return false; }
};

export function getTrafficSource(): TrafficSource | null {
  if (typeof window === "undefined") return null;
  if (current !== undefined) return current;
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return (current = JSON.parse(saved) as TrafficSource);
  } catch { /* navegador sem storage */ }
  const c = classify(new URL(location.href), document.referrer);
  current = c.source === "interno" ? null : { ...c, landing: location.pathname };
  if (current && analyticsConsent()) { try { sessionStorage.setItem(KEY, JSON.stringify(current)); } catch { /* ignora */ } }
  return current;
}

/** Parâmetros que acompanham os eventos de conversão no dataLayer. */
export function sourceParams() {
  const t = getTrafficSource();
  return t ? { traffic_source: t.source, traffic_medium: t.medium, ai_referral: t.ai ? t.source : undefined, landing_page: t.landing } : {};
}
