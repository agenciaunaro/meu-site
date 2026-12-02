# Relatório | Autoridade, autoria e padronização editorial

Data: 02/12/2026. Implementação da etapa 4 aprovada, dos briefings 1, 2, 3 e 6, do complemento de autoridade e padronização editorial e da página exclusiva do autor.

## 1. O que foi implementado

### Página do autor `/autor/rodrigo-borges`
- **Publicação:** indexável e incluída no sitemap. Não entra no menu principal. É encontrada pelo rodapé, pela seção do fundador na home e na página Sobre, pelos artigos assinados, pelo Método ROD e pelos buscadores.
- **Seções:**
  - apresentação com foto real, nome, cargo de fundador e CEO, especialidade e apresentação profissional;
  - trajetória (Unaro, Corebiz, Adyante e GhFly Network, Integra, Kaiut Yoga, Wilderness Resort, Gauss);
  - formação (PUCPR, ESPM e Choice) e plataformas com que trabalha;
  - especialidades;
  - Método ROD, com link para a página completa;
  - experiência por segmento;
  - artigos do autor (automática, com filtros por categoria a partir de 7 artigos);
  - vídeos e entrevistas (só aparece quando houver item real);
  - contato.
- **Dados estruturados:** ProfilePage e Person ligados à Organization e ao Método ROD, com `alumniOf` (PUCPR e ESPM) e `sameAs` para perfis confirmados.
- **Ocultos até validação:**
  - os indicadores de R$ 50 milhões e R$ 21 milhões (aguardam validação documental);
  - a frase "mais de 11 anos de experiência" (ver pendência 1).

  Ao validar, basta marcar `validated` no cadastro do autor e eles aparecem.
- **Dados pessoais:** nenhum dado privado do currículo foi usado.

### Componentes de autoria nos artigos
- **No topo:** foto redonda pequena, "Por Rodrigo Borges" com link para a página do autor, data de publicação, data de atualização (quando houver revisão real) e tempo de leitura.
- **No fim:** bloco "Sobre o autor" com foto circular, nome, cargo, especialidade, bio e os links "Conheça o autor", "Outros artigos do autor" e perfis oficiais (quando confirmados).
- **Gestão central:** tudo vem do cadastro do autor (Sanity, ou `content/people.ts` enquanto o CMS não estiver ativo). Trocar a foto ou a bio atualiza todos os artigos.
- **Quando aparecem:** só em artigos assinados por Rodrigo Borges. Nenhum artigo foi assinado em seu nome sem a sua validação (ver seção 3). A prévia `previa-artigo-assinado.png` mostra como o artigo fica quando você assinar.

### Página do Método ROD `/metodo-rod`
- **Publicação:** indexável e no sitemap, com link no rodapé, na página do autor e no bloco de dados estruturados.
- **Seções:**
  - definição;
  - fundamentação;
  - os três pilares, cada um com objetivo, pergunta estratégica, frentes e indicadores;
  - por que não é um funil linear;
  - a camada de inteligência de dados;
  - o processo em 8 etapas;
  - aplicações em imobiliário, arquitetura, automotivo e varejo;
  - relação com SEO e GEO;
  - limitações;
  - perguntas frequentes;
  - serviços;
  - artigos relacionados;
  - autoria;
  - contato.
- **Conteúdo:** todo o texto vem do Briefing 3. A história de criação não aparece, porque não foi informada.
- **Dados estruturados:** WebPage com autor (Rodrigo Borges), DefinedTermSet do Método ROD com os três DefinedTerm e FAQPage.

### Política editorial `/politica-editorial`
Pronta, mas fora do ar (noindex, sem link e fora do sitemap) até você ler. Ela explica:
- como os temas são escolhidos;
- quem escreve e quem revisa;
- o uso de ferramentas de IA com revisão humana;
- fontes;
- preços;
- interesse comercial;
- atualizações e correções;
- imagens.

Para publicar, troque `editorialPolicy` para `true` em `lib/publishing.ts`.

### CMS (Sanity)
- **Autor:**
  - cadastro central com foto, cargo, especialidade e bio do bloco de autoria (com e sem o tempo de experiência);
  - apresentação, trajetória, formação e plataformas;
  - especialidades, indicadores com campo "validado" e experiência por segmento;
  - relação com o Método ROD, vídeos e entrevistas, e perfis.
