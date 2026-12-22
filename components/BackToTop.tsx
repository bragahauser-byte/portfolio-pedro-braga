"use client";

import { scrollToElement } from "./providers/SmoothScroll";

/** "Voltar ao topo" do rodapé, com a mesma inércia da rolagem do site. */
export function BackToTop({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => scrollToElement(document.body)} className="link-underline focus-ring">
      {label}
    </button>
  );
}
