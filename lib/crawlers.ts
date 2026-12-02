/**
 * Política de rastreadores do site da Unaro (usada em app/robots.ts).
 * Fontes oficiais consultadas em dez/2026:
 * - Google: developers.google.com/crawling (Googlebot e o token Google-Extended)
 * - Bing: bing.com/webmasters (Bingbot também alimenta o Copilot)
 * - OpenAI: developers.openai.com/api/docs/bots (OAI-SearchBot, ChatGPT-User, GPTBot)
 * - Anthropic: support.claude.com/en/articles/8896518 (Claude-SearchBot, Claude-User, ClaudeBot)
 * - Perplexity: docs.perplexity.ai/guides/bots (PerplexityBot, Perplexity-User)
 *
 * Três grupos:
 * 1. Busca: indexam o site para mostrar e citar a Unaro nas respostas. LIBERADOS.
 * 2. Acesso pedido pelo usuário: abrem uma página quando alguém pede no chat. LIBERADOS.
 * 3. Treinamento de modelos: coletam conteúdo para treinar IA. BLOQUEADOS por padrão.
 *
 * Google-Extended: não afeta Google Search, AI Overviews nem AI Mode (esses usam o Googlebot).
 * Ele controla o treinamento do Gemini E o uso do conteúdo para fundamentar respostas no app Gemini.
 * Bloquear evita treinamento, mas pode reduzir citações no app Gemini. Decisão de negócio:
 * para liberar, defina ALLOW_GEMINI_GROUNDING=1 na Vercel.
 */
export const searchCrawlers = [
  "Googlebot", "Bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Applebot", "DuckDuckBot",
];
export const userRequestedFetchers = ["ChatGPT-User", "Claude-User", "Perplexity-User"];
export const trainingCrawlers = [
  "GPTBot", "ClaudeBot", "CCBot", "Applebot-Extended", "meta-externalagent", "Bytespider",
  ...(process.env.ALLOW_GEMINI_GROUNDING === "1" ? [] : ["Google-Extended"]),
];
/** Áreas que nunca devem ser rastreadas. */
export const privatePaths = ["/api/"];
