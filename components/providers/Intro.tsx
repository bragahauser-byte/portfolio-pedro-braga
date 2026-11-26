"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { finishIntro, INTRO_SEEN_KEY } from "@/lib/intro";
import { EASE_EXPO_OUT } from "@/lib/motion";
import { setScrollLocked } from "./SmoothScroll";

type Phase = "idle" | "in" | "out" | "reveal" | "gone";

const WORDS = ["Arquitetura.", "Urbanismo.", "Interiores."];
// Cada palavra começa numa coluna do grid. Desktop: a primeira na coluna 5
// (a mesma coluna da tipografia do site inteiro), depois 8 e 11. Tablet:
// colunas 3, 5 e 7. Mobile: empilhadas sob o nome, na margem.
const WORD_COLUMNS = [
  "md:col-start-3 md:col-span-2 xl:col-start-5 xl:col-span-3",
  "md:col-start-5 md:col-span-2 xl:col-start-8 xl:col-span-3",
  "md:col-start-7 md:col-span-2 xl:col-start-11 xl:col-span-2",
];

const COUNT_DELAY = 250; // ms
const COUNT_DURATION = 2300; // ms
const HOLD = 350; // ms em 100% antes de sair
const OUT = 0.5; // s — o conteúdo desfoca e some
const REVEAL = 0.8; // s — o branco se abre para o site

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Abertura da primeira visita, na linguagem do site: fundo branco, texto
 * preto em PP Neue Montreal, tudo nas colunas do grid (sem fios). Um
 * contador de 00% a 100% no lugar do header, o nome à esquerda e as três
 * palavras subindo, cada uma na sua coluna; uma legenda curta no pé. No
 * fim o texto desfoca e o branco se abre para a página.
 *
 * Toca uma vez por aba (sessionStorage), nunca com prefers-reduced-motion,
 * e um clique ou tecla pula direto para o final.
 */
export function Intro() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const exiting = useRef(false);
  const timers = useRef<number[]>([]);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    setPhase("out");
    timers.current.push(
      window.setTimeout(() => {
        setPhase("reveal");
        setScrollLocked(false);
        finishIntro();
      }, OUT * 1000)
    );
  }, []);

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
    // O Lenis nasce num efeito irmão: trava no próximo tick, quando já existe.
    const all = timers.current;
    all.push(window.setTimeout(() => setScrollLocked(true), 0));

    let frame = 0;
    const start = performance.now() + COUNT_DELAY;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / COUNT_DURATION));
      setCount(Math.round(easeInOut(t) * 100));
      if (t < 1) frame = requestAnimationFrame(tick);
      else all.push(window.setTimeout(exit, HOLD));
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

  const visible = phase === "in";
  const leaving = phase === "out" || phase === "reveal";

  return (
    <motion.div
      id="pb-intro"
      aria-hidden="true"
      className="fixed inset-0 z-[500] flex flex-col bg-paper text-ink"
      initial={false}
      animate={{ opacity: phase === "reveal" ? 0 : 1 }}
      transition={{ duration: REVEAL, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={() => {
        if (phase === "reveal") setPhase("gone");
      }}
      style={{ pointerEvents: phase === "reveal" ? "none" : "auto" }}
    >
      <motion.div
        className="flex flex-1 flex-col"
        initial={false}
        animate={leaving ? { opacity: 0, filter: "blur(6px)" } : { opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: OUT, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Contador: mesma posição e corpo do "Pedro Braga" do header. */}
        <div className="site-grid py-4 md:py-6">
          <motion.p
            className="col-span-full text-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: visible || leaving ? 1 : 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {String(count).padStart(2, "0")}%
          </motion.p>
        </div>

        <div className="flex flex-1 items-center">
          <div className="site-grid gap-y-1 md:items-baseline">
            <motion.p
              className="col-span-full text-24 md:col-span-2 md:text-24 xl:col-span-4 xl:text-32"
              initial={{ opacity: 0, filter: "blur(10px)" }}
              animate={visible || leaving ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 1.1, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            >
              Pedro Braga.
            </motion.p>
            {WORDS.map((word, i) => (
              <p
                key={word}
                className={`col-span-full text-24 md:text-24 xl:text-32 ${WORD_COLUMNS[i]}`}
              >
                <span className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-top">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "110%" }}
                    animate={{ y: visible || leaving ? "0%" : "110%" }}
                    transition={{ duration: 0.9, delay: 0.75 + i * 0.28, ease: EASE_EXPO_OUT }}
                  >
                    {word}
                  </motion.span>
                </span>
              </p>
            ))}
          </div>
        </div>

        <div className="site-grid pb-6 md:pb-10">
          <motion.p
            className="col-span-full text-14 text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: visible || leaving ? 1 : 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Arquiteto e Urbanista
            <br />
            São Paulo, SP
          </motion.p>
        </div>
      </motion.div>
    </motion.div>
  );
}