- **Artigo:**
  - revisor, colaboradores e especialistas consultados;
  - grupo "Editorial (interno)" com status (Rascunho, Revisão técnica, Revisão do fundador, Aprovado, Publicado), "Validado por Rodrigo Borges", responsável e prioridade comercial;
  - segmento, contribuição necessária do fundador e informações pendentes de validação;
  - evidências, última revisão, próxima revisão e histórico de alterações.

  Nada disso aparece no site. O CMS impede assinar como Rodrigo Borges sem a validação marcada.
- **Pautas:** o calendário editorial dentro do CMS.
- **Menções externas:** registro de portais, entrevistas, diretórios e avaliações.
- **Depoimentos:** segmento, serviço, fonte original, link, data e evidência.
- **Testes de IA:**
  - modelo, condições e trecho da resposta;
  - recomendação comercial, artigo referenciado, estudo próprio, menção ao fundador e menção ao Método ROD, registrados separadamente;
  - inteligência competitiva por concorrente.
- **Painel SEO e GEO:**
  - assinatura sem validação;
  - status interno pendente;
  - informações não validadas;
  - revisão vencida;
  - artigo sem serviço ou case;
  - travessão, dois-pontos e expressões genéricas.
- **Painel AI Visibility:** eventos separados (recomendação, artigo, estudo, fundador, ROD), sem somar.
- **Pré-carga do CMS:** o arquivo de importação (`npm run export:sanity`) já leva o seu cadastro de autor e marca os 16 artigos como "Revisão do fundador".

### Verificação automática (`npm run seo:check`)
Passou a apontar travessões, dois-pontos e expressões genéricas em texto público e qualquer marcação interna de pendência esquecida no texto.

## 2. Artigos revisados

Os 16 artigos foram revisados quanto à pontuação e às expressões genéricas:
- **Travessões:** nenhum encontrado.
- **Expressões da lista proibida:** nenhuma encontrada.
- **Dois-pontos:** 79 trechos reescritos à mão, em títulos, subtítulos, H2, parágrafos, listas, perguntas frequentes, resumos, títulos e descrições de SEO e nomes de referências.
- **Títulos visíveis que mudaram:**
  - "Como otimizar o Perfil da Empresa no Google, o antigo Google Meu Negócio";
  - "Como aparecer no Google Maps com um negócio local";
  - "Google Ads ou Meta Ads, qual é melhor para a sua empresa?";
  - "Landing page ou site institucional, qual a sua empresa precisa agora?";
  - "SEO para pequenas empresas e como ganhar visibilidade no Google";
  - "Como pequenas empresas podem usar inteligência artificial no marketing".

Os slugs foram preservados. Nenhum conteúdo foi reescrito no sentido editorial: os refinamentos de profundidade e experiência seguem o calendário, com rascunhos para a sua aprovação.

O título de SEO da página de tráfego pago também perdeu os dois-pontos. Os demais textos institucionais das páginas de serviço não foram alterados, porque a regra vale para textos institucionais novos.

### Rascunhos (não publicados)
- `docs/rascunhos/01`: quanto custa um site, atualizado com o Briefing 1.
- `docs/rascunhos/02`: como escolher agência de marketing imobiliário, com a sua visão do setor.
- `docs/rascunhos/03`: como aparecer nas respostas do ChatGPT (novo, aprovado). Intenção distinta do artigo de IA no marketing; os dois se ligam por links contextuais.

## 3. O que depende da sua validação

