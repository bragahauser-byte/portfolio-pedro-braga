import { Grid, TEXT_COLUMN } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { RevealImage } from "@/components/motion/RevealImage";
import type { Project, ProjectImage } from "@/data/projects";

const FULL = "(min-width: 768px) calc(100vw - 80px), 100vw";
const HALF = "(min-width: 768px) 48vw, 100vw";

/**
 * Modelo 3D logo depois da capa: rótulo na coluna da tipografia, a
 * primeira imagem em largura total e as demais em pares (proporção
 * natural, sem cortar o modelo). Se sobrar uma, ela fecha em largura total.
 */
function Model3D({ images }: { images: ProjectImage[] }) {
  const [first, ...rest] = images;
  const paired = rest.length % 2 === 0 ? rest : rest.slice(0, -1);
  const last = rest.length % 2 === 0 ? null : rest[rest.length - 1];
  return (
    <section aria-labelledby="modelo-3d" className="pt-16 md:pt-24 xl:pt-30">
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 id="modelo-3d" className="text-20 md:text-24">
            Modelo 3D
          </h2>
        </FadeIn>
      </Grid>
      <Grid className="mt-8 gap-y-gutter md:mt-12">
        <RevealImage src={first.src} alt={first.alt} sizes={FULL} className="mobile-bleed col-span-full" />
        {paired.map((image) => (
          <RevealImage
            key={image.src}
            src={image.src}
            alt={image.alt}
            sizes={HALF}
            className="mobile-bleed col-span-full md:col-span-4 xl:col-span-6"
          />
        ))}
        {last && <RevealImage src={last.src} alt={last.alt} sizes={FULL} className="mobile-bleed col-span-full" />}
      </Grid>
    </section>
  );
}

/**
 * Abertura logo abaixo do hero: a capa, o modelo 3D (quando houver) e as
 * imagens mais fortes, empilhadas na largura total do grid.
 */
export function ProjectOpening({ project }: { project: Project }) {
  const model = project.model3d ?? [];

  return (
    <>
      <section aria-label="Capa" className="pt-20 xl:pt-24">
        <Grid>
          <RevealImage
            src={project.hero.src}
            alt={project.hero.alt}
            focal={project.hero.focal}
            priority
            sizes={FULL}
            className="mobile-bleed col-span-full"
          />
        </Grid>
      </section>
      {model.length > 0 && <Model3D images={model} />}
      <OpeningImages images={project.opening} />
    </>
  );
}

function OpeningImages({ images }: { images: ProjectImage[] }) {
  if (images.length === 0) return null;
  return (
    <section aria-label="Imagens de abertura" className="pt-16 md:pt-24 xl:pt-30">
      <Grid className="gap-y-gutter">
        {images.map((image) => (
          <RevealImage
            key={image.src}
            src={image.src}
            alt={image.alt}
            focal={image.focal}
            parallax
            sizes={FULL}
            className="mobile-bleed col-span-full"
          />
        ))}
      </Grid>
    </section>
  );
}
