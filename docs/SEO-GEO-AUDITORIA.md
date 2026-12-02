# Unaro | Auditoria e implementação de SEO e GEO

Data: 02/12/2026. Escopo: código-fonte do site Next.js (o mesmo publicado na Vercel) e build de produção local.

Limitação importante: o domínio agenciaunaro.com.br não pôde ser acessado a partir do ambiente de trabalho (bloqueio de rede), e não houve acesso ao Google Search Console nem ao GA4. Por isso, tudo o que depende do site no ar (cabeçalhos HTTP da Vercel, firewall, dados reais de Core Web Vitals, URLs listadas no Search Console) está marcado como **validar após publicação**.

---

## 1. Diagnóstico

### O que já estava bom
- Páginas geradas no servidor (SSG/ISR): todo o conteúdo principal vem no HTML, sem depender de JavaScript.
- 43 URLs públicas respondendo 200, nenhum link interno quebrado e nenhuma página órfã.
- Um único `h1` por página. No hero com palavra animada, o `h1` já tinha texto completo para leitores de tela e buscadores, e a animação fica em um trecho `aria-hidden`.
- Canonical absoluto em todas as páginas e página 404 com status HTTP 404.
- Sitemap e robots.txt gerados pelo Next.js, além de breadcrumbs, FAQ, BlogPosting e Service em JSON-LD.
- GTM único (GTM-MQX8778M) com Consent Mode v2 e o GA4 dentro do contêiner, sem duplicidade.

### Problemas reais encontrados

| # | Problema | Impacto | Corrigido? |
|---|---|---|---|
| 1 | Marca repetida no título: "… \| Unaro \| Unaro" em serviços, cases e categorias | Médio: títulos cortados e pouco profissionais no Google | Sim |
| 2 | Dados estruturados soltos: empresa, fundador, serviços e artigos sem `@id` em comum | Alto para Entity SEO e GEO | Sim |
| 3 | Sitemap com a data do build em 22 URLs (muda a cada deploy) | Médio: o Google passa a ignorar o `lastmod` | Sim |
| 4 | /sites indexável e vazia ("Os projetos estão sendo cadastrados") | Alto: provável "rastreada, mas não indexada" | Sim (noindex automático até haver site real) |
| 5 | Categorias do blog com 1 artigo indexáveis | Médio: páginas finas | Sim (só indexam a partir de 3 artigos) |
| 6 | `NEXT_PUBLIC_SHOW_DEMO=0`, como orientava o `.env.example`, apagava os 3 cases reais do site | Alto (risco latente) | Sim |
| 7 | Página de SEO sem menção a busca por IA, apesar de ser a intenção definida para ela | Médio | Sim |
| 8 | Páginas de serviço ligadas só aos 4 artigos antigos; 12 artigos novos sem link a partir dos serviços | Médio | Sim |
| 9 | 4 artigos sem nenhum link interno no texto | Médio | Sim |
| 10 | 7 títulos SEO acima de 60 caracteres e 1 descrição acima de 165 | Baixo | Sim |
| 11 | robots.txt sem política para rastreadores de IA | Médio | Sim |
| 12 | Sem como saber se um contato veio do Google, do ChatGPT ou do Perplexity | Alto para medir GEO | Sim |
| 13 | CMS sem campos de canonical, noindex, intenção, cluster, autoria obrigatória e data real de atualização (usava `_updatedAt`, que muda a cada vírgula) | Médio | Sim |
| 14 | Lint quebrado: `next lint` não existe mais no Next 16 | Baixo | Sim (ESLint 9 configurado) |
| 15 | LCP de laboratório entre 3,0 e 3,3 s no celular simulado | Médio | **Não: depende de alterar animações** (ver seção 6) |
| 16 | Contraste baixo nos números decorativos (01, 02…) em cinza `#888` | Baixo | **Não: depende de alterar cor** (ver seção 6) |
| 17 | Formulário sem webhook configurado: a API responde 503 e o envio cai só no WhatsApp | Alto comercialmente | Pendência externa (configurar `CONTACT_WEBHOOK_URL`) |
| 18 | Dois artigos disputam a mesma intenção: "Como aparecer no Google Maps" e "Como otimizar o Perfil da Empresa no Google" | Médio (canibalização) | Parcial: links cruzados criados. Decisão editorial no calendário |

