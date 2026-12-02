# Insights Unaro | Auditoria editorial completa

Data: 02/12/2026. Os 16 artigos foram lidos integralmente a partir do conteúdo-fonte do site (`content/posts*.ts`). O Sanity ainda não está em produção, então não há artigos fora da listagem pública. Sem acesso ao Search Console, desempenho orgânico, histórico de indexação e backlinks aparecem como "sem dados". A classificação considera apenas qualidade, intenção e potencial comercial.

## Diagnóstico geral do acervo

Os 16 artigos estão corretos, bem estruturados (H2 claros, sem travessões, sem promessas) e todos têm CTA para um serviço. O problema é outro: **nenhum deles traz algo que só a Unaro poderia escrever.**

- Nenhum artigo tem preço, faixa de investimento, caso real ou dado próprio.
- Todos são assinados por "Equipe Unaro".
- Expressões de experiência prática ("acompanhamos", "percebemos", "nos projetos") aparecem de 0 a 6 vezes por artigo, sempre de forma genérica.
- 4 artigos (os de 17/11) não têm FAQ nem referências.
- O artigo "Quanto custa criar um site profissional" não diz quanto custa.

Em resumo: o acervo é uma boa base técnica, mas é exatamente o tipo de conteúdo que o item 06 quer eliminar. A solução não é reescrever tudo, e sim acrescentar o que falta (preço, experiência, caso, posição profissional) nos artigos de maior potencial comercial, com o seu conhecimento.

## Inventário

| # | Slug | Título atual | Publicado | Palavras | FAQ | Fontes | Links internos | Serviço |
|---|---|---|---|---|---|---|---|---|
| 1 | landing-page-ou-site-institucional | Landing page ou site institucional: qual a sua empresa precisa agora? | 17/11 | 746 | 0 | 0 | 2 | Sites |
| 2 | antes-de-contratar-agencia-de-trafego-pago | O que avaliar antes de contratar uma agência de tráfego pago | 17/11 | 880 | 0 | 0 | 2 | Tráfego |
| 3 | como-aparecer-no-google-maps | Como aparecer no Google Maps: um guia prático para negócios locais | 17/11 | 832 | 0 | 0 | 2 | SEO |
| 4 | como-integrar-marketing-e-crm | Como integrar marketing e CRM sem complicar a rotina da equipe | 17/11 | 795 | 0 | 0 | 2 | CRM |
| 5 | quanto-custa-criar-um-site-profissional | Quanto custa criar um site profissional em 2027? | 21/11 | 1.071 | 4 | 2 | 1 | Sites |
| 6 | empresa-precisa-de-site-mesmo-com-instagram | Por que sua empresa precisa de um site profissional mesmo tendo Instagram? | 21/11 | 795 | 3 | 1 | 3 | Sites |
| 7 | landing-page-para-empresas | Como criar uma landing page que transforma visitas em oportunidades comerciais | 21/11 | 927 | 4 | 1 | 1 | Sites |
| 8 | quanto-investir-em-google-ads | Quanto investir em Google Ads para começar a anunciar? | 21/11 | 986 | 4 | 1 | 2 | Tráfego |
| 9 | google-ads-ou-meta-ads | Google Ads ou Meta Ads: qual é melhor para sua empresa? | 21/11 | 953 | 3 | 0 | 2 | Tráfego |
| 10 | anuncios-nao-geram-contatos | Sua empresa anuncia, mas não recebe contatos? Entenda o que avaliar | 21/11 | 908 | 3 | 0 | 2 | Tráfego |
| 11 | seo-para-pequenas-empresas | SEO para pequenas empresas: como conquistar visibilidade no Google | 21/11 | 870 | 3 | 2 | 3 | SEO |
| 12 | como-melhorar-posicionamento-no-google | Como melhorar o posicionamento do seu site no Google | 21/11 | 845 | 3 | 3 | 2 | SEO |
| 13 | otimizar-perfil-da-empresa-no-google | Google Meu Negócio: como otimizar o perfil da sua empresa | 21/11 | 874 | 4 | 1 | 2 | SEO |
| 14 | planejamento-de-marketing-digital | Como montar um planejamento de marketing digital para pequenas empresas | 21/11 | 911 | 3 | 0 | 2 | Consultoria |
| 15 | indicadores-de-marketing-digital | Como saber se o marketing da sua empresa está trazendo resultados? | 21/11 | 993 | 3 | 0 | 2 | Consultoria |
| 16 | inteligencia-artificial-no-marketing | Inteligência artificial no marketing: como pequenas empresas podem utilizar na prática | 21/11 | 915 | 3 | 2 | 2 | Consultoria |

Desempenho, indexação e backlinks: sem dados até a conexão do Search Console.

## Matriz de auditoria e classificação

