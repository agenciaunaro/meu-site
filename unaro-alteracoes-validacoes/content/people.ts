/**
 * Autores do Insights Unaro (fonte local; com o Sanity ativo, os dados vêm do documento "Autor").
 * Regra: só informação fornecida e validada pela própria pessoa.
 * Itens com validated: false ficam ocultos no site até a comprovação.
 * Nenhum dado privado (endereço, telefone pessoal) entra aqui.
 */
import { site } from "@/lib/site";

export type Career = { company: string; role: string; period: string; text: string };
export type Education = { title: string; institution: string; detail?: string };
export type Indicator = { value: string; label: string; context: string; validated: boolean };
export type Appearance = { kind: "video" | "entrevista" | "podcast" | "palestra" | "artigo"; title: string; url?: string; date?: string; description?: string };

export type PersonProfile = {
  slug: string;
  name: string;
  fullName?: string;
  role: string;
  headline: string;
  image?: string;
  imageAlt?: string;
  /** Texto do bloco de autoria no fim dos artigos. Versões com e sem o tempo de experiência. */
  shortBio: { withExperience: string; withoutExperience: string };
  experience: { text: string; validated: boolean };
  intro: string[];
  career: Career[];
  education: Education[];
  indicators: Indicator[];
  expertise: string[];
  platforms: string[];
  segments: { segment: string; text: string }[];
  rodRole: string;
  appearances: Appearance[];
  sameAs: string[];
};

