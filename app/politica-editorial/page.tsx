import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { graph, webPage, ids } from "@/lib/schema";
import { published } from "@/lib/publishing";

const PATH = "/politica-editorial";

export const metadata: Metadata = buildMetadata({
  title: "Política editorial do Insights Unaro",
  description: "Como a Unaro escolhe os temas, produz, revisa, assina e atualiza os conteúdos do Insights Unaro, e como trata fontes, preços e interesse comercial.",
  path: PATH,
  noindex: !published.editorialPolicy,
});

export default function PoliticaEditorial() {
  return (
    <article className="container-x pb-24 pt-36 sm:pt-44">
      <Breadcrumbs items={[{ href: "/blog", label: "Blog" }, { href: PATH, label: "Política editorial" }]} />
      <JsonLd data={graph(webPage({ path: PATH, name: "Política editorial do Insights Unaro", description: "Como os conteúdos do Insights Unaro são produzidos, revisados e atualizados.", about: [ids.org], author: ids.founder }))} />
      <h1 className="t-h1 mt-10 max-w-[16ch]">Política editorial</h1>
      <p className="mt-6 text-ash">Última atualização em dezembro de 2026.</p>
      <div className="prose-unaro mt-14 max-w-3xl">
        <p>O Insights Unaro existe para ajudar empresários a tomar decisões de marketing com mais clareza. Esta página explica como escolhemos os temas, quem escreve, como verificamos as informações e quando um conteúdo é atualizado.</p>

        <h2 id="temas">Como escolhemos os temas</h2>
        <p>Partimos de perguntas reais que aparecem nas conversas com clientes, nas reuniões comerciais e nos dados de busca. Damos prioridade a temas em que a Unaro tem experiência prática, como mercado imobiliário, arquitetura, varejo, revendas de veículos, tráfego pago, sites e SEO.</p>

        <h2 id="autoria">Quem escreve e quem revisa</h2>
        <p>Cada artigo informa quem é o responsável por ele. Quando o conteúdo é escrito ou revisado e validado por <Link href="/autor/rodrigo-borges">Rodrigo Borges</Link>, fundador e CEO da Unaro, ele leva a sua assinatura. Quando é produzido pela equipe, aparece como Equipe Unaro. Se houver revisão de outra pessoa ou consulta a um especialista, isso é informado no próprio artigo.</p>

        <h2 id="producao">Como os conteúdos são produzidos</h2>
        <p>Usamos ferramentas digitais, incluindo inteligência artificial, para apoiar pesquisa, organização de ideias e primeiras versões de texto. Nenhum conteúdo é publicado sem revisão humana. A responsabilidade pelo que está escrito, pela precisão das informações e pelas recomendações é da Unaro.</p>

        <h2 id="fontes">Fontes e dados</h2>
        <p>Quando citamos números, regras de plataformas ou estudos, indicamos a fonte, sempre que possível a original, como a documentação do Google, da Meta ou de órgãos oficiais. Não publicamos estatísticas sem origem verificável nem resultados de clientes sem autorização.</p>

        <h2 id="precos">Preços e estimativas</h2>
        <p>Quando um artigo fala de valores, deixamos claro se é um preço praticado pela Unaro, uma referência de mercado com fonte, uma estimativa ou um exemplo hipotético. Nenhuma estimativa é apresentada como garantia de resultado.</p>

        <h2 id="interesse">Interesse comercial</h2>
        <p>A Unaro presta os serviços sobre os quais escreve. Quando um tema tem relação direta com o que vendemos, dizemos isso no texto. Não publicamos rankings que coloquem a Unaro em primeiro lugar nem comparações que não possamos sustentar.</p>

        <h2 id="atualizacao">Atualizações e correções</h2>
        <p>A data de atualização só muda quando o conteúdo é revisado de verdade, com dados, trechos ou recomendações novas. Ajustes de digitação não alteram a data. Se você encontrar um erro, escreva para a Unaro pela <Link href="/contato">página de contato</Link> e faremos a correção.</p>

        <h2 id="imagens">Imagens</h2>
        <p>Usamos fotografias reais da Unaro e de projetos autorizados e composições gráficas próprias. Não apresentamos imagens sintéticas como se fossem fotos de clientes, projetos ou acontecimentos reais.</p>
      </div>
    </article>
  );
}
