"use client";

import { animate, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ComponentProps,
  createContext,
  MouseEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { imageSources } from "@/components/media/Picture";
import { EASE, GALLERY, PAGE, PROJECT } from "@/lib/motion";
import { normalizePathname, withBasePath } from "@/lib/paths";
import { setStage } from "@/lib/stage";
import { scrollToTop } from "./SmoothScroll";

type OpenArgs = { href: string; slug: string; from: HTMLElement; src: string; alt: string };

const TransitionContext = createContext<{
  navigate: (href: string) => void;
  back: (fallbackHref: string) => void;
  openProject: (args: OpenArgs) => void;
  closeProject: (slug: string) => void;
  closeAbout: () => void;
}>({ navigate: () => {}, back: () => {}, openProject: () => {}, closeProject: () => {}, closeAbout: () => {} });

export function usePageTransition() {
  return useContext(TransitionContext);
}
export const useProjectTransition = usePageTransition;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

/** Espera um elemento aparecer no DOM (a página nova montar). */
async function waitFor<T extends Element>(find: () => T | null, timeout = 2000): Promise<T | null> {
  const start = performance.now();
  for (;;) {
    const el = find();
    if (el) return el;
    if (performance.now() - start > timeout) return null;
    await frame();
  }
}

/**
 * Transições do site, com os tempos da referência (lib/motion.ts):
 *
 * - Troca de página comum: a página atual some num fade de 0,9s
 *   (sine.inOut) e a nova entra com as próprias animações.
 * - Abrir projeto (chamado pela home): uma cópia da primeira foto da faixa
 *   sai do lugar dela e expande, em 1,9s (power2.inOut), até a posição
 *   exata da capa na página do projeto, que já montou por baixo. Só depois
 *   que a foto assenta o texto do projeto entra, subindo num fade leve.
 * - Fechar projeto (×): se a capa está na tela, o texto do topo sai e a
 *   cópia da capa encolhe em 1,6s até o lugar dela na faixa da home, que
 *   reaparece em volta aos 0,95s. Se a pessoa está longe da capa (no fim
 *   da página), nada de rolar tudo de volta: a página some num fade suave
 *   e a home entra normalmente.
 * - Fechar o Sobre mim: o conteúdo some e o painel preto desce (1,2s,
 *   power3.inOut), revelando a home — o caminho inverso da entrada.
 *
 * Com prefers-reduced-motion, tudo vira troca direta.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = normalizePathname(usePathname());
  const reducedMotion = useReducedMotion();
  const page = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const lastPathname = useRef(pathname);

  // Rota nova montou: página visível de novo, no topo.
  useEffect(() => {
    if (pathname === lastPathname.current) return;
    lastPathname.current = pathname;
    const html = document.documentElement;
    if (html.dataset.pt === "leaving") {
      scrollToTop();
      if (page.current) page.current.style.opacity = "1";
      delete html.dataset.pt;
      busy.current = false;
    }
  }, [pathname]);

  /** Cópia da imagem numa camada fixa, posicionada no retângulo `rect`. */
  function makeClone(src: string, alt: string, rect: DOMRect, lowSrc?: string) {
    // `inner` leva o zoom de repouso da foto na home (GALLERY.rest), que se
    // desfaz durante o voo: a foto não salta ao sair nem ao pousar.
    const inner = document.createElement("div");
    inner.style.cssText = "position:absolute;inset:0;will-change:transform";
    const clone = document.createElement("div");
    Object.assign(clone.style, {
      position: "absolute",
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      overflow: "hidden",
      transformOrigin: "0 0",
      willChange: "transform",
    });
    const imgStyle = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block";
    if (lowSrc) {
      const low = document.createElement("img");
      low.src = lowSrc;
      low.alt = "";
      low.style.cssText = imgStyle;
      inner.appendChild(low);
    }
    const sources = imageSources(src);
    const picture = document.createElement("picture");
    if (sources) {
      for (const [type, srcset] of [["image/avif", sources.avif], ["image/webp", sources.webp]] as const) {
        const source = document.createElement("source");
        source.type = type;
        source.srcset = srcset;
        source.sizes = "100vw";
        picture.appendChild(source);
      }
    }
    const img = document.createElement("img");
    img.alt = alt;
    img.decoding = "async";
    img.style.cssText = imgStyle;
    // A versão em alta entra num fade curto por cima da leve — sem "pulo".
    if (lowSrc) {
      img.style.opacity = "0";
      img.style.transition = "opacity 0.35s ease-out";
      img.addEventListener("load", () => (img.style.opacity = "1"), { once: true });
    }
    img.src = withBasePath(src);
    picture.appendChild(img);
    inner.appendChild(picture);
    clone.appendChild(inner);
    layer.current?.appendChild(clone);
    return clone;
  }

  /** Move a cópia de `from` para `to` (só transform: nítido e leve). */
  function fly(clone: HTMLDivElement, from: DOMRect, to: DOMRect, duration: number) {
    // A cópia fica no tamanho do maior retângulo e encolhe por scale —
    // assim a imagem nunca é ampliada (sempre nítida).
    const big = to.width >= from.width ? to : from;
    Object.assign(clone.style, {
      left: `${big.left}px`,
      top: `${big.top}px`,
      width: `${big.width}px`,
      height: `${big.height}px`,
    });
    const state = (r: DOMRect) => ({ x: r.left - big.left, y: r.top - big.top, scale: r.width / big.width });
    const a = state(from);
    const b = state(to);
    return animate(
      clone,
      { x: [a.x, b.x], y: [a.y, b.y], scale: [a.scale, b.scale] },
      { duration, ease: EASE.power2InOut }
    );
  }

  const navigate = useCallback(
    (href: string) => {
      const path = normalizePathname(href.split("#")[0] || "/");
      if (path === pathname || busy.current) return;
      if (reducedMotion || !page.current) {
        router.push(href);
        return;
      }
      busy.current = true;
      document.documentElement.dataset.pt = "leaving";
      animate(page.current, { opacity: 0 }, { duration: PAGE.fadeOut, ease: EASE.sineInOut }).then(() =>
        router.push(href)
      );
    },
    [pathname, reducedMotion, router]
  );

  const back = useCallback((fallbackHref: string) => navigate(fallbackHref), [navigate]);

  const openProject = useCallback(
    async ({ href, from, src, alt }: OpenArgs) => {
      if (busy.current) return;
      if (reducedMotion) {
        router.push(href);
        return;
      }
      busy.current = true;
      const html = document.documentElement;
      const fromRect = from.getBoundingClientRect();
      const low = from.querySelector("img")?.currentSrc;
      const clone = makeClone(src, alt, fromRect, low);
      (clone.firstElementChild as HTMLElement).style.transform = `scale(${GALLERY.rest})`;
      from.style.visibility = "hidden";
      setStage({ blocked: true });
      html.dataset.pt = "opening";
      router.push(href);

      const cover = await waitFor(() => document.querySelector<HTMLElement>("[data-cover]"));
      if (!cover) {
        clone.remove();
        delete html.dataset.pt;
        setStage({ blocked: false });
        busy.current = false;
        return;
      }
      scrollToTop();
      await frame();
      const toRect = cover.getBoundingClientRect();
      const coverImg = cover.querySelector("img");
      const decoded = coverImg?.decode ? coverImg.decode().catch(() => {}) : Promise.resolve();
      animate(clone.firstElementChild!, { scale: [GALLERY.rest, 1] }, { duration: PROJECT.expand, ease: EASE.power2InOut });
      await fly(clone, fromRect, toRect, PROJECT.expand);
      // A foto assentou: a capa real (já decodificada) aparece por baixo da
      // cópia, a cópia sai no quadro seguinte e só então o texto entra.
      await Promise.race([decoded, wait(600)]);
      delete html.dataset.pt;
      await frame();
      await frame();
      clone.remove();
      await frame();
      setStage({ blocked: false });
      busy.current = false;
    },
    [reducedMotion, router]
  );

  const closeProject = useCallback(
    async (slug: string) => {
      if (busy.current) return;
      const html = document.documentElement;
      const cover = document.querySelector<HTMLElement>("[data-cover]");
      if (reducedMotion || !cover) {
        router.push("/");
        return;
      }
      // Longe da capa (ex.: no fim da página): fade suave, sem rolar tudo.
      const fromRect = cover.getBoundingClientRect();
      const visible = fromRect.bottom > 120 && fromRect.top < window.innerHeight - 120;
      if (!visible) {
        navigate("/");
        return;
      }
      busy.current = true;

      html.dataset.pt = "closing";
      const coverImg = cover.querySelector("img");
      const clone = makeClone(
        coverImg?.getAttribute("src") ?? "",
        coverImg?.alt ?? "",
        fromRect,
        coverImg?.currentSrc
      );
      // A cópia usa a imagem já carregada da capa — sem trocar de arquivo.
      clone.querySelector("picture")?.remove();
      await wait(PROJECT.backOut * 1000 * 0.6);
      cover.style.visibility = "hidden";
      setStage({ returnSlug: slug, returnPhase: "waiting", blocked: false });
      router.push("/");

      const shot = await waitFor(() => document.querySelector<HTMLElement>(`[data-first-shot="${slug}"]`));
      if (!shot) {
        clone.remove();
        delete html.dataset.pt;
        setStage({ returnSlug: null, returnPhase: "none" });
        busy.current = false;
        return;
      }
      await frame();
      await frame();
      const toRect = shot.getBoundingClientRect();
      const againTimer = window.setTimeout(() => setStage({ returnPhase: "again" }), PROJECT.againAt * 1000);
      animate(clone.firstElementChild!, { scale: [1, GALLERY.rest] }, { duration: PROJECT.close, ease: EASE.power2InOut });
      await fly(clone, fromRect, toRect, PROJECT.close);
      clearTimeout(againTimer);
      setStage({ returnPhase: "done" });
      delete html.dataset.pt;
      await frame();
      clone.remove();
      setStage({ returnSlug: null, returnPhase: "none" });
      busy.current = false;
    },
    [reducedMotion, router, navigate]
  );

  const closeAbout = useCallback(async () => {
    if (busy.current) return;
    if (reducedMotion || !layer.current) {
      router.push("/");
      return;
    }
    busy.current = true;
    // Painel preto por cima de tudo (igual ao fundo do Sobre mim); a home
    // monta por baixo e o painel desce, revelando-a de cima para baixo.
    const panel = document.createElement("div");
    Object.assign(panel.style, { position: "absolute", inset: "0", background: "#000", clipPath: "inset(0% 0% 0% 0%)" });
    layer.current.appendChild(panel);
    setStage({ blocked: true });
    router.push("/");
    await waitFor(() => document.querySelector("[data-home-name]"));
    await frame();
    const reveal = animate(panel, { clipPath: ["inset(0% 0% 0% 0%)", "inset(100% 0% 0% 0%)"] }, { duration: PAGE.cover, ease: EASE.power3InOut });
    await wait(PAGE.cover * 450);
    setStage({ blocked: false });
    await reveal;
    panel.remove();
    busy.current = false;
  }, [reducedMotion, router]);

  return (
    <TransitionContext.Provider value={{ navigate, back, openProject, closeProject, closeAbout }}>
      <div ref={page} data-page>
        {children}
      </div>
      <div ref={layer} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[450]" />
    </TransitionContext.Provider>
  );
}

/**
 * Link interno que passa pela transição. Cliques com modificador (nova
 * aba) e links externos seguem o comportamento normal do navegador.
 */
export function TransitionLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const { navigate } = usePageTransition();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (rest.target === "_blank") return;
    e.preventDefault();
    navigate(href);
  }

  return <Link href={href} onClick={handleClick} {...rest} />;
}
