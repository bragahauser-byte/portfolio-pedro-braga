import type { Metadata } from "next";
import type { Project } from "@/data/projects";

export const SITE_URL = "https://phbraga.com.br";

export const SITE_NAME = "Pedro Braga";

export const DEFAULT_TITLE = "Pedro Braga | Arquiteto e Urbanista em São Paulo e no Sul de Minas";

export const DEFAULT_DESCRIPTION =
  "Pedro Braga, arquiteto e urbanista formado pela FMU – FIAM FAAM. Arquitetura, urbanismo e interiores em São Paulo, SP, e no Sul de Minas: Pouso Alegre, Borda da Mata, Monte Sião e Tocos do Moji.";

/** Retrato oficial (página Sobre mim), usado nos dados estruturados. */
export const PORTRAIT = "/images/pages/sobre-mim/retrato-pedro-braga.jpg";

/** Onde o Pedro atua — os mesmos lugares da página Sobre mim. */
const CITIES: { name: string; state: string; uf: string }[] = [
  { name: "São Paulo", state: "São Paulo", uf: "SP" },
  { name: "Tocos do Moji", state: "Minas Gerais", uf: "MG" },
  { name: "Borda da Mata", state: "Minas Gerais", uf: "MG" },
  { name: "Pouso Alegre", state: "Minas Gerais", uf: "MG" },
  { name: "Monte Sião", state: "Minas Gerais", uf: "MG" },
];
const AREA_SERVED = CITIES.map((c) => ({
  "@type": "City",
  name: `${c.name}, ${c.uf}`,
  containedInPlace: { "@type": "State", name: c.state, address: { "@type": "PostalAddress", addressRegion: c.uf, addressCountry: "BR" } },
}));

const PERSON_ID = `${SITE_URL}/#pedro-braga`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const DEFAULT_IMAGE = { src: "/og-image.png", alt: "Pedro Braga — Arquiteto e Urbanista", width: 1200, height: 630 };

/**
 * Metadata compartilhada (title, description, canonical, Open Graph,
 * Twitter). Páginas de projeto passam a capa como imagem OG.
 */
export function buildMetadata({
  title,
  description,
  path = "/",
  image,
  type = "website",
}: {
  title?: string;
  description?: string;
  path?: string;
  image?: { src: string; alt: string };
  type?: "website" | "article";
} = {}): Metadata {
  const resolvedTitle = title ?? DEFAULT_TITLE;
  const resolvedDescription = description ?? DEFAULT_DESCRIPTION;
  // trailingSlash: true no next.config — a URL canônica segue o mesmo formato.
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}/`;
  const ogImage = image
    ? { url: `${SITE_URL}${image.src}`, alt: image.alt }
    : { url: `${SITE_URL}${DEFAULT_IMAGE.src}`, alt: DEFAULT_IMAGE.alt, width: DEFAULT_IMAGE.width, height: DEFAULT_IMAGE.height };

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url,
      siteName: SITE_NAME,
      locale: "pt_BR",
      type,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      images: [ogImage.url],
    },
  };
}

/** schema.org/Person — quem o site apresenta (o mesmo @id em todas as páginas). */
export const personJsonLd = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Pedro Braga",
  alternateName: ["Pedro Henrique Braga da Silva", "Pedro Braga Arquiteto", "Arquiteto Pedro Braga"],
  givenName: "Pedro",
  familyName: "Braga",
  jobTitle: "Arquiteto e Urbanista",
  description: DEFAULT_DESCRIPTION,
  url: `${SITE_URL}/`,
  mainEntityOfPage: `${SITE_URL}/sobre-mim/`,
  image: { "@type": "ImageObject", url: `${SITE_URL}${PORTRAIT}`, caption: "Pedro Braga, arquiteto e urbanista" },
  nationality: { "@type": "Country", name: "Brasil" },
  hasOccupation: {
    "@type": "Occupation",
    name: "Arquiteto e Urbanista",
    occupationalCategory: "2141 — Arquitetos e urbanistas",
    occupationLocation: AREA_SERVED,
    skills: "Arquitetura, urbanismo, design de interiores, modelagem 3D e desenho técnico",
  },
  makesOffer: ["Projeto de arquitetura", "Urbanismo", "Design de interiores"].map((name) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name, provider: { "@id": PERSON_ID }, areaServed: AREA_SERVED },
  })),
  email: "mailto:phbraga93@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "São Paulo",
    addressRegion: "SP",
    addressCountry: "BR",
  },
  worksFor: {
    "@type": "Organization",
    name: "Nathalia Trotta Arquitetura e Interiores",
    url: "https://www.nathaliatrottaarquiteta.com.br/",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "FMU – FIAM FAAM",
    alternateName: ["Centro Universitário FMU | FIAM-FAAM", "FMU", "FIAM FAAM"],
    url: "https://portal.fmu.br/",
  },
  knowsAbout: [
    "Arquitetura",
    "Urbanismo",
    "Design de Interiores",
    "Arquitetura Residencial",
    "Arquitetura Comercial",
    "Projetos multifuncionais",
    "AutoCAD",
    "SketchUp",
    "Revit",
  ],
  areaServed: AREA_SERVED,
  sameAs: ["https://www.linkedin.com/in/pedro-braga10/"],
};

const websiteJsonLd = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: "Pedro Braga — Arquiteto e Urbanista",
  alternateName: "phbraga.com.br",
  inLanguage: ["pt-BR", "en"],
  publisher: { "@id": PERSON_ID },
  about: { "@id": PERSON_ID },
};

type Crumb = { name: string; path: string };
const pageUrl = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}/`);