export const people: PersonProfile[] = [
  {
    slug: "rodrigo-borges",
    name: site.founder.name,
    fullName: "Rodrigo Borges da Silva",
    role: site.founder.role,
    headline: "Especialista em Estratégia Digital e Mídia de Performance",
    image: "/images/fundador.webp",
    imageAlt: "Rodrigo Borges, fundador e CEO da Unaro",
    shortBio: {
      withExperience: "Com mais de 11 anos de experiência em marketing digital, Rodrigo é formado em Marketing pela PUCPR, com formação complementar em Marketing Digital Avançado pela ESPM. Atua no desenvolvimento de estratégias de posicionamento, aquisição de clientes e crescimento empresarial.",
      withoutExperience: "Rodrigo é formado em Marketing pela PUCPR, com formação complementar em Marketing Digital Avançado pela ESPM. Atua no desenvolvimento de estratégias de posicionamento, aquisição de clientes e crescimento empresarial.",
    },
    // Validado pelo fundador em 02/12/2026 (inclui cerca de três anos em uma loja de automóveis antes da graduação)
    experience: { text: "Mais de 11 anos de experiência em marketing digital", validated: true },
    intro: [
      "Rodrigo Borges é fundador e CEO da Unaro, agência de marketing personalizado em Curitiba, e trabalha com marketing digital há mais de 11 anos. A trajetória começou antes da faculdade, em uma loja de automóveis. Ali, por cerca de três anos, cuidou da divulgação comercial, criou a sua primeira campanha e passou a anunciar veículos em portais automotivos e canais digitais.",
      "Depois veio a graduação em Marketing pela PUCPR e a especialização em mídia de performance. Antes de fundar a agência, trabalhou como analista de mídia sênior na Corebiz e como estrategista de mídia na Adyante, no GhFly Network, planejando investimentos, projetando resultados e otimizando campanhas para operações de e-commerce e de geração de leads B2B e B2C.",
      "Na Unaro, aplica essa experiência em estratégias de posicionamento, mídia de performance, conteúdo, tecnologia e crescimento empresarial. O ponto de partida nunca é a plataforma de anúncios. É entender como a empresa vende, quem é o consumidor e o que impede a marca de ser reconhecida, compreendida e escolhida.",
    ],
    career: [
      { company: "Unaro", role: "Fundador e CEO", period: "2024 até hoje", text: "Estratégias personalizadas de marketing, posicionamento, mídia de performance, conteúdo, tecnologia e crescimento empresarial." },
      { company: "Corebiz", role: "Analista de Mídia Sênior", period: "Agosto de 2022 a janeiro de 2024", text: "Planejamento de mídia, projeções de investimento, otimização de campanhas, análise de indicadores, identificação de oportunidades e planos de ação." },
      { company: "Adyante, GhFly Network", role: "Estrategista de Mídia Pleno", period: "Julho de 2021 a agosto de 2022", text: "Planejamento estratégico, gestão de campanhas, consultoria de marketing e acompanhamento de indicadores para operações de e-commerce e geração de leads B2B e B2C." },
      { company: "Integra Centro de Serviços Compartilhados", role: "Marketing Digital", period: "Fevereiro a julho de 2021", text: "Planejamento de conteúdo, campanhas digitais, análise de indicadores e comunicação empresarial." },
      { company: "Kaiut Yoga", role: "Social Media", period: "Julho de 2020 a janeiro de 2021", text: "Planejamento editorial, gestão de canais digitais, relacionamento com clientes, análise competitiva e comunicação nacional e internacional." },
      { company: "Wilderness Resort, Wisconsin Dells (EUA)", role: "Programa de trabalho e intercâmbio", period: "2019 e 2020", text: "Experiência profissional nos Estados Unidos." },
      { company: "Gauss Indústria", role: "Marketing", period: "Agosto de 2018 a novembro de 2019", text: "Comunicação de produtos, análise de informações e pesquisas com bases nacionais e internacionais." },
      { company: "Loja de automóveis", role: "Marketing e divulgação comercial", period: "Cerca de três anos, antes da graduação", text: "Primeira campanha e primeiros anúncios de veículos em portais automotivos e canais digitais. Foi onde o trabalho com marketing começou." },
    ],
    education: [
      { title: "Bacharelado em Marketing", institution: "Pontifícia Universidade Católica do Paraná (PUCPR)", detail: "Concluído em 2021" },
      { title: "Marketing Digital Avançado", institution: "ESPM", detail: "Formação complementar" },
      { title: "Produção de Eventos", institution: "Choice" },
      { title: "Comercial e Vendas", institution: "Choice", detail: "Formação complementar" },
    ],
    // Indicadores da trajetória profissional (não exclusivos da Unaro). Ocultos até a validação documental.
    indicators: [
      { value: "Mais de 11 anos", label: "de experiência em marketing digital", context: "Desde a primeira campanha, antes da graduação", validated: true },
      { value: "Mais de R$ 20 milhões", label: "em investimentos de mídia gerenciados", context: "Ao longo da trajetória profissional, incluindo experiências anteriores à fundação da Unaro", validated: true },
      // Oculto a pedido do fundador até nova validação
      { value: "R$ 50 milhões", label: "em receita gerada por meio de campanhas", context: "Ao longo da trajetória profissional", validated: false },
    ],
    expertise: [
      "Estratégia de marketing digital", "Mídia de performance", "Google Ads e Meta Ads", "Marketing imobiliário e Real Estate",
      "Posicionamento de marca", "Aquisição de clientes", "Inteligência de dados", "SEO e GEO", "Crescimento empresarial",
    ],
    platforms: [
      "Google Ads", "Meta Ads", "LinkedIn Ads", "TikTok Ads", "Mercado Ads", "Amazon Ads", "Google Analytics",
      "Google Merchant Center", "AppsFlyer", "Firebase", "Criteo", "Semrush", "Looker Studio",
    ],
    segments: [
      { segment: "Arquitetura e interiores", text: "Na Piva Arquitetura, posicionamento digital, comunicação de projetos e aquisição de oportunidades comerciais." },
      { segment: "Mercado imobiliário", text: "Planejamento estratégico de reconhecimento de marca e comunicação desenvolvido para a Marechal Imóveis." },
      { segment: "Automotivo", text: "Na Everest Automóveis, presença digital, integração de estoque, experiência de navegação e estratégias comerciais. O segmento também foi o primeiro da trajetória, ainda antes da graduação." },
      { segment: "Varejo e lojas físicas", text: "Na Viva4You, posicionamento, comunicação de produtos e estratégias de aquisição e conversão no varejo." },
      { segment: "Distribuição de bebidas", text: "Na AVP Bebidas, campanhas promocionais, comunicação regional, estratégias de WhatsApp e relacionamento com consumidores." },
      { segment: "E-commerce, B2B e B2C", text: "Planejamento de mídia, projeção de investimentos e geração de leads para operações de comércio eletrônico e empresas B2B e B2C." },
    ],
    rodRole: "Rodrigo é responsável pelo desenvolvimento estratégico do Método ROD, a metodologia da Unaro que organiza o marketing em Reconhecimento, Orientação e Desejo.",
    appearances: [],
    sameAs: site.founder.sameAs,
  },
];

export const getPerson = (nameOrSlug?: string) =>
  nameOrSlug ? people.find((p) => p.slug === nameOrSlug || p.name.toLowerCase() === nameOrSlug.toLowerCase()) : undefined;

export const authorPath = (slug: string) => `/autor/${slug}`;
