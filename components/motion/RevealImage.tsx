"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { OpenImage } from "@/components/gallery/ProjectGallery";
import { Picture, getImageSize } from "@/components/media/Picture";
import { useEntranceReady } from "@/lib/stage";
import { DURATION, EASE_SOFT } from "@/lib/motion";

/**
 * Foto/render com entrada leve: a imagem surge do fundo da página (branco)
 * num fade lento de opacidade, sem máscara, sem zoom e sem deslocamento —
 * nada "pula". O fade só começa quando a imagem já está carregada e
 * entrando na tela, então nunca aparece pela metade.
 *
 * A imagem fica sempre na escala 1:1 (sem transform), para o navegador
 * desenhar os pixels da variante na nitidez máxima.
 *
 * - Sem `aspect`, usa a proporção natural do arquivo: nada é cortado.
 * - Dentro de um projeto, clicar abre o visualizador (components/gallery).
 * - `priority` (capa): carrega antes de tudo e entra assim que a abertura
 *   termina, sem esperar a rolagem.
 */
export function RevealImage({
  src,
  alt,
  sizes,
  aspect,
  focal,
  priority = false,
  cover = false,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  /**
   * Recorte só na exibição (retratos e composições verticais); o arquivo
   * não muda e o visualizador mostra a imagem inteira. Desenho técnico e
   * modelo 3D nunca passam por aqui.
   */
  aspect?: string;
  focal?: string;
  priority?: boolean;
  /** Capa do projeto: o alvo da foto que expande ao abrir o projeto. */
  cover?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotion();
  const introDone = useEntranceReady();
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [loaded, setLoaded] = useState(false);
  const onLoad = useCallback(() => setLoaded(true), []);
  const { width, height } = getImageSize(src);

  // Imagem que já veio do cache termina de carregar antes da hidratação.
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth > 0) setLoaded(true);
  }, []);

  // A capa nunca espera: ela é o pouso da foto que expande ao abrir o
  // projeto, então já está pintada (e decodificada) por baixo da cópia.
  const shown = cover || (loaded && introDone && (priority || inView));

  return (
    <div
      ref={ref}
      data-cover={cover ? "" : undefined}
      className={`relative overflow-hidden ${className}`}
      style={{ aspectRatio: aspect ?? `${width}/${height}` }}
    >
      <motion.div
        data-motion
        className="absolute inset-0"
        initial={cover ? false : { opacity: 0 }}
        animate={{ opacity: shown ? 1 : 0 }}
        transition={{ duration: reducedMotion ? DURATION.reduced : DURATION.image, ease: EASE_SOFT }}
      >
        <Picture
          src={src}
          alt={alt}
          sizes={sizes}
          priority={priority}
          focal={focal}
          imgRef={img}
          onLoad={onLoad}
          className="block h-full w-full"
        />
      </motion.div>
      <OpenImage src={src} alt={alt} />
    </div>
  );
}
