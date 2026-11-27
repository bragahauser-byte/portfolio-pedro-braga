/**
 * O × do site, o mesmo no projeto e no Sobre mim (arquivo "x - 24px" do
 * Pedro): desenho de 12px numa caixa de 24, traço de 2,2px, cantos
 * arredondados. 12px é a altura de maiúscula do "Pedro Braga" em 16px, e
 * o traço um pouco mais grosso que a haste da Medium dá o mesmo peso
 * visual do nome ao lado. Gira 90° no hover/foco do botão (classe `group`).
 */
export function CloseIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-[450ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:rotate-90 group-focus-visible:rotate-90 motion-reduce:transition-none"
    >
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Classes do botão em volta do ×: alvo de 48px, com o desenho alinhado à margem direita do grid. */
export const CLOSE_BUTTON = "focus-ring group -mr-[18px] flex h-12 w-12 items-center justify-center rounded-full";
