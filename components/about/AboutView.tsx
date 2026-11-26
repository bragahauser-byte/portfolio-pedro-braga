"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Grid } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { RevealImage } from "@/components/motion/RevealImage";
import { usePageTransition } from "@/components/providers/PageTransition";
import { Footer } from "@/components/Footer";
import { DURATION, EASE_EXPO_OUT } from "@/lib/motion";

const META = [
  { label: "Pedro Braga", value: "Arquiteto e Urbanista" },
  { label: "Formação", value: "FMU – FIAM FAAM", href: "https://portal.fmu.br/" },
  {
    label: "Atuação",
    value: "São Paulo, SP e Sul de Minas — Tocos do Moji, Borda da Mata, Pouso Alegre e Monte Sião",
  },
];

// Posições no grid (12 / 8 / 4 colunas), na composição do "About" do
// belinatti.com: retrato grande à esquerda, o texto começando na coluna da
// tipografia (5), o retrato menor descendo sob o grande e um segundo
// bloco de texto à direita, na altura dele.
const META_COLUMNS = [
  "col-span-3 md:col-span-4 xl:col-span-4",
  "col-span-3 md:col-span-3 xl:col-span-4",
  "col-span-3 md:col-start-5 md:col-span-3 xl:col-start-9 xl:col-span-3",
];
const PHOTO_LARGE = "col-span-full md:col-span-4 md:row-start-1";
const TEXT_A = "col-span-full md:col-start-5 md:col-span-4 md:row-start-1 md:pt-30 xl:pt-45";
const PHOTO_SMALL = "col-start-3 col-span-2 md:col-start-3 md:col-span-2 md:row-start-2";
const TEXT_B = "col-span-full md:col-start-5 md:col-span-4 md:row-start-2 xl:col-start-9";

const PARAGRAPH = "max-w-text text-pretty text-16 md:text-16 xl:text-20-loose";

/**
 * Sobre mim: fundo preto que sobe como cortina (clip-path de baixo para
 * cima), metadados no topo (faixa do header), × para voltar. Os retratos
 * surgem do fundo num fade, como todas as imagens do site.
 */
export function AboutView({ paragraphs }: { paragraphs: string[] }) {
  const { back } = usePageTransition();
  const reducedMotion = useReducedMotion();
  const half = Math.ceil(paragraphs.length / 2);

  return (
    <motion.div
      className="theme-dark relative min-h-screen bg-night text-paper"
      initial={reducedMotion ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }}
      animate={reducedMotion ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: reducedMotion ? DURATION.reduced : 0.8, ease: EASE_EXPO_OUT }}
    >
      <header className="pt-4 md:pt-6">
        <Grid className="gap-y-6">
          {META.map((item, index) => (
            <div key={item.label} className={`text-16 ${META_COLUMNS[index]}`}>
              <p>{item.label}</p>
              <p className="text-pretty text-muted">
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="link-underline focus-ring">
                    {item.value}
                  </a>
                ) : (
                  item.value
                )}
              </p>
            </div>
          ))}
          <div className="col-start-4 row-start-1 flex justify-end md:col-start-8 xl:col-start-12">
            <button
              type="button"
              onClick={() => back("/")}
              aria-label="Fechar e voltar"
              className="focus-ring -mr-3 -mt-2 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3 3l14 14M17 3L3 17" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
          </div>
        </Grid>
      </header>

      <main className="pt-20 md:pt-30 xl:pt-40">
        <Grid className="items-start gap-y-16 md:gap-y-gutter">
          <RevealImage
            src="/images/pages/sobre-mim/retrato-parque.jpg"
            alt="Pedro Braga sorrindo num parque ensolarado, de óculos escuros e camiseta listrada"
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className={PHOTO_LARGE}
          />

          <div className={`${TEXT_A} flex flex-col gap-6`}>
            <FadeIn immediate delay={0.5}>
              <h1 className="text-20 md:text-24">Sobre mim</h1>
            </FadeIn>
            {paragraphs.slice(0, half).map((paragraph, index) => (
              <FadeIn key={index} as="p" immediate delay={0.6 + index * 0.08} className={PARAGRAPH}>
                {paragraph}
              </FadeIn>
            ))}
          </div>

          <RevealImage
            src="/images/pages/sobre-mim/retrato-maquete.jpg"
            alt="Pedro Braga sentado diante de uma maquete física branca, com as torres e as quadras do entorno"
            sizes="(min-width: 768px) 25vw, 50vw"
            className={`${PHOTO_SMALL} md:mt-30 xl:mt-45`}
          />

          <div className={`${TEXT_B} flex flex-col gap-6 md:mt-30 xl:mt-45`}>
            {paragraphs.slice(half).map((paragraph, index) => (
              <FadeIn key={index} as="p" delay={index * 0.08} className={PARAGRAPH}>
                {paragraph}
              </FadeIn>
            ))}
          </div>
        </Grid>
      </main>

      <div className="pt-30 md:pt-45 xl:pt-60">
        <Footer theme="dark" />
      </div>
    </motion.div>
  );
}
