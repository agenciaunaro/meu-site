import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHead, ContactSection } from "@/components/sections";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Eyebrow } from "@/components/Button";
import { Faq } from "@/components/Faq";
import { PostCard } from "@/components/PostCard";
import { AuthorBox } from "@/components/Author";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { graph, webPage, faqNode, ids } from "@/lib/schema";
import { getPosts, getCategories, getPersonByName } from "@/lib/cms";
import { services } from "@/content/services";
import { site } from "@/lib/site";
import { published } from "@/lib/publishing";
import { rodConcept, rodFoundation, rodPillars, rodNotLinear, rodData, rodProcess, rodSegments, rodOrganic, rodLimits, rodFaq } from "@/content/rod-detail";

const PATH = "/metodo-rod";
const DESCRIPTION = "O Método ROD é a metodologia estratégica da Unaro. Organiza o marketing em Reconhecimento, Orientação e Desejo, com inteligência de dados conectando as três dimensões.";
const RELATED = ["planejamento-de-marketing-digital", "indicadores-de-marketing-digital", "google-ads-ou-meta-ads"];

export const metadata: Metadata = buildMetadata({
  title: "Método ROD, a metodologia de marketing da Unaro",
  description: DESCRIPTION,
  path: PATH,
  noindex: !published.rodPage,
});
export const revalidate = 300;

