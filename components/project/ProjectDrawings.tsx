"use client";

import { useState } from "react";
import { Grid, HEADING_SPACE, SECTION_TITLE, IMAGE_COLUMNS, TEXT_COLUMN } from "@/components/Grid";
import { Picture } from "@/components/media/Picture";
import { FadeIn } from "@/components/motion/FadeIn";
import type { Drawing } from "@/data/projects";
import { useUi } from "@/lib/i18n";
import { Lightbox } from "./Lightbox";

/**
 * "Plantas e cortes": título na coluna da tipografia; desenhos em grade
 * 2×N (colunas 1–6 / 7–12) sobre off-white, sempre inteiros
 * (object-contain), com legenda 14/20. Clique abre o lightbox.
 */
export function ProjectDrawings({ drawings }: { drawings: Drawing[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const t = useUi();
  if (drawings.length === 0) return null;

  return (
    <section aria-labelledby="desenhos" className="mt-30 bg-drawing py-30 md:mt-45 md:py-45 xl:mt-60 xl:py-60">
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 id="desenhos" className={SECTION_TITLE}>
            {t.drawings}
          </h2>
        </FadeIn>
      </Grid>
      <Grid as="ul" className={`${HEADING_SPACE} gap-y-10 md:gap-y-12`}>
        {drawings.map((drawing, index) => (
          <FadeIn as="li" key={drawing.src} delay={(index % 2) * 0.08} className={IMAGE_COLUMNS.half}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`${t.enlargeDrawing}: ${drawing.caption}`}
              className="focus-ring group block w-full text-left"
            >
              <span data-frame className="block aspect-[3/2] overflow-hidden bg-paper p-4 md:p-6">
                <Picture
                  src={drawing.src}
                  alt={drawing.alt}
                  fit="contain"
                  sizes="(min-width: 768px) 50vw, 100vw"
                  imgClassName="transition-transform duration-[1200ms] ease-expo-out group-hover:scale-[1.02] motion-reduce:transition-none"
                />
              </span>
              <span className="mt-3 flex gap-4 text-14">
                <span className="tnum text-muted">{String(index + 1).padStart(2, "0")}</span>
                <span>{drawing.caption}</span>
              </span>
            </button>
          </FadeIn>
        ))}
      </Grid>

      <Lightbox items={drawings} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </section>
  );
}