Legenda de intenção (item 04): N1 informacional, N2 reconhecimento de problema, N3 investigação comercial, N4 contratação.

| # | Intenção e público | Pontos fortes | Lacunas | Classificação | Ação recomendada | Prioridade |
|---|---|---|---|---|---|---|
| 5 | N3. Empresário orçando site | Explica bem escopo e custos recorrentes | Não responde a pergunta do título; sem faixa da Unaro; "2027" no título de um texto de nov/2026 | **Refinar** | Incluir a faixa da Unaro (R$ 1.350 a R$ 5.000, a confirmar) separada por escopo, custos de domínio e hospedagem com fonte, e exemplos. Rascunho pronto em `docs/rascunhos/` | Alta |
| 2 | N3/N4. Quem vai contratar agência | Critérios honestos (contas no nome do cliente, relatório comentado) | Sem FAQ, sem fontes; não diz como a Unaro trabalha nem modelos de cobrança | **Refinar** | Acrescentar modelos de cobrança, perguntas para a proposta e transparência ("somos uma agência de tráfego e este é o nosso critério"). É o artigo de "Como contratar uma agência de tráfego pago"; não criar outro | Alta |
| 10 | N2. Empresa que anuncia e não vende | Roteiro de diagnóstico útil | Genérico; sem tabela de sintomas e causas; sem caso | **Refinar** | Tabela "sintoma, causa provável, como verificar"; um caso real anonimizado; título alinhado a "anuncia e não vende" (manter slug) | Alta |
| 8 | N3. Quem vai começar no Google Ads | Método de cálculo correto | Sem cenários; sem números | **Refinar** | Cenários por segmento com premissas explícitas e CPC tirado do Planejador do Google Ads (nunca inventado); separar exemplo hipotético de dado real | Alta |
| 14 | N1/N3. Pequena empresa sem plano | Estrutura clara em 8 passos | Não usa o Método ROD, que é o diferencial da Unaro | **Reescrever** | Reescrever o planejamento pela lógica R, O e D, com o briefing do método. Manter o slug | Alta |
| 15 | N2/N3. Quem duvida do retorno | Bom exemplo de leitura CPL × CAC (já tratado como hipotético) | Sem fórmula de lucro; sem fontes | **Refinar** | Foco em "o marketing está dando lucro?": margem, CAC, LTV e um exemplo numérico rotulado como hipotético | Média |
| 9 | N3. Quem escolhe canal | Comparação equilibrada com tabela | Sem fontes; não diferencia por modelo de negócio | **Refinar** | Tabela por modelo de negócio (serviço local, varejo, imobiliário, B2B) e fontes oficiais. A versão para imobiliárias será um artigo próprio do cluster Real Estate | Média |
| 6 | N2. Quem só tem Instagram | Argumentos corretos (plataforma não é sua, mensuração) | Tom de lista; sem risco concreto | **Refinar** | Ângulo "Instagram substitui um site? Os riscos de depender das redes", com situações reais de conta bloqueada ou alcance derrubado, se você tiver | Média |
| 7 | N3. Quem vai fazer landing page | Boa estrutura | Sem exemplo; sobrepõe parte do nº 1 | **Refinar** | "Anatomia de uma landing page que gera oportunidades": esquema por blocos com um exemplo real da Unaro | Média |
| 1 | N3. Quem decide o formato | Tabela comparativa | Sem FAQ, sem fontes, sem custos | **Refinar** | Acrescentar custos (link para o nº 5), FAQ e indicação por perfil de empresa | Média |
| 11 | N1/N3. Pequena empresa começando SEO | Expectativas realistas | Genérico | **Refinar** | Transformar em "plano de crescimento orgânico em 90 dias" (semana a semana) para diferenciar do nº 12 | Média |
| 12 | N2. Site que não aparece no Google | Bom foco no Search Console | Sobreposição parcial com o nº 11 | **Refinar** | Virar "guia de diagnóstico: por que meu site não aparece no Google", com checklist de causas | Média |
| 13 | N1/N3. Quem procura "Google Meu Negócio" | Completo e atualizado com o nome novo | Sobreposição forte com o nº 3 | **Refinar** | Manter como guia de configuração do perfil | Média |
| 3 | N1/N2. Negócio local invisível no Maps | Fatores de relevância, distância e destaque com base na documentação | Repete categorias, NAP, fotos e avaliações do nº 13 | **Reescrever** (ou **Consolidar**, se o Search Console mostrar as mesmas consultas) | Ângulo "estratégia de visibilidade local": site, perfil, avaliações e páginas locais trabalhando juntos, sem repetir o passo a passo do nº 13 | Média |
| 4 | N2. Empresa que perde contatos | Processo claro, origem dos contatos | Sem FAQ, sem fontes; ângulo de "ferramenta" | **Refinar** | Acrescentar o problema concreto da perda de contatos no WhatsApp (tempo de resposta, sem registro) com um caso real. O artigo imobiliário sobre WhatsApp será outro, ligado a este | Média |
| 16 | N1. Quem quer usar IA no dia a dia | Equilibrado, cita LGPD | Atrai mais quem executa sozinho do que quem contrata | **Manter** | Manter com baixa prioridade. O tema "como aparecer nas IAs" vira artigo novo do cluster GEO (ver conflito no diagnóstico) | Baixa |