export default async function MetodoRodPage() {
  const [posts, categories, author] = await Promise.all([getPosts(), getCategories(), getPersonByName(site.founder.name)]);
  const related = RELATED.map((s) => posts.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <PageHead eyebrow="Metodologia" title={<>Método <span className="serif-accent">ROD</span>.</>} text={`${rodConcept} O Método ROD organiza a estratégia de marketing a partir de três dimensões da decisão do consumidor e conecta posicionamento, comunicação, comportamento do consumidor, dados e performance comercial.`}>
        <Breadcrumbs items={[{ href: "/sobre", label: "Sobre a Unaro" }, { href: PATH, label: "Método ROD" }]} />
        <JsonLd data={graph(
          webPage({ path: PATH, name: "Método ROD", description: DESCRIPTION, mainEntity: ids.rod, about: [ids.rod, ids.org], author: ids.founder }),
          faqNode(PATH, rodFaq),
        )} />
      </PageHead>

      <section className="container-x pb-[clamp(5rem,3rem+8vw,10rem)]">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="01" className="text-ash">Por que existe</Eyebrow><h2 className="t-h2 mt-6">Ações isoladas não constroem <span className="serif-accent">preferência</span>.</h2></div>
          <div className="space-y-6 text-[1.1rem] leading-relaxed text-[#2a2a2a] lg:col-span-7 lg:col-start-6">{rodFoundation.map((t) => <p key={t}>{t}</p>)}</div>
        </div>
      </section>

      {rodPillars.map((p, i) => (
        <section key={p.letter} className={`${i % 2 ? "bg-mist" : ""} section-y`} aria-labelledby={`pilar-${p.letter}`}>
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-display text-[clamp(4rem,3rem+5vw,8rem)] font-medium leading-none tracking-[-0.06em]">{p.letter}</p>
              <h2 id={`pilar-${p.letter}`} className="t-h2 mt-4">{p.title}</h2>
              <p className="mt-6 text-[1.08rem] leading-relaxed text-[#2a2a2a]">{p.goal}</p>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <p className="font-display text-[1.45rem] font-medium leading-snug tracking-[-0.02em]"><span className="serif-accent">{p.question}</span></p>
              <div className="mt-10 grid gap-10 sm:grid-cols-2">
                <div><h3 className="t-eyebrow text-ash">Frentes de atuação</h3><ul className="mt-4 space-y-2.5">{p.fronts.map((f) => <li key={f}>{f}</li>)}</ul></div>
                <div><h3 className="t-eyebrow text-ash">Indicadores possíveis</h3><ul className="mt-4 space-y-2.5">{p.indicators.map((f) => <li key={f}>{f}</li>)}</ul></div>
              </div>
              <p className="mt-10 border-t border-line pt-6 leading-relaxed text-ash">{p.note}</p>
            </div>
          </div>
        </section>
      ))}

      <section className="container-x section-y" aria-labelledby="nao-linear">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="02" className="text-ash">Como funciona</Eyebrow><h2 id="nao-linear" className="t-h2 mt-6">Não é um <span className="serif-accent">funil</span>.</h2></div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="text-[1.1rem] leading-relaxed text-[#2a2a2a]">{rodNotLinear}</p>
            <p className="mt-6 text-[1.1rem] leading-relaxed text-[#2a2a2a]">{rodData.text}</p>
            <ul className="mt-8 flex flex-wrap gap-2">{rodData.items.map((x) => <li key={x} className="rounded-full border border-line px-4 py-2 text-[0.9rem]">{x}</li>)}</ul>
          </div>
        </div>
        <ol className="mt-20 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {rodProcess.map((s, i) => <li key={s} className="bg-paper p-7"><span className="t-eyebrow tabular-nums text-stone">{String(i + 1).padStart(2, "0")}</span><p className="mt-6 text-[1.05rem] leading-snug">{s}</p></li>)}
        </ol>
      </section>

      <section className="bg-mist section-y" aria-labelledby="segmentos">
        <div className="container-x">
          <Eyebrow n="03" className="text-ash">Aplicações</Eyebrow>
          <h2 id="segmentos" className="t-h2 mt-6 max-w-[20ch]">O mesmo método, ações diferentes em cada <span className="serif-accent">mercado</span>.</h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line lg:grid-cols-2">
            {rodSegments.map((s) => (
              <article key={s.segment} className="bg-paper p-8 sm:p-10">
                <h3 className="t-h3">{s.segment}</h3>
                <dl className="mt-6 space-y-4">
                  {(["R", "O", "D"] as const).map((k) => <div key={k} className="grid grid-cols-[2rem_1fr] gap-3"><dt className="font-display text-[1.2rem] font-medium">{k}</dt><dd className="leading-relaxed text-ash">{s[k]}</dd></div>)}
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x section-y" aria-labelledby="organico">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="04" className="text-ash">SEO e GEO</Eyebrow><h2 id="organico" className="t-h2 mt-6">O método também orienta a busca <span className="serif-accent">orgânica</span>.</h2></div>
          <ul className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
            {rodOrganic.map((o) => <li key={o.letter} className="grid grid-cols-[3rem_1fr] gap-4 py-6"><span className="font-display text-[1.6rem] font-medium leading-none">{o.letter}</span><p className="leading-relaxed text-[#2a2a2a]">{o.text}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="container-x pb-[clamp(5rem,3rem+8vw,10rem)]" aria-labelledby="limites">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="05" className="text-ash">Transparência</Eyebrow><h2 id="limites" className="t-h2 mt-6">O que o método <span className="serif-accent">não</span> promete.</h2></div>
          <div className="space-y-5 text-[1.08rem] leading-relaxed text-[#2a2a2a] lg:col-span-7 lg:col-start-6">{rodLimits.map((t) => <p key={t}>{t}</p>)}</div>
        </div>
      </section>

      <section className="bg-mist section-y" aria-labelledby="perguntas">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 id="perguntas" className="t-h2">Perguntas <span className="serif-accent">frequentes</span>.</h2></div>
          <div className="lg:col-span-7 lg:col-start-6"><Faq items={rodFaq} /></div>
        </div>
      </section>

      <section className="container-x section-y" aria-labelledby="servicos-rod">
        <h2 id="servicos-rod" className="t-eyebrow text-ash">Serviços conduzidos pelo Método ROD</h2>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {services.map((o) => <li key={o.slug}><Link href={`/servicos/${o.slug}`} className="group flex h-full items-start justify-between gap-4 bg-paper p-6 transition-colors hover:bg-mist"><span className="font-medium leading-snug">{o.title}</span><ArrowUpRight className="size-4 shrink-0 text-stone group-hover:text-ink" aria-hidden /></Link></li>)}
        </ul>
        {related.length > 0 && (
          <>
            <h2 className="t-h2 mb-12 mt-24">Para se <span className="serif-accent">aprofundar</span>.</h2>
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <PostCard key={p.slug} post={p} categories={categories} />)}</div>
          </>
        )}
        {author && <div className="mx-auto max-w-4xl"><AuthorBox person={author} /></div>}
      </section>

      <ContactSection title="Quer aplicar o Método ROD na sua empresa?" defaultService="Consultoria de marketing" />
    </>
  );
}
