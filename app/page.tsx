import type { Metadata } from "next";
import { HomeWheel, type WheelProject } from "@/components/home/HomeWheel";
import { sortedProjects } from "@/data/projects";
import { localizeProject } from "@/data/projects-en";
import type { Lang } from "@/lib/i18n-core";
import { buildMetadata, personJsonLd } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildMetadata({ path: "/" });
}

function wheelProjects(lang: Lang): WheelProject[] {
  return sortedProjects.map((project) => {
    const p = localizeProject(project, lang);
    return {
      slug: p.slug,
      name: p.wheelName,
      caption: p.cardAuthor,
      shots: [{ src: p.hero.src, alt: p.hero.alt }, ...p.shots],
    };
  });
}

/** Home: a roda de projetos (components/home/HomeWheel.tsx). */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <HomeWheel pt={wheelProjects("pt")} en={wheelProjects("en")} />
    </>
  );
}
