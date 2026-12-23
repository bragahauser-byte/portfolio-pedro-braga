import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { ProjectGallery } from "@/components/gallery/ProjectGallery";
import { ProjectClosing } from "@/components/project/ProjectClosing";
import { ProjectDrawings } from "@/components/project/ProjectDrawings";
import { ProjectHero } from "@/components/project/ProjectHero";
import { ProjectModel } from "@/components/project/ProjectModel";
import { ProjectNumbers } from "@/components/project/ProjectNumbers";
import { ProjectOpening } from "@/components/project/ProjectOpening";
import { ProjectSection } from "@/components/project/ProjectSection";
import { ProjectSpecs } from "@/components/project/ProjectSpecs";
import { ProjectTopBar } from "@/components/project/ProjectTopBar";
import { Surface } from "@/components/providers/Surface";
import { getNextProject, getProjectBySlug, projects, type Project } from "@/data/projects";
import { localizeProject } from "@/data/projects-en";
import { SECTIONS_BEFORE_MODEL, galleryItems } from "@/lib/gallery";
import { Localized } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n-core";
import { buildMetadata, pageJsonLd, projectJsonLd } from "@/lib/seo";

// Static export: toda rota dinâmica precisa ser gerada no build.
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const project = getProjectBySlug(params.slug);
  if (!project) {
    return buildMetadata({ path: `/projetos/${params.slug}` });
  }
  return buildMetadata({
    title: `${project.title}, ${project.location} — Pedro Braga, Arquiteto e Urbanista`,
    description: project.metaDescription,
    path: `/projetos/${project.slug}`,
    image: { src: project.hero.src, alt: project.hero.alt },
    type: "article",
  });
}

function ProjectBody({ project, lang }: { project: Project; lang: Lang }) {
  const next = localizeProject(getNextProject(project.slug), lang);
  const localized = localizeProject(project, lang);

  return (
    <>
      <ProjectTopBar slug={project.slug} />
      <main>
        <ProjectHero project={localized} />
        <ProjectGallery items={galleryItems(localized)}>
          <ProjectOpening project={localized} />
          {localized.sections.slice(0, SECTIONS_BEFORE_MODEL).map((section) => (
            <ProjectSection key={section.title} section={section} />
          ))}
          <ProjectModel project={localized} lang={lang} />
          {localized.sections.slice(SECTIONS_BEFORE_MODEL).map((section) => (
            <ProjectSection key={section.title} section={section} />
          ))}
          <ProjectDrawings drawings={localized.drawings} lang={lang} />
        </ProjectGallery>
        <ProjectNumbers numbers={localized.numbers} lang={lang} />
        <ProjectSpecs project={localized} lang={lang} />
        <ProjectClosing next={next} lang={lang} />
      </main>
      <Footer theme="dark" lang={lang} variant="project" />
      <Surface />
    </>
  );
}

/**
 * Página de projeto, de cima para baixo: faixa fixa (Pedro Braga / ×) →
 * título e frase na coluna da tipografia → capa → conceito → modelo 3D
 * (capítulo horizontal) → demais seções → plantas e cortes (capítulo
 * horizontal) → números → ficha técnica → próximo projeto → rodapé.
 * Toda imagem abre o visualizador do projeto (ProjectGallery). Renderizada nos
 * dois idiomas; <Localized> mostra o escolhido. Tudo vem de data/.
 */
export default function ProjectPage({ params }: { params: { slug: string } }) {
  const project = getProjectBySlug(params.slug);
  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            pageJsonLd({
              path: `/projetos/${project.slug}`,
              name: `${project.title}, ${project.location} — Pedro Braga`,
              description: project.metaDescription,
              crumbs: [{ name: project.title, path: `/projetos/${project.slug}` }],
              image: project.hero.src,
              extra: [projectJsonLd(project)],
            }),
          ),
        }}
      />
      <Localized pt={<ProjectBody project={project} lang="pt" />} en={<ProjectBody project={project} lang="en" />} />
    </div>
  );
}
