/**
 * Redirecionamentos permanentes (301/308) de URLs antigas para as novas.
 * Use para endereços do site anterior que ainda aparecem no Google Search Console
 * ou recebem links externos. Só adicione URLs que realmente existiam.
 * Exemplo: { source: "/servicos-de-trafego", destination: "/servicos/trafego-pago" }
 *
 * O redirecionamento de agenciaunaro.com.br (sem www) para www e de http para https
 * é feito pela Vercel em Settings > Domains, não aqui.
 */
export const legacyRedirects: { source: string; destination: string }[] = [];
