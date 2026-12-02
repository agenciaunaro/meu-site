import { useEffect, useMemo, useState } from "react";
import { Card, Stack, Text, Heading, Box, Grid, Spinner, Flex, Badge } from "@sanity/ui";
import { useClient } from "sanity";
import { platforms } from "../schemas/aiVisibility";
import { clusters } from "../schemas/seo";

/**
 * Unaro AI Visibility: indicadores calculados SOMENTE a partir dos testes registrados manualmente.
 * Não há automação nem dados simulados. Respostas de IA variam por usuário, local e momento.
 */
type Check = { platform: string; query: string; theme?: string; date: string; mentioned?: boolean; cited?: boolean; recommended?: boolean; articleReferenced?: string; studyReferenced?: boolean; founderMentioned?: boolean; rodMentioned?: boolean; competitors?: string[]; otherSources?: string[] };
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "sem dados");
const label = (list: { title: string; value: string }[], v?: string) => list.find((x) => x.value === v)?.title || v || "Sem tema";

export function AiVisibility() {
  const client = useClient({ apiVersion: "2025-02-19" });
  const [rows, setRows] = useState<Check[] | null>(null);
  useEffect(() => { client.fetch<Check[]>(`*[_type=="aiVisibilityCheck"] | order(date desc){platform, query, theme, date, mentioned, cited, recommended, articleReferenced, studyReferenced, founderMentioned, rodMentioned, competitors, otherSources}`).then(setRows); }, [client]);

  const s = useMemo(() => {
    if (!rows) return null;
    const total = rows.length;
    const mentions = rows.filter((r) => r.mentioned).length;
    const cites = rows.filter((r) => r.cited).length;
    const brandMentions = rows.reduce((n, r) => n + (r.competitors?.length || 0) + (r.mentioned ? 1 : 0), 0);
    const group = <K extends string>(key: (r: Check) => K) => Object.entries(rows.reduce<Record<string, Check[]>>((m, r) => { (m[key(r)] ||= []).push(r); return m; }, {}));
    const byPlatform = group((r) => r.platform);
    const byMonth = group((r) => `${r.date.slice(0, 7)} · ${r.platform}`).sort(([a], [b]) => a.localeCompare(b));
    const byTheme = group((r) => r.theme || "").map(([k, v]) => ({ k, n: v.length, m: v.filter((r) => r.mentioned).length })).sort((a, b) => b.m / b.n - a.m / a.n);
    const competitors = Object.entries(rows.flatMap((r) => r.competitors || []).reduce<Record<string, number>>((m, c) => { const k = c.trim(); m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const sources = Object.entries(rows.flatMap((r) => r.otherSources || []).reduce<Record<string, number>>((m, c) => { const k = c.trim().replace(/^https?:\/\/(www\.)?/, ""); m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const events = [
      ["Recomendação comercial", rows.filter((r) => r.recommended).length],
      ["Referência a artigo", rows.filter((r) => r.articleReferenced).length],
      ["Referência a estudo próprio", rows.filter((r) => r.studyReferenced).length],
      ["Menção ao fundador", rows.filter((r) => r.founderMentioned).length],
      ["Menção ao Método ROD", rows.filter((r) => r.rodMentioned).length],
    ] as const;
    return { total, mentions, cites, brandMentions, byPlatform, byMonth, byTheme, competitors, sources, events };
  }, [rows]);

  return (
    <Box padding={5} style={{ maxWidth: 1100, margin: "0 auto" }}>
      <Stack space={5}>
        <Stack space={3}>
          <Heading size={3}>Unaro AI Visibility</Heading>
          <Text muted size={1}>Indicadores calculados apenas com os testes registrados em "Testes de visibilidade em IA". Respostas de IA mudam conforme usuário, local, horário e versão do modelo: use como tendência, não como garantia.</Text>
        </Stack>
        {!s ? <Spinner /> : s.total === 0 ? (
          <Card padding={5} radius={2} tone="caution"><Text>Nenhum teste registrado ainda. Cadastre o primeiro em "Crescimento orgânico › Testes de visibilidade em IA".</Text></Card>
        ) : (
          <>
            <Grid columns={[2, 4]} gap={3}>
              <Card padding={4} radius={2} shadow={1}><Stack space={2}><Text size={1} muted>Testes registrados</Text><Heading size={2}>{s.total}</Heading></Stack></Card>
              <Card padding={4} radius={2} shadow={1}><Stack space={2}><Text size={1} muted>Frequência de menções</Text><Heading size={2}>{pct(s.mentions, s.total)}</Heading><Text size={0} muted>{s.mentions} de {s.total}</Text></Stack></Card>
              <Card padding={4} radius={2} shadow={1}><Stack space={2}><Text size={1} muted>Frequência de citações do domínio</Text><Heading size={2}>{pct(s.cites, s.total)}</Heading><Text size={0} muted>{s.cites} de {s.total}</Text></Stack></Card>
              <Card padding={4} radius={2} shadow={1}><Stack space={2}><Text size={1} muted>Participação entre marcas citadas</Text><Heading size={2}>{pct(s.mentions, s.brandMentions)}</Heading><Text size={0} muted>só nas consultas testadas</Text></Stack></Card>
            </Grid>
            <Card padding={4} radius={2} shadow={1}><Stack space={3}>
              <Heading size={1}>Eventos registrados separadamente</Heading>
              <Text size={1} muted>Menção, citação, recomendação e referência não são equivalentes e não são somadas.</Text>
              {s.events.map(([k, n]) => <Flex key={k} justify="space-between"><Text size={1}>{k}</Text><Text size={1}>{n} de {s.total} ({pct(n, s.total)})</Text></Flex>)}
            </Stack></Card>
            <Card padding={4} radius={2} shadow={1}><Stack space={3}>
              <Heading size={1}>Por plataforma</Heading>
              {s.byPlatform.map(([p, v]) => <Flex key={p} justify="space-between"><Text size={1}>{label(platforms, p)}</Text><Text size={1}>{v.length} testes · menções {pct(v.filter((r) => r.mentioned).length, v.length)} · citações {pct(v.filter((r) => r.cited).length, v.length)}</Text></Flex>)}
            </Stack></Card>
            <Card padding={4} radius={2} shadow={1}><Stack space={3}>
              <Heading size={1}>Evolução mensal por plataforma</Heading>
              {s.byMonth.map(([k, v]) => <Flex key={k} justify="space-between"><Text size={1}>{k.replace(/ · (.*)$/, (_, p) => ` · ${label(platforms, p)}`)}</Text><Text size={1}>menções {pct(v.filter((r) => r.mentioned).length, v.length)} ({v.length} testes)</Text></Flex>)}
            </Stack></Card>
            <Grid columns={[1, 2]} gap={3}>
              <Card padding={4} radius={2} shadow={1}><Stack space={3}>
                <Heading size={1}>Temas: maior e menor visibilidade</Heading>
                {s.byTheme.map((t) => <Flex key={t.k} justify="space-between"><Text size={1}>{label(clusters, t.k)}</Text><Badge tone={t.m / t.n >= 0.5 ? "positive" : t.m ? "caution" : "critical"}>{pct(t.m, t.n)} de {t.n}</Badge></Flex>)}
              </Stack></Card>
              <Card padding={4} radius={2} shadow={1}><Stack space={3}>
                <Heading size={1}>Marcas que mais aparecem</Heading>
                {s.competitors.length ? s.competitors.map(([c, n]) => <Flex key={c} justify="space-between"><Text size={1}>{c}</Text><Text size={1}>{n}</Text></Flex>) : <Text size={1} muted>Nenhuma registrada.</Text>}
                <Heading size={1}>Fontes que as IAs mais citam</Heading>
                {s.sources.length ? s.sources.map(([c, n]) => <Flex key={c} justify="space-between"><Text size={1}>{c}</Text><Text size={1}>{n}</Text></Flex>) : <Text size={1} muted>Nenhuma registrada.</Text>}
              </Stack></Card>
            </Grid>
          </>
        )}
      </Stack>
    </Box>
  );
}
