"use client";

import { useSyncExternalStore } from "react";

// Estado da abertura ("loading") da primeira visita.
//
// Um script inline no <head> (INTRO_HEAD_SCRIPT) decide antes do primeiro
// paint se a abertura toca: só quando a aba começa pela Home, uma vez, e
// nunca com prefers-reduced-motion. Quem chega direto num projeto vê o
// projeto, e a abertura não toca depois. O script grava a decisão em
// <html data-intro="play|skip">, e o CSS esconde a camada quando é "skip"
// — sem piscar o site antes da abertura.
//
// As animações de entrada da página (títulos, fades, imagens) esperam a
// abertura terminar, para não acontecerem escondidas por baixo dela.

export const INTRO_SEEN_KEY = "pb:intro-seen";
const EVENT = "pb:intro-done";

export const INTRO_HEAD_SCRIPT = `(function(){var d=document.documentElement;try{var r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var k="${INTRO_SEEN_KEY}",i=/\\/(projetos|sobre-mim)(\\/|$)/.test(location.pathname);d.dataset.intro=(r||i||sessionStorage.getItem(k))?"skip":"play";if(i)sessionStorage.setItem(k,"1")}catch(e){d.dataset.intro="skip"}})();`;

function isDone() {
  return document.documentElement.dataset.intro !== "play";
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

/** Marca a abertura como encerrada e libera as animações da página. */
export function finishIntro() {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(EVENT));
}

/** true quando não há abertura tocando (ou quando ela já terminou). */
export function useIntroDone() {
  return useSyncExternalStore(subscribe, isDone, () => false);
}
