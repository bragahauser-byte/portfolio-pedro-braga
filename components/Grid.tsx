import { ElementType, HTMLAttributes, ReactNode } from "react";

/**
 * Grid do site: 12 colunas ≥1280px (margem 40px, gutter 24px), 8 no
 * tablet ≥768px (margem 32px, gutter 20px) e 4 no mobile (margem 24px,
 * gutter 16px), com conteúdo de no máximo 1440px. Os valores vêm das CSS
 * vars --grid-* em app/globals.css, a única fonte dessas medidas.
 *
 * Toda página e componente DEVE usar este grid em vez de margens
 * hardcoded. Os spans são escritos por breakpoint, ex.:
 * `col-span-4 md:col-span-6 xl:col-span-5 xl:col-start-5`.
 *
 * Exceção deliberada: `.mobile-bleed` (globals.css) faz uma imagem correr
 * de borda a borda no mobile.
 */
export function Grid({
  children,
  className = "",
  as: Tag = "div",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
} & HTMLAttributes<HTMLElement>) {
  return (
    <Tag className={`site-grid ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * Coluna da tipografia — TODO texto do site começa aqui, sempre no mesmo
 * lugar (coluna 5 no desktop, 3 no tablet, margem no mobile), como nas
 * referências da Idea Zarvos. Só as imagens mudam de posição.
 * - TEXT_COLUMN: parágrafos e blocos de texto (até 7 colunas).
 * - TEXT_COLUMN_WIDE: títulos grandes e listas (até a margem direita).
 */
export const TEXT_COLUMN = "col-span-full md:col-start-3 md:col-span-6 xl:col-start-5 xl:col-span-7";
export const TEXT_COLUMN_WIDE = "col-span-full md:col-start-3 md:col-span-6 xl:col-start-5 xl:col-span-8";

/**
 * Composições de imagem — a assimetria do site. Cada nome é um arranjo
 * fixo de colunas (12 no desktop / 8 no tablet / 4 no mobile), na ordem
 * das imagens. O texto fica sempre na coluna 5; quem se move é a imagem,
 * e toda borda cai numa linha do grid. O desnível entre duas imagens é
 * sempre o mesmo passo (STAGGER), nunca uma margem avulsa.
 */
const STAGGER = "md:mt-24 xl:mt-60";
const BLEED = "mobile-bleed col-span-full";

export const COMPOSITIONS = {
  /** Panorama, de margem a margem. */
  full: [BLEED],
  /** 8 colunas à esquerda, vazio à direita. */
  left: [`${BLEED} md:col-span-6 xl:col-span-8`],
  /** 8 colunas a partir da coluna do texto. */
  right: [`${BLEED} md:col-start-3 md:col-span-6 xl:col-start-5 xl:col-span-8`],
  /** 6 colunas na metade direita (imagens quase quadradas). */
  "right-half": [`${BLEED} md:col-start-3 md:col-span-6 xl:col-start-7 xl:col-span-6`],
  /** 5 colunas sob o texto, vazio dos dois lados (verticais). */
  "text-narrow": [`${BLEED} md:col-start-3 md:col-span-4 xl:col-start-5 xl:col-span-5`],
  /** Duas imagens em diagonal: 1–8 e, abaixo, 5–12. */
  diagonal: [
    `${BLEED} md:col-span-6 xl:col-span-8`,
    `${BLEED} md:col-start-3 md:col-span-6 xl:col-start-5 xl:col-span-8`,
  ],
  /** Pequena e grande apoiadas na mesma base: 1–5 e 6–12. */
  "small-large": [
    `${BLEED} md:col-span-3 xl:col-span-5 md:self-end`,
    `${BLEED} md:col-span-5 xl:col-span-7`,
  ],
  /** Duas verticais desencontradas: 1–5 e 8–12, a segunda mais baixa.
      No mobile a segunda ocupa 3 das 4 colunas, encostada à direita. */
  stagger: [
    `${BLEED} md:col-span-4 xl:col-span-5`,
    `col-start-2 col-span-3 md:col-start-5 md:col-span-4 xl:col-start-8 xl:col-span-5 ${STAGGER}`,
  ],
} as const;

/** `sizes` de cada imagem da composição (desktop limitado a 1440px). */
export const COMPOSITION_SIZES: Record<keyof typeof COMPOSITIONS, string[]> = {
  full: ["(min-width: 1520px) 1440px, 100vw"],
  left: ["(min-width: 1520px) 952px, (min-width: 768px) 75vw, 100vw"],
  right: ["(min-width: 1520px) 952px, (min-width: 768px) 75vw, 100vw"],
  "right-half": ["(min-width: 1520px) 708px, (min-width: 768px) 75vw, 100vw"],
  "text-narrow": ["(min-width: 1520px) 586px, (min-width: 768px) 50vw, 100vw"],
  diagonal: [
    "(min-width: 1520px) 952px, (min-width: 768px) 75vw, 100vw",
    "(min-width: 1520px) 952px, (min-width: 768px) 75vw, 100vw",
  ],
  "small-large": [
    "(min-width: 1520px) 586px, (min-width: 768px) 42vw, 100vw",
    "(min-width: 1520px) 830px, (min-width: 768px) 60vw, 100vw",
  ],
  stagger: [
    "(min-width: 1520px) 586px, (min-width: 768px) 50vw, 100vw",
    "(min-width: 1520px) 586px, (min-width: 768px) 50vw, 75vw",
  ],
};

/**
 * Ritmo vertical — os mesmos intervalos em todas as páginas.
 * - SECTION_SPACE: entre blocos (capa → modelo 3D → o conceito → …),
 *   120 / 180 / 240px.
 * - HEADING_SPACE: título do bloco → conteúdo, 32 / 48 / 64px.
 * - MEDIA_SPACE: texto → imagens da mesma seção, 64 / 96 / 120px.
 * - MEDIA_GAP: entre composições de imagem seguidas, 64 / 96 / 120px.
 * Entre imagens de uma mesma composição o intervalo é o gutter.
 */
/**
 * Título e texto de abertura de toda seção do projeto. O título é sempre
 * MAIOR que o texto (56 > 32 no desktop), os dois em Book: a hierarquia
 * vem só da escala, sem peso ou cor competindo. Medium fica só para o
 * nome "Pedro Braga" na faixa do topo (e o × e o cursor seguem esse traço).
 */
export const SECTION_TITLE = "text-balance text-32 md:text-40 xl:text-56";
export const SECTION_LEAD = "mt-6 text-pretty text-20-loose md:mt-8 md:text-24 xl:mt-10 xl:text-32";

export const SECTION_SPACE = "pt-30 md:pt-45 xl:pt-60";
export const HEADING_SPACE = "mt-8 md:mt-12 xl:mt-16";
export const MEDIA_SPACE = "mt-16 md:mt-24 xl:mt-30";
export const MEDIA_GAP = "gap-16 md:gap-24 xl:gap-30";

/**
 * Rodapé: créditos nas colunas 1–4 e os três contatos começando na coluna
 * da tipografia — 5, 7 e 9 no desktop; 5, 6 e 7 no tablet; no mobile, uma
 * linha abaixo dos créditos, nas colunas 1, 2 e 3.
 */
export const FOOTER_COLUMNS = [
  "col-span-full md:col-span-4 md:row-start-1",
  "col-start-1 col-span-1 row-start-2 md:row-start-1 md:col-start-5 xl:col-start-5",
  "col-start-2 col-span-1 row-start-2 md:row-start-1 md:col-start-6 xl:col-start-7",
  "col-start-3 col-span-1 row-start-2 md:row-start-1 md:col-start-7 xl:col-start-9",
] as const;

/** Só as margens laterais do grid, sem colunas. */
export function GridMargin({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
}) {
  return (
    <Tag className={`mx-auto w-full max-w-site px-grid-margin ${className}`}>{children}</Tag>
  );
}
