"use client";

import { animate, useReducedMotion } from "framer-motion";
import { MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Picture } from "@/components/media/Picture";
import { usePageTransition } from "@/components/providers/PageTransition";
import { setScrollLocked } from "@/components/providers/SmoothScroll";
import { RollText } from "@/components/RollText";
import { whatsappHref } from "@/lib/contact";
import { LangSwitch, useLang, useUi } from "@/lib/i18n";
import { EASE, ENTRANCE, GALLERY, PROJECT } from "@/lib/motion";
import { getStage, useEntranceReady, useStage } from "@/lib/stage";

export type GalleryShot = { src: string; alt: string };
export type GalleryProject = { slug: string; name: string; shots: GalleryShot[] };

type Card = { slug: string; name: string; shot: GalleryShot; hero: GalleryShot; projectIndex: number };
type Controls = { stop: () => void };

const mod = (x: number, m: number) => ((x % m) + m) % m;

// Posição da fila e cartão clicado sobrevivem à ida ao projeto (navegação
// sem recarregar): fechar o projeto devolve a capa ao mesmo cartão.
let lastOffset: number | null = null;
let lastIndex: number | null = null;

/** As fotos dos projetos alternadas: 1ª do A, 1ª do B, 2ª do A, 2ª do B… */
function interleave(projects: GalleryProject[]): Card[] {
  const cards: Card[] = [];
  const longest = Math.max(...projects.map((p) => p.shots.length));
  for (let k = 0; k < longest; k++) {
    projects.forEach((p, projectIndex) => {
      const shot = p.shots[k];
      if (shot) cards.push({ slug: p.slug, name: p.name, shot, hero: p.shots[0], projectIndex });
    });
  }
  return cards;
}

/**
 * Home no motion do brandonyasin.com: uma fila horizontal infinita de
 * cartões do mesmo tamanho (aqui em 4:3, mais deitados que os dele),
 * encostada embaixo da tela, que corre com a rolagem/toque/setas com
 * inércia. Abertura (só logo depois do loading, uma vez por aba): os
 * cartões nascem empilhados no centro em 40%, crescem até 70% e se
 * espalham até o lugar (foto de 1,5× para 1×). Em qualquer outra
 * chegada à home a fila só aparece num fade, onde estava.
 * Hover: a foto fica parada; o nome do projeto surge na base dela, subindo
 * de leve, e o cursor vira um disco que inverte as cores por baixo. Clicar
 * abre o projeto (a foto expande até a capa, PageTransition); fechar volta
 * ao cartão.
 */
