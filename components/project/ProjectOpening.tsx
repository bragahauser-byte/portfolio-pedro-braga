import { Grid, HEADING_SPACE, IMAGE_COLUMNS, MEDIA_SPACE, SECTION_SPACE, TEXT_COLUMN } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { RevealImage } from "@/components/motion/RevealImage";
import type { Project, ProjectImage } from "@/data/projects";
import { ui, type Lang } from "@/lib/i18n-core";

// `sizes` generoso de propósito: o navegador escolhe sempre a variante
// que cobre a tela inteira (qualidade máxima em telas retina).
const FULL = "100vw";
const HALF = "(min-width: 768px) 50vw, 100vw";

/**
 * Modelo 3D logo depois da capa: rótulo na coluna da tipografia, a
 * primeira imagem em largura total e as demais em pares (proporção
 * natural, sem cortar o modelo). Se sobrar uma, ela fecha em largura total.
 */
function Model3D({ images, label, text }: { images: ProjectImage[]; label: string; text?: string }) {
  const [first, ...rest] = images;
  const paired = rest.length % 2 === 0 ? rest : rest.slice(0, -1);
  const last = rest.length % 2 === 0 ? null : rest[rest.length - 1];
  return (
    <section aria-labelledby="modelo-3d" className={SECTION_SPACE}>
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 id="modelo-3d" className="text-balance text-20 md:text-24">
            {label}
          </h2>
          {text && <p className="mt-4 text-pretty text-20-loose md:mt-6 md:text-24 xl:text-32">{text}</p>}
        </FadeIn>
      </Grid>
      <Grid className={`${text ? MEDIA_SPACE : HEADING_SPACE} gap-y-gutter`}>
        <RevealImage src={first.src} alt={first.alt} sizes={FULL} className={`mobile-bleed ${IMAGE_COLUMNS.full}`} />
        {paired.map((image) => (
          <RevealImage
            key={image.src}
            src={image.src}
            alt={image.alt}
            sizes={HALF}
            className={`mobile-bleed ${IMAGE_COLUMNS.half}`}
          />
        ))}
        {last && <RevealImage src={last.src} alt={last.alt} sizes={FULL} className={`mobile-bleed ${IMAGE_COLUMNS.full}`} />}
      </Grid>
    </section>
  );
}

/**
 * Abertura logo abaixo do título: a capa, o modelo 3D (quando houver) e
 * as imagens mais fortes, cada bloco separado pelo mesmo respiro
 * (SECTION_SPACE).
 */
export function ProjectOpening({ project, lang }: { project: Project; lang: Lang }) {
  const model = project.model3d ?? [];

  return (
    <>
      <section aria-label="Capa" className="pt-12 md:pt-16">
        <Grid>
          <RevealImage
            src={project.hero.src}
            alt={project.hero.alt}
            focal={project.hero.focal}
            priority
            cover
            sizes={FULL}
            className={`mobile-bleed ${IMAGE_COLUMNS.full}`}
          />
        </Grid>
      </section>
      {model.length > 0 && <Model3D images={model} label={ui(lang).model3d} text={project.model3dText} />}
      {project.opening.length > 0 && (
        <section aria-label="Imagens de abertura" className={SECTION_SPACE}>
          <Grid className="gap-y-gutter">
            {project.opening.map((image) => (
              <RevealImage
                key={image.src}
                src={image.src}
                alt={image.alt}
                focal={image.focal}
                sizes={FULL}
                className={`mobile-bleed ${IMAGE_COLUMNS.full}`}
              />
            ))}
          </Grid>
        </section>
      )}
    </>
  );
}
