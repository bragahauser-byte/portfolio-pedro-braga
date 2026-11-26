"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { ReactNode, useRef } from "react";
import { useEntranceReady } from "@/lib/stage";
import { DURATION, EASE_EXPO_OUT, FADE_Y } from "@/lib/motion";

const TAGS = { div: motion.div, p: motion.p, span: motion.span, li: motion.li, dl: motion.dl } as const;

/**
 * Fade + y 8px ao entrar na tela (uma vez). `immediate`: no carregamento,
 * sem esperar a rolagem. Tudo espera a abertura da primeira visita
 * terminar. Reduced motion: só o fade.
 */
export function FadeIn({
  children,
  as = "div",
  className = "",
  delay = 0,
  immediate = false,
  y,
  duration,
}: {
  children: ReactNode;
  as?: keyof typeof TAGS;
  className?: string;
  delay?: number;
  immediate?: boolean;
  /** Deslocamento inicial (px). Padrão: FADE_Y. */
  y?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const introDone = useEntranceReady();
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const MotionTag = TAGS[as];
  const shown = introDone && (immediate || inView);
  const fromY = reducedMotion ? 0 : (y ?? FADE_Y);

  return (
    <MotionTag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- o ref serve a qualquer uma das tags
      ref={ref as any}
      data-motion
      className={className}
      initial={{ opacity: 0, y: fromY }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: fromY }}
      transition={{ duration: reducedMotion ? DURATION.reduced : (duration ?? DURATION.fade), ease: EASE_EXPO_OUT, delay }}
    >
      {children}
    </MotionTag>
  );
}