/**
 * Grafo schema.org de uma página: o site, o Pedro, a página (com o tipo
 * certo — WebPage, ProfilePage…) e a trilha de navegação. Extra = nós
 * próprios da página (o projeto, por exemplo).
 */
export function pageJsonLd({
  type = "WebPage",
  path,
  name,
  description,
  crumbs = [],
  extra = [],
  image,
}: {
  type?: "WebPage" | "ProfilePage" | "CollectionPage";
  path: string;
  name: string;
  description: string;
  crumbs?: Crumb[];
  extra?: Record<string, unknown>[];
  image?: string;
}) {
  const url = pageUrl(path);
  const all = [{ name: "Início", path: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteJsonLd,
      personJsonLd,
      {
        "@type": type,
        "@id": `${url}#pagina`,
        url,
        name,
        description,
        inLanguage: "pt-BR",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        ...(type === "ProfilePage" ? { mainEntity: { "@id": PERSON_ID } } : {}),
        ...(image ? { primaryImageOfPage: { "@type": "ImageObject", url: `${SITE_URL}${image}` } } : {}),
        ...(all.length > 1 ? { breadcrumb: { "@id": `${url}#trilha` } } : {}),
      },
      ...(all.length > 1
        ? [
            {
              "@type": "BreadcrumbList",
              "@id": `${url}#trilha`,
              itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: pageUrl(c.path) })),
            },
          ]
        : []),
      ...extra,
    ],
  };
}

/** schema.org/CreativeWork — um por página de projeto (entra no grafo da página). */
export function projectJsonLd(project: Project) {
  const [locality, region] = project.location.split(",").map((x) => x.trim());
  return {
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/projetos/${project.slug}/#projeto`,
    name: project.title,
    description: project.metaDescription,
    url: `${SITE_URL}/projetos/${project.slug}/`,
    image: `${SITE_URL}${project.hero.src}`,
    // Projeto de escritório parceiro: o escritório é o autor e o Pedro
    // contribui com modelagem e desenho técnico.
    ...(project.credits.office
      ? {
          creator: { "@type": "Organization", name: project.credits.office.name, url: project.credits.office.href },
          contributor: { "@id": PERSON_ID },
        }
      : { creator: { "@id": PERSON_ID } }),
    about: "Arquitetura e Urbanismo",
    genre: "Projeto de arquitetura",
    inLanguage: "pt-BR",
    locationCreated: {
      "@type": "Place",
      name: project.location,
      address: { "@type": "PostalAddress", addressLocality: locality, addressRegion: region, addressCountry: "BR" },
    },
  };
}
