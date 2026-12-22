import type { Project } from "@/data/projects";
import { ui, type Lang } from "./i18n-core";

export type GalleryItem = {
  src: string;
  alt: string;
  /** Legenda curta do visualizador (nome do desenho ou tipo da imagem). */
  caption: string;
};

/** Seção que vem antes do modelo 3D: conceito → modelo → resto da história. */
export const SECTIONS_BEFORE_MODEL = 1;

/** Todas as imagens do projeto na ordem em que aparecem na página, sem repetir. */
export function galleryItems(project: Project, lang: Lang): GalleryItem[] {
  const t = ui(lang);
  const fromSections = (sections: Project["sections"]) =>
    sections
      .flatMap((section) => section.media ?? [])
      .flatMap((media) => media.images)
      .map((image) => ({ src: image.src, alt: image.alt, caption: t.visualization }));

  const all: GalleryItem[] = [
    { src: project.hero.src, alt: project.hero.alt, caption: t.visualization },
    ...fromSections(project.sections.slice(0, SECTIONS_BEFORE_MODEL)),
    ...(project.model3d ?? []).map((image) => ({ src: image.src, alt: image.alt, caption: t.model3d })),
    ...project.opening.map((image) => ({ src: image.src, alt: image.alt, caption: t.visualization })),
    ...fromSections(project.sections.slice(SECTIONS_BEFORE_MODEL)),
    ...project.drawings,
  ];
  const seen = new Set<string>();
  return all.filter((item) => !seen.has(item.src) && seen.add(item.src));
}
