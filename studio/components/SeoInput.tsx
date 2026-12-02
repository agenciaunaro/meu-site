import { Card, Stack, Text, Box, Flex, Badge } from "@sanity/ui";
import { useFormValue, type ObjectInputProps } from "sanity";

const SITE = "https://www.agenciaunaro.com.br";
const BASE: Record<string, string> = { post: "/blog/", project: "/projetos/", service: "/servicos/" };

/**
 * Mostra os campos de SEO e, acima deles, uma prévia aproximada do resultado no Google.
 * A prévia é ilustrativa: o Google pode reescrever título e descrição.
 */
export function SeoInput(props: ObjectInputProps) {
  const seo = (props.value || {}) as { title?: string; description?: string };
  const type = (useFormValue(["_type"]) as string) || "post";
  const docTitle = (useFormValue(["title"]) as string) || (useFormValue(["client"]) as string) || "";
  const excerpt = (useFormValue(["excerpt"]) as string) || (useFormValue(["summary"]) as string) || "";
  const slug = (useFormValue(["slug", "current"]) as string) || "";
  const title = seo.title || docTitle;
  const fullTitle = /\bunaro\b/i.test(title) ? title : `${title} | Unaro`;
  const description = seo.description || excerpt;
  const url = `${SITE}${BASE[type] || "/"}${slug}`;
  const tLen = fullTitle.length;
  const dLen = description.length;

  return (
    <Stack space={4}>
      <Card padding={4} radius={3} shadow={1} tone="default">
        <Stack space={3}>
          <Text size={1} muted>Prévia aproximada no Google</Text>
          <Text size={1} style={{ color: "#4d5156" }}>{url.replace("https://", "")}</Text>
          <Text size={3} style={{ color: "#1a0dab" }}>{tLen > 62 ? `${fullTitle.slice(0, 60)}…` : fullTitle || "Sem título"}</Text>
          <Text size={1} style={{ color: "#4d5156" }}>{dLen > 160 ? `${description.slice(0, 157)}…` : description || "Sem descrição: o Google vai escolher um trecho da página."}</Text>
          <Flex gap={2}>
            <Badge tone={tLen === 0 ? "critical" : tLen > 62 ? "caution" : "positive"}>Título: {tLen} caracteres</Badge>
            <Badge tone={dLen === 0 ? "critical" : dLen > 160 || dLen < 70 ? "caution" : "positive"}>Descrição: {dLen} caracteres</Badge>
          </Flex>
        </Stack>
      </Card>
      <Box>{props.renderDefault(props)}</Box>
    </Stack>
  );
}
