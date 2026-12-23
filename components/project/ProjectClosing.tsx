import { Grid, HEADING_SPACE, TEXT_COLUMN_WIDE } from "@/components/Grid";
import { Picture } from "@/components/media/Picture";
import { FadeIn } from "@/components/motion/FadeIn";
import { TransitionLink } from "@/components/providers/PageTransition";
import type { Project } from "@/data/projects";
import { ui, type Lang } from "@/lib/i18n-core";

const CAPTION = "mt-3 block text-14 md:mt-4 md:text-16";
/** Mesma altura nas duas: a do projeto acompanha a do retrato (4:5). */
const FRAME = "block overflow-hidden";

/**
 * Fechamento escuro, na composição da Paravela para a Idea!Zarvos: o título
 * na coluna da tipografia e duas imagens moderadas com papéis distintos. À
 * esquerda (1–6) a capa do próximo projeto; à direita (9–12) o retrato do
 * Pedro, que leva ao Sobre mim. As duas têm a mesma altura e o vazio entre
 * elas é proposital. O rodapé continua no mesmo preto, sem emenda.
 */
export function ProjectClosing({ next, lang }: { next: Project; lang: Lang }) {
  const t = ui(lang);
  const href = `/projetos/${next.slug}`;
  return (
    <section
      aria-label={t.nextProject}
      data-surface-dark=""
      className="theme-dark mt-section bg-night py-section text-paper"
    >
      <Grid>
        <div className={TEXT_COLUMN_WIDE}>
          <span className="block text-16 text-muted">{t.nextProject}</span>
          <FadeIn as="span" className="mt-2 block text-balance text-28 font-normal md:text-40 xl:text-56">
            <TransitionLink href={href} className="link-underline focus-ring">
              {next.title}
            </TransitionLink>
          </FadeIn>
        </div>
      </Grid>
      <Grid className={HEADING_SPACE}>
        <TransitionLink href={href} className="focus-ring col-span-2 flex flex-col md:col-span-4 xl:col-span-6">
          <span className={`${FRAME} relative aspect-[4/5] md:aspect-auto md:min-h-0 md:flex-1`}>
            <Picture
              src={next.hero.src}
              alt={next.hero.alt}
              sizes="50vw"
              className="absolute inset-0 block h-full w-full"
            />
          </span>
          <span className={CAPTION}>
            <span className="block">{next.cardAuthor}</span>
            <span className="block text-muted">{next.location}</span>
          </span>
        </TransitionLink>
        <TransitionLink
          href="/sobre-mim"
          className="focus-ring col-span-2 flex flex-col md:col-start-6 md:col-span-3 xl:col-start-9 xl:col-span-4"
        >
          <span className={FRAME} style={{ aspectRatio: "4/5" }}>
            <Picture
              src="/images/pages/sobre-mim/retrato-pedro-braga.jpg"
              alt={t.portraitAlt}
              sizes="(min-width: 1280px) 34vw, 50vw"
              focal="50% 30%"
              className="block h-full w-full"
            />
          </span>
          <span className={CAPTION}>
            <span className="block">Pedro Braga</span>
            <span className="block text-muted">{t.about}</span>
          </span>
        </TransitionLink>
      </Grid>
    </section>
  );
}
