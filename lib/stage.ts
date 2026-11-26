"use client";

import { useSyncExternalStore } from "react";
import { useIntroDone } from "./intro";

// Estado global do "palco": se as entradas da página podem tocar agora e
// em que ponto está uma transição de projeto. Fora da árvore React para o
// provider de transição, a home e a página de projeto conversarem sem
// prop drilling.

export type ReturnPhase = "none" | "waiting" | "again" | "done";

type Stage = {
  /** Entradas da página seguram até virar false (ex.: abrindo projeto). */
  blocked: boolean;
  /** Projeto de onde se está voltando (fechar projeto → home). */
  returnSlug: string | null;
  returnPhase: ReturnPhase;
};

let state: Stage = { blocked: false, returnSlug: null, returnPhase: "none" };
const listeners = new Set<() => void>();

export function getStage() {
  return state;
}

export function setStage(patch: Partial<Stage>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStage<T>(select: (s: Stage) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select({ blocked: false, returnSlug: null, returnPhase: "none" })
  );
}

/** true quando a página pode tocar as entradas (sem loading nem transição segurando). */
export function useEntranceReady() {
  const introDone = useIntroDone();
  const blocked = useStage((s) => s.blocked);
  return introDone && !blocked;
}
