import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemas";
import { SeoControlCenter } from "./tools/SeoControlCenter";
import { AiVisibility } from "./tools/AiVisibility";

export default defineConfig({
  name: "unaro",
  title: "Unaro | Painel",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({
      structure: (S) => S.list().title("Conteúdo").items([
        S.listItem().title("Blog").child(S.list().title("Blog").items([
          S.documentTypeListItem("post").title("Artigos"),
          S.documentTypeListItem("category").title("Categorias"),
          S.documentTypeListItem("author").title("Autores"),
        ])),
        S.documentTypeListItem("project").title("Projetos e sites"),
        S.documentTypeListItem("service").title("Serviços"),
        S.documentTypeListItem("testimonial").title("Depoimentos reais"),
        S.divider(),
        S.listItem().title("Crescimento orgânico").child(S.list().title("Crescimento orgânico").items([
          S.documentTypeListItem("editorialItem").title("Calendário editorial (pautas)"),
          S.documentTypeListItem("aiVisibilityCheck").title("Testes de visibilidade em IA"),
          S.documentTypeListItem("externalMention").title("Menções externas"),
        ])),
        S.listItem().title("Configurações do site").child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      ]),
    }),
    visionTool(),
  ],
  // Painéis próprios (aparecem no topo do Studio). Só leem dados do próprio CMS.
  tools: (prev) => [
    ...prev,
    { name: "seo-geo", title: "SEO e GEO", component: SeoControlCenter },
    { name: "ai-visibility", title: "AI Visibility", component: AiVisibility },
  ],
  schema: { types: schemaTypes },
});
