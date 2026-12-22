import { HorizontalGallery } from "@/components/gallery/HorizontalGallery";
import { Grid, SECTION_LEAD, SECTION_SPACE, SECTION_TITLE, TEXT_COLUMN } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import type { Project } from "@/data/projects";
import { ui, type Lang } from "@/lib/i18n-core";

/**
 * Modelo 3D: título e texto na coluna da tipografia e, em seguida, as
 * vistas do SketchUp num capítulo horizontal, inteiras (quadro 2:1, a
 * proporção das próprias capturas).
 */
export function ProjectModel({ project, lang }: { project: Project; lang: Lang }) {
  const images = project.model3d ?? [];
  if (images.length === 0) return null;
  const label = ui(lang).model3d;

  return (
    <section aria-labelledby="modelo-3d" className={SECTION_SPACE}>
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 id="modelo-3d" className={SECTION_TITLE}>
            {label}
          </h2>
          {project.model3dText && <p className={SECTION_LEAD}>{project.model3dText}</p>}
        </FadeIn>
      </Grid>
      <HorizontalGallery
        kind="model"
        label={label}
        ratio={2}
        items={images.map((image) => ({ src: image.src, alt: image.alt, caption: label }))}
      />
    </section>
  );
}
