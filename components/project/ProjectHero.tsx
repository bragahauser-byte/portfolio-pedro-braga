import { Grid, TEXT_COLUMN, TEXT_COLUMN_WIDE } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import type { Project } from "@/data/projects";

/**
 * Abertura do projeto, medida na referência (Idea Zarvos, "Edifício Oito"):
 * título 120px, frase de abertura 20/24 e linha cinza 14/20 — tudo na
 * coluna da tipografia. Desktop: título → frase 80px, frase → cinza 16px.
 *
 * Ao abrir o projeto pela home, o texto só entra depois que a foto termina
 * de expandir e assentar na capa: sobe de leve (28px) num fade lento.
 * `data-pt-hide`: some quando o projeto fecha de volta para a home.
 */
export function ProjectHero({ project }: { project: Project }) {
  return (
    <section className="pt-12 md:pt-16">
      <Grid>
        <div data-pt-hide className={TEXT_COLUMN_WIDE}>
          <FadeIn immediate y={28} duration={1.2} delay={0.05}>
            <h1 className="text-balance text-40 font-normal md:text-80 xl:text-120">{project.title}</h1>
          </FadeIn>
        </div>
        <div data-pt-hide className={`${TEXT_COLUMN} mt-6 md:mt-10 xl:mt-12`}>
          <FadeIn as="p" immediate y={24} duration={1.2} delay={0.2} className="max-w-text text-pretty text-16 md:text-20">
            {project.subtitle}
          </FadeIn>
          <FadeIn as="p" immediate y={24} duration={1.2} delay={0.3} className="mt-4 max-w-text text-16-tight text-muted md:text-14">
            {project.shortText}
          </FadeIn>
        </div>
      </Grid>
    </section>
  );
}