Nenhum artigo foi classificado como **Substituir**: todos têm relação com serviços da Unaro e nenhum tem histórico negativo conhecido.

Nada será alterado no site sem a sua aprovação de cada texto. Os slugs são preservados em todos os casos.

## Sobreposição de conteúdos

| Grupo | Artigos | Leitura | Decisão proposta |
|---|---|---|---|
| SEO local | 13 Perfil da Empresa e 3 Google Maps | Intenções próximas e conteúdo repetido em 5 subtítulos. É o caso mais provável de canibalização real | Diferenciar agora (13 = configurar o perfil; 3 = estratégia local). Se o Search Console mostrar as duas páginas nas mesmas consultas, consolidar no 13 com redirecionamento 301 do 3 |
| SEO para sites | 11 SEO para pequenas empresas e 12 Posicionamento | Semelhança temática, mas intenções diferentes (começar × diagnosticar) | Não consolidar. Diferenciar com os novos ângulos |
| Landing pages | 7 Landing page para empresas e 1 Landing page ou site | Como fazer × qual escolher | Manter os dois com links cruzados |
| Contratação | 2 Antes de contratar agência e pauta "Como contratar agência de tráfego" | Mesma intenção | Não criar artigo novo; refinar o 2 |
| WhatsApp | 4 Marketing e CRM e pauta "Leads imobiliários no WhatsApp" | Problema geral × segmento | Manter os dois, com o imobiliário linkando para o geral |
| Canal | 9 Google ou Meta e pauta "Google ou Meta para imobiliárias" | Geral × segmento | Manter os dois; o segmento precisa de conteúdo próprio do setor, não só a troca do nome |

## Arquitetura de topic clusters

Cada cluster tem uma página comercial (serviço ou segmento), um conteúdo pilar e artigos de apoio. Todos ligam para o pilar, para o serviço e para pelo menos um case.

| Cluster | Página comercial | Pilar | Apoio (existentes em **negrito**, novos em texto normal) |
|---|---|---|---|
| Real Estate | Tráfego pago (até haver página do segmento) | Marketing digital para imobiliárias | Como escolher agência de marketing imobiliário; Google Ads ou Meta Ads para imobiliárias; leads imobiliários qualificados; leads que não respondem no WhatsApp; funil da imobiliária; incorporadoras e lançamentos; alto padrão; ROI imobiliário; case de imóveis de alto padrão |
| Arquitetura e interiores | Criação de sites e Conteúdo | Marketing para escritórios de arquitetura | Portfólio como canal comercial; comunicar valor antes do preço; Google Ads para arquitetura; Insight de Campo Piva (se autorizado) |
| Contratação e estratégia | Consultoria de marketing | Como escolher uma agência de marketing | Quanto custa contratar agência em Curitiba; agência × funcionário interno; o que a agência deve entregar por mês; como avaliar proposta; quando trocar de agência; **antes de contratar agência de tráfego**; **indicadores**; **planejamento com o Método ROD** |
| Sites | Criação de sites | **Quanto custa criar um site profissional** | **Landing page ou site**; **landing page para empresas**; **Instagram × site**; como escolher empresa de sites |
| SEO e GEO | SEO e presença orgânica | O que é GEO e como empresas aparecem nas IAs | **SEO para pequenas empresas**; **posicionamento no Google**; **Perfil da Empresa**; **Google Maps**; SEO × GEO × AEO; como medir presença em IA; Insight de Campo: SEO e GEO no site da Unaro |
| Tráfego e aquisição | Tráfego pago | **Quanto investir em Google Ads** | **Google ou Meta**; **anúncios que não geram contatos**; custo por lead; campanhas sem retorno |
| Automotivo | Tráfego pago | Marketing digital para revendas de veículos | Case revenda; Insight de Campo Everest (se autorizado); Google Ads para revendas |
| Varejo | Conteúdo e audiovisual | Marketing digital para lojas de roupas | Case moda; Insight de Campo Viva Gold (se autorizado); Black Friday para lojas físicas; WhatsApp para vendas |
| Método ROD (transversal) | Página /metodo-rod | Método ROD | Ligado a todos os pilares, serviços e cases |
| CRM e relacionamento | CRM | **Como integrar marketing e CRM** | Perda de leads no WhatsApp; integração comercial no mercado imobiliário |