1. **"Mais de 11 anos de experiência".** A trajetória informada começa em agosto de 2018, o que soma pouco mais de 8 anos. Confirme se há experiência anterior a 2018 (freelas, estágios, projetos próprios) para sustentar os 11 anos, ou qual número usar. Até lá, a página e o bloco de autoria usam a versão da bio sem o tempo de experiência.
2. **Indicadores de R$ 50 milhões e R$ 21 milhões.** Informe o período, como a receita foi atribuída às campanhas e se há documentação (relatórios, declarações de ex-empregadores ou clientes).
3. **Perfis oficiais.** Envie as URLs do seu LinkedIn e do Instagram profissional. Não incluí nenhum sem confirmação.
4. **Certificações.** Liste as que estão vigentes hoje (Google, Meta e outras). As plataformas aparecem como experiência, não como certificação.
5. **Quais artigos você assina.** Depois de ler, diga quais dos 16 artigos você valida como autor e quais apenas como revisor. A troca é feita no cadastro de cada artigo.
6. **Conflito no Método ROD da home.** Os textos atuais da seção ROD na home definem Reconhecimento como "compreender o negócio, o mercado e os concorrentes". O Briefing 3 define Reconhecimento como "fazer a marca ser descoberta, reconhecida e lembrada". As páginas novas usam o Briefing 3. Quer que eu atualize só os textos da seção na home, sem mexer no visual?
7. **Nomes de clientes.** Piva Arquitetura, Marechal Imóveis, Everest Automóveis, AVP Bebidas e Viva4You aparecem na página do autor só como segmentos, sem nome. Para citar os nomes, preciso da autorização de cada um.
8. **Política editorial.** Leia o texto em `/politica-editorial` e aprove ou ajuste antes de publicar.
9. **Briefing 1, detalhes da faixa.** Indique o que entra na ponta de R$ 1.350 e na de R$ 5.000, se os textos estão inclusos, se domínio e hospedagem ficam com o cliente e se existe manutenção mensal. Sem isso, o artigo de preço explica o que faz o valor variar, mas não divide a faixa.
10. **Briefing 6, experiência prática.** Para os artigos de Real Estate, preciso da sua resposta às perguntas 6.4 a 6.8 e 6.12 a 6.14: filtros de lead, Google ou Meta, WhatsApp, alto padrão, lançamentos, visão sobre Curitiba e conselhos.

## 4. Testes

| Teste | Resultado |
|---|---|
| Build de produção, TypeScript, lint | Passou, 0 erros (6 avisos antigos) |
| Build do Sanity Studio | Passou |
| `npm run seo:check` | 0 erros, 0 alertas |
| Rotas | 45 URLs com 200 e 38 no sitemap. Página do autor inexistente responde 404 |
| JSON-LD | Válido e todas as referências `@id` resolvidas |
| Rolagem lateral | Nenhuma em 390 e 1440 px nas páginas novas |
| Regressão visual | Ver abaixo |

Regressão visual (33 capturas antes e depois):
- **Contato, Projetos, cases, Sites, Serviços e Política de Cookies:** idênticas acima do rodapé.
- **Rodapé:** ganhou dois links ("Método ROD" e "Rodrigo Borges, fundador").
- **Home e Sobre:** a legenda da foto mostra "Fundador e CEO da Unaro" e há o link "Conheça a trajetória de Rodrigo".
- **Blog, artigos e páginas de serviço:** mudaram só os títulos de artigos sem dois-pontos.

## 5. Rollback
- **Página do autor e Método ROD:** basta trocar `authorPage` e `rodPage` para `false` em `lib/publishing.ts`. As páginas saem do sitemap, dos links e do índice, sem apagar nada.
- **Publicação inteira:** use a publicação anterior na Vercel ("Promote to Production").

## 6. Atualização após as validações de 02/12/2026

- **Experiência:** os 11 anos foram confirmados. A trajetória agora começa na loja de automóveis, onde Rodrigo trabalhou por cerca de três anos antes da graduação. Dela saíram a primeira campanha e os primeiros anúncios em portais automotivos.
- **Indicadores públicos:** "Mais de 11 anos de experiência" e "Mais de R$ 20 milhões em investimentos de mídia gerenciados", com a ressalva de que abrangem a trajetória profissional e não só a Unaro. O indicador de R$ 50 milhões segue oculto.
- **LinkedIn:** https://www.linkedin.com/in/rodrigo-borges-silva/ foi incluído na página do autor, no bloco de autoria e no `sameAs` da Person. O Instagram não foi incluído.
- **Certificações:** continuam ocultas.
- **Clientes:** Piva Arquitetura, Everest Automóveis, AVP Bebidas e Viva4You aparecem por nome na experiência por segmento. A Marechal Imóveis aparece só como planejamento estratégico desenvolvido, sem ser apresentada como cliente ativo. Nenhuma métrica de cliente foi divulgada.
- **Método ROD:** a nova fundamentação foi aplicada em todas as menções, com o mesmo layout:
  - os textos da seção ROD (home, Sobre e Serviços);
  - as cinco fichas do hero;
  - o artigo de planejamento (dois trechos e o destaque, agora com link para /metodo-rod);
  - dois textos das páginas de serviço;
  - a página /metodo-rod e os dados estruturados.
- **Autoria:** o fluxo segue igual. Cada artigo passa a levar a sua assinatura quando você aprovar a revisão.
