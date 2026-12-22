import { ElementType, HTMLAttributes, ReactNode } from "react";

/**
 * Grid do site: 12 colunas ≥1280px (margem 40px, gutter 24px), 8 no
 * tablet ≥768px (margem 32px, gutter 20px) e 4 no mobile (margem 24px,
 * gutter 16px), sempre de margem a margem, sem largura máxima, como na
 * Home. Os valores vêm das CSS vars de app/globals.css, a única fonte.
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
 * As quatro composições de imagem do site, tiradas do projeto Idea!Zarvos
 * da Paravela. Só existem duas larguras: inteira (12 colunas) e metade (6).
 * Nada fora desta lista; a assimetria vem da ordem em que elas se alternam.
 * O texto fica sempre na coluna 5: quem se move é a imagem.
 *
 * - landscape (A): uma imagem deitada, de margem a margem.
 * - left (B): uma vertical à esquerda, 1–6, vazio à direita.
 * - right (C): uma vertical à direita, 7–12, vazio à esquerda.
 * - pair (D): duas verticais lado a lado, 1–6 e 7–12, na mesma base.
 */
const BLEED = "mobile-bleed col-span-full";

export const COMPOSITIONS = {
  landscape: [BLEED],
  left: [`${BLEED} md:col-span-4 xl:col-span-6`],
  right: [`${BLEED} md:col-start-5 md:col-span-4 xl:col-start-7 xl:col-span-6`],
  pair: ["col-span-2 md:col-span-4 xl:col-span-6", "col-span-2 md:col-span-4 xl:col-span-6"],
} as const;

/** Proporção das verticais (B, C e D). A deitada usa a do próprio arquivo. */
export const PORTRAIT = "3/4";

/** `sizes` das imagens de cada composição. */
export const COMPOSITION_SIZES: Record<keyof typeof COMPOSITIONS, string> = {
  landscape: "100vw",
  left: "(min-width: 768px) 50vw, 100vw",
  right: "(min-width: 768px) 50vw, 100vw",
  pair: "50vw",
};

/**
 * Título e texto de abertura de toda seção do projeto. O título é sempre
 * MAIOR que o texto (56 > 32 no desktop), os dois em Book: a hierarquia
 * vem só da escala, sem peso ou cor competindo. Medium fica só para o
 * nome "Pedro Braga" na faixa do topo (e o × e o cursor seguem esse traço).
 */
export const SECTION_TITLE = "text-balance text-32 md:text-40 xl:text-56";
export const SECTION_LEAD = "mt-6 max-w-[960px] text-pretty text-20-loose md:mt-8 md:text-24 xl:mt-10 xl:text-32";

/**
 * Ritmo vertical: um intervalo só (--space-section, 80 / 120 / 180px)
 * antes de cada seção, do texto às imagens e entre composições, como na
 * referência. HEADING_SPACE: título do bloco → conteúdo, 32 / 48 / 64px.
 */
export const SECTION_SPACE = "pt-section";
export const HEADING_SPACE = "mt-8 md:mt-12 xl:mt-16";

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
