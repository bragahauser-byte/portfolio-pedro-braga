"use client";

import { animate, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useUi } from "@/lib/i18n";
import { finishIntro, INTRO_SEEN_KEY } from "@/lib/intro";
import { EASE, EASE_EXPO_OUT, LOADER } from "@/lib/motion";
import { setScrollLocked } from "./SmoothScroll";

type Phase = "idle" | "in" | "out" | "fly" | "gone";

// Cada palavra começa numa coluna do grid. Desktop: a primeira na coluna 5
// (a coluna da tipografia do site), depois 8 e 11. Tablet: 3, 5 e 7.
// Mobile: empilhadas sob o nome, na margem.
const WORD_COLUMNS = [
  "md:col-start-3 md:col-span-2 xl:col-start-5 xl:col-span-3",
  "md:col-start-5 md:col-span-2 xl:col-start-8 xl:col-span-3",
  "md:col-start-7 md:col-span-2 xl:col-start-11 xl:col-span-2",
];

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Loading da primeira visita, com os tempos da referência
 * (guidopardini.com: ~3,8s de conteúdo + ~1,1s de passagem):
 *
 * 1. Fundo branco, texto preto em PP Neue Montreal, tudo nas colunas: o
 *    contador de 00% a 100%, o nome à esquerda e as três palavras subindo,
 *    cada uma na sua coluna; uma legenda curta no pé.
 * 2. O resto do texto some e o "Pedro Braga" sobe e encolhe até a posição
 *    exata do nome no topo da home, onde fica; o branco se abre e a home
 *    entra em volta dele. Fora da home, o loading só some num fade.
 *
 * Toca uma vez por aba, nunca com prefers-reduced-motion, e um clique ou
 * tecla pula direto para a abertura.
 */
export function Intro() {
  const t = useUi();
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const exiting = useRef(false);
  const timers = useRef<number[]>([]);
  const overlay = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const dot = useRef<HTMLSpanElement>(null);

  const done = useCallback(() => {
    setPhase("gone");
    setScrollLocked(false);
    finishIntro();
  }, []);

  // O nome do loading voa até o nome da home; sem home, só um fade.
  const handOff = useCallback(async () => {
    const el = overlay.current;
    const from = name.current;
    const target = document.querySelector<HTMLElement>("[data-home-name]");
    if (!el || !from || !target) {
      if (el) await animate(el, { opacity: 0 }, { duration: 0.6, ease: EASE.power2Out });
      done();
      return;
    }
    setPhase("fly");
    // O alvo está escondido (translateY 105%) esperando a entrada: mede a
    // posição final dele, sem o deslocamento.
    const prev = target.style.transform;
    target.style.transform = "none";
    const to = target.getBoundingClientRect();
    target.style.transform = prev;
    const a = from.getBoundingClientRect();
    const scale = parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(from).fontSize);
    if (dot.current) animate(dot.current, { opacity: 0 }, { duration: 0.3, ease: EASE.power2Out });
    await animate(
      from,
      { x: to.left - a.left, y: to.top - a.top, scale },
      { duration: LOADER.disk, ease: EASE.power3InOut }
    );
    // Troca invisível: o nome da home aparece no mesmo lugar e o branco sai.
    target.style.transform = "none";
    document.documentElement.dataset.introName = "1";
    finishIntro();
    setScrollLocked(false);
    from.style.opacity = "0";
    await animate(el, { opacity: 0 }, { duration: 0.4, ease: EASE.power1Out });
    setPhase("gone");
  }, [done]);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    setPhase("out");
    timers.current.push(window.setTimeout(handOff, LOADER.textOut * 1000));
  }, [handOff]);

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") {
      setPhase("gone");
      return;
    }
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // aba privada sem sessionStorage: a abertura só toca de novo no reload
    }
    window.scrollTo(0, 0);
    setPhase("in");
    const all = timers.current;
    // O Lenis nasce num efeito irmão: trava no próximo tick, quando já existe.
    all.push(window.setTimeout(() => setScrollLocked(true), 0));

    let frame = 0;
    const start = performance.now() + LOADER.countDelay * 1000;
    const tick = (now: number) => {
      const p = clamp01((now - start) / (LOADER.count * 1000));
      setCount(Math.round(easeInOutCubic(p) * 100));
      if (p < 1) frame = requestAnimationFrame(tick);
      else all.push(window.setTimeout(exit, LOADER.hold * 1000));
    };
    frame = requestAnimationFrame(tick);

    window.addEventListener("pointerdown", exit);
    window.addEventListener("keydown", exit);
    return () => {
      cancelAnimationFrame(frame);
      all.forEach(clearTimeout);
      window.removeEventListener("pointerdown", exit);
      window.removeEventListener("keydown", exit);
    };
  }, [exit]);

  if (phase === "gone") return null;

  const shown = phase !== "idle";
  const textOut = phase === "out" || phase === "fly";

  return (
    <div
      ref={overlay}
      id="pb-intro"
      aria-hidden="true"
      className="fixed inset-0 z-[500] flex flex-col bg-paper text-ink"
      style={{ pointerEvents: phase === "fly" ? "none" : "auto" }}
    >
      <div className="flex flex-1 flex-col">
        {/* Contador no topo, na margem. */}
        <div className="site-grid pt-6 md:pt-10 xl:pt-12">
          <motion.p
            className="col-span-full text-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: shown && !textOut ? 1 : 0, filter: textOut ? "blur(6px)" : "blur(0px)" }}
            transition={textOut ? { duration: LOADER.textOut } : { duration: 0.6, delay: 0.2 }}
          >
            {String(count).padStart(2, "0")}%
          </motion.p>
        </div>

        <div className="flex flex-1 items-center">
          <div className="site-grid gap-y-1 md:items-baseline">
            <motion.p
              className="col-span-full text-24 font-medium md:col-span-2 xl:col-span-4 xl:text-32"
              initial={{ opacity: 0, filter: "blur(10px)" }}
              animate={shown ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 1.1, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <span ref={name} className="inline-block origin-top-left whitespace-nowrap">
                Pedro Braga<span ref={dot}>.</span>
              </span>
            </motion.p>
            {t.loaderWords.map((word, i) => (
              <motion.p
                key={i}
                className={`col-span-full text-24 xl:text-32 ${WORD_COLUMNS[i]}`}
                initial={false}
                animate={{ opacity: textOut ? 0 : 1, filter: textOut ? "blur(6px)" : "blur(0px)" }}
                transition={{ duration: LOADER.textOut }}
              >
                <span className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-top">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "110%" }}
                    animate={{ y: shown ? "0%" : "110%" }}
                    transition={{ duration: 0.9, delay: 0.75 + i * 0.28, ease: EASE_EXPO_OUT }}
                  >
                    {word}
                  </motion.span>
                </span>
              </motion.p>
            ))}
          </div>
        </div>

        <div className="site-grid pb-6 md:pb-10">
          <motion.p
            className="col-span-full text-14 text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: shown && !textOut ? 1 : 0 }}
            transition={textOut ? { duration: LOADER.textOut } : { duration: 0.8, delay: 0.5 }}
          >
            {t.role}
            <br />
            {t.city}
          </motion.p>
        </div>
      </div>
    </div>
  );
}