### Oportunidades priorizadas

| Oportunidade | Impacto | Prioridade | Complexidade | Dependência | Risco visual |
|---|---|---|---|---|---|
| Corrigir indexação (itens 1, 3, 4, 5) | Alto | 1 | Baixa | Nenhuma | Nenhum |
| Grafo de entidades com `@id` (item 2) | Alto | 1 | Média | Nenhuma | Nenhum |
| Atribuição de origem orgânica e IA (item 12) | Alto | 1 | Média | Configurar dimensões no GTM/GA4 | Nenhum |
| Webhook do formulário para CRM (item 17) | Alto | 1 | Baixa | URL do CRM/n8n | Nenhum |
| Calendário editorial por clusters | Alto | 2 | Alta | Aprovação de pautas e experiência real do Rodrigo | Nenhum |
| Página dedicada ao Método ROD | Alto | 2 | Média | Validação do fundador | Baixo (reusa o design system) |
| Cases com estrutura completa e métricas autorizadas | Alto | 2 | Média | Autorização dos clientes | Baixo |
| Perfil da Empresa no Google com URL canônica | Alto | 2 | Baixa | Acesso ao perfil | Nenhum |
| LCP abaixo de 2,5 s (item 15) | Médio | 3 | Média | Aprovação de ajuste de animação | Médio |
| Contraste dos números decorativos (item 16) | Baixo | 4 | Baixa | Aprovação de ajuste de cor | Baixo |

---

## 2. Google Search Console

Não tive acesso ao relatório. Para fechar o diagnóstico por URL, preciso da exportação: Search Console › Indexação › Páginas › clique em cada motivo ("Página com redirecionamento", "Excluída pela tag noindex", "Rastreada, mas não indexada") › Exportar.

Como o site novo substituiu o antigo no mesmo domínio, parte das URLs do relatório pode ser do site anterior. Leitura provável de cada motivo:

| Motivo | Quantidade | Causa provável | Ação |
|---|---|---|---|
| Página com redirecionamento | 2 | `http://` e versão sem `www` redirecionando para `https://www`. Também podem ser URLs com barra no final (`/sobre/` → `/sobre`, 308) | **Não é erro.** É o comportamento correto. Só agir se a URL de destino estiver errada |
| Excluída pela tag noindex | 1 | Categoria vazia do blog (noindex intencional) ou página do site antigo | Intencional. Agora também ficam fora: /sites (enquanto vazia) e categorias com menos de 3 artigos |
| Rastreada, mas não indexada | 5 | Páginas finas: /sites vazia, categorias com 1 artigo e, possivelmente, URLs do site antigo | Corrigido no código. URLs antigas: me envie a lista para eu criar redirecionamentos 301 em `content/redirects.ts` |

Nenhum bloqueio intencional foi removido: `/api/` continua fora do rastreamento.

### URLs para pedir indexação após publicar
Search Console › Inspeção de URL › Solicitar indexação (comece pelas comerciais):

1. https://www.agenciaunaro.com.br/
2. https://www.agenciaunaro.com.br/servicos
3. https://www.agenciaunaro.com.br/servicos/trafego-pago
4. https://www.agenciaunaro.com.br/servicos/criacao-de-sites
5. https://www.agenciaunaro.com.br/servicos/seo-e-presenca-organica
6. https://www.agenciaunaro.com.br/servicos/conteudo-e-audiovisual
7. https://www.agenciaunaro.com.br/servicos/crm-e-relacionamento
8. https://www.agenciaunaro.com.br/servicos/consultoria-de-marketing
9. https://www.agenciaunaro.com.br/sobre
10. https://www.agenciaunaro.com.br/projetos
11. https://www.agenciaunaro.com.br/projetos/imoveis-alto-padrao-zona-sul-sp
12. https://www.agenciaunaro.com.br/projetos/marca-de-moda-feminina
13. https://www.agenciaunaro.com.br/projetos/revenda-de-automoveis
14. https://www.agenciaunaro.com.br/blog
15. https://www.agenciaunaro.com.br/contato

Os 16 artigos e as 3 categorias indexáveis (SEO, Sites e tecnologia, Tráfego pago) entram pelo sitemap. Reenvie `https://www.agenciaunaro.com.br/sitemap.xml` em Sitemaps.

