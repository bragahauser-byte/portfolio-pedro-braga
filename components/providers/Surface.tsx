"use client";

import { useEffect } from "react";

/**
 * Diz ao site qual superfície está sob o cabeçalho: quando um bloco com
 * `data-surface-dark` (fechamento e rodapé do projeto) chega na faixa fixa,
 * <html data-surface="dark"> liga, e o CSS vira o cabeçalho e a barra de
 * rolagem juntos (app/globals.css). Uma linha só decide os dois.
 */
export function Surface() {
  useEffect(() => {
    const html = document.documentElement;
    let observer: IntersectionObserver | null = null;
    const observe = () => {
      observer?.disconnect();
      const bar = document.querySelector<HTMLElement>(".project-topbar");
      const line = Math.round((bar?.offsetHeight ?? 88) + 8);
      const inside = new Set<Element>();
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? inside.add(e.target) : inside.delete(e.target)));
          if (inside.size > 0) html.dataset.surface = "dark";
          else delete html.dataset.surface;
        },
        { rootMargin: `0px 0px ${line - window.innerHeight}px 0px` }
      );
      document.querySelectorAll("[data-surface-dark]").forEach((el) => observer?.observe(el));
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", observe);
      delete html.dataset.surface;
    };
  }, []);
  return null;
}