export function HomeGallery({ pt, en }: { pt: GalleryProject[]; en: GalleryProject[] }) {
  const { lang } = useLang();
  const t = useUi();
  const reducedMotion = useReducedMotion();
  const ready = useEntranceReady();
  const returnPhase = useStage((s) => s.returnPhase);
  const { navigate, openProject } = usePageTransition();

  const cards = useMemo(() => interleave(lang === "en" ? en : pt), [lang, pt, en]);
  const n = cards.length;

  // Voltando de um projeto: o cartão que recebe a capa de volta.
  const [initial] = useState(() => {
    const { returnSlug, returnPhase: phase } = getStage();
    const all = interleave(pt);
    let index = -1;
    if (returnSlug && phase === "waiting") {
      // Sempre o cartão da própria capa: a foto volta para ela mesma.
      index = all.findIndex((c) => c.slug === returnSlug && c.shot.src === c.hero.src);
    }
    return { returning: index >= 0, index, offset: lastOffset ?? 0, moved: index >= 0 && index !== lastIndex };
  });

  const root = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLAnchorElement | null)[]>([]);
  const stageEls = useRef<(HTMLDivElement | null)[]>([]);
  const zoomEls = useRef<(HTMLDivElement | null)[]>([]);
  const shotEls = useRef<(HTMLDivElement | null)[]>([]);
  const frameEls = useRef<(HTMLElement | null)[]>([]);
  const nameInner = useRef<HTMLSpanElement>(null);
  const cursor = useRef<HTMLDivElement>(null);

  // Estado da fila fora do React (60 fps sem re-render).
  const C = useRef(initial.offset);
  const T = useRef(initial.offset);
  const geo = useRef({ step: 500, width: 480, base: 80 });
  const locked = useRef(true);
  const entered = useRef(initial.returning);
  const dragged = useRef(false);
  const running = useRef(new Map<Element, Controls>());

  const run = useCallback((el: Element, keyframes: Record<string, unknown>, options: Record<string, unknown>) => {
    running.current.get(el)?.stop();
    const controls = animate(el, keyframes as never, options as never) as unknown as Controls;
    running.current.set(el, controls);
    return controls;
  }, []);

  const measure = useCallback(() => {
    const first = cardEls.current[0];
    const el = root.current;
    if (!first || !el) return;
    const width = first.offsetWidth;
    const gap = parseFloat(getComputedStyle(el).getPropertyValue("--card-gap")) || 8;
    const base = nameInner.current?.parentElement?.getBoundingClientRect().left ?? 80;
    geo.current = { step: width + gap, width, base };
  }, []);

  /** x de cada cartão: fila circular de n·passo, sempre cobrindo a tela. */
  const positionOf = useCallback(
    (i: number, offset: number) => {
      const { step, base } = geo.current;
      return mod(i * step - offset + step, n * step) - step + base;
    },
    [n]
  );

  const render = useCallback(
    (offset: number) => {
      for (let i = 0; i < n; i++) {
        const el = cardEls.current[i];
        if (el) el.style.transform = `translate3d(${positionOf(i, offset).toFixed(2)}px, 0, 0)`;
      }
    },
    [n, positionOf]
  );

  /**
   * Um só estado de hover na fila inteira, calculado pela posição do mouse e
   * dos cartões (e não por enter/leave de cada elemento): o nome e o disco por
   * cima da foto nunca o ligam e desligam, e nenhum cartão fica preso.
   */
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const active = useRef(-1);
  const hover = useCallback((i: number) => {
    const next = locked.current ? -1 : i;
    if (next !== active.current) {
      cardEls.current[active.current]?.classList.remove("is-active");
      cardEls.current[next]?.classList.add("is-active");
      active.current = next;
    }
    gallery.current?.classList.toggle("has-cursor", !locked.current && pointer.current !== null);
  }, []);
  const cardAt = useCallback(
    ({ x }: { x: number }) => {
      for (let i = 0; i < n; i++) {
        const left = positionOf(i, C.current);
        if (x >= left && x < left + geo.current.width) return i;
      }
      return -1;
    },
    [n, positionOf]
  );
  const leave = useCallback(() => {
    pointer.current = null;
    hover(-1);
  }, [hover]);

  // Laço: a posição persegue o alvo com inércia.
  useEffect(() => {
    measure();
    // Projeto aberto por outra foto (ou por link): a fila anda até a capa.
    if (initial.moved) C.current = T.current = lastOffset = initial.index * geo.current.step;
    render(C.current);
    let raf = 0;
    let last = performance.now();
    let prev = NaN;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const k = reducedMotion ? 1 : 1 - Math.pow(1 - GALLERY.follow, dt / (1000 / 60));
      C.current += (T.current - C.current) * k;
      if (Math.abs(T.current - C.current) < 0.05) C.current = T.current;
      if (C.current !== prev) {
        render(C.current);
        prev = C.current;
        // A fila andou sob o mouse parado: o cartão ativo é o que está ali.
        if (pointer.current) hover(cardAt(pointer.current));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => {
      measure();
      render(C.current);
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [measure, render, reducedMotion, initial, hover, cardAt]);

  // Tela única: sem rolagem da página enquanto a home está aberta.
  useEffect(() => {
    const id = window.setTimeout(() => setScrollLocked(true), 0);
    return () => {
      clearTimeout(id);
      setScrollLocked(false);
    };
  }, []);

  // Rolagem, toque e setas movem a fila.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const push = (d: number) => {
      if (!locked.current) T.current += d;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      let d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) d *= 16;
      push(Math.max(-GALLERY.maxDelta, Math.min(GALLERY.maxDelta, d)) * GALLERY.wheelFactor);
    };
    let tx = 0;
    let ty = 0;
    let moved = 0;
    const onTouchStart = (e: TouchEvent) => {
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
      moved = 0;
      dragged.current = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      const x = e.touches[0].clientX;
      const y = e.touches[0].clientY;
      const dx = tx - x;
      const dy = ty - y;
      tx = x;
      ty = y;
      const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      moved += Math.abs(d);
      if (moved > 6) dragged.current = true;
      if (d !== 0) e.preventDefault();
      push(d * GALLERY.touchFactor);
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) {
        e.preventDefault();
        push(geo.current.step);
      } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        push(-geo.current.step);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const goLive = useCallback(() => {
    locked.current = false;
    gallery.current?.classList.add("is-live");
  }, []);

  // Entrada. Só o loading entrega a abertura; as outras chegadas são um fade.
  useEffect(() => {
    if (!ready || entered.current) return;
    entered.current = true;
    const frame = frameEls.current.filter(Boolean) as HTMLElement[];
    const handedByLoader = document.documentElement.dataset.introName === "1";
    delete document.documentElement.dataset.introName;
    if (gallery.current) gallery.current.style.opacity = "1";
    if (reducedMotion) {
      frame.forEach((el) => (el.style.opacity = "1"));
      if (nameInner.current) nameInner.current.style.transform = "none";
      goLive();
      return;
    }
    if (nameInner.current) {
      if (handedByLoader) nameInner.current.style.transform = "none";
      else run(nameInner.current, { y: ["105%", "0%"] }, { duration: ENTRANCE.duration, ease: EASE.power3Out });
    }
    frame.forEach((el, i) =>
      run(el, { opacity: [0, 1] }, { duration: ENTRANCE.frameFade, ease: EASE.power1Out, delay: ENTRANCE.bioDelay + i * ENTRANCE.frameStagger })
    );

    if (!handedByLoader) {
      if (gallery.current) run(gallery.current, { opacity: [0, 1] }, { duration: GALLERY.backFade, ease: EASE.power1Out });
      goLive();
      return;
    }

    // Empilhados no centro da tela → crescem → cada um vai para o lugar.
    measure();
    const { width, step } = geo.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const d = GALLERY.introDelay;
    for (let i = 0; i < n; i++) {
      const stage = stageEls.current[i];
      const zoom = zoomEls.current[i];
      if (!stage || !zoom) continue;
      const x = positionOf(i, C.current);
      if (x > vw + step) {
        stage.style.transform = "none";
        continue;
      }
      const box = stage.getBoundingClientRect();
      const dx = vw / 2 - (x + width / 2);
      const dy = vh / 2 - (box.top + box.height / 2);
      const card = cardEls.current[i];
      if (card) card.style.zIndex = String(n - i);
      const a = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${GALLERY.introScale[0]})`;
      const b = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${GALLERY.introScale[1]})`;
      stage.style.transform = a;
      zoom.style.transform = `scale(${GALLERY.introZoom[0]})`;
      run(stage, { opacity: [0, 1] }, { duration: GALLERY.introFade, ease: EASE.power1Out, delay: d });
      animate(stage, { transform: [a, b] } as never, { duration: GALLERY.introGrow, ease: EASE.power2InOut, delay: d } as never);
      animate(stage, { transform: [b, "translate(0px, 0px) scale(1)"] } as never, {
        duration: GALLERY.introSpread,
        ease: EASE.power3InOut,
        delay: d + GALLERY.introGrow + GALLERY.introPause,
      } as never);
      animate(zoom, { transform: [`scale(${GALLERY.introZoom[0]})`, `scale(${GALLERY.introZoom[1]})`] } as never, {
        duration: GALLERY.introGrow,
        ease: EASE.power2InOut,
        delay: d,
      } as never);
      animate(zoom, { transform: [`scale(${GALLERY.introZoom[1]})`, `scale(${GALLERY.rest})`] } as never, {
        duration: GALLERY.introSpread,
        ease: EASE.power3InOut,
        delay: d + GALLERY.introGrow + GALLERY.introPause,
      } as never);
    }
    const total = d + GALLERY.introGrow + GALLERY.introPause + GALLERY.introSpread;
    const id = window.setTimeout(() => {
      cardEls.current.forEach((c) => c && (c.style.zIndex = ""));
      goLive();
    }, total * 1000);
    return () => clearTimeout(id);
  }, [ready, reducedMotion, run, measure, positionOf, n, goLive]);

  // Volta de um projeto: a fila reaparece em volta da foto que encolhe.
  useEffect(() => {
    if (!initial.returning) return;
    if (returnPhase === "again") {
      if (nameInner.current) nameInner.current.style.transform = "none";
      const frame = [nameInner.current?.parentElement, ...frameEls.current].filter(Boolean) as HTMLElement[];
      frame.forEach((el) => run(el, { opacity: [0, 1] }, { duration: GALLERY.backFade, ease: EASE.power1Out }));
      cardEls.current.forEach((c, i) => c && i !== initial.index && run(c, { opacity: [0, 1] }, { duration: GALLERY.backFade, ease: EASE.power1Out }));
    }
    if (returnPhase === "done") {
      const shot = shotEls.current[initial.index];
      if (shot) shot.style.visibility = "";
      goLive();
    }
  }, [returnPhase, initial.returning, initial.index, run, goLive]);

  // Abrir projeto: tudo em volta some, o nome desce e a foto expande.
  const open = useCallback(
    (i: number) => {
      if (locked.current) return;
      const card = cards[i];
      const from = shotEls.current[i];
      if (!card || !from) return;
      locked.current = true;
      hover(-1);
      gallery.current?.classList.remove("is-live");
      T.current = C.current;
      lastOffset = C.current;
      lastIndex = i;
      const args = { href: `/projetos/${card.slug}`, slug: card.slug, from, src: card.hero.src };
      // Só a foto que É a capa voa até ela. As outras não viram outra imagem
      // no caminho: a home sai num fade e o projeto entra com a própria capa.
      if (card.shot.src !== card.hero.src) {
        navigate(args.href);
        return;
      }
      if (reducedMotion) {
        openProject(args);
        return;
      }
      const fade = [nameInner.current?.parentElement, ...frameEls.current, ...cardEls.current.filter((_, j) => j !== i)].filter(
        Boolean
      ) as HTMLElement[];
      fade.forEach((el) => run(el, { opacity: 0 }, { duration: PROJECT.fadeOut, ease: EASE.sineInOut }));
      window.setTimeout(() => openProject(args), PROJECT.expandAt * 1000);
    },
    [cards, reducedMotion, openProject, navigate, run, hover]
  );

  function onCardClick(e: MouseEvent<HTMLAnchorElement>, i: number) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    open(i);
  }

  const hidden = { opacity: 0 };

  return (
    <div ref={root} className="home fixed inset-0 overflow-hidden bg-paper text-ink" style={{ touchAction: "none" }}>
      <header className="site-grid relative items-start gap-y-4 pt-page-top">
        <p className="col-span-2 text-16 font-medium md:col-span-2 xl:col-span-4">
          <span className="inline-block overflow-hidden align-top" style={initial.returning ? hidden : undefined}>
            <span
              ref={nameInner}
              data-home-name
              data-motion
              className="inline-block"
              style={{ transform: initial.returning ? "none" : "translateY(105%)" }}
            >
              Pedro Braga
            </span>
          </span>
        </p>
        <h1
          ref={(el) => {
            frameEls.current[1] = el;
          }}
          data-motion
          style={hidden}
          className="sr-only"
        >
          {t.bioBefore}
          <a href="https://portal.fmu.br/" target="_blank" rel="noopener noreferrer" className="link-underline link-underline-static focus-ring">
            FMU – FIAM FAAM
          </a>
          {t.bioAfter}
        </h1>
        <nav
          aria-label="Principal"
          ref={(el) => {
            frameEls.current[0] = el;
          }}
          data-motion
          style={hidden}
          className="col-span-2 col-start-3 row-start-1 flex items-center justify-end gap-5 text-16 md:col-span-4 md:col-start-5 md:gap-6 xl:col-span-6 xl:col-start-7"
        >
          <a href={whatsappHref(lang)} target="_blank" rel="noopener noreferrer" className="roll-host focus-ring hidden md:inline-block">
            <RollText>{t.contact}</RollText>
          </a>
          <a
            href="/sobre-mim"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              navigate("/sobre-mim");
            }}
            className="roll-host focus-ring whitespace-nowrap"
          >
            <RollText>{t.about}</RollText>
          </a>
          <LangSwitch />
        </nav>
      </header>

      <div
        ref={gallery}
        className="home-gallery absolute inset-x-0"
        aria-label={t.projects}
        role="list"
        style={{ opacity: initial.returning ? 1 : 0 }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !cursor.current) return;
          cursor.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
          pointer.current = { x: e.clientX, y: e.clientY };
          hover(cardAt(pointer.current));
        }}
        onPointerLeave={leave}
        onPointerCancel={leave}
      >
        {cards.map((card, i) => {
          const returnCard = initial.returning && i === initial.index;
          return (
            <a
              key={`${card.slug}-${card.shot.src}`}
              ref={(el) => {
                cardEls.current[i] = el;
              }}
              role="listitem"
              href={`/projetos/${card.slug}`}
              onClick={(e) => onCardClick(e, i)}
              aria-label={`${t.viewProject}: ${card.name}`}
              className="home-card focus-ring absolute left-0 top-0 block"
              style={initial.returning && !returnCard ? hidden : undefined}
            >
              <div>
                <div
                  ref={(el) => {
                    stageEls.current[i] = el;
                  }}
                  className="home-card-stage"
                >
                  <div
                    ref={(el) => {
                      shotEls.current[i] = el;
                    }}
                    data-first-shot={returnCard ? card.slug : undefined}
                    className="home-card-shot"
                    style={returnCard ? { visibility: "hidden" } : undefined}
                  >
                    <div
                      ref={(el) => {
                        zoomEls.current[i] = el;
                      }}
                      className="home-card-zoom"
                    >
                      <Picture
                        src={card.shot.src}
                        alt={card.shot.alt}
                        sizes="(min-width: 768px) 45vw, 90vw"
                        className="block h-full w-full"
                      />
                    </div>
                    <span className="home-card-name" aria-hidden="true">
                      <span>{card.name}</span>
                    </span>
                  </div>
                </div>
              </div>
            </a>
          );
        })}
      </div>
      <div ref={cursor} aria-hidden="true" className="home-cursor">
        <span />
      </div>
    </div>
  );
}
