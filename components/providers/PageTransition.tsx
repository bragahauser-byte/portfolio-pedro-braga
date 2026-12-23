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
import { scrollToTop } from "./SmoothScroll";

type OpenArgs = { href: string; slug: string; from: HTMLElement; src: string };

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

type Box = { left: number; top: number; width: number; height: number };
/** Moldura na tela + a foto inteira (o object-fit: cover) atrás dela. */
type Pose = { box: Box; photo: Box };
type Clone = { box: HTMLDivElement; photo: HTMLDivElement };

function poseOf(frameEl: HTMLElement, img: HTMLImageElement): Pose {
  const r = frameEl.getBoundingClientRect();
  const box = { left: r.left, top: r.top, width: r.width, height: r.height };
  const nw = Number(img.getAttribute("width")) || img.naturalWidth || r.width;
  const nh = Number(img.getAttribute("height")) || img.naturalHeight || r.height;
  const k = Math.max(r.width / nw, r.height / nh);
  const width = nw * k;
  const height = nh * k;
  const [fx, fy] = getComputedStyle(img).objectPosition.split(" ").map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
  return { box, photo: { left: r.left + (r.width - width) * fx, top: r.top + (r.height - height) * (fy ?? 0.5), width, height } };
}

/**
 * Voo único: a moldura e a foto inteira vão, juntas e pela mesma curva, do
 * retângulo medido na saída ao medido na chegada. A foto só cresce (ou só
 * encolhe) do começo ao fim, sem segundo zoom nem ajuste depois de pousar.
 */
function place({ box, photo }: Clone, a: Pose, b: Pose, t: number) {
  const mix = (x: number, y: number) => x + (y - x) * t;
  const max = a.photo.width >= b.photo.width ? a.photo : b.photo;
  photo.style.width = `${max.width}px`;
  photo.style.height = `${max.height}px`;
  const left = mix(a.box.left, b.box.left);
  const top = mix(a.box.top, b.box.top);
  box.style.width = `${mix(a.box.width, b.box.width)}px`;
  box.style.height = `${mix(a.box.height, b.box.height)}px`;
  box.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  const x = mix(a.photo.left, b.photo.left) - left;
  const y = mix(a.photo.top, b.photo.top) - top;
  photo.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${mix(a.photo.width, b.photo.width) / max.width})`;
}

function fly(clone: Clone, a: Pose, b: Pose, duration: number) {
  place(clone, a, b, 0);
  return animate(0, 1, { duration, ease: EASE.power2InOut, onUpdate: (t) => place(clone, a, b, t) });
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

  /**
   * Cópia da foto numa camada fixa: uma moldura (recorta) com a foto INTEIRA
   * dentro. Usa o arquivo que já está decodificado na tela; a versão em alta,
   * se pedida, entra num fade curto por cima, sem mudar de tamanho.
   */
  function makeClone(img: HTMLImageElement, highSrc?: string): Clone {
    const box = document.createElement("div");
    box.style.cssText = "position:absolute;left:0;top:0;overflow:hidden;will-change:transform,width,height";
    const photo = document.createElement("div");
    photo.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform";
    const imgStyle = "position:absolute;inset:0;width:100%;height:100%;display:block";
    const low = document.createElement("img");
    low.src = img.currentSrc || img.src;
    low.alt = "";
    low.style.cssText = imgStyle;
    photo.appendChild(low);
    const sources = highSrc ? imageSources(highSrc) : null;
    if (highSrc && sources) {
      const picture = document.createElement("picture");
      for (const [type, srcset] of [["image/avif", sources.avif], ["image/webp", sources.webp]] as const) {
        const source = document.createElement("source");
        source.type = type;
        source.srcset = srcset;
        source.sizes = "100vw";
        picture.appendChild(source);
      }
      const high = document.createElement("img");
      high.alt = "";
      high.decoding = "async";
      high.style.cssText = `${imgStyle};opacity:0;transition:opacity 0.35s ease-out`;
      high.addEventListener("load", () => (high.style.opacity = "1"), { once: true });
      high.src = withBasePath(highSrc);
      picture.appendChild(high);
      photo.appendChild(picture);
    }
    box.appendChild(photo);
    layer.current?.appendChild(box);
    return { box, photo };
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
    async ({ href, from, src }: OpenArgs) => {
      const img = from.querySelector("img");
      if (busy.current || !img) return;
      if (reducedMotion) {
        router.push(href);
        return;
      }
      busy.current = true;
      const html = document.documentElement;
      const start = poseOf(from, img);
      const clone = makeClone(img, src);
      place(clone, start, start, 0);
      from.style.visibility = "hidden";
      setStage({ blocked: true });
      html.dataset.pt = "opening";
      router.push(href);

      const cover = await waitFor(() => document.querySelector<HTMLElement>("[data-cover]"));
      const coverImg = cover?.querySelector("img");
      if (!cover || !coverImg) {
        clone.box.remove();
        delete html.dataset.pt;
        setStage({ blocked: false });
        busy.current = false;
        return;
      }
      scrollToTop();
      await frame();
      const decoded = coverImg.decode ? coverImg.decode().catch(() => {}) : Promise.resolve();
      await fly(clone, start, poseOf(cover, coverImg), PROJECT.expand);
      // A foto assentou: a capa real (já decodificada) aparece por baixo da
      // cópia, a cópia sai no quadro seguinte e só então o texto entra.
      await Promise.race([decoded, wait(600)]);
      delete html.dataset.pt;
      await frame();
      await frame();
      clone.box.remove();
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
      const coverImg = cover?.querySelector("img");
      if (reducedMotion || !cover || !coverImg) {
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
      // A cópia usa a imagem já carregada da capa, sem trocar de arquivo.
      const start = poseOf(cover, coverImg);
      const clone = makeClone(coverImg);
      place(clone, start, start, 0);
      await wait(PROJECT.backOut * 1000 * 0.6);
      cover.style.visibility = "hidden";
      setStage({ returnSlug: slug, returnPhase: "waiting", blocked: false });
      router.push("/");

      const shot = await waitFor(() => document.querySelector<HTMLElement>(`[data-first-shot="${slug}"]`));
      const shotImg = shot?.querySelector("img");
      if (!shot || !shotImg) {
        clone.box.remove();
        delete html.dataset.pt;
        setStage({ returnSlug: null, returnPhase: "none" });
        busy.current = false;
        return;
      }
      await frame();
      await frame();
      const decoded = shotImg.decode ? shotImg.decode().catch(() => {}) : Promise.resolve();
      const againTimer = window.setTimeout(() => setStage({ returnPhase: "again" }), PROJECT.againAt * 1000);
      await fly(clone, start, poseOf(shot, shotImg), PROJECT.close);
      clearTimeout(againTimer);
      // O cartão só assume com a foto pronta; a cópia sai no quadro seguinte.
      await Promise.race([decoded, wait(600)]);
      setStage({ returnPhase: "done" });
      delete html.dataset.pt;
      await frame();
      await frame();
      clone.box.remove();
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
