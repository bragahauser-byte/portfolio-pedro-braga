"use client";

import { CSSProperties, KeyboardEvent, PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { Picture } from "@/components/media/Picture";
import { getLenis } from "@/components/providers/SmoothScroll";
import type { GalleryItem } from "@/lib/gallery";
import { OpenImage } from "./ProjectGallery";

/** Rola a página na vertical; `smooth` usa a inércia do Lenis quando ativo. */
function scrollPage(top: number, smooth = false) {
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(top, smooth ? { duration: 0.9 } : { immediate: true });
  else window.scrollTo({ top, behavior: "auto" });
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Capítulo horizontal (plantas, cortes, modelo 3D): a página continua
 * rolando na vertical, a seção prende na tela (position: sticky) e a
 * fila anda para o lado na mesma medida. Sem sequestrar a rolagem: quem
 * manda é sempre a posição da página, então roda, trackpad, toque,
 * teclado e barra de rolagem funcionam e a volta é o caminho inverso.
 *
 * - A altura da seção vem do CSS (.hgallery em globals.css: nº de colunas ×
 *   largura), então não há salto de layout depois da hidratação.
 * - O percurso é medido (largura da fila − largura do conteúdo): começa na
 *   margem esquerda do grid e termina com a última imagem na direita.
 * - Gesto horizontal (dedo ou trackpad) vira a mesma rolagem.
 * - Movimento reduzido ou sem JS: fila com rolagem horizontal nativa.
 *
 * Os quadros têm a proporção `ratio` e a imagem entra inteira
 * (object-contain): desenho e modelo nunca são cortados.
 */
export function HorizontalGallery({
  items,
  label,
  ratio,
  kind,
}: {
  items: GalleryItem[];
  label: string;
  /** Proporção do quadro (largura / altura). */
  ratio: number;
  kind: "drawings" | "model";
}) {
  const section = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(1);

  /** Medidas do trecho preso: início (px da página), extensão e percurso. */
  const measure = useCallback(() => {
    const s = section.current!;
    const top = s.getBoundingClientRect().top + window.scrollY;
    return {
      start: top,
      length: Math.max(1, s.offsetHeight - pin.current!.offsetHeight),
      travel: Math.max(0, track.current!.offsetWidth - view.current!.clientWidth),
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function update() {
      frame = 0;
      const list = track.current;
      if (!list || !view.current) return;
      let p: number;
      if (media.matches) {
        list.style.transform = "";
        const max = view.current.scrollWidth - view.current.clientWidth;
        p = max > 0 ? view.current.scrollLeft / max : 1;
      } else {
        const { start, length, travel } = measure();
        p = Math.min(1, Math.max(0, (window.scrollY - start) / length));
        list.style.transform = `translate3d(${-p * travel}px,0,0)`;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      setCurrent(Math.max(1, Math.round(p * (items.length - 1)) + 1));
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const native = view.current;
    update();
    window.addEventListener("scroll", request, { passive: true });
    native?.addEventListener("scroll", request, { passive: true });
    media.addEventListener("change", request);
    const observer = new ResizeObserver(request);
    observer.observe(section.current!);
    observer.observe(track.current!);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      native?.removeEventListener("scroll", request);
      media.removeEventListener("change", request);
      observer.disconnect();
    };
  }, [items.length, measure]);

  // Trackpad na horizontal: vira a rolagem da página, sem o "voltar" do navegador.
  useEffect(() => {
    const element = pin.current!;
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      e.stopPropagation();
      const { start, length } = measure();
      scrollPage(Math.min(start + length, Math.max(start, window.scrollY + e.deltaX)));
    }
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [measure]);

  // Dedo na horizontal (touch-action: pan-y deixa a vertical com o navegador).
  const swipe = useRef<{ id: number; x: number; scroll: number; t: number; v: number; moved: boolean } | null>(null);
  const blockClick = useRef(false);

  function onPointerDown(e: PointerEvent) {
    blockClick.current = false;
    if (e.pointerType !== "touch" || !e.isPrimary) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    swipe.current = { id: e.pointerId, x: e.clientX, scroll: window.scrollY, t: e.timeStamp, v: 0, moved: false };
  }
  function onPointerMove(e: PointerEvent) {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = s.x - e.clientX;
    if (!s.moved && Math.abs(dx) < 8) return;
    s.moved = true;
    const { start, length } = measure();
    const before = window.scrollY;
    const target = Math.min(start + length, Math.max(start, s.scroll + dx));
    scrollPage(target);
    const dt = Math.max(1, e.timeStamp - s.t);
    s.v = 0.7 * ((target - before) / dt) + 0.3 * s.v;
    s.t = e.timeStamp;
  }
  function onPointerEnd(e: PointerEvent) {
    const s = swipe.current;
    swipe.current = null;
    if (!s?.moved) return;
    blockClick.current = true; // arrastar não abre a imagem
    if (e.type === "pointerup" && Math.abs(s.v) > 0.15) {
      const { start, length } = measure();
      scrollPage(Math.min(start + length, Math.max(start, window.scrollY + s.v * 260)), true);
    }
  }

  // Tab até uma imagem fora da tela: a página rola até ela aparecer.
  function onKeyUp(e: KeyboardEvent) {
    if (e.key !== "Tab") return;
    const item = (e.target as HTMLElement).closest<HTMLElement>("li");
    if (!item) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { start, length, travel } = measure();
    const p = travel > 0 ? Math.min(1, item.offsetLeft / travel) : 0;
    scrollPage(start + p * length, true);
  }

  return (
    <div className="hgallery-box">
      <div
        ref={section}
        role="region"
        aria-label={label}
        className="hgallery"
        style={{ "--count": items.length, "--count-2": Math.ceil(items.length / 2), "--ratio": ratio } as CSSProperties}
        data-kind={kind}
      >
        <div
          ref={pin}
          className="hgallery-pin"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClickCapture={(e) => {
            if (!blockClick.current) return;
            blockClick.current = false;
            e.preventDefault();
            e.stopPropagation();
          }}
          onKeyUp={onKeyUp}
        >
          <div className="hgallery-frame">
            <div ref={view} className="hgallery-view">
              <ul ref={track} className="hgallery-track">
                {items.map((item, index) => (
                  <li key={item.src} className="hgallery-item">
                    <span className="hgallery-image">
                      <Picture
                        src={item.src}
                        alt={item.alt}
                        fit="contain"
                        sizes="(min-width: 1520px) 880px, (min-width: 768px) 64vw, 100vw"
                        className="block h-full w-full"
                      />
                      <OpenImage src={item.src} alt={item.alt} />
                    </span>
                    {kind === "drawings" && (
                      <span className="mt-3 flex gap-4 text-14">
                        <span className="tnum text-muted">{pad(index + 1)}</span>
                        <span className="truncate">{item.caption}</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex items-center gap-gutter md:mt-8" aria-hidden="true">
              <span className="relative h-px flex-1 bg-ink/15">
                <span ref={bar} className="absolute inset-0 origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
              </span>
              <span className="tnum text-14 text-muted">
                {pad(current)} / {pad(items.length)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
