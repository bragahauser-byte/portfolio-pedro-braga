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
import { EASE, PAGE, PROJECT } from "@/lib/motion";
import { normalizePathname, withBasePath } from "@/lib/paths";
import { setStage } from "@/lib/stage";
import { getLenis, scrollToTop } from "./SmoothScroll";

type OpenArgs = { href: string; slug: string; from: HTMLElement; src: string; alt: string };

const TransitionContext = createContext<{
  navigate: (href: string) => void;
  back: (fallbackHref: string) => void;
  openProject: (args: OpenArgs) => void;
  closeProject: (slug: string) => void;
}>({ navigate: () => {}, back: () => {}, openProject: () => {}, closeProject: () => {} });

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
 *   exata da capa na página do projeto, que já montou por baixo; o título
 *   do projeto entra 0,2s depois. No fim a cópia dá lugar à capa real.
 * - Fechar projeto ("Início"): volta ao topo (0,6s), o texto do topo sai,
 *   a cópia da capa encolhe em 1,6s até o lugar dela na faixa da home, e
 *   aos 0,95s a home reaparece em volta.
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
      clone.appendChild(low);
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
    img.src = withBasePath(src);
    img.alt = alt;
    img.decoding = "async";
    img.style.cssText = imgStyle;
    picture.appendChild(img);
    clone.appendChild(picture);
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
      const titleTimer = window.setTimeout(
        () => setStage({ blocked: false }),
        (PROJECT.titleAt - PROJECT.expandAt) * 1000
      );
      await fly(clone, fromRect, toRect, PROJECT.expand);
      clearTimeout(titleTimer);
      setStage({ blocked: false });
      delete html.dataset.pt;
      await frame();
      clone.remove();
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
      busy.current = true;

      if (window.scrollY > 2) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(0, { duration: PROJECT.scrollTop, easing: (t: number) => 1 - Math.pow(1 - t, 3) });
        else window.scrollTo({ top: 0, behavior: "smooth" });
        await wait(PROJECT.scrollTop * 1000 + 50);
      }

      html.dataset.pt = "closing";
      const fromRect = cover.getBoundingClientRect();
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
      await fly(clone, fromRect, toRect, PROJECT.close);
      clearTimeout(againTimer);
      setStage({ returnPhase: "done" });
      delete html.dataset.pt;
      await frame();
      clone.remove();
      setStage({ returnSlug: null, returnPhase: "none" });
      busy.current = false;
    },
    [reducedMotion, router]
  );

  return (
    <TransitionContext.Provider value={{ navigate, back, openProject, closeProject }}>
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
