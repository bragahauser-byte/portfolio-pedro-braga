import {
  COMPOSITIONS,
  COMPOSITION_SIZES,
  Grid,
  PORTRAIT,
  SECTION_LEAD,
  SECTION_SPACE,
  SECTION_TITLE,
  TEXT_COLUMN,
} from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { RevealImage } from "@/components/motion/RevealImage";
import type { ProjectSection as SectionData, SectionMedia } from "@/data/projects";

/** Uma das quatro composições (COMPOSITIONS, em Grid.tsx). */
function MediaBlock({ media }: { media: SectionMedia }) {
  const columns = COMPOSITIONS[media.layout];

  return (
    <Grid data-layout={media.layout}>
      {media.images.slice(0, columns.length).map((image, index) => (
        <RevealImage
          key={image.src}
          src={image.src}
          alt={image.alt}
          aspect={media.layout === "landscape" ? undefined : PORTRAIT}
          focal={image.focal}
          sizes={COMPOSITION_SIZES[media.layout]}
          className={columns[index]}
        />
      ))}
    </Grid>
  );
}

/**
 * Bloco do corpo do projeto: título de seção (SECTION_TITLE, maior) e parágrafo
 * (SECTION_LEAD, menor), os dois em Book, na coluna da tipografia, seguidos das
 * imagens da seção, tudo separado pelo mesmo intervalo (--space-section).
 */
export function ProjectSection({ section }: { section: SectionData }) {
  const media = section.media ?? [];

  return (
    <section className={SECTION_SPACE}>
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 className={SECTION_TITLE}>{section.title}</h2>
          <p className={SECTION_LEAD}>{section.body}</p>
        </FadeIn>
      </Grid>

      {media.length > 0 && (
        <div className="mt-section flex flex-col gap-section">
          {media.map((block) => (
            <MediaBlock key={block.images.map((image) => image.src).join("|")} media={block} />
          ))}
        </div>
      )}
    </section>
  );
}
