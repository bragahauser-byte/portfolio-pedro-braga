import type { Metadata, Viewport } from "next";
import { AboutView } from "@/components/about/AboutView";
import { buildMetadata, pageJsonLd, PORTRAIT } from "@/lib/seo";

const TITLE = "Sobre Pedro Braga — Arquiteto e Urbanista em São Paulo e no Sul de Minas";
const DESCRIPTION =
  "Pedro Braga, arquiteto e urbanista formado pela FMU – FIAM FAAM, nascido em São Paulo e com raízes em Minas Gerais. Arquitetura, urbanismo e interiores em São Paulo e no Sul de Minas.";

export function generateMetadata(): Metadata {
  return buildMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/sobre-mim",
    image: { src: PORTRAIT, alt: "Retrato de Pedro Braga, arquiteto e urbanista" },
  });
}

export const viewport: Viewport = {
  themeColor: "#000000",
};

const BIO = {
  pt: [
    "Nasci, cresci e vivo em São Paulo, mas minhas raízes familiares estão em Minas Gerais. A cidade, pela sua escala, diversidade e constante transformação, despertou em mim diferentes formas de observar e compreender a arquitetura. Viajar e conhecer novos lugares, culturas e modos de viver ampliou ainda mais esse olhar, fazendo da observação uma parte importante do meu processo de aprendizado.",
    "Minha relação com a arquitetura vai além do projeto. Tenho grande interesse pelas artes e procuro compreender os espaços também através do cotidiano: dos percursos, das rotinas, das relações entre as pessoas e das diferentes maneiras de ocupar e transformar um lugar. Acredito que muito do que aprendemos sobre arquitetura está justamente no viver.",
    "Tenho especial interesse por Design de Interiores e pelos elementos que influenciam diretamente a experiência dos ambientes, como iluminação, acústica, materialidade e conforto. Gosto de entender como cada uma dessas escolhas pode transformar não apenas a percepção de um espaço, mas também a forma como ele é utilizado.",
    "A curiosidade é uma característica presente no meu processo criativo. Mesmo em meio às ferramentas digitais, mantenho o desenho à mão como uma forma de explorar ideias, observar e pensar arquitetura — do primeiro traço às decisões que constroem o projeto.",
  ],
  en: [
    "I was born, grew up and still live in São Paulo, but my family roots are in Minas Gerais. The city, with its scale, diversity and constant transformation, awakened in me different ways of observing and understanding architecture. Traveling and getting to know new places, cultures and ways of living broadened that view even further, making observation an important part of my learning process.",
    "My relationship with architecture goes beyond design. I have a deep interest in the arts and try to understand spaces through everyday life as well: the routes, the routines, the relationships between people and the different ways of occupying and transforming a place. I believe much of what we learn about architecture lies precisely in living.",
    "I'm especially interested in Interior Design and in the elements that directly shape the experience of a space, such as lighting, acoustics, materiality and comfort. I like to understand how each of these choices can transform not only the perception of a space, but also the way it is used.",
    "Curiosity is part of my creative process. Even amid digital tools, I keep drawing by hand as a way to explore ideas, observe and think about architecture — from the first sketch to the decisions that build the project.",
  ],
};

export default function SobreMimPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            pageJsonLd({
              type: "ProfilePage",
              path: "/sobre-mim",
              name: TITLE,
              description: DESCRIPTION,
              crumbs: [{ name: "Sobre mim", path: "/sobre-mim" }],
              image: PORTRAIT,
            }),
          ),
        }}
      />
      <AboutView paragraphs={BIO} />
    </>
  );
}
