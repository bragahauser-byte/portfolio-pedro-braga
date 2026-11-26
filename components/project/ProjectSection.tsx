import { Grid, IMAGE_COLUMNS, MEDIA_GAP, MEDIA_SPACE, SECTION_SPACE, TEXT_COLUMN } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { RevealImage } from "@/components/motion/RevealImage";
import type { ImageLayout, ProjectSection as SectionData, SectionMedia } from "@/data/projects";

// `sizes` generoso: sempre a variante que cobre a tela retina inteira.
const SIZES: Record<ImageLayout, string> = {
  full: "100vw",
  "offset-left": "100vw",
  "offset-text": "(min-width: 768px) 75vw, 100vw",
  pair: "(min-width: 768px) 50vw, 100vw",
};

/**
 * Composições de imagem nas posições fixas de IMAGE_COLUMNS (Grid.tsx) —
 * toda imagem divide uma borda com a coluna do texto. Proporção natural,
 * ou o recorte `aspect` quando a imagem precisa caber no grid.
 */
function MediaBlock({ media }: { media: SectionMedia }) {
  const images = media.layout === "pair" ? media.images.slice(0, 2) : media.images.slice(0, 1);
  const columns = media.layout === "pair" ? IMAGE_COLUMNS.half : IMAGE_COLUMNS[media.layout];

  return (
    <Grid className="items-start gap-y-gutter">
      {images.map((image) => (
        <RevealImage
          key={image.src}
          src={image.src}
          alt={image.alt}
          focal={image.focal}
          aspect={image.aspect}
          sizes={SIZES[media.layout]}
          className={`mobile-bleed ${columns}`}
        />
      ))}
    </Grid>
  );
}

/**
 * Bloco do corpo do projeto: título de seção (24/32, Medium) e parágrafo em
 * lead (32/40 no desktop, Book) na coluna da tipografia, seguidos das
 * imagens da seção. Respiros: SECTION_SPACE antes do bloco, MEDIA_SPACE
 * entre texto e imagens, MEDIA_GAP entre composições.
 */
export function ProjectSection({ section }: { section: SectionData }) {
  const media = section.media ?? [];

  return (
    <section className={SECTION_SPACE}>
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 className="text-balance text-20 md:text-24">{section.title}</h2>
          <p className="mt-4 text-pretty text-20-loose md:mt-6 md:text-24 xl:text-32">{section.body}</p>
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
