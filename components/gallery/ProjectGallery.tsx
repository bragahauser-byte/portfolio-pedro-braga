"use client";

import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import type { GalleryItem } from "@/lib/gallery";
import { useUi } from "@/lib/i18n";
import { Lightbox } from "./Lightbox";

const GalleryContext = createContext<((src: string) => void) | null>(null);

/**
 * Galeria de UM projeto: recebe todas as imagens da página, na ordem
 * editorial (lib/gallery.ts), e abre o visualizador na imagem clicada.
 * Nunca navega para imagens de outro projeto.
 */
export function ProjectGallery({ items, children }: { items: GalleryItem[]; children: ReactNode }) {
  const [index, setIndex] = useState<number | null>(null);
  const bySrc = useMemo(() => new Map(items.map((item, i) => [item.src, i])), [items]);
  const open = useCallback((src: string) => setIndex(bySrc.get(src) ?? null), [bySrc]);
  const close = useCallback(() => setIndex(null), []);

  return (
    <GalleryContext.Provider value={open}>
      {children}
      <Lightbox items={items} index={index} onClose={close} onChange={setIndex} />
    </GalleryContext.Provider>
  );
}

/**
 * Botão transparente por cima da imagem (o pai precisa ser `relative`).
 * Fica por cima em vez de envolver a imagem para não mexer na caixa da
 * capa, que é o alvo da transição home → projeto.
 */
export function OpenImage({ src, alt }: { src: string; alt: string }) {
  const open = useContext(GalleryContext);
  const t = useUi();
  if (!open) return null; // fora de um projeto (ex.: Sobre mim)
  return (
    <button
      type="button"
      data-open-image={src}
      onClick={() => open(src)}
      aria-label={`${t.enlarge}: ${alt}`}
      className="absolute inset-0 z-10 h-full w-full outline-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--color-focus)]"
    />
  );
}
