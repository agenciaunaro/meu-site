import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactSection } from "@/components/sections";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Eyebrow, Button } from "@/components/Button";
import { PostCard } from "@/components/PostCard";
import { BlogExplorer } from "@/components/BlogExplorer";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { graph, webPage, ids, personNode, articleId } from "@/lib/schema";
import { getPosts, getCategories, getPeople } from "@/lib/cms";
import { toSearchable } from "@/lib/blog";
import { authorPath } from "@/content/people";
import { rodPillars } from "@/content/rod-detail";
import { published } from "@/lib/publishing";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;
export async function generateStaticParams() { return (await getPeople()).map((p) => ({ slug: p.slug })); }

async function load(slug: string) { return (await getPeople()).find((p) => p.slug === slug); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return {};
  return buildMetadata({
    title: `${p.name}, ${p.role.charAt(0).toLowerCase()}${p.role.slice(1)}`,
    description: `${p.name} é ${p.role.toLowerCase()} e especialista em estratégia digital e mídia de performance. Trajetória, formação, Método ROD e artigos publicados.`,
    path: authorPath(p.slug),
    image: p.image,
    noindex: !published.authorPage,
  });
}

/** Página de autoridade do autor. Só exibe o que foi validado (itens não validados ficam ocultos). */
export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await load((await params).slug);
  if (!p) notFound();
  const [posts, categories] = await Promise.all([getPosts(), getCategories()]);
  const own = posts.filter((x) => x.author === p.name || x.reviewer === p.name);
  const indicators = p.indicators.filter((i) => i.validated);
  const path = authorPath(p.slug);
  const first = p.name.split(" ")[0];
  const facts = [["Função", p.role], ["Base", "Curitiba, Paraná"], ["Atuação", "Estratégia digital e mídia de performance"]];

  return (
    <>
      <section className="container-x pb-[clamp(4rem,2rem+6vw,8rem)] pt-36 sm:pt-44">
        <Breadcrumbs items={[{ href: "/sobre", label: "Sobre a Unaro" }, { href: path, label: p.name }]} />
        <JsonLd data={graph(
          webPage({ path, type: "ProfilePage", name: p.name, description: `${p.name}, ${p.role}. ${p.headline}.`, mainEntity: ids.founder, about: [ids.founder, ids.org, ids.rod], image: p.image }),
          { ...personNode(true), mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` }, ...(own.length ? { subjectOf: own.map((x) => ({ "@id": articleId(x.slug) })) } : {}) },
        )} />
        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
          {p.image && (
            <figure className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-ink lg:col-span-5">
              <Image src={p.image} alt={p.imageAlt || p.name} fill priority sizes="(min-width:1024px) 40vw, 100vw" className="object-cover object-[50%_20%]" />
            </figure>
          )}
          <div className="lg:col-span-7">
            <Eyebrow className="text-ash">Autor</Eyebrow>
            <h1 className="t-h1 mt-6">{p.name}</h1>
            <p className="t-lead mt-6 text-ash">{p.role}. {p.headline}.</p>
            <div className="mt-8 space-y-5 text-[1.08rem] leading-relaxed text-[#2a2a2a]">{p.intro.map((t) => <p key={t}>{t}</p>)}</div>
            <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
              {facts.map(([k, v]) => <div key={k} className="bg-paper p-5"><dt className="t-eyebrow text-ash">{k}</dt><dd className="mt-2 text-[0.98rem] leading-snug">{v}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      {indicators.length > 0 && (
        <section className="grain bg-ink py-[clamp(4rem,2rem+5vw,7rem)] text-paper" aria-labelledby="numeros">
          <div className="container-x">
            <h2 id="numeros" className="t-eyebrow text-smoke">Experiência em números</h2>
            <ul className="mt-10 grid gap-px overflow-hidden rounded-[1.5rem] bg-line-dark sm:grid-cols-2 lg:grid-cols-3">
              {indicators.map((i) => <li key={i.label} className="bg-ink p-8"><p className="t-h2">{i.value}</p><p className="mt-3 text-smoke">{i.label}</p><p className="mt-2 text-[0.85rem] text-smoke/70">{i.context}</p></li>)}
            </ul>
          </div>
        </section>
      )}

      <section className="container-x section-y" aria-labelledby="trajetoria">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="01" className="text-ash">Trajetória</Eyebrow><h2 id="trajetoria" className="t-h2 mt-6">Da mídia de performance à <span className="serif-accent">estratégia</span>.</h2></div>
          <ol className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
            {p.career.map((c) => (
              <li key={c.company + c.period} className="grid gap-2 py-7 sm:grid-cols-[13rem_1fr] sm:gap-8">
                <p className="t-eyebrow pt-1 text-ash">{c.period}</p>
                <div><h3 className="font-display text-[1.25rem] font-medium tracking-[-0.02em]">{c.company}</h3><p className="text-[0.95rem] text-ash">{c.role}</p><p className="mt-3 leading-relaxed text-[#2a2a2a]">{c.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-mist section-y" aria-labelledby="formacao">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="02" className="text-ash">Formação</Eyebrow><h2 id="formacao" className="t-h2 mt-6">Base acadêmica e <span className="serif-accent">prática</span>.</h2></div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ul className="grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-2">
              {p.education.map((e) => <li key={e.title + e.institution} className="bg-paper p-7"><h3 className="t-h3">{e.title}</h3><p className="mt-3 text-ash">{e.institution}</p>{e.detail && <p className="mt-1 text-[0.9rem] text-stone">{e.detail}</p>}</li>)}
            </ul>
            {p.platforms.length > 0 && (
              <div className="mt-12">
                <h3 className="t-eyebrow text-ash">Plataformas com que trabalha</h3>
                <ul className="mt-5 flex flex-wrap gap-2">{p.platforms.map((x) => <li key={x} className="rounded-full border border-line bg-paper px-4 py-2 text-[0.9rem]">{x}</li>)}</ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-x section-y" aria-labelledby="especialidades">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="03" className="text-ash">Especialidades</Eyebrow><h2 id="especialidades" className="t-h2 mt-6">Onde a experiência se <span className="serif-accent">concentra</span>.</h2></div>
          <ul className="grid gap-px self-start overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {p.expertise.map((x, i) => <li key={x} className={`bg-paper p-6 text-[1.02rem] ${p.expertise.length % 2 && i === p.expertise.length - 1 ? "sm:col-span-2" : ""}`}>{x}</li>)}
          </ul>
        </div>
      </section>

      <section className="grain section-y bg-ink text-paper" aria-labelledby="metodo">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow n="04" className="text-smoke">Método ROD</Eyebrow>
            <h2 id="metodo" className="t-h2 mt-6">Reconhecido, compreendido e <span className="serif-accent">desejado</span>.</h2>
            <p className="mt-8 max-w-md leading-relaxed text-smoke">{p.rodRole}</p>
            {published.rodPage && <div className="mt-9"><Button href="/metodo-rod" variant="light">Conhecer o Método ROD</Button></div>}
          </div>
          <ul className="grid gap-px self-start overflow-hidden rounded-[1.5rem] bg-line-dark lg:col-span-6 lg:col-start-7">
            {rodPillars.map((r) => <li key={r.letter} className="flex gap-6 bg-ink p-7"><span className="font-display text-[2.4rem] font-medium leading-none">{r.letter}</span><div><h3 className="t-h3">{r.title}</h3><p className="mt-3 leading-relaxed text-smoke">{r.goal}</p></div></li>)}
          </ul>
        </div>
      </section>

      <section className="container-x section-y" aria-labelledby="segmentos">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><Eyebrow n="05" className="text-ash">Experiência por segmento</Eyebrow><h2 id="segmentos" className="t-h2 mt-6">Mercados em que já <span className="serif-accent">atuou</span>.</h2></div>
          <ul className="grid gap-px self-start overflow-hidden rounded-[1.5rem] border border-line bg-line md:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {p.segments.map((s) => <li key={s.segment} className="bg-paper p-7"><h3 className="t-h3">{s.segment}</h3><p className="mt-3 leading-relaxed text-ash">{s.text}</p></li>)}
          </ul>
        </div>
      </section>

      {own.length > 0 && (
        <section id="artigos" className="scroll-mt-24 bg-mist section-y" aria-labelledby="artigos-titulo">
          <div className="container-x">
            <h2 id="artigos-titulo" className="t-h2 mb-12">Artigos de <span className="serif-accent">{first}</span>.</h2>
            {own.length > 6
              ? <BlogExplorer posts={toSearchable(own)} categories={categories.filter((c) => own.some((x) => x.category === c.slug))} />
              : <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{own.map((x) => <PostCard key={x.slug} post={x} categories={categories} />)}</div>}
          </div>
        </section>
      )}

      {p.appearances.length > 0 && (
        <section className="container-x section-y" aria-labelledby="participacoes">
          <h2 id="participacoes" className="t-h2">Vídeos, entrevistas e <span className="serif-accent">participações</span>.</h2>
          <ul className="mt-12 divide-y divide-line border-y border-line">
            {p.appearances.map((a) => (
              <li key={a.title} className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr]">
                <p className="t-eyebrow pt-1 text-ash">{a.kind}{a.date ? `, ${a.date}` : ""}</p>
                <div>{a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="link-u font-medium">{a.title}</a> : <span className="font-medium">{a.title}</span>}{a.description && <p className="mt-2 text-ash">{a.description}</p>}</div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-x pb-8 pt-4">
        <p className="max-w-3xl text-[1.02rem] leading-relaxed text-ash">
          {first} acompanha de perto os projetos da <Link href="/sobre" className="link-u text-ink">Unaro</Link>. Conheça os <Link href="/servicos" className="link-u text-ink">serviços</Link> e os <Link href="/projetos" className="link-u text-ink">projetos da agência</Link>.
          {p.sameAs.length > 0 && <> Perfis oficiais em {p.sameAs.map((u, i) => <span key={u}>{i > 0 && " e "}<a href={u} target="_blank" rel="noopener noreferrer me" className="link-u text-ink">{/linkedin/.test(u) ? "LinkedIn" : /instagram/.test(u) ? "Instagram" : new URL(u).hostname}</a></span>)}.</>}
        </p>
      </section>

      <ContactSection title={`Quer conversar com ${first} sobre a sua empresa?`} />
    </>
  );
}
