import { ElementType, HTMLAttributes, ReactNode } from "react";

/**
 * Grid do site: 12 colunas ≥1280px (margem 80px, gutter 20px), 8 no
 * tablet ≥768px (margem 40px, gutter 20px) e 4 no mobile (margem 20px,
 * gutter 16px). Os valores vêm das CSS vars --grid-* em app/globals.css.
 *
 * Toda página e componente DEVE usar este grid em vez de margens
 * hardcoded. Os spans são escritos por breakpoint, ex.:
 * `col-span-4 md:col-span-6 xl:col-span-5 xl:col-start-5`.
 * Compatibilidade com a base antiga de 6 colunas: cada coluna antiga =
 * span 2 no desktop (col-span-3 de 6 → xl:col-span-6 de 12).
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
 * Posições de imagem — as únicas peças que mudam de lugar no grid. Toda
 * imagem encosta nas margens do site e divide uma borda com o texto:
 * - full: colunas 1–12, de margem a margem (tablet 1–8)
 * - offset-text: 5–12, do início da coluna do texto até a margem direita
 *   (tablet 3–8) — para verticais
 * - half: metade do grid, 1–6 ou 7–12 (tablet 1–4 ou 5–8)
 * No mobile todas ocupam as 4 colunas.
 */
export const IMAGE_COLUMNS = {
  full: "col-span-full",
  "offset-text": "col-span-full md:col-start-3 md:col-span-6 xl:col-start-5 xl:col-span-8",
  half: "col-span-full md:col-span-4 xl:col-span-6",
} as const;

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