Não haverá uma página por variação de palavra-chave: cada artigo novo responde uma pergunta diferente.

## Estratégia de autoridade por segmento

| Segmento | Evidência que a Unaro já tem no site | O que falta | Recomendação |
|---|---|---|---|
| Real Estate | 1 case (alto padrão, Zona Sul SP) | Mais casos, números autorizados, experiência com incorporadora | Prioridade 1. Começar pelo cluster editorial (1 artigo por semana). Página comercial de segmento só depois de 4 a 6 artigos próprios e 2 casos |
| Arquitetura e interiores | Nenhum case publicado | Experiência Piva Arquitetura (autorização) | Prioridade 2. Começar por um Insight de Campo e 2 artigos; avaliar página de segmento depois |
| Automotivo | 1 case (revenda) | Experiência Everest (autorização) | Manter com 1 artigo pilar e 1 Insight de Campo |
| Varejo | 1 case (moda feminina) | Números do TikTok da Viva Gold (autorização e período) | 1 pilar e 1 Insight de Campo |
| Prestadores de serviços | Diversos clientes, sem case publicado | Case autorizado | Atendido pelos artigos gerais |
| B2B | Sem evidência no site | Projetos e autorização | Fase 2, se houver material real |

Critério para criar uma página comercial por segmento: problemas específicos do setor escritos por você, pelo menos 2 cases ou Insights de Campo, perguntas frequentes reais do comercial e artigos do cluster publicados. Sem isso, a página vira o que o item 10 proíbe: texto genérico com o nome do segmento trocado.

## Matriz de intenção (perguntas prioritárias)

Potencial comercial: A alto, M médio. Sem volumes: as palavras-chave são hipóteses a validar no Planejador do Google Ads e no Search Console.

| Pergunta real do empresário | Nível | Palavra-chave hipótese | Variações | Segmento | Etapa | Serviço | Destino | Potencial | Evidência necessária | Autoridade |
|---|---|---|---|---|---|---|---|---|---|---|
| Quanto custa um site profissional? | N3 | quanto custa criar um site profissional | preço de site, valor site institucional | Todos | Orçamento | Sites | Artigo 5 refinado | A | Faixa da Unaro confirmada | Preço transparente é raro |
| Como escolher agência de marketing imobiliário? | N3 | agência de marketing imobiliário | marketing para imobiliárias Curitiba | Real Estate | Comparação | Tráfego | Artigo novo | A | Case imobiliário e critérios do Rodrigo | Alta |
| Por que minha imobiliária recebe leads ruins? | N2 | leads imobiliários desqualificados | leads imobiliários qualificados | Real Estate | Problema | Tráfego e CRM | Artigo novo | A | Experiência com filtros de lead | Alta |
| Agência ou funcionário interno? | N3 | agência de marketing ou funcionário | contratar social media ou agência | Todos | Comparação | Consultoria | Artigo novo | A | Visão do Rodrigo e custos com fonte (CLT) | Média |
| Quanto custa contratar agência em Curitiba? | N3/N4 | quanto custa agência de marketing Curitiba | valor agência de marketing | Todos | Orçamento | Todos | Artigo novo | A | Modelo de cobrança da Unaro | Alta se houver transparência |
| Por que anuncio e não vendo? | N2 | anuncio e não vendo | anúncios não geram leads | Todos | Problema | Tráfego | Artigo 10 refinado | A | Caso anonimizado | Média |
| Google Ads ou Meta Ads para imobiliária? | N3 | google ads ou meta ads imobiliária | anúncios para imobiliária | Real Estate | Comparação | Tráfego | Artigo novo | A | Experiência de campanha | Alta |
| Como aparecer no ChatGPT? | N2 | como aparecer no ChatGPT | empresa no ChatGPT, GEO | Todos | Problema | SEO | Artigo novo | M | Testes do painel AI Visibility | Alta (experimento próprio) |
| O marketing está dando lucro? | N2/N3 | retorno do marketing | ROI marketing, CAC | Todos | Avaliação | Consultoria | Artigo 15 refinado | M | Exemplo rotulado | Média |
| Como um escritório de arquitetura capta clientes? | N2/N3 | marketing para arquitetos | captar clientes arquitetura | Arquitetura | Problema | Sites e Conteúdo | Artigo novo | M | Experiência Piva | Alta |
| Agência de marketing digital em Curitiba | N4 | agência de marketing digital Curitiba | agência de marketing Curitiba | Todos | Contratação | Todos | Home | A | Perfil da Empresa e avaliações | Reputação |
| Agência de marketing imobiliário em Curitiba | N4 | agência marketing imobiliário Curitiba | marketing imobiliário Curitiba | Real Estate | Contratação | Tráfego | Futura página de segmento | A | 2 cases e cluster publicado | Alta |
