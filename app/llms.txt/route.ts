import { getPosts, getProjects } from "@/lib/cms";
import { services } from "@/content/services";
import { rodPillars, rodConcept } from "@/content/rod-detail";
import { published } from "@/lib/publishing";
import { site, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";
export const revalidate = 3600;

/**
 * /llms.txt: resumo do site em Markdown para ferramentas de IA.
 * Iniciativa EXPERIMENTAL e de baixa prioridade: não é padrão oficial do Google
 * nem requisito de nenhum buscador. Só repete informações públicas do próprio site.
 */
export async function GET() {
  const [posts, projects] = await Promise.all([getPosts(), getProjects()]);
  const cases = projects.filter((p) => !p.demo);
  const a = site.address;
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `A Unaro é uma agência de marketing personalizado com sede em ${a.street}, ${a.district}, ${a.city} (${a.region}). Fundador: ${site.founder.name}. Contato: ${absoluteUrl("/contato")}${site.phoneDisplay ? ` ou WhatsApp ${site.phoneDisplay}` : ""}.`,
    "",
    "## Método ROD",
    "",
    `${rodConcept} Metodologia estratégica da Unaro${published.rodPage ? ` (${absoluteUrl("/metodo-rod")})` : ""}.`,
    "",
    ...rodPillars.map((s) => `- ${s.letter}, ${s.title}. ${s.goal}`),
    "",
    "## Serviços",
    "",
    ...services.map((s) => `- [${s.title}](${absoluteUrl(`/servicos/${s.slug}`)}): ${s.seoDescription}`),
    "",
    "## Cases",
    "",
    ...cases.map((p) => `- [${p.client}](${absoluteUrl(`${p.types.includes("websites") || p.types.includes("landing-pages") ? "/sites" : "/projetos"}/${p.slug}`)}): ${p.summary}`),
    "",
    "## Insights Unaro (blog)",
    "",
    ...posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.excerpt}`),
    "",
    "## Institucional",
    "",
    `- [Sobre a Unaro](${absoluteUrl("/sobre")})`,
    ...(published.authorPage ? [`- [Rodrigo Borges, fundador e CEO](${absoluteUrl("/autor/rodrigo-borges")})`] : []),
    `- [Contato](${absoluteUrl("/contato")})`,
    `- [Política de Privacidade](${absoluteUrl("/politica-de-privacidade")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
