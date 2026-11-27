"use client";

import { MouseEvent } from "react";
import { Grid } from "@/components/Grid";
import { useProjectTransition } from "@/components/providers/PageTransition";
import { RollText } from "@/components/RollText";
import { useUi } from "@/lib/i18n";
import { useEntranceReady } from "@/lib/stage";

/**
 * Faixa fixa no topo do projeto: "Pedro Braga" na coluna 1 e o × na 12.
 * Os dois fecham o projeto — a capa encolhe de volta para a faixa de
 * fotos da home (PageTransition). O × gira no hover, como no Sobre mim.
 */
export function ProjectTopBar({ slug }: { slug: string }) {
  const t = useUi();
  const { closeProject } = useProjectTransition();
  // Ao abrir pela home, a faixa entra junto com o texto, depois da foto.
  const ready = useEntranceReady();

  function close(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    closeProject(slug);
  }

  return (
    <header
      className="sticky top-0 z-40 w-full bg-paper py-3 md:py-5"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)" }}
    >
      <Grid as="nav" aria-label="Principal" className="items-center">
        <div data-pt-hide className="col-span-2 xl:col-span-4">
          <a href="/" onClick={close} className="roll-host focus-ring tap-target text-16 font-medium">
            <RollText>Pedro Braga</RollText>
          </a>
        </div>
        <div data-pt-hide className="col-span-2 col-start-3 flex justify-end md:col-start-7 xl:col-start-11">
          <a
            href="/"
            onClick={close}
            aria-label={t.closeBack}
            className="focus-ring group -mr-3 flex h-12 w-12 items-center justify-center rounded-full"
          >
            {/* Do tamanho da altura de maiúscula do "Pedro Braga" e com o
                mesmo traço da haste da Medium 16 (1,6px): o × lê como uma
                letra da mesma família, não como um ícone mais fino. */}
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
              className="transition-transform duration-[450ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:rotate-90 group-focus-visible:rotate-90 motion-reduce:transition-none"
            >
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            </svg>
          </a>
        </div>
      </Grid>
    </header>
  );
}
