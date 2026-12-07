import type { Metadata } from "next";
import { HomeGallery, type GalleryProject } from "@/components/home/HomeGallery";
import { sortedProjects } from "@/data/projects";
import { localizeProject } from "@/data/projects-en";
import type { Lang } from "@/lib/i18n-core";
import { buildMetadata, DEFAULT_DESCRIPTION, DEFAULT_TITLE, pageJsonLd } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildMetadata({ path: "/" });
}

function galleryProjects(lang: Lang): GalleryProject[] {
  return sortedProjects.map((project) => {
    const p = localizeProject(project, lang);
    return { slug: p.slug, name: p.wheelName, shots: [{ src: p.hero.src, alt: p.hero.alt }, ...p.shots] };
  });
}

/** Home: a galeria horizontal de projetos (components/home/HomeGallery.tsx). */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(pageJsonLd({ type: "CollectionPage", path: "/", name: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION })),
        }}
      />
      <HomeGallery pt={galleryProjects("pt")} en={galleryProjects("en")} />
    </>
  );
}
