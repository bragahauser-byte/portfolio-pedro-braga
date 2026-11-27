import { Grid, HEADING_SPACE, SECTION_TITLE, IMAGE_COLUMNS, TEXT_COLUMN, TEXT_COLUMN_WIDE } from "@/components/Grid";
import { Picture } from "@/components/media/Picture";
import { FadeIn } from "@/components/motion/FadeIn";
import { TransitionLink } from "@/components/providers/PageTransition";
import type { Project } from "@/data/projects";
import { ui, type Lang } from "@/lib/i18n-core";

/**
 * Fechamento escuro (referência: bloco "Magazine / Edifício Oito"): título
 * 24/32 com a segunda parte em cinza na coluna da tipografia, cards dos
 * outros projetos nas colunas 1–6 / 7–12 e o link para o próximo case.
 */
export function ProjectClosing({ others, next, lang }: { others: Project[]; next: Project; lang: Lang }) {
  const t = ui(lang);
  return (
    <section
      aria-labelledby="outros"
      className="theme-dark mt-30 bg-night pt-30 text-paper md:mt-45 md:pt-45 xl:mt-60 xl:pt-60"
    >
      {/* TODO: a referência tem um subtítulo pequeno sob este título — não
          há texto para ele nos dados; incluir quando o Pedro definir. */}
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 id="outros" className={SECTION_TITLE}>
            {t.otherProjects} <span className="text-muted">/ Pedro Braga</span>
          </h2>
        </FadeIn>
      </Grid>

      <Grid className={`${HEADING_SPACE} gap-y-12`}>
        {others.map((project) => (
          <TransitionLink
            key={project.slug}
            href={`/projetos/${project.slug}`}
            className={`group focus-ring ${others.length === 1 ? IMAGE_COLUMNS["offset-text"] : IMAGE_COLUMNS.half}`}
          >
            <span className="block aspect-[3/2] overflow-hidden">
              <Picture
                src={project.hero.src}
                alt={project.hero.alt}
                focal={project.hero.focal}
                sizes="(min-width: 768px) 50vw, 100vw"
                imgClassName="transition-transform duration-[1200ms] ease-expo-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </span>
            <span className="mt-4 block text-16">
              <span className="link-underline">{project.title}</span>
            </span>
            <span className="block text-16 text-muted">{project.cardAuthor}</span>
          </TransitionLink>
        ))}
      </Grid>

      <Grid className="pt-30 md:pt-45 xl:pt-60">
        {/* O sublinhado do hover fica só sob as palavras (inline, uma linha
            por linha de texto), nunca correndo até a margem. */}
        <TransitionLink
          href={`/projetos/${next.slug}`}
          className={`group focus-ring ${TEXT_COLUMN_WIDE} block justify-self-start`}
        >
          <span className="block text-16 text-muted">{t.nextProject}</span>
          <FadeIn as="span" className="mt-4 block text-balance text-40 font-normal md:text-80 xl:text-120">
            <span className="link-underline [-webkit-box-decoration-break:clone] [box-decoration-break:clone]">{next.title}</span>
          </FadeIn>
        </TransitionLink>
      </Grid>
    </section>
  );
}
