# Complemento estratégico | Diagnóstico antes da implementação

Data: 02/12/2026. Este documento atende o item 32 do complemento: apresentar o estado atual, as lacunas e a ordem de execução **antes** de implementar qualquer item novo. Nada deste complemento foi implementado ainda no código.

## 1. Estado atual do desenvolvimento

O site está em Next.js 16, TypeScript, Tailwind e Sanity, com publicação na Vercel. A primeira fase de SEO e GEO (documentada em `docs/SEO-GEO-AUDITORIA.md`) foi entregue e testada:

- Indexação corrigida: títulos sem marca duplicada, sitemap com datas reais, /sites e categorias finas fora do índice.
- Dados estruturados com `@id` ligando Unaro, Rodrigo Borges, Método ROD, serviços, artigos e cases.
- robots.txt com rastreadores de busca liberados e de treinamento bloqueados; llms.txt experimental.
- Atribuição de origem (orgânico, IA, social) no GTM e no CRM.
- Sanity com grupo SEO e GEO, prévia do Google, painel de verificações e registro manual de visibilidade em IA.
- Scripts `seo:check` e `organic:report` (Search Console e GA4, aguardando credenciais).

Essa versão ainda **não foi confirmada no ar**: não tenho acesso ao domínio publicado nem ao Search Console a partir deste ambiente.

## 2. Itens do complemento já contemplados

