/**
 * Páginas novas e o seu estado de publicação.
 * false: a página existe para revisão (URL direta), mas fica com noindex, fora do sitemap e sem links no site.
 * true: indexável, no sitemap e ligada a partir do rodapé, dos artigos e das páginas relacionadas.
 */
export const published = {
  authorPage: true, // /autor/rodrigo-borges (aprovada; indicadores numéricos seguem ocultos até a validação)
  rodPage: true, // /metodo-rod (conteúdo do Briefing 3)
  editorialPolicy: false, // /politica-editorial (aguarda a leitura do Rodrigo antes de ir ao ar)
};
