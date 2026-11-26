"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { RollText } from "@/components/RollText";
import { Lang, LANG_KEY, ui } from "./i18n-core";

const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({
  lang: "pt",
  setLang: () => {},
});

/**
 * Idioma escolhido pelo visitante. O HTML sai sempre em português (o
 * padrão do site); se a pessoa escolheu inglês antes, a troca acontece no
 * carregamento e fica guardada no navegador.
 */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("pt");

  useEffect(() => {
    try {
      if (localStorage.getItem(LANG_KEY) === "en") setLangState("en");
    } catch {
      // sem localStorage: fica no português
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // segue só nesta visita
    }
  }, []);

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function useUi() {
  return ui(useLang().lang);
}

/**
 * Escolhe entre duas árvores já renderizadas no servidor (uma em cada
 * idioma). Usado nas páginas de projeto: os componentes de servidor
 * recebem `lang` e o conteúdo traduzido, e aqui só se mostra o certo.
 */
export function Localized({ pt, en }: { pt: ReactNode; en: ReactNode }) {
  const { lang } = useLang();
  return <>{lang === "en" ? en : pt}</>;
}

/** "PT / EN" — o idioma atual em preto, o outro em cinza; hover que rola. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  const item = (value: Lang, label: string) => (
    <button
      type="button"
      onClick={() => setLang(value)}
      aria-pressed={lang === value}
      lang={value === "en" ? "en" : "pt-BR"}
      className={`roll-host focus-ring transition-colors duration-300 ${lang === value ? "text-current" : "text-muted hover:text-current"}`}
    >
      <RollText>{label}</RollText>
    </button>
  );
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${className}`} role="group" aria-label={ui(lang).language}>
      {item("pt", "PT")}
      <span className="text-muted" aria-hidden="true">
        /
      </span>
      {item("en", "EN")}
    </span>
  );
}
