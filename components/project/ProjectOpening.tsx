import { COMPOSITIONS, COMPOSITION_SIZES, Grid } from "@/components/Grid";
import { RevealImage } from "@/components/motion/RevealImage";
import type { Project } from "@/data/projects";

/** Capa do projeto, de margem a margem, logo abaixo do título. */
export function ProjectOpening({ project }: { project: Project }) {
  return (
    <section aria-label="Capa" className="pt-12 md:pt-16">
      <Grid className="gap-y-section">
        <RevealImage
          src={project.hero.src}
          alt={project.hero.alt}
          priority
          cover
          sizes={COMPOSITION_SIZES.landscape}
          className={COMPOSITIONS.landscape[0]}
        />
        {project.opening.map((image) => (
          <RevealImage
            key={image.src}
            src={image.src}
            alt={image.alt}
            sizes={COMPOSITION_SIZES.landscape}
            className={COMPOSITIONS.landscape[0]}
          />
        ))}
      </Grid>
    </section>
  );
}
