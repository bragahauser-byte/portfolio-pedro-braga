"use client";

import { animate, motion, useReducedMotion } from "framer-motion";
import { Grid } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { RevealImage } from "@/components/motion/RevealImage";
import { usePageTransition } from "@/components/providers/PageTransition";
import { Footer } from "@/components/Footer";
import { useLang, useUi } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n-core";
import { DURATION, EASE, PAGE } from "@/lib/motion";
import { CloseIcon, CLOSE_BUTTON } from "@/components/CloseIcon";

const META: Record<Lang, { label: string; value: string; href?: string }[]> = {
  pt: [
    { label: "Pedro Braga", value: "Arquiteto e Urbanista" },
    { label: "Formação", value: "FMU – FIAM FAAM", href: "https://portal.fmu.br/" },
    {
      label: "Atuação",
      value: "Arquitetura, urbanismo e interiores em São Paulo, SP e no Sul de Minas — Tocos do Moji, Borda da Mata, Pouso Alegre e Monte Sião",
    },
  ],
  en: [
    { label: "Pedro Braga", value: "Architect and Urban Planner" },
    { label: "Education", value: "FMU – FIAM FAAM", href: "https://portal.fmu.br/" },
    {
      label: "Practice",
      value: "Architecture, urban planning and interiors in São Paulo, SP and southern Minas Gerais — Tocos do Moji, Borda da Mata, Pouso Alegre and Monte Sião",
    },
  ],
};

// Posições no grid (12 / 8 / 4 colunas), na composição do "About" do
// belinatti.com: retrato grande à esquerda, o texto começando na coluna da
// tipografia (5), o retrato menor descendo sob o grande e um segundo
// bloco de texto à direita, na altura dele.
const META_COLUMNS = [
  "col-span-3 md:col-span-4 xl:col-span-4",
  "col-span-3 md:col-span-2 xl:col-span-4",
  "col-span-3 md:col-start-5 md:col-span-3 xl:col-start-9 xl:col-span-3",
];
const CLOSE_COLUMN = "col-start-4 row-start-1 flex justify-end md:col-start-8 xl:col-start-12";
const PHOTO_LARGE = "col-span-full md:col-span-4 md:row-start-1";
// O texto começa na mesma altura da foto: o topo das maiúsculas da
// primeira linha alinha com o topo da imagem (.trim-cap).
const TEXT_A = "col-span-full md:col-start-5 md:col-span-4 md:row-start-1";
const PHOTO_SMALL = "col-start-3 col-span-2 md:col-start-3 md:col-span-2 md:row-start-2";
const TEXT_B = "col-span-full md:col-start-5 md:col-span-4 md:row-start-2 xl:col-start-9";

const PARAGRAPH = "max-w-text text-pretty text-16 md:text-16 xl:text-20-loose";

/**
 * Sobre mim: fundo preto que sobe como cortina (1,2s, power3.inOut — o
 * mesmo tempo da referência), metadados no topo e o × para voltar (gira
 * no hover). Os retratos surgem do fundo num fade, como
 * todas as imagens do site.
 */
export function AboutView({ paragraphs }: { paragraphs: Record<Lang, string[]> }) {
  const { closeAbout } = usePageTransition();

  // Fechar: o conteúdo some (0,4s) no fundo preto e o painel desce,
  // revelando a home — o caminho inverso da entrada.
  async function close() {
    const parts = Array.from(document.querySelectorAll<HTMLElement>("[data-about-content]"));
    if (!reducedMotion) await Promise.all(parts.map((el) => animate(el, { opacity: 0 }, { duration: 0.4, ease: EASE.power2Out })));
    closeAbout();
  }
  const { lang } = useLang();
  const t = useUi();
  const reducedMotion = useReducedMotion();
  const text = paragraphs[lang];
  const half = Math.ceil(text.length / 2);

  return (
    <motion.div
      className="theme-dark relative min-h-screen bg-night text-paper"
      initial={reducedMotion ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }}
      animate={reducedMotion ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: reducedMotion ? DURATION.reduced : PAGE.cover, ease: EASE.power3InOut }}
    >
      <header data-about-content className="pt-4 md:pt-6">
        <Grid className="gap-y-6">
          {META[lang].map((item, index) => {
            // o primeiro bloco (nome + profissão) é o título da página: mesmo
            // visual, mas um <h1> — é o que o Google lê como "quem é"
            const Head = index === 0 ? "h1" : "div";
            return (
            <Head key={item.label} className={`text-16 font-normal ${META_COLUMNS[index]}`}>
              <span className="block">{item.label}</span>{" "}
              <span className="block text-pretty text-muted">
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="link-underline focus-ring">
                    {item.value}
                  </a>
                ) : (
                  item.value
                )}
              </span>
            </Head>
            );
          })}
          <div className={CLOSE_COLUMN}>
            <button type="button" onClick={close} aria-label={t.closeBack} className={`${CLOSE_BUTTON} -mt-3`}>
              <CloseIcon />
            </button>
          </div>
        </Grid>
      </header>

      <main data-about-content className="pt-20 md:pt-30 xl:pt-40">
        <Grid className="items-start gap-y-16 md:gap-y-gutter">
          {/* Retrato principal: Pedro de frente, em casa. Recorte quadrado
              com o rosto no terço de cima (o arquivo é 3:4). */}
          <RevealImage
            src="/images/pages/sobre-mim/retrato-pedro-braga.jpg"
            alt={
              lang === "en"
                ? "Portrait of Pedro Braga, architect and urban planner, facing the camera in a dark grey polo shirt"
                : "Retrato de Pedro Braga, arquiteto e urbanista, de frente para a câmera, com camisa polo cinza-escura"
            }
            priority
            aspect="1/1"
            focal="50% 38%"
            sizes="(min-width: 768px) 50vw, 100vw"
            className={PHOTO_LARGE}
          />

          <div className={`${TEXT_A} flex flex-col gap-6`}>
            <FadeIn immediate delay={0.5}>
              <h2 className="trim-cap text-20 font-normal md:text-24">{t.about}</h2>
            </FadeIn>
            {text.slice(0, half).map((paragraph, index) => (
              <FadeIn key={`${lang}-${index}`} as="p" immediate delay={0.6 + index * 0.08} className={PARAGRAPH}>
                {paragraph}
              </FadeIn>
            ))}
          </div>

          {/* Retrato secundário (era o principal): proporção natural 3:4,
              nada cortado. A foto da maquete saiu da composição; o arquivo
              continua em public/images/pages/sobre-mim/. */}
          <RevealImage
            src="/images/pages/sobre-mim/retrato-parque.jpg"
            alt={
              lang === "en"
                ? "Pedro Braga smiling in a sunny park, wearing sunglasses and a striped T-shirt"
                : "Pedro Braga sorrindo num parque ensolarado, de óculos escuros e camiseta listrada"
            }
            sizes="(min-width: 768px) 25vw, 50vw"
            className={`${PHOTO_SMALL} md:mt-30 xl:mt-45`}
          />

          <div className={`${TEXT_B} flex flex-col gap-6 md:mt-30 xl:mt-45`}>
            {text.slice(half).map((paragraph, index) => (
              <FadeIn
                key={`${lang}-${index}`}
                as="p"
                delay={index * 0.08}
                className={`${PARAGRAPH} ${index === 0 ? "trim-cap" : ""}`}
              >
                {paragraph}
              </FadeIn>
            ))}
          </div>
        </Grid>
      </main>

      <div data-about-content className="pt-30 md:pt-45 xl:pt-60">
        <Footer theme="dark" lang={lang} />
      </div>
    </motion.div>
  );
}