---

## 3. O que foi implementado

### SEO técnico
- **Títulos:** a marca entra uma única vez (`lib/seo.ts`). Títulos acima de 60 caracteres foram encurtados (só o metadado; o título visível não mudou).
- **Robots meta:** páginas indexáveis com `max-image-preview:large` e `max-snippet:-1`, que liberam prévia grande de imagem e trecho completo para o Google e para as respostas com IA.
- **Sitemap** (`app/sitemap.ts`):
  - Usa datas reais: data do artigo, do case ou da última revisão das páginas fixas (`siteUpdatedAt` em `lib/site.ts`).
  - Exclui automaticamente páginas noindex, artigos com canonical para outra página, /sites vazia, categorias finas e projetos demonstrativos.
  - Atualiza sozinho após publicação no Sanity, via revalidação e webhook.
- **/sites:** recebe noindex automático enquanto não houver site real cadastrado e volta ao índice assim que o primeiro for publicado.
- **Categorias:** só indexam a partir de 3 artigos (`minPostsToIndexCategory`).
- **Redirecionamentos 301:** estrutura pronta em `content/redirects.ts`, que só recebe URLs antigas reais.
- **Verificação de propriedade:** opcional, por variável de ambiente (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` e `NEXT_PUBLIC_BING_SITE_VERIFICATION`).
- **Links internos:**
  - Os 6 serviços apontam para os artigos mais próximos da sua intenção.
  - Os 4 artigos originais ganharam 2 links contextuais cada, em trechos que já existiam no texto.

### Entity SEO e dados estruturados
Gerador único em `lib/schema.ts`. Cada entidade tem `@id` fixo e as páginas se ligam entre si:

| Entidade | `@id` | Tipo |
|---|---|---|
| Unaro | `/#organizacao` | Organization + ProfessionalService (subtipo de LocalBusiness) |
| Rodrigo Borges | `/#rodrigo-borges` | Person (fundador, `worksFor` Unaro) |
| Site | `/#website` | WebSite |
| Logotipo | `/#logo` | ImageObject |
| Método ROD | `/#metodo-rod` | DefinedTermSet com R, O e D como DefinedTerm |
| Cada serviço | `/servicos/[slug]#servico` | Service (`provider` Unaro) |
| Cada artigo | `/blog/[slug]#artigo` | BlogPosting (autor, editora, serviço relacionado, referências) |
| Cada case | `/projetos/[slug]#case` | CreativeWork (criador Unaro, serviços relacionados) |
| Cada página | `[url]#webpage` | WebPage, AboutPage, ContactPage ou CollectionPage |

O que a Unaro declara nos dados estruturados:
- **Serviços:** catálogo em `hasOfferCatalog`.
- **Temas de atuação** (`knowsAbout`): marketing digital, tráfego pago, Google Ads, Meta Ads, sites, landing pages, SEO, GEO, audiovisual, CRM, automação, consultoria, mercado imobiliário, revendas de veículos e varejo. Todos aparecem em serviços, cases ou artigos do site.
- **Área atendida:** Curitiba, Paraná e Brasil. Há case em São Paulo, então o atendimento não se limita a Curitiba.
- **Redes oficiais** em `sameAs`.

O que ficou de fora de propósito:
- Avaliações, notas, preços, certificações, CEP e CNPJ, porque não há dados confirmados.
- HowTo e VideoObject, porque não há conteúdo correspondente no site.

Novos artigos, serviços e cases publicados pelo CMS recebem os dados estruturados automaticamente.

### GEO e rastreadores de IA
Fontes oficiais consultadas em dezembro de 2026: OpenAI, Anthropic, Google Search Central e Perplexity.

| Grupo | Rastreadores | Política |
|---|---|---|
| Busca | Googlebot, Bingbot (também alimenta o Copilot), OAI-SearchBot (ChatGPT Search), Claude-SearchBot, PerplexityBot, Applebot, DuckDuckBot | Liberados |
| Acesso pedido pelo usuário | ChatGPT-User, Claude-User, Perplexity-User | Liberados. A OpenAI e a Perplexity informam que esses agentes podem não seguir o robots.txt, porque agem a pedido de uma pessoa |
| Treinamento de modelos | GPTBot, ClaudeBot, CCBot, Applebot-Extended, meta-externalagent, Bytespider, Google-Extended | **Bloqueados**, conforme sua diretriz de não autorizar treinamento |

**Decisão que é sua: Google-Extended.** Ele não afeta Google Search, AI Overviews nem AI Mode, que usam o Googlebot. Mas controla duas coisas ao mesmo tempo: o treinamento do Gemini e o uso do conteúdo para fundamentar respostas no app Gemini. Bloqueado, a Unaro não treina o Gemini, mas pode perder citações no app Gemini. Para liberar só esse caso, crie `ALLOW_GEMINI_GROUNDING=1` na Vercel. A política completa está documentada em `lib/crawlers.ts`.

**/llms.txt:** resumo do site em Markdown, gerado a partir do conteúdo real. É experimental e de baixa prioridade: não é padrão oficial do Google e não substitui conteúdo de qualidade.

**Conteúdo:** a página de SEO passou a tratar de buscas por IA, com uma pergunta frequente honesta, sem garantia de recomendação.

### Atribuição e conversão
O arquivo `lib/attribution.ts` classifica cada visita uma vez por sessão:

| Origem | Como é registrada |
|---|---|
| Google, Bing, DuckDuckGo, Yahoo, Ecosia, Brave | `organico` |
| ChatGPT, Perplexity, Gemini, Copilot, Claude, DeepSeek, Meta AI | `ia` |
| Instagram, Facebook, LinkedIn, TikTok, YouTube e outras redes | `social` |
| Anúncios com gclid | `cpc` |
| Links com UTM | o que estiver na UTM |
| Acesso sem origem | `direto` |

Para onde essa informação vai:
- **Para o GTM:** no evento `traffic_source`, na primeira página da sessão, e nos parâmetros `traffic_source`, `traffic_medium`, `ai_referral` e `landing_page` de todos os eventos de conversão (`form_submit`, cliques de WhatsApp e CTAs).
- **Para o CRM:** o formulário envia `canal_origem`, `canal_meio` e `pagina_de_entrada`. Assim o comercial sabe, por exemplo, que o contato veio do ChatGPT e entrou pela página de tráfego pago.

Privacidade:
- Nenhum dado identifica o visitante.
- A origem só fica salva no navegador (sessionStorage) com consentimento de análise. Sem consentimento, fica só na memória da página.
- A Política de Cookies foi atualizada com uma frase sobre isso.

IDs e configurações existentes (GTM-MQX8778M, G-VDK4W0ZJ5G, WhatsApp) não foram alterados.

### Sanity CMS: central de SEO e GEO
Nada disso aparece no site público.

- **Grupo "SEO e GEO"** em artigos, projetos e serviços:
  - Título SEO e meta description, com bloqueio de duplicidade.
  - Palavra-chave principal, intenção de busca, cluster temático e entidades relacionadas.
  - Serviços e cases relacionados.
  - Imagem de compartilhamento, canonical (com validação) e noindex (com aviso).
- **Prévia do resultado no Google**, com contagem de caracteres.
- **Artigos:**
  - Autor com aviso quando ausente.
  - Data de atualização real, validada para não ser anterior à publicação.
- **Autores:** campos de áreas de atuação e perfis oficiais.
- **Cases** ganharam a estrutura completa: problema, estratégia, aplicação do Método ROD (R, O e D), execução, métricas e aprendizados.
  - Cada métrica exige período, contexto, fonte e autorização do cliente.
  - O nome do cliente só aparece com autorização.
- **Painel "SEO e GEO"** no topo do Studio:
  - Verifica títulos e descrições ausentes ou repetidos, URLs duplicadas e problemas de canonical.
  - Aponta páginas públicas marcadas como noindex, artigos sem autor, sem links internos ou sem texto alternativo, e datas inconsistentes.
  - Indica palavra-chave repetida (canibalização).
  - Inclui o checklist editorial.
  - O próprio painel avisa que esses indicadores não são métricas do Google.
- **"Testes de visibilidade em IA"** (Crescimento orgânico): registro manual com plataforma, consulta, data, localização e método (interface ou API). Também registra se houve menção, citação, quais URLs foram citadas, concorrentes, outras fontes, evidência e observações.
- **Painel "AI Visibility":** calcula, só com os testes registrados:
  - frequência de menções e de citações;
  - participação da Unaro entre as marcas citadas;
  - evolução por plataforma e por mês;
  - temas fortes e fracos;
  - concorrentes e fontes que as IAs mais citam.

### Scripts de verificação e inteligência
- `npm run seo:check`: verifica títulos, descrições, duplicidades, canonical, noindex, autoria, datas, links internos quebrados, capas e FAQ. Termina com erro se algo crítico falhar, então dá para usar antes de cada deploy.
- `npm run organic:report`: relatório com dados reais do Search Console e do GA4, via API oficial com conta de serviço. A credencial nunca vai para o navegador. O relatório traz:
  - consultas com muitas impressões e poucos cliques (comparadas com o CTR médio do próprio site na mesma posição);
  - páginas entre as posições 8 e 20;
  - páginas em crescimento e em queda;
  - cliques por serviço;
  - canais e conversões;
  - visitas vindas de IA;
  - páginas de serviço com tráfego orgânico e sem contato.

  Sem credenciais, o script explica como conectar e não inventa números.

---

## 4. Arquivos

### Criados
| Arquivo | Para quê |
|---|---|
| `lib/schema.ts` | Gerador de dados estruturados com `@id` |
| `lib/crawlers.ts` | Política de rastreadores (busca, usuário, treinamento) |
| `lib/attribution.ts` | Origem da visita (orgânico, IA, social, campanha) |
| `app/llms.txt/route.ts` | /llms.txt experimental |
| `content/redirects.ts` | Redirecionamentos 301 de URLs antigas |
| `scripts/seo-check.ts` | Verificação automática de SEO e GEO |
| `scripts/organic-report.ts` | Relatório Search Console + GA4 |
| `eslint.config.mjs` | Lint compatível com Next 16 |
| `studio/schemas/seo.ts` | Grupo SEO e GEO com validações |
| `studio/schemas/aiVisibility.ts` | Registro de testes de visibilidade em IA |
| `studio/components/SeoInput.tsx` | Prévia do resultado no Google |
| `studio/tools/SeoControlCenter.tsx` | Painel SEO e GEO |
| `studio/tools/AiVisibility.tsx` | Painel AI Visibility |
| `studio/tsconfig.json` | Verificação de tipos do Studio |
| `docs/SEO-GEO-AUDITORIA.md` | Este relatório |
| `docs/CALENDARIO-EDITORIAL-90-DIAS.md` | Pautas para aprovação, Método ROD e cases |
| `docs/AUTORIDADE-E-ROADMAP-180-DIAS.md` | Autoridade externa e roadmap |

### Modificados
| Arquivo | Mudança |
|---|---|
| `app/layout.tsx` | Grafo global de entidades, autoria e verificação |
| `app/robots.ts` | Política de rastreadores |
| `app/sitemap.ts` | Datas reais e exclusões |
| `app/page.tsx` | Título e descrição (metadado) e WebPage |
| `app/sobre/page.tsx` | AboutPage |
| `app/contato/page.tsx` | ContactPage |
| `app/servicos/page.tsx` | CollectionPage e lista de serviços |
| `app/servicos/[slug]/page.tsx` | WebPage, Service e FAQPage ligados |
| `app/projetos/page.tsx` | CollectionPage e lista de cases |
| `app/sites/page.tsx` | noindex automático enquanto vazia |
| `app/blog/page.tsx` | CollectionPage, Blog e lista de artigos |
| `app/blog/[slug]/page.tsx` | BlogPosting completo, canonical, noindex e imagem do CMS |
| `app/blog/categoria/[slug]/page.tsx` | Indexação a partir de 3 artigos |
| `app/politica-de-privacidade/page.tsx` | WebPage |
| `app/politica-de-cookies/page.tsx` | WebPage e frase sobre a origem da visita |
| `app/api/contato/route.ts` | Envia a origem da visita ao CRM |
| `components/Breadcrumbs.tsx` | `@id` do breadcrumb |
| `components/ProjectDetail.tsx` | Case ligado aos serviços |
| `components/EventBridge.tsx` | Evento de origem e parâmetros nos cliques |
| `components/ContactForm.tsx` | Origem no `form_submit` e no envio |
| `lib/seo.ts` | Título sem marca duplicada, robots, canonical e Open Graph de artigo |
| `lib/site.ts` | Nome completo do fundador, datas e limites |
| `lib/cms.ts` | Novos campos do CMS e cases reais sempre visíveis |
| `lib/types.ts` | Novos campos do artigo |
| `content/services.ts` | Artigos relacionados, título SEO e uma pergunta sobre IA na página de SEO |
| `content/posts.ts` | 8 links internos em trechos existentes |
| `content/posts-sites.ts`, `posts-seo.ts`, `posts-estrategia.ts` | Títulos SEO mais curtos |
| `next.config.ts` | Leitura dos redirecionamentos |
| `package.json` | Scripts `lint`, `typecheck`, `seo:check`, `organic:report` e ESLint |
| `.env.example` | Variáveis novas e `SHOW_DEMO=0` seguro |
| `studio/schemas/index.ts` | Campos novos e tipo de visibilidade em IA |
| `studio/sanity.config.ts` | Painéis e menu "Crescimento orgânico" |
| `studio/package.json` | `@sanity/ui`, TypeScript e versão compatível do styled-components |

---

## 5. Testes

| Teste | Resultado |
|---|---|
| Build de produção (`next build`) | Passou |
| TypeScript (site e Studio) | Sem erros |
| Lint (ESLint 9) | 0 erros, 6 avisos de padrões já existentes |
| Build do Sanity Studio | Passou |
| `npm run seo:check` | 0 erros, 0 alertas, 16 sugestões editoriais (FAQ e referências nos artigos antigos) |
| Rotas e status HTTP | 43 URLs com 200, rota inexistente com 404, barra final com 308 para a URL limpa |
| Sitemap | 36 URLs, todas 200 e indexáveis, com datas reais (saíram /sites vazia e 4 categorias com 1 artigo) |
| robots.txt | 3 grupos corretos e sitemap declarado |
| Canonical | Correto nas 43 páginas |
| Títulos e descrições | Nenhum repetido |
| JSON-LD | Válido em todas as páginas e todas as referências `@id` resolvidas |
| Links internos | Nenhum quebrado e nenhuma página órfã |
| Renderização HTML | Conteúdo principal presente no HTML do servidor |
| GTM | Carregado uma vez por página, sem GA4 direto |
| Formulário | Valida, envia a origem para a API e abre o WhatsApp com a mensagem |
| Atribuição | Visitas simuladas vindas de ChatGPT, Perplexity, Google e acesso direto classificadas corretamente até o `form_submit` |
| Lighthouse mobile (laboratório) | Home: performance 90, acessibilidade 97, SEO 100, CLS 0. Tráfego pago: 94, 97, 100. Artigo: 93, 100, 100 |

O erro de console apontado pelo Lighthouse é o GTM bloqueado pela rede do ambiente de teste, não um problema do site.

### Comparação visual
Foram 33 capturas antes e depois: 11 páginas em 390, 1024 e 1440 px. O resultado:

- **24 idênticas pixel a pixel.**
- **Home e Sobre:** o nome do fundador passou de "Rodrigo" para "Rodrigo Borges", na legenda da foto e no texto. Em 1024 px o parágrafo ganhou uma linha. É a mesma informação que vai nos dados estruturados de Person, e o Google exige que o dado estruturado corresponda ao que está visível. Se preferir só "Rodrigo", basta trocar em `lib/site.ts`, mas a entidade perde força.
- **Serviço de tráfego pago (e os demais):** os dois cards de "artigos relacionados" mostram artigos mais ligados ao serviço. O componente é o mesmo.
- **Política de Cookies:** uma frase a mais, sobre a origem da visita.
- **Página de SEO** (fora do conjunto de capturas): uma pergunta a mais no FAQ e um texto de entrega um pouco mais longo.

Layout, cores, fontes, espaçamentos, animações, cabeçalho, rodapé, menu, hero, Método ROD e experiência mobile não mudaram.

---

## 6. Pendências

### Dependem de aprovação (alteram o visual)
1. **LCP de 3,0 a 3,3 s no celular simulado.** Não é dado real de usuário; os dados reais (percentil 75) aparecem no Search Console › Core Web Vitals depois de algumas semanas de tráfego. Há duas causas:
   - Na home, a palavra do hero troca a cada 3,6 s e cada troca gera uma nova pintura maior.
   - Nas páginas internas, o texto do topo começa invisível e só aparece depois que o JavaScript carrega, pelo efeito de revelar.

   Correção proposta: fazer o topo de cada página aparecer pelo CSS, sem esperar o JavaScript, e começar a rotação do hero depois do primeiro carregamento. A diferença visual é pequena, mas é uma mudança de animação, então só faço com o seu aval.
2. **Contraste dos números decorativos** (01, 02…) em cinza `#888`. Escurecer um tom resolve a acessibilidade (WCAG AA).

### Dependem de informação ou acesso seu
1. Exportação do Search Console (URLs de cada motivo) e lista de URLs do site antigo, para criar os redirecionamentos 301.
2. `CONTACT_WEBHOOK_URL` na Vercel. Sem ele, o formulário não grava nada no CRM e depende só do WhatsApp.
3. URL completa do Perfil da Empresa no Google. O link `share.google` funciona, mas o ideal é a URL do Maps com o identificador da empresa.
4. CEP, e-mail comercial e razão social confirmados, para completar o endereço e os dados da empresa.
5. Perfis pessoais do Rodrigo (LinkedIn e Instagram), para `site.founder.sameAs`.
6. Decisão sobre o Google-Extended: manter bloqueado ou liberar o uso no app Gemini.
7. Configurar o Sanity (projeto, token e webhook de revalidação). Sem o Sanity, o site continua usando o conteúdo local, que é o estado atual.
8. Credenciais da conta de serviço para o `organic:report`.
9. Autoria dos artigos: hoje são assinados como "Equipe Unaro". Se o Rodrigo revisar e assumir a autoria, o artigo passa a apontar para a Person dele automaticamente.

### Configurações na Vercel (validar após publicar)
- Settings › Domains: `agenciaunaro.com.br` redirecionando para `www.agenciaunaro.com.br`.
- Firewall › Bot Management: se "Block AI Bots" ou uma regra gerenciada estiver ativa, ela bloqueia também OAI-SearchBot, PerplexityBot e Claude-SearchBot. Deixe desativado e use o robots.txt para o controle.
- Variáveis de ambiente:
  - `NEXT_PUBLIC_SHOW_DEMO=0`. Agora é seguro: os cases reais continuam aparecendo.
  - `CONTACT_WEBHOOK_URL`.
  - Opcionais: `ALLOW_GEMINI_GROUNDING`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` e `NEXT_PUBLIC_BING_SITE_VERIFICATION`.

---

## 7. Publicação e pós-publicação

### Publicar
1. Suba o projeto no GitHub (o mesmo repositório). Não suba `node_modules`, `.next` nem `studio/node_modules`.
2. A Vercel faz o build sozinha. Se falhar, rode `npm run build` localmente para ver o erro.
3. Confirme as variáveis de ambiente da seção 6.

### Checklist pós-publicação
- [ ] Abrir `/robots.txt`, `/sitemap.xml` e `/llms.txt` no domínio e confirmar o conteúdo.
- [ ] Testar 3 páginas no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) e no [validador do Schema.org](https://validator.schema.org/): home, um serviço e um artigo.
- [ ] Reenviar o sitemap no Search Console e pedir indexação das 15 URLs da seção 2.
- [ ] Cadastrar o site no Bing Webmaster Tools (importar do Search Console) e enviar o sitemap.
- [ ] No Tag Assistant do GTM, confirmar `traffic_source`, `form_submit` e os cliques de WhatsApp com os parâmetros de origem.
- [ ] No GTM, criar variáveis de camada de dados para `traffic_source`, `traffic_medium` e `ai_referral` e enviá-las nas tags de evento do GA4.
- [ ] No GA4, criar dimensões personalizadas com esses nomes (escopo de evento) e, em Administrador › Grupos de canais, um canal "IA" com origem correspondendo a `chatgpt|perplexity|gemini|copilot|claude`, posicionado acima de "Referral".
- [ ] Marcar `form_submit` e o clique de WhatsApp como eventos principais (conversões), se ainda não estiverem.
- [ ] Enviar um formulário de teste e confirmar que o CRM recebeu `canal_origem`.
- [ ] Rodar o primeiro teste de visibilidade em IA (6 consultas × 4 plataformas) e registrar no Sanity como linha de base.
- [ ] Depois de 28 dias, rodar `npm run organic:report` e definir as metas do roadmap com os dados reais.
