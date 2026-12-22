import {
  COMPOSITIONS,
  COMPOSITION_SIZES,
  Grid,
  MEDIA_GAP,
  MEDIA_SPACE,
  SECTION_LEAD,
  SECTION_SPACE,
  SECTION_TITLE,
  TEXT_COLUMN,
} from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { RevealImage } from "@/components/motion/RevealImage";
import type { ProjectSection as SectionData, SectionMedia } from "@/data/projects";

/** Uma composição (COMPOSITIONS, em Grid.tsx): cada imagem nas suas colunas. */
function MediaBlock({ media }: { media: SectionMedia }) {
  const columns = COMPOSITIONS[media.layout];
  const sizes = COMPOSITION_SIZES[media.layout];

  return (
    <Grid className="items-start gap-y-gutter">
      {media.images.slice(0, columns.length).map((image, index) => (
        <RevealImage key={image.src} src={image.src} alt={image.alt} sizes={sizes[index]} className={columns[index]} />
      ))}
    </Grid>
  );
}

/**
 * Bloco do corpo do projeto: título de seção (SECTION_TITLE, maior) e parágrafo
 * (SECTION_LEAD, menor), os dois em Book, na coluna da tipografia, seguidos das
 * imagens da seção. Respiros: SECTION_SPACE antes do bloco, MEDIA_SPACE
 * entre texto e imagens, MEDIA_GAP entre composições.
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
        <div className={`${MEDIA_SPACE} flex flex-col ${MEDIA_GAP}`}>
          {media.map((block) => (
            <MediaBlock key={block.images.map((image) => image.src).join("|")} media={block} />
          ))}
        </div>
      )}
    </section>
  );
}
