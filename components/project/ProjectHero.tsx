import { Grid } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import { SplitLines } from "@/components/motion/SplitLines";
import type { Project } from "@/data/projects";
import { ProjectTopLinks } from "./ProjectTopLinks";

/**
 * Topo do projeto, no formato da referência (guidopardini.com): o título
 * grande nas colunas 1–9 e, na mesma faixa, "PT / EN" e "Início" à direita
 * (colunas 11 e 12). Embaixo, uma linha de informação em três colunas do
 * grid: autor/contexto (1–4, caixa alta), a frase de abertura na coluna da
 * tipografia (5–10) e o local (11–12). A capa vem logo depois
 * (ProjectOpening) e é o alvo da foto que expande ao abrir o projeto.
 *
 * `data-pt-hide`: some quando o projeto fecha de volta para a home.
 */
export function ProjectHero({ project }: { project: Project }) {
  return (
    <section className="pt-6 md:pt-10">
      <Grid className="items-start gap-y-6">
        <div data-pt-hide className="col-span-full md:col-span-6 xl:col-span-9">
          <SplitLines
            text={project.title}
            immediate
            delay={0.05}
            className="text-balance text-40 font-normal md:text-56 xl:text-80"
          />
        </div>
        <ProjectTopLinks slug={project.slug} />
      </Grid>

      <Grid className="mt-10 items-start gap-y-4 md:mt-16 xl:mt-20">
        <FadeIn
          as="p"
          immediate
          delay={0.25}
          className="col-span-full text-14 uppercase tracking-[0.06em] md:col-span-2 xl:col-span-4"
        >
          <span data-pt-hide className="block">
            {project.cardAuthor}
          </span>
        </FadeIn>
        <div className="col-span-full md:col-start-3 md:col-span-4 xl:col-start-5 xl:col-span-6">
          <FadeIn as="p" immediate delay={0.3} className="max-w-text text-pretty text-16 md:text-20">
            <span data-pt-hide className="block">
              {project.subtitle}
            </span>
          </FadeIn>
          <FadeIn as="p" immediate delay={0.38} className="mt-2 max-w-text text-14 text-muted">
            <span data-pt-hide className="block">
              {project.shortText}
            </span>
          </FadeIn>
        </div>
        <FadeIn as="p" immediate delay={0.34} className="col-span-full text-14 md:col-start-7 md:col-span-2 xl:col-start-11 xl:col-span-2">
          <span data-pt-hide className="block">
            {project.location}
          </span>
        </FadeIn>
      </Grid>
    </section>
  );
}
