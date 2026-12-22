import { COMPOSITIONS, COMPOSITION_SIZES, Grid, HEADING_SPACE, TEXT_COLUMN_WIDE } from "@/components/Grid";
import { Picture, getImageSize } from "@/components/media/Picture";
import { FadeIn } from "@/components/motion/FadeIn";
import { TransitionLink } from "@/components/providers/PageTransition";
import type { Project } from "@/data/projects";
import { ui, type Lang } from "@/lib/i18n-core";

/**
 * Fechamento escuro: a página termina apontando para o próximo projeto —
 * título grande na coluna da tipografia e a capa dele inteira, nas colunas
 * 1–8, com autor e contexto ao lado, na base. Uma composição só (e um link
 * só) no lugar do par "outros projetos" + "próximo projeto", que repetia o
 * mesmo projeto. O rodapé continua no mesmo preto, sem emenda.
 */
export function ProjectClosing({ next, lang }: { next: Project; lang: Lang }) {
  const t = ui(lang);
  const { width, height } = getImageSize(next.hero.src);
  return (
    <section
      aria-label={t.nextProject}
      className="theme-dark mt-30 bg-night py-30 text-paper md:mt-45 md:py-45 xl:mt-60 xl:pb-45 xl:pt-60"
    >
      <TransitionLink href={`/projetos/${next.slug}`} className="group focus-ring block">
        <Grid>
          <div className={TEXT_COLUMN_WIDE}>
            <span className="block text-16 text-muted">{t.nextProject}</span>
            {/* O sublinhado do hover fica só sob as palavras. */}
            <FadeIn as="span" className="mt-4 block text-balance text-40 font-normal md:text-80 xl:text-120">
              <span className="link-underline [-webkit-box-decoration-break:clone] [box-decoration-break:clone]">{next.title}</span>
            </FadeIn>
          </div>
        </Grid>
        <Grid className={`${HEADING_SPACE} items-end gap-y-6`}>
          <span className={`block overflow-hidden ${COMPOSITIONS.left[0]}`} style={{ aspectRatio: `${width}/${height}` }}>
            <Picture
              src={next.hero.src}
              alt={next.hero.alt}
              sizes={COMPOSITION_SIZES.left[0]}
              className="block h-full w-full"
              imgClassName="transition-transform duration-[1200ms] ease-expo-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </span>
          <span className="col-span-full text-16 md:col-start-7 md:col-span-2 xl:col-start-9 xl:col-span-4">
            <span className="block">{next.cardAuthor}</span>
            <span className="block text-muted">{next.location}</span>
          </span>
        </Grid>
      </TransitionLink>
    </section>
  );
}
