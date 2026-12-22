import { HorizontalGallery } from "@/components/gallery/HorizontalGallery";
import { Grid, SECTION_TITLE, TEXT_COLUMN } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import type { Drawing } from "@/data/projects";
import { ui, type Lang } from "@/lib/i18n-core";

/**
 * "Plantas e cortes": título na coluna da tipografia e as pranchas num
 * capítulo horizontal sobre off-white, sempre inteiras (quadro 3:2, a
 * proporção das pranchas), com número e legenda.
 */
export function ProjectDrawings({ drawings, lang }: { drawings: Drawing[]; lang: Lang }) {
  if (drawings.length === 0) return null;
  const label = ui(lang).drawings;

  return (
    <section aria-labelledby="desenhos" className="mt-30 bg-drawing pt-16 md:mt-45 md:pt-24 xl:mt-60 xl:pt-30">
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 id="desenhos" className={SECTION_TITLE}>
            {label}
          </h2>
        </FadeIn>
      </Grid>
      <HorizontalGallery kind="drawings" label={label} ratio={1.5} items={drawings} />
    </section>
  );
}
