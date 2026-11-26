"use client";

import { animate, useReducedMotion } from "framer-motion";
import { MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { Picture, getImageSize } from "@/components/media/Picture";
import { usePageTransition } from "@/components/providers/PageTransition";
import { setScrollLocked } from "@/components/providers/SmoothScroll";
import { contactLinks, whatsappHref } from "@/lib/contact";
import { LangSwitch, useLang, useUi } from "@/lib/i18n";
import { ENTRANCE, EASE, PROJECT, WHEEL } from "@/lib/motion";
import { getStage, useEntranceReady, useStage } from "@/lib/stage";

export type WheelShot = { src: string; alt: string };
export type WheelProject = { slug: string; name: string; caption: string; shots: WheelShot[] };

const CLIP_OPEN = "inset(0% 0% 0% 0%)";
const CLIP_FROM_TOP = "inset(0% 0% 100% 0%)";
const CLIP_FROM_BOTTOM = "inset(100% 0% 0% 0%)";

// Contatos do rodapé, um por coluna: 9–12 no desktop, 5–8 no tablet.
const CONTACT_COLUMNS = [
  "md:col-start-5 xl:col-start-9",
  "md:col-start-6 xl:col-start-10",
  "md:col-start-7 xl:col-start-11",
  "md:col-start-8 xl:col-start-12",
];

const mod = (x: number, m: number) => ((x % m) + m) % m;
const clamp = (min: number, max: number, v: number) => Math.min(max, Math.max(min, v));

/**
 * Home no formato da referência (guidopardini.com), na linguagem do site:
 * uma tela só, sem rolagem. No eixo do meio, a roda de projetos — um tambor
 * 3D de nomes em caixa alta (o ativo em preto, os vizinhos em 28%) — e, à
 * direita, a faixa de fotos do projeto ativo com a legenda embaixo. A
 * rolagem (roda do mouse, toque, setas) gira o tambor: as fotos do projeto
 * novo entram de cima ou de baixo, conforme o sentido.
 *
 * Clicar no nome ativo (ou na primeira foto) abre o projeto: tudo em volta
 * some, o nome desce e a foto expande até virar a capa da página do
 * projeto (PageTransition). "Início", no projeto, faz o caminho de volta.
 *
 * Tudo nas colunas do grid: nome na 1, navegação a partir da 6, bio da 10 à
 * 12; a roda centrada no meio do grid e a faixa começando na coluna 8
 * (6 no tablet) e correndo até a borda, com um degradê.
 */
export function HomeWheel({ pt, en }: { pt: WheelProject[]; en: WheelProject[] }) {
  const { lang } = useLang();
  const t = useUi();
  const projects = lang === "en" ? en : pt;
  const N = projects.length;
  const M = N * Math.ceil(WHEEL.minItems / N);
  const reducedMotion = useReducedMotion();
  const ready = useEntranceReady();
  const returnPhase = useStage((s) => s.returnPhase);
  const { navigate, openProject } = usePageTransition();

  // Projeto inicial: o que está voltando (fechar projeto) ou o primeiro.
  const [initial] = useState(() => {
    const { returnSlug, returnPhase: phase } = getStage();
    const index = returnSlug ? pt.findIndex((p) => p.slug === returnSlug) : -1;
    return { index: Math.max(0, index), returning: phase === "waiting" && index >= 0 };
  });

  const root = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLAnchorElement | null)[]>([]);
  const slotInner = useRef<(HTMLSpanElement | null)[]>([]);
  const groups = useRef<(HTMLDivElement | null)[]>([]);
  const shots = useRef<(HTMLElement | null)[][]>([]);
  const captions = useRef<(HTMLSpanElement | null)[]>([]);
  const frameEls = useRef<(HTMLElement | null)[]>([]);
  const nameInner = useRef<HTMLSpanElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  // Estado do tambor fora do React (60 fps sem re-render).
  const R = useRef(initial.index); // posição atual (contínua)
  const Z = useRef(initial.index); // alvo
  const B = useRef(initial.index); // último inteiro
  const active = useRef(-1);
  const alpha = useRef({ others: initial.returning ? 0 : 1, active: initial.returning ? 0 : 1 });
  const locked = useRef(false);
  const snapTimer = useRef(0);
  const entered = useRef(initial.returning);
  const radius = useRef(60);

  // Mede a fonte da roda: raio do tambor e perspectiva.
  const measure = useCallback(() => {
    const el = wheel.current;
    if (!el) return;
    const fs = parseFloat(getComputedStyle(el).fontSize) || 14;
    radius.current = (fs * WHEEL.line) / Math.sin((WHEEL.stepDeg * Math.PI) / 180);
    el.style.perspective = `${fs * WHEEL.perspective}px`;
  }, []);

  const render = useCallback(
    (r: number) => {
      const step = (WHEEL.stepDeg * Math.PI) / 180;
      const L = radius.current;
      const center = mod(Math.round(r), M);
      for (let i = 0; i < M; i++) {
        const el = slots.current[i];
        if (!el) continue;
        let a = mod(i - r, M);
        if (a >= M / 2) a -= M;
        const abs = Math.abs(a);
        const o = clamp(-1.4, 1.4, a * step);
        const y = -L * Math.sin(o);
        const z = L * (Math.cos(o) - 1);
        const u = abs <= 1 ? 1 - (1 - WHEEL.neighbourOpacity) * abs : abs < 2 ? WHEEL.neighbourOpacity * (2 - abs) : 0;
        const k = i === center ? alpha.current.active : alpha.current.others;
        el.style.opacity = (u * k).toFixed(3);
        el.style.transform = reducedMotion
          ? `translate(-50%, -50%) translateY(${y.toFixed(2)}px)`
          : `translate(-50%, -50%) translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${o.toFixed(4)}rad)`;
        const interactive = u > 0.15 && !locked.current;
        el.style.pointerEvents = interactive ? "auto" : "none";
        el.tabIndex = interactive && i < N ? 0 : -1;
      }
    },
    [M, N, reducedMotion]
  );

  /** Troca o projeto ativo: fotos novas entram de cima/baixo. */
  const activate = useCallback(
    (index: number, dir: number, mode: "animate" | "instant" | "init" = "animate") => {
      if (index === active.current) return;
      active.current = index;
      const instant = mode !== "animate";
      if (counter.current) counter.current.textContent = `${String(index + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
      groups.current.forEach((group, g) => {
        if (!group) return;
        group.style.zIndex = g === index ? "2" : "1";
        group.setAttribute("aria-hidden", g === index ? "false" : "true");
        if (g !== index) {
          if (instant) group.style.opacity = "0";
          else animate(group, { opacity: 0 }, { duration: WHEEL.shotsOut, ease: EASE.power1Out });
        }
      });
      const group = groups.current[index];
      const list = (shots.current[index] ?? []).filter(Boolean) as HTMLElement[];
      const caption = captions.current[index];
      if (!group) return;
      group.style.opacity = "1";
      // "init": só marca o ativo; as fotos abrem na entrada da home.
      if (mode === "init") return;
      if (instant || reducedMotion) {
        list.forEach((s) => (s.style.clipPath = CLIP_OPEN));
        if (caption) caption.style.transform = "translateY(0%)";
        return;
      }
      const from = dir > 0 ? CLIP_FROM_TOP : CLIP_FROM_BOTTOM;
      list.forEach((s, i) =>
        animate(s, { clipPath: [from, CLIP_OPEN] }, { duration: WHEEL.shotsIn, ease: EASE.power3Out, delay: i * WHEEL.shotsStagger })
      );
      if (caption)
        animate(
          caption,
          { y: [dir > 0 ? "-105%" : "105%", "0%"] },
          { duration: WHEEL.catIn, ease: EASE.power3Out, delay: WHEEL.catDelay }
        );
    },
    [N, reducedMotion]
  );

  // Laço do tambor: R persegue Z (follow 0,085 por quadro a 60 fps).
  useEffect(() => {
    measure();
    render(R.current);
    activate(mod(Math.round(R.current), N), 1, "init");
    let raf = 0;
    let last = performance.now();
    let prevR = NaN;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      const k = reducedMotion ? 1 : 1 - Math.pow(1 - WHEEL.follow, dt / (1000 / 60));
      R.current += (Z.current - R.current) * k;
      if (Math.abs(Z.current - R.current) < 4e-4) R.current = Z.current;
      if (R.current !== prevR) {
        render(R.current);
        prevR = R.current;
      }
      const rounded = Math.round(R.current);
      if (rounded !== B.current) {
        const dir = Math.sign(rounded - B.current);
        B.current = rounded;
        activate(mod(rounded, N), dir);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => {
      measure();
      render(R.current);
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [activate, measure, render, N, reducedMotion]);

  // Tela única: sem rolagem da página enquanto a home está aberta.
  useEffect(() => {
    const id = window.setTimeout(() => setScrollLocked(true), 0);
    return () => {
      clearTimeout(id);
      setScrollLocked(false);
    };
  }, []);

  // Rolagem → gira o tambor (até 1,25 projeto à frente; encaixa em 140ms).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const push = (delta: number) => {
      if (locked.current) return;
      const n = Math.round(R.current);
      Z.current = clamp(n - WHEEL.maxAhead, n + WHEEL.maxAhead, Z.current + delta);
      clearTimeout(snapTimer.current);
      snapTimer.current = window.setTimeout(() => (Z.current = Math.round(Z.current)), WHEEL.snapDelay);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      let d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) d *= 16;
      push(clamp(-WHEEL.maxDelta, WHEEL.maxDelta, d) / WHEEL.pxPerProject);
    };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      const d = (touchY - y) * WHEEL.touchFactor;
      touchY = y;
      if (Math.abs(d) > 0) e.preventDefault();
      push(clamp(-WHEEL.maxDelta, WHEEL.maxDelta, d) / WHEEL.pxPerProject);
    };
    const onKey = (e: KeyboardEvent) => {
      if (locked.current) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea")) return;
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        Z.current = Math.round(Z.current) + 1;
      } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        Z.current = Math.round(Z.current) - 1;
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

  const fadeAlpha = useCallback(
    (key: "others" | "active", to: number, duration: number, ease: readonly number[], delay = 0) =>
      animate(alpha.current[key], to, {
        duration,
        ease: ease as [number, number, number, number],
        delay,
        onUpdate: (v) => {
          alpha.current[key] = v;
          render(R.current);
        },
      }),
    [render]
  );

  // Entrada da home (depois do loading ou vindo de outra página).
  useEffect(() => {
    if (!ready || entered.current) return;
    entered.current = true;
    const d = ENTRANCE.bioDelay + WHEEL.introDelay;
    const frame = frameEls.current.filter(Boolean) as HTMLElement[];
    if (reducedMotion) {
      [nameInner.current, ...frame, wheel.current].forEach((el) => el && (el.style.opacity = "1"));
      if (nameInner.current) nameInner.current.style.transform = "none";
      return;
    }
    if (nameInner.current)
      animate(nameInner.current, { y: ["105%", "0%"] }, { duration: ENTRANCE.duration, ease: EASE.power3Out });
    frame.forEach((el, i) =>
      animate(
        el,
        { opacity: [0, 1] },
        { duration: ENTRANCE.frameFade, ease: EASE.power1Out, delay: ENTRANCE.bioDelay + i * ENTRANCE.frameStagger }
      )
    );
    if (wheel.current)
      animate(wheel.current, { opacity: [0, 1] }, { duration: WHEEL.introFade, ease: EASE.power1Out, delay: d });
    const index = active.current;
    (shots.current[index] ?? []).forEach(
      (s, i) =>
        s &&
        animate(
          s,
          { clipPath: [CLIP_FROM_TOP, CLIP_OPEN] },
          { duration: WHEEL.shotsIn, ease: EASE.power3Out, delay: d + i * WHEEL.shotsStagger }
        )
    );
    const caption = captions.current[index];
    if (caption)
      animate(caption, { y: ["-105%", "0%"] }, { duration: WHEEL.catIn, ease: EASE.power3Out, delay: d + WHEEL.introCatDelay });
  }, [ready, reducedMotion]);

  // Volta de um projeto: a home reaparece em volta da foto que encolhe.
  useEffect(() => {
    if (!initial.returning) return;
    const index = active.current;
    if (returnPhase === "again") {
      const frame = [nameInner.current?.parentElement, ...frameEls.current].filter(Boolean) as HTMLElement[];
      if (nameInner.current) nameInner.current.style.transform = "none";
      frame.forEach((el) => animate(el, { opacity: [0, 1] }, { duration: WHEEL.introFade, ease: EASE.power1Out }));
      if (wheel.current) wheel.current.style.opacity = "1";
      fadeAlpha("others", 1, WHEEL.introFade, EASE.power1Out);
      const center = mod(Math.round(R.current), M);
      const inner = slotInner.current[center];
      alpha.current.active = 1;
      render(R.current);
      if (inner) animate(inner, { y: ["105%", "0%"] }, { duration: PROJECT.titleIn * 0.8, ease: EASE.power2Out });
      (shots.current[index] ?? []).slice(1).forEach(
        (s, i) =>
          s &&
          animate(
            s,
            { clipPath: [CLIP_FROM_TOP, CLIP_OPEN] },
            { duration: WHEEL.shotsIn, ease: EASE.power3Out, delay: 0.1 + i * WHEEL.shotsStagger }
          )
      );
      const caption = captions.current[index];
      if (caption) animate(caption, { y: ["-105%", "0%"] }, { duration: WHEEL.catIn, ease: EASE.power3Out });
    }
    if (returnPhase === "done") {
      const first = shots.current[index]?.[0];
      if (first) first.style.visibility = "";
      locked.current = false;
      render(R.current);
    }
  }, [returnPhase, initial.returning, fadeAlpha, render, M]);

  // Abrir projeto: tudo some (0,9s), o nome desce (0,5s) e a foto expande.
  const open = useCallback(
    (index: number) => {
      if (locked.current) return;
      const project = pt[index];
      const first = shots.current[index]?.[0];
      if (!project || !first) return;
      locked.current = true;
      clearTimeout(snapTimer.current);
      Z.current = R.current = Math.round(R.current);
      render(R.current);
      const href = `/projetos/${project.slug}`;
      if (reducedMotion) {
        openProject({ href, slug: project.slug, from: first, src: project.shots[0].src, alt: project.shots[0].alt });
        return;
      }
      const fade = [
        nameInner.current?.parentElement,
        ...frameEls.current,
        ...(shots.current[index] ?? []).slice(1),
        captions.current[index]?.parentElement,
      ].filter(Boolean) as HTMLElement[];
      fade.forEach((el) => animate(el, { opacity: 0 }, { duration: PROJECT.fadeOut, ease: EASE.sineInOut }));
      fadeAlpha("others", 0, PROJECT.fadeOut, EASE.sineInOut);
      const inner = slotInner.current[mod(Math.round(R.current), M)];
      if (inner)
        animate(inner, { y: "105%" }, { duration: PROJECT.nameOut, ease: EASE.power2In, delay: PROJECT.nameAt });
      window.setTimeout(
        () => openProject({ href, slug: project.slug, from: first, src: project.shots[0].src, alt: project.shots[0].alt }),
        PROJECT.expandAt * 1000
      );
    },
    [pt, render, reducedMotion, openProject, fadeAlpha, M]
  );

  function onSlotClick(e: MouseEvent<HTMLAnchorElement>, slot: number) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (locked.current) return;
    let a = mod(slot - R.current, M);
    if (a >= M / 2) a -= M;
    if (Math.abs(a) < 0.5) open(slot % N);
    else Z.current = Math.round(R.current + a);
  }

  const hiddenFrame = { opacity: 0 };

  return (
    <div ref={root} className="home fixed inset-0 overflow-hidden bg-paper text-ink" style={{ touchAction: "none" }}>
      {/* Topo: nome (1), navegação (6–8) e bio (10–12). */}
      <header className="site-grid items-start gap-y-4 pt-6 md:pt-10 xl:pt-12">
        <p className="col-span-2 text-20 font-medium md:col-span-2 xl:col-span-5">
          <span className="inline-block overflow-hidden align-top">
            <span ref={nameInner} data-motion className="inline-block" style={{ transform: "translateY(105%)" }}>
              Pedro Braga
            </span>
          </span>
        </p>
        <nav
          aria-label="Principal"
          ref={(el) => {
            frameEls.current[0] = el;
          }}
          data-motion
          style={hiddenFrame}
          className="col-span-2 grid grid-cols-2 gap-x-4 text-16 md:col-span-3 md:col-start-3 md:grid-cols-3 md:gap-x-[var(--grid-gutter)] xl:col-start-6"
        >
          <a
            href={whatsappHref(lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline focus-ring hidden w-fit md:inline"
          >
            {t.contact}
          </a>
          <a
            href="/sobre-mim"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              navigate("/sobre-mim");
            }}
            className="link-underline focus-ring w-fit whitespace-nowrap"
          >
            {t.about}
          </a>
          <LangSwitch className="justify-self-start" />
        </nav>
        <h1
          ref={(el) => {
            frameEls.current[1] = el;
          }}
          data-motion
          style={hiddenFrame}
          className="col-span-full max-w-[420px] text-pretty text-14 md:col-span-3 md:col-start-6 xl:col-span-3 xl:col-start-10"
        >
          {t.bioBefore}
          <a href="https://portal.fmu.br/" target="_blank" rel="noopener noreferrer" className="link-underline link-underline-static focus-ring">
            FMU – FIAM FAAM
          </a>
          {t.bioAfter}
        </h1>
      </header>

      {/* Eixo: contador (coluna 1), roda (centro) e faixa de fotos. */}
      <div
        ref={(el) => {
          frameEls.current[2] = el;
        }}
        data-motion
        style={hiddenFrame}
        className="home-counter site-grid pointer-events-none absolute inset-x-0"
      >
        <span ref={counter} className="col-span-1 text-14 text-muted" />
      </div>

      <div
        ref={wheel}
        data-motion
        className="home-wheel absolute left-1/2 h-0 w-0 text-[14px] uppercase tracking-[0.06em] xl:text-[15px]"
        style={{ opacity: initial.returning ? 1 : 0, transformStyle: "preserve-3d" }}
      >
        <ol aria-label={t.projects}>
          {Array.from({ length: M }, (_, i) => {
            const project = projects[i % N];
            const clone = i >= N;
            return (
              <li key={i} aria-hidden={clone || undefined}>
                <a
                  ref={(el) => {
                    slots.current[i] = el;
                  }}
                  href={`/projetos/${project.slug}`}
                  onClick={(e) => onSlotClick(e, i)}
                  tabIndex={clone ? -1 : 0}
                  aria-label={`${t.viewProject}: ${project.name}`}
                  className="focus-ring absolute left-0 top-0 block overflow-hidden whitespace-nowrap py-[0.2em] opacity-0"
                >
                  <span
                    ref={(el) => {
                      slotInner.current[i] = el;
                    }}
                    className="inline-block"
                  >
                    {project.name}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="home-shots absolute right-0">
        {projects.map((project, g) => (
          <div
            key={project.slug}
            ref={(el) => {
              groups.current[g] = el;
            }}
            className="absolute left-0 top-0"
            style={{ opacity: g === initial.index ? 1 : 0, zIndex: g === initial.index ? 2 : 1 }}
          >
            <div className="flex gap-[var(--shot-gap)]">
              {project.shots.map((shot, i) => {
                const { width, height } = getImageSize(shot.src);
                const first = i === 0;
                const isReturnShot = initial.returning && g === initial.index;
                const style = {
                  height: "var(--shot-h)",
                  aspectRatio: `${width}/${height}`,
                  clipPath: isReturnShot && first ? CLIP_OPEN : CLIP_FROM_TOP,
                  visibility: isReturnShot && first ? ("hidden" as const) : undefined,
                };
                const picture = (
                  <Picture src={shot.src} alt={first ? shot.alt : ""} sizes="(min-width: 768px) 28vw, 60vw" className="block h-full w-full" />
                );
                return first ? (
                  <a
                    key={shot.src}
                    href={`/projetos/${project.slug}`}
                    ref={(el) => {
                      (shots.current[g] ??= [])[i] = el;
                    }}
                    data-motion
                    data-first-shot={project.slug}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      if (g === active.current) open(g);
                    }}
                    tabIndex={-1}
                    className="relative block shrink-0 overflow-hidden"
                    style={style}
                  >
                    {picture}
                  </a>
                ) : (
                  <div
                    key={shot.src}
                    ref={(el) => {
                      (shots.current[g] ??= [])[i] = el;
                    }}
                    data-motion
                    className="relative shrink-0 overflow-hidden"
                    style={style}
                    aria-hidden="true"
                  >
                    {picture}
                  </div>
                );
              })}
            </div>
            <p className="mt-[10px] overflow-hidden text-14">
              <span
                ref={(el) => {
                  captions.current[g] = el;
                }}
                data-motion
                className="block"
                style={{ transform: "translateY(-105%)" }}
              >
                {project.caption}
              </span>
            </p>
          </div>
        ))}
      </div>

      {/* Rodapé: créditos (1–4) e contatos, um por coluna (9–12). */}
      <footer
        ref={(el) => {
          frameEls.current[3] = el;
        }}
        data-motion
        style={hiddenFrame}
        className="site-grid absolute inset-x-0 bottom-0 items-end gap-y-3 pb-6 text-12 md:pb-10 md:text-14"
      >
        <p className="col-span-full text-muted md:col-span-4">
          © 2026 Pedro Braga. {t.rights}
          <br />
          {t.role} — {t.city}
        </p>
        {contactLinks(lang).map((item, i) => (
          <a
            key={item.label}
            href={item.href}
            target={item.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className={`link-underline focus-ring col-span-1 w-fit ${CONTACT_COLUMNS[i]}`}
          >
            {item.label}
          </a>
        ))}
      </footer>
    </div>
  );
}
