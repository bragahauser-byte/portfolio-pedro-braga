"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { KeyboardEvent as ReactKeyboardEvent, PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CLOSE_BUTTON, CloseIcon } from "@/components/CloseIcon";
import { Picture, getImageSize, imageSources } from "@/components/media/Picture";
import { setScrollLocked } from "@/components/providers/SmoothScroll";
import type { GalleryItem } from "@/lib/gallery";
import { useUi } from "@/lib/i18n";
import { DURATION, EASE_EXPO_OUT } from "@/lib/motion";

const ZOOM = 2.5;
const ZOOM_MAX = 5;
/** Pontos visíveis de cada lado do atual (os da ponta diminuem). */
const DOTS_AROUND = 3;

type View = { scale: number; x: number; y: number };
const RESET: View = { scale: 1, x: 0, y: 0 };

/**
 * Visualizador em tela cheia (modelo de interação da Porto Rocha, cursor
 * de direção do richard.gs, na linguagem daqui): véu translúcido com
 * desfoque sobre a página, a imagem inteira no centro, × no canto, pontos
 * embaixo. Nenhum texto na tela.
 *
 * - Metade esquerda = anterior, metade direita = próxima. O ponto do
 *   cursor do site cresce num disco com a seta da direção.
 * - Teclado: ← → navegam, Z amplia (ou Ctrl + roda / pinça), Esc fecha; foco preso no diálogo e
 *   devolvido à imagem de origem, sem rolar a página.
 * - Toque: deslizar navega, pinça ou toque duplo amplia, arrastar move.
 * - A imagem nunca passa da resolução do arquivo sem o zoom pedido.
 */