| Item | Situação |
|---|---|
| 19. Dados estruturados e entidades | Implementado: Organization + ProfessionalService, Person, WebSite, WebPage, BlogPosting, BreadcrumbList, Service, FAQPage, ImageObject, DefinedTermSet (ROD) |
| 20. Rastreabilidade | Implementado e testado: SSG/ISR, HTML completo, canonicals, sitemap, robots, 404, sem órfãs, sem links quebrados |
| 20. Rastreadores de busca × treinamento | Implementado, com a decisão do Google-Extended pendente com você |
| 20. llms.txt | Existe como recurso complementar, sem benefício atribuído |
| 24. AI Visibility (base) | Registro manual e painel com menções, citações, plataforma, tema e concorrentes |
| 25. Governança (base) | Validações de título, descrição, canonical, noindex, autor e datas; painel de verificações |
| 26. Mensuração (base) | Origem da visita nos eventos `form_submit` e WhatsApp e no CRM; relatório GSC/GA4 pronto |
| 29. Proibições | Respeitadas: nada inventado, sem rankings, sem conteúdo oculto, sem compra de links |
| 30. Preview sem indexação | Já garantido pela Vercel: ela adiciona `X-Robots-Tag: noindex` a todo Preview Deployment ([documentação da Vercel](https://vercel.com/guides/are-vercel-preview-deployment-indexed-by-search-engines)) |

## 3. Itens que precisam de refinamento

| Item | O que falta |
|---|---|
| 24. AI Visibility | Separar menção, citação, recomendação, referência a artigo, a estudo, ao fundador e ao Método ROD; campos de modelo, condições do teste e resposta observada; biblioteca de consultas |
| 25. Governança | Responsável editorial, revisor, status de aprovação, próxima revisão, histórico, evidências pendentes, prioridade comercial, segmento |
| 16. Autoria | Hoje todos os artigos são "Equipe Unaro". Falta separar autor, revisor, colaborador e especialista consultado |
| 23. Depoimentos | O tipo existe (nome, empresa, texto, autorização). Faltam segmento, serviço, fonte original, data, evidência e link |
| 26. Mensuração comercial | Lead qualificado, reunião, proposta e cliente só existem no CRM. Hoje o site entrega a origem; a qualificação precisa ser registrada no CRM |
| 07. Artigos existentes | Corretos, mas genéricos: nenhum traz experiência real, preço ou caso da Unaro (ver auditoria editorial) |

## 4. Itens ainda não implementados

| Item | Proposta | Fase |
|---|---|---|
| 16. Página do autor | `/sobre/rodrigo-borges`, com o design system atual, ligada aos artigos que ele assinar | P1 |
| 16. Política editorial | Página `/politica-editorial`: como os conteúdos são produzidos, revisados, atualizados e qual o papel da IA | P1 |
| 17. Página do Método ROD | `/metodo-rod`, com conteúdo validado por você | P1 |
| 10 e 11. Páginas por segmento | Começar só por Real Estate, quando houver material próprio suficiente | P1/P2 |
| 14. Pesquisas proprietárias | Tipo "Estudo" no Sanity (metodologia, amostra, período, limitações, histórico) e marcação Dataset quando cumprir os requisitos | P2 |
| 15. Insights de Campo | Formato de artigo com contexto, desafio, hipótese, decisões, evidências, aprendizados e limitações | P2 |
| 21. Multimodal | Campos no artigo para vídeo do YouTube, transcrição revisada, capítulos, podcast e post do LinkedIn; VideoObject automático | P2 |
| 22. Página de imprensa | `/imprensa` com apresentação, bio, logos, fotos e temas para entrevista | P2 |
| 24. Inteligência competitiva | Tipo "Concorrente" e "Oportunidade editorial" no Sanity, ligados aos testes de IA | P3 |
| 25. Calendário no CMS | Tipo "Pauta" com status (ideia, aprovada, em produção, em revisão, publicada) | P2 |

Todas essas páginas novas usam componentes que já existem (PageHead, seções, cards). Nenhuma entra no menu principal nem na home sem a sua aprovação.

## 5. Dependências técnicas

- Sanity configurado (projeto, token e webhook). Sem ele, os campos novos do CMS existem mas não são usados pelo site, que continua lendo `/content`.
- Publicação da fase 1 na Vercel antes de mexer em mais coisas, para criar uma linha de base limpa.
- Nenhuma dependência nova de pacote é necessária para as próximas etapas.

## 6. Integrações que precisam de credenciais

| Integração | Para quê | Situação |
|---|---|---|
| Google Search Console (conta de serviço) | Desempenho por página, consulta e cluster; canibalização real | Aguardando |
| GA4 Data API (mesma conta) | Conversões por origem e por página | Aguardando |
| Webhook do CRM (`CONTACT_WEBHOOK_URL`) | Registrar contatos com origem; base para lead qualificado, reunião e venda | Aguardando |
| Sanity (projeto e token) | CMS em produção | Aguardando |
| Google Ads (Planejador de Palavras-chave) | Volume e concorrência reais das pautas | Uso manual por você |

Nenhuma integração paga é necessária.

## 7. Informações que precisam da sua validação

Estão organizadas no `COMPLEMENTO-03-BRIEFINGS-FUNDADOR.md`. As mais urgentes:

1. Faixa de preço de sites (R$ 1.350 a R$ 5.000): o que entra em cada ponta.
2. Biografia, formação e trajetória do Rodrigo.
3. Origem e funcionamento do Método ROD.
4. Autorização e números de Viva Gold (TikTok), Piva Arquitetura e Everest Automóveis.
5. Quais artigos você vai revisar e assinar.
6. Experiência real com imobiliárias, incorporadoras e arquitetura.

## 8. Riscos e limitações

- **Sem dados do Search Console**, toda análise de canibalização e desempenho é hipótese. Não consolido nem redireciono artigos antes desses dados.
- **Conteúdo proprietário depende de você.** Sem as respostas dos briefings, os artigos continuam corretos, mas genéricos. Não vou preencher experiência com suposição.
- **Escopo.** O complemento tem mais de 30 frentes. Executar tudo ao mesmo tempo comprometeria a qualidade e a sua capacidade de revisar. A ordem abaixo prioriza o que gera contato comercial primeiro.
- **Real Estate e arquitetura** são as prioridades, mas hoje o site só tem 1 case imobiliário e nenhum de arquitetura. A autoridade nesses segmentos depende de material real.
- **Versionamento.** Você publica pelo GitHub web, então não há commits por etapa feitos por mim. Por isso, entrego cada etapa em um pacote separado com a lista de arquivos, o que permite voltar atrás (ver item 11).

## 9. Conflito com o pedido original

Não encontrei conflito técnico. Um ponto de atenção: o item 13 sugere um artigo sobre "como empresas aparecem nas respostas das IAs" e o item 7 sugere reescrever o artigo de IA no marketing com esse mesmo ângulo. Fazer as duas coisas criaria duas páginas para a mesma intenção. A proposta é manter o artigo atual com sua intenção original (uso de IA no dia a dia) e criar o artigo novo de GEO. Preciso do seu ok.

## 10. Roadmap atualizado e ordem de execução

| Ordem | Etapa | Prioridade | Depende de |
|---|---|---|---|
| 1 | Publicar a fase 1 e executar o checklist pós-publicação | P0 | Você subir no GitHub |
| 2 | Enviar credenciais do Search Console e GA4; rodar a linha de base | P0 | Você |
| 3 | Responder os briefings 1 a 3 (preços, biografia, Método ROD) | P1 | Você |
| 4 | CMS: autor/revisor, governança editorial, depoimentos e AI Visibility refinado | P1 | Aprovação deste diagnóstico |
| 5 | Páginas novas: autor, política editorial e Método ROD | P1 | Briefings 2 e 3 |
| 6 | Refinar os 6 artigos de maior potencial comercial (calendário) | P1 | Briefings e aprovação de cada texto |
| 7 | Cluster Real Estate: 1 artigo novo por semana | P1 | Briefing 6 |
| 8 | Biblioteca de consultas de IA aprovada e primeira rodada de testes | P1 | Aprovação da lista |
| 9 | Insights de Campo, estudos, multimodal, imprensa | P2 | Autorizações de clientes |
| 10 | Inteligência competitiva e governança avançada | P3 | 2 a 3 meses de dados |

## 11. Procedimento de rollback

- **Na Vercel:** Deployments › escolher a publicação anterior › "Promote to Production". Volta em segundos, sem mexer no GitHub. Ao promover uma publicação nova, a Vercel coloca `noindex` na publicação de produção anterior ([documentação da Vercel](https://vercel.com/knowledge/are-vercel-preview-deployment-indexed-by-search-engines)), então versões antigas não competem no Google.
- **No GitHub:** cada pacote vem com a lista de arquivos alterados. Para desfazer, abra o histórico do arquivo e restaure a versão anterior, ou reenvie os arquivos do pacote anterior.
- **No Sanity:** nenhuma migração destrutiva. Campos novos são adicionados sem apagar os existentes, e o Sanity guarda o histórico de cada documento.
