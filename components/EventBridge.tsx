"use client";
import { useEffect } from "react";
import { getTrafficSource, sourceParams } from "@/lib/attribution";

// eslint-disable-next-line @typescript-eslint/no-wrapper-object-types -- mesmo tipo declarado por @next/third-parties
declare global { interface Window { dataLayer?: Object[]; fbq?: (...a: unknown[]) => void } }

/**
 * 1. Na primeira página da sessão, registra a origem da visita (orgânico, IA, social, campanha) no dataLayer.
 * 2. Envia cliques em elementos com data-event para o dataLayer (GTM), já com a origem, e, se houver, ao Pixel.
 */
export function EventBridge() {
  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    const t = getTrafficSource();
    if (t) window.dataLayer.push({ event: "traffic_source", ...sourceParams() });

    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-event]");
      if (!el) return;
      const name = el.dataset.event!;
      const href = el.getAttribute("href") || "";
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: name, link_url: href, page_path: location.pathname, ...(href.includes("wa.me") ? { contact_channel: "whatsapp" } : {}), ...sourceParams() });
      if (href.includes("wa.me")) window.fbq?.("track", "Contact");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