export function Lightbox({
  items,
  index,
  onClose,
  onChange,
}: {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  const t = useUi();
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [direction, setDirection] = useState(0);
  const [side, setSide] = useState<"prev" | "next" | null>(null);
  const [view, setView] = useState<View>(RESET);
  const [dragging, setDragging] = useState(false);
  const open = index !== null;
  const item = index !== null ? items[index] : null;
  const zoomed = view.scale > 1;

  useEffect(() => setMounted(true), []);

  // Trava a página no lugar exato e devolve foco e posição ao fechar.
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const scrollY = window.scrollY;
    setScrollLocked(true);
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      setScrollLocked(false);
      if (Math.abs(window.scrollY - scrollY) > 0.5) window.scrollTo(0, scrollY);
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => setView(RESET), [index]);

  // Só as vizinhas são carregadas antes da hora.
  useEffect(() => {
    if (index === null) return;
    for (const delta of [1, -1]) {
      const sources = imageSources(items[(index + delta + items.length) % items.length].src);
      if (!sources) continue;
      const image = new Image();
      image.sizes = "100vw";
      image.srcset = sources.avif;
    }
  }, [index, items]);

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      setDirection(delta);
      onChange((index + delta + items.length) % items.length);
    },
    [index, items.length, onChange]
  );

  /** Mantém a imagem ampliada dentro do quadro. */
  function clamp(next: View): View {
    const area = stage.current;
    if (!item || !area || next.scale <= 1.01) return RESET;
    const { width, height } = getImageSize(item.src);
    const w = Math.min(area.clientWidth, (area.clientHeight * width) / height, width);
    const limit = (size: number, room: number) => Math.max(0, (size * next.scale - room) / 2);
    const lx = limit(w, area.clientWidth);
    const ly = limit((w * height) / width, area.clientHeight);
    return { scale: next.scale, x: Math.min(lx, Math.max(-lx, next.x)), y: Math.min(ly, Math.max(-ly, next.y)) };
  }

  /** Amplia mantendo o ponto (px a partir do centro do palco) no lugar. */
  function zoomTo(scale: number, px = 0, py = 0, from: View = view) {
    const k = scale / from.scale;
    setView(clamp({ scale, x: px - (px - from.x) * k, y: py - (py - from.y) * k }));
  }
  const toggleZoom = (px = 0, py = 0) => (zoomed ? setView(RESET) : zoomTo(ZOOM, px, py));

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key.toLowerCase() === "z") toggleZoom();
    else if (e.key === "Tab") {
      const focusable = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not([tabindex="-1"])') ?? []);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
      return;
    } else return;
    if (e.key.startsWith("Arrow")) e.preventDefault();
  }

  // Ctrl + roda (e a pinça do trackpad, que chega assim) amplia no ponteiro.
  const onWheel = useRef<(e: WheelEvent) => void>(() => {});
  onWheel.current = (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const [px, py] = fromCenter(e.clientX, e.clientY);
    zoomTo(Math.min(ZOOM_MAX, Math.max(1, view.scale * Math.exp(-e.deltaY / 200))), px, py);
  };
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const listener = (e: WheelEvent) => onWheel.current(e);
    element.addEventListener("wheel", listener, { passive: false });
    return () => element.removeEventListener("wheel", listener);
  }, [open]);

  // --- Ponteiro: clique por lado, arrastar com zoom, deslizar e pinça -----
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; view: View; moved: boolean; pinch: number } | null>(null);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const tapTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(tapTimer.current), []);

  function fromCenter(x: number, y: number) {
    const r = stage.current!.getBoundingClientRect();
    return [x - r.left - r.width / 2, y - r.top - r.height / 2] as const;
  }
  const spread = () => {
    const [a, b] = Array.from(pointers.current.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  function moveCursor(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    if (cursor.current) cursor.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    const r = stage.current!.getBoundingClientRect();
    setSide(e.clientX < r.left + r.width / 2 ? "prev" : "next");
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pinch = pointers.current.size === 2 ? spread() : 0;
    gesture.current = { x: e.clientX, y: e.clientY, view, moved: pinch > 0, pinch };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    moveCursor(e);
    const g = gesture.current;
    if (!g || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.pinch && pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      const [px, py] = fromCenter((a.x + b.x) / 2, (a.y + b.y) / 2);
      zoomTo(Math.min(ZOOM_MAX, Math.max(1, (g.view.scale * spread()) / g.pinch)), px, py, g.view);
      return;
    }
    if (g.pinch) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 6) return;
    g.moved = true;
    setDragging(true);
    if (g.view.scale > 1) setView(clamp({ scale: g.view.scale, x: g.view.x + dx, y: g.view.y + dy }));
    else if (e.pointerType === "touch") setView({ scale: 1, x: dx, y: 0 });
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size > 0) return; // ainda há um dedo da pinça
    gesture.current = null;
    setDragging(false);
    if (!g || g.pinch) return;
    const dx = e.clientX - g.x;
    if (e.type === "pointercancel") {
      if (g.view.scale === 1) setView(RESET);
      return;
    }
    if (g.moved) {
      if (g.view.scale > 1 || e.pointerType !== "touch") return;
      if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
      else setView(RESET);
      return;
    }
    const [px, py] = fromCenter(e.clientX, e.clientY);
    if (e.pointerType !== "touch") {
      if (zoomed) setView(RESET);
      else go(px < 0 ? -1 : 1);
      return;
    }
    // Toque: duplo amplia; simples na lateral navega (depois de esperar o duplo).
    const tap = lastTap.current;
    const double = e.timeStamp - tap.t < 300 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 32;
    lastTap.current = { t: double ? 0 : e.timeStamp, x: e.clientX, y: e.clientY };
    window.clearTimeout(tapTimer.current);
    if (double) toggleZoom(px, py);
    else if (!zoomed) tapTimer.current = window.setTimeout(() => go(px < 0 ? -1 : 1), 310);
  }

  if (!mounted) return null;

  const size = item ? getImageSize(item.src) : { width: 3, height: 2 };
  const shift = reducedMotion ? 0 : 48;

  return createPortal(
    <AnimatePresence>
      {item && index !== null && (
        <motion.div
          ref={dialog}
          role="dialog"
          tabIndex={-1} // o clique na imagem mantém o foco (e o teclado) aqui
          aria-modal="true"
          aria-label={t.gallery}
          onKeyDown={onKeyDown}
          className="lightbox fixed inset-0 z-[400] flex h-[100dvh] flex-col overflow-hidden overscroll-contain text-ink outline-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? DURATION.reduced : 0.45, ease: EASE_EXPO_OUT }}
        >
          <div className="lightbox-top flex shrink-0 justify-end px-grid-margin">
            <button
              ref={closeButton}
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className={CLOSE_BUTTON}
            >
              <CloseIcon />
            </button>
          </div>

          <div
            ref={stage}
            data-stage
            className={`lightbox-stage relative min-h-0 flex-1 touch-none select-none overflow-hidden ${
              zoomed ? (dragging ? "is-dragging" : "is-zoomed") : ""
            }`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerEnter={moveCursor}
            onPointerLeave={() => setSide(null)}
          >
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={item.src}
                custom={direction}
                className="absolute inset-0 flex items-center justify-center"
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * shift }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => ({ opacity: 0, x: -d * shift }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reducedMotion ? DURATION.reduced : 0.5, ease: EASE_EXPO_OUT }}
              >
                <div
                  className="lightbox-picture bg-paper"
                  style={{
                    aspectRatio: `${size.width}/${size.height}`,
                    width: `min(100cqw, calc(100cqh * ${size.width / size.height}), ${size.width}px)`,
                    transform: `translate3d(${view.x}px,${view.y}px,0) scale(${view.scale})`,
                    transition: dragging || gesture.current?.pinch ? "none" : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <Picture
                    src={item.src}
                    alt={item.alt}
                    fit="contain"
                    sizes={zoomed ? `${size.width}px` : "100vw"}
                    className="pointer-events-none block h-full w-full"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lightbox-bottom flex shrink-0 items-center justify-center px-grid-margin text-14">
            <p className="sr-only" aria-live="polite">
              {item.alt}
            </p>
            <Dots count={items.length} index={index} onSelect={(i) => { setDirection(i > index ? 1 : -1); onChange(i); }} />
            {/* Só para teclado e leitor de tela: aparecem ao receber o foco. */}
            <button type="button" onClick={() => go(-1)} className="sr-only focus:not-sr-only focus:px-3">
              {t.prevImage}
            </button>
            <button type="button" onClick={() => go(1)} className="sr-only focus:not-sr-only focus:px-3">
              {t.nextImage}
            </button>
          </div>

          <div ref={cursor} aria-hidden="true" className="lightbox-cursor" data-side={zoomed ? undefined : side ?? undefined}>
            <span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 12h16M14 6l6 6-6 6" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/** Pontos em janela: o atual em preto no centro, os da ponta menores. */
function Dots({ count, index, onSelect }: { count: number; index: number; onSelect: (i: number) => void }) {
  const size = Math.min(count, DOTS_AROUND * 2 + 1);
  const start = Math.min(Math.max(0, index - DOTS_AROUND), count - size);
  return (
    <div className="flex items-center" aria-hidden="true">
      {Array.from({ length: size }, (_, i) => {
        const n = start + i;
        const edge = (i === 0 && start > 0) || (i === size - 1 && start + size < count);
        return (
          <button key={n} type="button" tabIndex={-1} onClick={() => onSelect(n)} className="flex h-11 w-[14px] items-center justify-center">
            <span
              className={`block h-[7px] w-[7px] rounded-full transition-[transform,background-color] duration-300 ${
                n === index ? "bg-ink" : "bg-ink/25"
              } ${edge ? "scale-50" : ""}`}
            />
          </button>
        );
      })}
    </div>
  );
}
