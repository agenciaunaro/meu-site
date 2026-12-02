import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PersonProfile } from "@/content/people";
import { authorPath } from "@/content/people";
import { published } from "@/lib/publishing";

const host = (u: string) => { try { return new URL(u).hostname.replace("www.", ""); } catch { return u; } };
const networkName = (u: string) => (/linkedin/.test(u) ? "LinkedIn" : /instagram/.test(u) ? "Instagram" : /youtube/.test(u) ? "YouTube" : host(u));

/** Foto redonda e nome do autor, usada no topo do artigo. */
export function AuthorInline({ person }: { person: PersonProfile }) {
  const name = published.authorPage
    ? <Link href={authorPath(person.slug)} className="link-u text-ink">{person.name}</Link>
    : <span className="text-ink">{person.name}</span>;
  return (
    <span className="inline-flex items-center gap-2">
      {person.image && (
        <span className="relative inline-block size-7 overflow-hidden rounded-full bg-mist ring-1 ring-line">
          <Image src={person.image} alt="" fill sizes="28px" className="object-cover object-[50%_20%]" />
        </span>
      )}
      <span>Por {name}</span>
    </span>
  );
}

/** Bloco de autoria no fim do artigo. Todo o conteúdo vem do cadastro do autor (CMS ou content/people.ts). */
export function AuthorBox({ person, reviewer }: { person: PersonProfile; reviewer?: string }) {
  const bio = person.experience.validated ? person.shortBio.withExperience : person.shortBio.withoutExperience;
  const page = authorPath(person.slug);
  return (
    <aside aria-labelledby="sobre-o-autor" className="mt-16 rounded-[1.5rem] bg-mist p-7 sm:p-9">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        {person.image && (
          <div className="relative size-24 shrink-0 overflow-hidden rounded-full bg-ink ring-4 ring-paper sm:size-28">
            <Image src={person.image} alt={person.imageAlt || person.name} fill sizes="112px" className="object-cover object-[50%_20%]" />
          </div>
        )}
        <div className="min-w-0">
          <p className="t-eyebrow text-ash">Sobre o autor</p>
          <h2 id="sobre-o-autor" className="mt-3 font-display text-[1.5rem] font-medium leading-tight tracking-[-0.03em]">{person.name}</h2>
          <p className="mt-1 text-[0.95rem] text-ash">{person.role}</p>
          <p className="text-[0.95rem] text-ash">{person.headline}</p>
          <p className="mt-5 max-w-2xl text-[1rem] leading-relaxed text-[#2a2a2a]">{bio}</p>
          {reviewer && reviewer !== person.name && <p className="mt-3 text-[0.9rem] text-ash">Revisão de {reviewer}.</p>}
          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.95rem]">
            {published.authorPage && (
              <li><Link href={page} className="group inline-flex items-center gap-1.5 font-medium">Conheça o autor<ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></Link></li>
            )}
            {published.authorPage && <li><Link href={`${page}#artigos`} className="link-u text-ash hover:text-ink">Outros artigos do autor</Link></li>}
            {person.sameAs.map((u) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer me" className="link-u text-ash hover:text-ink">{networkName(u)}</a></li>)}
          </ul>
        </div>
      </div>
    </aside>
  );
}
