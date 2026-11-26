"use client";

import { LangSwitch, useUi } from "@/lib/i18n";
import { useProjectTransition } from "@/components/providers/PageTransition";

/**
 * "PT / EN" (coluna 11) e "Início" (coluna 12) no topo do projeto. "Início"
 * fecha o projeto: a capa encolhe de volta para a faixa de fotos da home.
 */
export function ProjectTopLinks({ slug }: { slug: string }) {
  const t = useUi();
  const { closeProject } = useProjectTransition();

  return (
    <>
      <div data-pt-hide className="col-span-2 text-16 md:col-start-7 md:col-span-1 xl:col-start-11 xl:col-span-1">
        <LangSwitch />
      </div>
      <div data-pt-hide className="col-span-2 text-16 md:col-start-8 md:col-span-1 xl:col-start-12 xl:col-span-1">
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            closeProject(slug);
          }}
          className="link-underline focus-ring tap-target"
        >
          {t.home}
        </a>
      </div>
    </>
  );
}
