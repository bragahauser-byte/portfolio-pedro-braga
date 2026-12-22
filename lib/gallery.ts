import type { Project } from "@/data/projects";

export type GalleryItem = {
  src: string;
  alt: string;
  /** Nome do desenho, sob a prancha na galeria horizontal. */
  caption?: string;
};

/** Seção que vem antes do modelo 3D: conceito → modelo → resto da história. */
export const SECTIONS_BEFORE_MODEL = 1;

/** Todas as imagens do projeto na ordem em que aparecem na página, sem repetir. */
export function galleryItems(project: Project): GalleryItem[] {
  const fromSections = (sections: Project["sections"]) =>
    sections
      .flatMap((section) => section.media ?? [])
      .flatMap((media) => media.images)
      .map((image) => ({ src: image.src, alt: image.alt }));

  const all: GalleryItem[] = [
    { src: project.hero.src, alt: project.hero.alt },
    ...fromSections(project.sections.slice(0, SECTIONS_BEFORE_MODEL)),
    ...(project.model3d ?? []).map((image) => ({ src: image.src, alt: image.alt })),
    ...project.opening.map((image) => ({ src: image.src, alt: image.alt })),
    ...fromSections(project.sections.slice(SECTIONS_BEFORE_MODEL)),
    ...project.drawings,
  ];
  const seen = new Set<string>();
  return all.filter((item) => !seen.has(item.src) && seen.add(item.src));
}
