// Idiomas do site: português (padrão, sempre) e inglês. Este arquivo não
// tem "use client" — serve tanto aos componentes de servidor (que recebem
// `lang` por prop) quanto aos de cliente (via useLang, lib/i18n.tsx).

export type Lang = "pt" | "en";
export const LANGS: Lang[] = ["pt", "en"];
export const LANG_KEY = "pb:lang";

const UI = {
  pt: {
    home: "Início",
    about: "Sobre mim",
    contact: "Contato",
    model3d: "Modelo 3D",
    drawings: "Plantas e cortes",
    numbers: "Números do projeto",
    specs: "Ficha técnica",
    tools: "Ferramentas",
    credits: "Créditos",
    authorship: "Autoria",
    projectBy: "Projeto de autoria de",
    modeledBy: "Modelagem e desenho técnico por Pedro Braga.",
    nextProject: "Próximo projeto",
    portraitAlt: "Retrato de Pedro Braga, arquiteto e urbanista",
    viewProject: "Ver projeto",
    enlarge: "Ampliar",
    close: "Fechar",
    closeBack: "Fechar e voltar",
    prevImage: "Imagem anterior",
    nextImage: "Próxima imagem",
    gallery: "Galeria de imagens do projeto",
    images: "Imagens",
    imagesNote: "Visualizações digitais do projeto. Não são fotografias.",
    backToTop: "Voltar ao topo",
    rights: "Todos os direitos reservados.",
    role: "Arquiteto e Urbanista",
    city: "São Paulo, SP",
    region: "São Paulo, SP e Sul de Minas",
    language: "Idioma",
    projects: "Projetos",
    loaderWords: ["Arquitetura.", "Urbanismo.", "Interiores."],
    bioBefore: "Sou Pedro Braga, Arquiteto e Urbanista brasileiro, natural de São Paulo – SP, formado pela ",
    bioAfter: ".",
  },
  en: {
    home: "Home",
    about: "About",
    contact: "Contact",
    model3d: "3D model",
    drawings: "Plans and sections",
    numbers: "Project figures",
    specs: "Technical sheet",
    tools: "Tools",
    credits: "Credits",
    authorship: "Authorship",
    projectBy: "Project by",
    modeledBy: "Modeling and technical drawings by Pedro Braga.",
    nextProject: "Next project",
    portraitAlt: "Portrait of Pedro Braga, architect and urban planner",
    viewProject: "View project",
    enlarge: "Enlarge",
    close: "Close",
    closeBack: "Close and go back",
    prevImage: "Previous image",
    nextImage: "Next image",
    gallery: "Project image gallery",
    images: "Images",
    imagesNote: "Digital visualizations of the project. Not photographs.",
    backToTop: "Back to top",
    rights: "All rights reserved.",
    role: "Architect and Urban Planner",
    city: "São Paulo, SP",
    region: "São Paulo, SP and southern Minas Gerais",
    language: "Language",
    projects: "Projects",
    loaderWords: ["Architecture.", "Urbanism.", "Interiors."],
    bioBefore: "I'm Pedro Braga, a Brazilian architect and urban planner from São Paulo – SP, graduated from ",
    bioAfter: ".",
  },
} as const;

export type UiStrings = (typeof UI)["pt"];

export function ui(lang: Lang): UiStrings {
  return UI[lang] as UiStrings;
}
