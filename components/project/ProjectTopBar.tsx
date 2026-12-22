"use client";

import { MouseEvent } from "react";
import { CloseIcon, CLOSE_BUTTON } from "@/components/CloseIcon";
import { Grid } from "@/components/Grid";
import { useProjectTransition } from "@/components/providers/PageTransition";
import { RollText } from "@/components/RollText";
import { useUi } from "@/lib/i18n";
import { useEntranceReady } from "@/lib/stage";

/**
 * Faixa fixa no topo do projeto: "Pedro Braga" na coluna 1 (mesmo tamanho,
 * peso e altura do nome da home: 16px Medium) e o × na 12 (CloseIcon).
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
      className="sticky top-0 z-40 w-full bg-paper pb-3 pt-page-top md:pb-4"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)" }}
    >
      <Grid as="nav" aria-label="Principal" className="items-start">
        <div data-pt-hide className="col-span-2 flex h-6 items-center xl:col-span-4">
          <a href="/" onClick={close} className="roll-host focus-ring tap-target text-16 font-medium">
            <RollText>Pedro Braga</RollText>
          </a>
        </div>
        <div data-pt-hide className="col-span-2 col-start-3 flex justify-end md:col-start-7 xl:col-start-11">
          <a href="/" onClick={close} aria-label={t.closeBack} className={`${CLOSE_BUTTON} -my-3`}>
            <CloseIcon />
          </a>
        </div>
      </Grid>
    </header>
  );
}
