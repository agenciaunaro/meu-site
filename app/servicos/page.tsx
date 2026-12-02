import type { Metadata } from "next";
import { ServicesIndex, ContactSection, PageHead } from "@/components/sections";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Rod } from "@/components/Rod";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { graph, webPage, itemList, ids, serviceId } from "@/lib/schema";
import { services as allServices } from "@/content/services";


export const metadata: Metadata = buildMetadata({
  title: "Serviços de marketing | Tráfego pago, sites, conteúdo, SEO e CRM",
  description: "Conheça os serviços da Unaro: tráfego pago, criação de sites e landing pages, conteúdo e audiovisual, SEO, CRM e consultoria de marketing em Curitiba.",
  path: "/servicos",
});

export default function ServicosPage() {
  return (
    <>
      <PageHead eyebrow="Serviços" title={<>Como podemos ajudar <span className="serif-accent">sua empresa</span>.</>}
        text="Cada serviço pode ser contratado de forma isolada, mas eles funcionam melhor juntos. O ponto de partida é sempre o mesmo: entender o negócio antes de escolher as ferramentas.">
        <Breadcrumbs items={[{ href: "/servicos", label: "Serviços" }]} />
        <JsonLd data={graph(webPage({ path: "/servicos", type: "CollectionPage", name: "Serviços de marketing da Unaro", description: "Tráfego pago, criação de sites e landing pages, conteúdo e audiovisual, SEO, CRM e consultoria de marketing.", about: [ids.org, ...allServices.map((s) => serviceId(s.slug))] }), itemList("/servicos", allServices.map((s) => `/servicos/${s.slug}`)))} />
      </PageHead>
      <section className="container-x pb-24"><ServicesIndex /></section>
      <section className="grain section-y bg-ink text-paper" aria-labelledby="rod-titulo">
        <div className="container-x"><Rod /></div>
      </section>
      <ContactSection />
    </>
  );
}
