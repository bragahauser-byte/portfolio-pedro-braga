// Versão em inglês dos textos dos projetos. O português (data/projects.ts)
// é a fonte; aqui só entra o que muda de idioma, na mesma ordem das listas
// de lá (seções, números, ficha técnica, desenhos). Imagens, números e
// créditos de escritório não mudam.
import type { Lang } from "@/lib/i18n-core";
import type { Project } from "./projects";

type ProjectEn = {
  title: string;
  wheelName: string;
  subtitle: string;
  shortText: string;
  location: string;
  sections: { title: string; body: string }[];
  model3dText: string;
  numbers: string[];
  specs: { label: string; value: string }[];
  software: { value: string; label: string };
  authorship?: { title: string; body: string };
  drawings: string[];
  cardAuthor: string;
  cardLabel: string;
};

const EN: Record<string, ProjectEn> = {
  "eixo-oratorio": {
    title: "Eixo Oratório Mixed-Use",
    wheelName: "Eixo Oratório",
    subtitle: "A shared axis that connects metro, retail and housing around a central square.",
    shortText: "Undergraduate Final Project — Parque São Lucas, east side of São Paulo, SP.",
    location: "São Paulo, SP",
    model3dText:
      "Modeled in SketchUp, the complex was studied in 3D from the site plan down to street level: the massing of the towers over the podium, the relationship with the monorail and the stepped square that guides the pedestrian route.",
    sections: [
      {
        title: "The concept",
        body: "Eixo Oratório grows from a central square that organizes pedestrian flow between Oratório and Anhaia Mello avenues. The project expands the neighborhood's shared spaces, bringing retail, services and housing together along a single urban route.",
      },
      {
        title: "The square and the route",
        body: "The gallery bridges the level difference between the two avenues with a staircase and ramp on the west façade, with benches and trees that turn circulation into a vertical square — open to residents, workers and users of Oratório Station.",
      },
      {
        title: "The retail ground floor",
        body: "Fourteen shops of different sizes occupy the ground floor, including a barbershop, a clothing store, a mini-market and snack bars. A bike park for 200 bicycles connects with the Anhaia Mello Avenue cycle lane, making the gallery a stopping point for cyclists as well.",
      },
      {
        title: "The north façade",
        body: "Wide openings provide cross ventilation, daylight and visual connection between the interior and the public space. The area also hosts temporary events such as fairs and community activities, reinforcing the open character of the project.",
      },
      {
        title: "The building's uses",
        body: "Beyond the retail ground floor, the complex brings together offices, coworking, an auditorium, exhibition spaces and multipurpose rooms. On the first floor, a gym and a bookstore anchor flexible areas for exhibitions and artistic performances.",
      },
      {
        title: "The urban context",
        body: "Set in a predominantly residential area with little commercial diversity, the project places greater emphasis on retail and services, establishing itself as a hub of activity for the region.",
      },
    ],
    numbers: ["Apartments", "Built area", "Office units", "Retail shops"],
    specs: [
      { label: "Location", value: "São Paulo, SP" },
      { label: "Use", value: "Mixed-use" },
      { label: "Site area", value: "7,406.84 m²" },
      { label: "FAR (Floor Area Ratio)", value: "3.91 (28,995.04 m²)" },
      { label: "Site coverage", value: "0.67" },
      {
        label: "Program",
        value:
          "136 apartments, residential parking, 110 office units, coworking, 102-seat auditorium, 16 retail shops, public restrooms, bike park and leisure area",
      },
    ],
    software: { value: "SketchUp + AutoCAD", label: "Modeling and technical drawings" },
    authorship: {
      title: "Architecture and Urbanism — Pedro Braga",
      body: "Undergraduate Final Project advised by Braz Casagrande, presented at FIAM-FAAM University Center.",
    },
    drawings: [
      "Ground floor retail plan",
      "Basement parking plan",
      "First floor plan",
      "Second floor plan",
      "Typical floor plan",
      "Typical residential floor plan",
      "Apartment types legend",
      "Roof plan",
      "Technical section A",
      "Technical section B",
      "North elevation",
      "South elevation",
      "East elevation",
      "West elevation",
    ],
    cardAuthor: "Undergraduate Final Project",
    cardLabel: "Eixo Oratório Mixed-Use",
  },
  "area-gourmet-gj": {
    title: "Área Gourmet G&J",
    wheelName: "Área Gourmet G&J",
    subtitle: "From an idle backyard to a space for gathering, rest and connection.",
    shortText: "Residential renovation in Borda da Mata, MG, with integrated kitchen, lounge and leisure areas.",
    location: "Borda da Mata, MG",
    model3dText:
      "The 3D model, built in SketchUp, guided the integration of kitchen, lounge and leisure: the position of the island, the pergola over the deck and the layout of the furniture before construction.",
    sections: [
      {
        title: "The concept",
        body: "The project began with the idea of turning an underused backyard into a gourmet area for time with friends and family. The intervention sought to create a comfortable, welcoming setting that integrates kitchen, lounge and leisure in a single space, designed for hosting without losing the feeling of home.",
      },
      {
        title: "The materials",
        body: "The contemporary language incorporates industrial references through metal structures, frames and black elements, balanced by wood, greenery and predominantly warm lighting. The landscaping takes part in each space and makes the whole lighter and more inviting — more than a new function for the backyard, a place to stay.",
      },
    ],
    numbers: ["Integrated spaces", "Renovated area", "Project year"],
    specs: [{ label: "Location", value: "Borda da Mata, MG" }],
    software: { value: "SketchUp + AutoCAD", label: "Modeling and technical drawings" },
    drawings: ["Technical sketch study", "Floor plan", "Technical section A", "Technical section B"],
    cardAuthor: "Nathalia Trotta Arquitetura",
    cardLabel: "Área Gourmet G&J — 2026",
  },
};

/** O projeto no idioma pedido (o português volta como está). */
export function localizeProject(project: Project, lang: Lang): Project {
  const en = EN[project.slug];
  if (lang === "pt" || !en) return project;
  return {
    ...project,
    title: en.title,
    wheelName: en.wheelName,
    subtitle: en.subtitle,
    shortText: en.shortText,
    location: en.location,
    model3dText: en.model3dText,
    sections: project.sections.map((section, i) => ({ ...section, ...(en.sections[i] ?? {}) })),
    numbers: project.numbers.map((number, i) => ({ ...number, label: en.numbers[i] ?? number.label })),
    specs: project.specs.map((spec, i) => en.specs[i] ?? spec),
    software: en.software,
    credits: {
      ...project.credits,
      authorship: project.credits.authorship && en.authorship ? en.authorship : project.credits.authorship,
    },
    drawings: project.drawings.map((drawing, i) => ({ ...drawing, caption: en.drawings[i] ?? drawing.caption })),
    cardAuthor: en.cardAuthor,
    cardLabel: en.cardLabel,
  };
}
