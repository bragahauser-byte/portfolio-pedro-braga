import type { COMPOSITIONS } from "@/components/Grid";

// Dados dos projetos — tudo que aparece em /projetos/[slug] e na Home sai
// daqui, então um projeto novo entra só editando este arquivo:
// 1. Coloque as imagens em /public/images/projects/<slug>/ com nomes
//    descritivos (ex.: fachada-noturna.jpg) e rode `npm run images` para
//    gerar as versões responsivas + data/image-manifest.json.
// 2. Adicione uma entrada abaixo (`order` crescente = ordem na Home).
// 3. /app/projetos/[slug]/page.tsx gera a página via generateStaticParams().
//
// Regra de conteúdo: textos, números e créditos são do Pedro — diagramar
// à vontade, reescrever nunca.

/**
 * Composição das imagens de uma seção (COMPOSITIONS, em components/Grid.tsx).
 * Só quatro: "landscape" (uma deitada, inteira), "left" e "right" (uma
 * vertical, alternando os lados) e "pair" (duas verticais lado a lado). As
 * verticais são exibidas em 3:4; `focal` escolhe o enquadramento e o
 * visualizador mostra sempre a imagem inteira.
 */
export type ImageLayout = keyof typeof COMPOSITIONS;

export type ProjectImage = {
  src: string;
  /** Alt descritivo em pt-BR — o que a imagem realmente mostra. */
  alt: string;
  /** Enquadramento do recorte vertical 3:4 (object-position, ex.: "40% 50%"). */
  focal?: string;
};

export type SectionMedia = {
  layout: ImageLayout;
  images: ProjectImage[];
};

export type ProjectSection = {
  title: string;
  body: string;
  /** Composições mostradas depois do texto, na ordem. */
  media?: SectionMedia[];
};

export type ProjectNumber = {
  value: number;
  /** Unidade em sobrescrito, ex.: "m²". */
  unit?: string;
  label: string;
  /** Count-up ao entrar na tela. Anos ficam estáticos. */
  animate: boolean;
  /** Sem separador de milhar (anos: 2026, não 2.026). */
  plain?: boolean;
};

export type Spec = {
  label: string;
  value: string;
};

/** Desenho técnico (planta, corte, elevação, croqui) — sempre object-contain. */
export type Drawing = {
  src: string;
  alt: string;
  /** Legenda curta mostrada sob o desenho. */
  caption: string;
};

export type Credits = {
  /**
   * Autoria quando o projeto é do Pedro (ex.: TFG). Mostrado na ficha
   * técnica como "Autoria".
   */
  authorship?: { title: string; body: string };
  /**
   * Escritório autor quando o Pedro fez só modelagem/desenho técnico.
   * Vira a linha "Projeto de autoria de <office>. Modelagem e desenho
   * técnico por Pedro Braga." e substitui `authorship`.
   */
  office?: { name: string; href: string };
};

export type Project = {
  /** Slug da URL — /projetos/[slug] */
  slug: string;
  title: string;
  /** Nome curto na roda de projetos da home (em caixa alta lá). */
  wheelName: string;
  /**
   * Fotos da faixa ao lado da roda, na home, depois da capa (que é sempre
   * a primeira e é a que expande ao abrir o projeto).
   */
  shots: ProjectImage[];
  /** Frase de abertura, em lead sob o título. */
  subtitle: string;
  /** Linha factual curta, em cinza, sob a frase de abertura. */
  shortText: string;
  /** "Cidade, UF" — também usado no JSON-LD (lib/seo.ts). */
  location: string;
  /** Meta description da página (~150–160 caracteres). */
  metaDescription: string;
  /** Capa: card da Home, primeira imagem da abertura e imagem OG. */
  hero: ProjectImage;
  /**
   * Imagens do modelo 3D, num capítulo horizontal logo depois da primeira
   * seção (SECTIONS_BEFORE_MODEL, em lib/gallery.ts).
   */
  model3d?: ProjectImage[];
  /** Texto curto que apresenta o modelo 3D (como o das seções). */
  model3dText?: string;
  /** Demais imagens fortes empilhadas na abertura, depois da capa. */
  opening: ProjectImage[];
  sections: ProjectSection[];
  numbers: ProjectNumber[];
  /** Ficha técnica — só o que existe; linhas sem dado não entram. */
  specs: Spec[];
  software: { value: string; label: string };
  credits: Credits;
  drawings: Drawing[];
  /** Lado esquerdo da legenda do card (autor/escritório ou contexto). */
  cardAuthor: string;
  /** Quando o autor tem site próprio, o nome vira link externo. */
  cardAuthorHref?: string;
  /** Lado direito da legenda do card, em cinza. */
  cardLabel: string;
  /** Ordem na Home. */
  order: number;
};

const EIXO = "/images/projects/eixo-oratorio";
const GJ = "/images/projects/area-gourmet-gj";
// Visualizações editoriais: enquadramentos novos feitos sobre o modelo 3D e
// conferidos contra ele (procedência em docs/editorial/manifest.json).
const EIXO_ED = "/assets/editorial/eixo-oratorio";
const GJ_ED = "/assets/editorial/area-gourmet-gj";

export const projects: Project[] = [
  {
    slug: "eixo-oratorio",
    title: "Multifuncional Eixo Oratório",
    wheelName: "Eixo Oratório",
    shots: [
      { src: `${EIXO_ED}/praca-percurso-manha.jpg`, alt: "Praça em níveis vista do alto" },
      { src: `${EIXO_ED}/fachada-paineis.jpg`, alt: "Painéis da fachada de uma das torres" },
      { src: `${EIXO_ED}/galeria-escada-verde.jpg`, alt: "Galeria coberta do térreo e a escada verde" },
    ],
    subtitle:
      "Um eixo de convivência que conecta metrô, comércio e moradia a partir de uma praça central.",
    shortText: "Trabalho Final de Graduação — Parque São Lucas, zona leste de São Paulo, SP.",
    location: "São Paulo, SP",
    metaDescription:
      "Multifuncional Eixo Oratório: Trabalho Final de Graduação de Pedro Braga na zona leste de São Paulo, unindo metrô, comércio e moradia numa praça central.",
    // TODO: ano do TFG não consta nos dados — confirmar com o Pedro.
    hero: {
      src: `${EIXO_ED}/capa-conjunto-crepusculo.jpg`,
      alt: "Multifuncional Eixo Oratório depois do pôr do sol: as duas torres sobre o embasamento branco, o monotrilho em primeiro plano e o bairro de casas baixas até o horizonte",
    },
    model3d: [
      {
        src: `${EIXO}/modelo-3d-01.jpg`,
        alt: "Vista aérea do modelo 3D: as duas torres residenciais sobre o embasamento comercial, com a praça ajardinada e o acesso verde",
      },
      {
        src: `${EIXO}/modelo-3d-02.jpg`,
        alt: "Vista aérea do modelo 3D junto ao monotrilho, mostrando as torres, o embasamento e a passarela de acesso",
      },
      {
        src: `${EIXO}/modelo-3d-03.jpg`,
        alt: "Elevação frontal do modelo 3D a partir da avenida, com as torres e a galeria comercial no térreo",
      },
      {
        src: `${EIXO}/modelo-3d-04.jpg`,
        alt: "Perspectiva do modelo 3D ao nível da rua, com o embasamento comercial em balanço e as torres ao fundo",
      },
      {
        src: `${EIXO}/modelo-3d-05.jpg`,
        alt: "Modelo 3D da praça em níveis, com rampas, escadarias e canteiros que vencem o desnível do terreno",
      },
      {
        src: `${EIXO}/modelo-3d-06.jpg`,
        alt: "Modelo 3D do acesso pela praça, com a escadaria ajardinada levando à galeria sob a torre",
      },
      {
        src: `${EIXO}/modelo-3d-07.jpg`,
        alt: "Modelo 3D da passagem pública sob o edifício, com árvores e a escada verde de acesso",
      },
      {
        src: `${EIXO}/modelo-3d-08.jpg`,
        alt: "Modelo 3D da galeria em pilotis no térreo, aberta para o paisagismo",
      },
      {
        src: `${EIXO}/modelo-3d-09.jpg`,
        alt: "Implantação do modelo 3D vista de cima, com o conjunto, a praça central e a linha do monotrilho",
      },
    ],
    model3dText:
      "Modelado no SketchUp, o conjunto foi estudado em 3D da implantação ao nível da rua: a volumetria das torres sobre o embasamento, a relação com o monotrilho e a praça em níveis que conduz o percurso do pedestre.",
    opening: [],
    sections: [
      {
        title: "O conceito",
        body: "O Eixo Oratório nasce de uma praça central que articula o fluxo de pedestres entre as avenidas Oratório e Anhaia Mello. O projeto amplia os espaços coletivos do bairro, integrando comércio, serviços e moradia em um só percurso urbano.",
        media: [
          {
            layout: "landscape",
            images: [
              {
                src: `${EIXO_ED}/avenida-monotrilho-tarde.jpg`,
                alt: "O conjunto visto da altura da Estação Oratório: a avenida em três faixas, a ciclovia e os pilares do monotrilho no canteiro central, e a praça em níveis diante da torre",
              },
            ],
          },
        ],
      },
      {
        title: "A praça e o percurso",
        body: "A galeria vence o desnível entre as duas avenidas por meio de uma escadaria e rampa na fachada oeste, com bancos e árvores que transformam a circulação em uma praça verticalizada — acessível a moradores, trabalhadores e usuários da Estação Oratório.",
        media: [
          {
            layout: "pair",
            images: [
              {
                src: `${EIXO_ED}/praca-percurso-manha.jpg`,
                alt: "Praça em níveis vista do alto, pela manhã, com escadarias, rampa e canteiros que levam à entrada sob o edifício",
              },
              {
                src: `${EIXO_ED}/galeria-escada-verde.jpg`,
                alt: "Galeria coberta do térreo na sombra, com a escada verde ao fundo, os pilares brancos e o pátio arborizado ao sol",
              },
            ],
          },
        ],
      },
      {
        // TODO: o texto diz "Catorze lojas", mas Números do projeto e a
        // Composição dizem 16 lojas comerciais — aguardando o Pedro
        // confirmar o número. Nada foi alterado.
        title: "O térreo comercial",
        body: "Catorze lojas de diferentes dimensões ocupam o térreo, entre barbearia, loja de roupas, minimercado e lanchonetes. Um bicicletário para 200 bicicletas dialoga com a ciclovia da Avenida Anhaia Mello, tornando a galeria também um ponto de parada para ciclistas.",
        media: [
          {
            layout: "right",
            images: [
              {
                src: `${EIXO_ED}/embasamento-rua.jpg`,
                alt: "Embasamento branco visto da calçada, com a passagem coberta e as vitrines do térreo sob a torre residencial",
              },
            ],
          },
        ],
      },
      {
        title: "A fachada norte",
        body: "Vãos amplos garantem ventilação cruzada, luz natural e visibilidade entre o interior e o espaço público. O setor recebe ainda eventos temporários, como feiras e atividades comunitárias, reforçando o caráter aberto do projeto.",
        media: [
          {
            layout: "pair",
            images: [
              {
                src: `${EIXO_ED}/fachada-paineis.jpg`,
                alt: "Trecho da fachada da torre mais alta, com os painéis verticais em grafite, verde e terracota entre as lajes brancas",
              },
              {
                src: `${EIXO_ED}/torre-quina-manha.jpg`,
                alt: "Quina da torre mais baixa pela manhã, com os painéis em terracota, as jardineiras e os brises escuros na lateral",
              },
            ],
          },
        ],
      },
      {
        title: "Os usos do edifício",
        body: "Além do térreo comercial, o multifuncional reúne escritórios, coworking, auditório, espaços expositivos e ambientes multiuso. No primeiro pavimento, uma academia e uma livraria ancoram áreas flexíveis para exposições e apresentações artísticas.",
        media: [
          {
            layout: "landscape",
            images: [
              {
                src: `${EIXO_ED}/galeria-expositiva-tarde.jpg`,
                alt: "Espaço expositivo vazio no fim da tarde, com o sol entrando por cima do peitoril, os pilares brancos e três desenhos na parede",
              },
            ],
          },
        ],
      },
      {
        title: "O contexto urbano",
        body: "Inserido em um entorno predominantemente residencial e com baixa diversidade comercial, o projeto propõe maior ênfase em comércio e serviços, consolidando-se como um polo de atividades para a região.",
        media: [
          {
            layout: "landscape",
            images: [
              {
                src: `${EIXO}/vista-superior-conjunto.png`,
                alt: "Vista superior do conjunto: as coberturas, os pátios ajardinados e a praça central entre a via elevada do monotrilho e as ruas do bairro",
              },
            ],
          },
          {
            layout: "left",
            images: [
              {
                src: `${EIXO_ED}/varandas-fachada-manha.jpg`,
                alt: "Detalhe da torre residencial pela manhã: as varandas recuadas com peitoril de alvenaria e as janelas em molduras salientes, com a sombra marcada na parede branca",
              },
            ],
          },
        ],
      },
    ],
    numbers: [
      { value: 136, label: "Apartamentos", animate: true },
      { value: 28995, unit: "m²", label: "Área construída", animate: true },
      { value: 110, label: "Salas comerciais", animate: true },
      // TODO: 16 aqui e na Composição, "Catorze lojas" no texto do térreo —
      // confirmar com o Pedro.
      { value: 16, label: "Lojas comerciais", animate: true },
    ],
    specs: [
      { label: "Local", value: "São Paulo, SP" },
      { label: "Uso", value: "Misto" },
      { label: "Área do terreno", value: "7.406,84 m²" },
      { label: "CA (Coeficiente de Aproveitamento)", value: "3,91 (28.995,04 m²)" },
      { label: "TO (Taxa de Ocupação)", value: "0,67" },
      {
        label: "Composição",
        value:
          "136 apartamentos, estacionamento residencial, 110 salas comerciais, coworking, auditório para 102 lugares, 16 lojas comerciais, banheiros públicos, bicicletário e área de lazer",
      },
    ],
    software: { value: "SketchUp + AutoCAD", label: "Modelagem e desenho técnico" },
    credits: {
      authorship: {
        title: "Arquitetura e Urbanismo — Pedro Braga",
        body: "Trabalho Final de Graduação orientado por Braz Casagrande, apresentado na FIAM-FAAM Centro Universitário.",
      },
    },
    // Ordem das pranchas conferida contra os arquivos: Térreo → Subsolo →
    // 1º Pav. → 2º Pav. → Pavimento Tipo → Tipo Residencial (+ legenda das
    // tipologias) → Coberturas → Corte A → Corte B → Elevações N, S, L, O.
    drawings: [
      {
        src: `${EIXO}/planta-terreo-comercial.jpg`,
        alt: "Planta do térreo comercial — Multifuncional Eixo Oratório",
        caption: "Planta do térreo comercial",
      },
      {
        src: `${EIXO}/planta-subsolo-estacionamento.jpg`,
        alt: "Planta do subsolo com estacionamento — Multifuncional Eixo Oratório",
        caption: "Planta do subsolo com estacionamento",
      },
      {
        src: `${EIXO}/planta-primeiro-pavimento.jpg`,
        alt: "Planta do primeiro pavimento — Multifuncional Eixo Oratório",
        caption: "Planta do primeiro pavimento",
      },
      {
        src: `${EIXO}/planta-segundo-pavimento.jpg`,
        alt: "Planta do segundo pavimento — Multifuncional Eixo Oratório",
        caption: "Planta do segundo pavimento",
      },
      {
        src: `${EIXO}/planta-pavimento-tipo.jpg`,
        alt: "Planta do pavimento tipo — Multifuncional Eixo Oratório",
        caption: "Planta do pavimento tipo",
      },
      {
        src: `${EIXO}/planta-pavimento-tipo-residencial.jpg`,
        alt: "Planta do pavimento tipo residencial — Multifuncional Eixo Oratório",
        caption: "Planta do pavimento tipo residencial",
      },
      {
        src: `${EIXO}/legenda-tipologias-apartamento.jpg`,
        alt: "Legenda das tipologias de apartamento — Multifuncional Eixo Oratório",
        caption: "Legenda das tipologias de apartamento",
      },
      {
        src: `${EIXO}/planta-coberturas.jpg`,
        alt: "Planta de coberturas — Multifuncional Eixo Oratório",
        caption: "Planta de coberturas",
      },
      {
        src: `${EIXO}/corte-a-tecnico.jpg`,
        alt: "Corte técnico A — Multifuncional Eixo Oratório",
        caption: "Corte técnico A",
      },
      {
        src: `${EIXO}/corte-b-tecnico.jpg`,
        alt: "Corte técnico B — Multifuncional Eixo Oratório",
        caption: "Corte técnico B",
      },
      {
        src: `${EIXO}/elevacao-norte.jpg`,
        alt: "Elevação norte — Multifuncional Eixo Oratório",
        caption: "Elevação norte",
      },
      {
        src: `${EIXO}/elevacao-sul.png`,
        alt: "Elevação sul — Multifuncional Eixo Oratório",
        caption: "Elevação sul",
      },
      {
        src: `${EIXO}/elevacao-leste.jpg`,
        alt: "Elevação leste — Multifuncional Eixo Oratório",
        caption: "Elevação leste",
      },
      {
        src: `${EIXO}/elevacao-oeste.jpg`,
        alt: "Elevação oeste — Multifuncional Eixo Oratório",
        caption: "Elevação oeste",
      },
    ],
    cardAuthor: "Trabalho Final de Graduação",
    cardLabel: "Multifuncional Eixo Oratório",
    order: 1,
  },
  {
    slug: "area-gourmet-gj",
    title: "Área Gourmet G&J",
    wheelName: "Área Gourmet G&J",
    shots: [
      { src: `${GJ_ED}/patio-hora-azul.jpg`, alt: "Pátio, cozinha e hidromassagem ao anoitecer" },
      { src: `${GJ_ED}/cozinha-patio.jpg`, alt: "Cozinha aberta para o pátio" },
      { src: `${GJ_ED}/deck-pergolado-sombras.jpg`, alt: "Poltrona suspensa sob a sombra do pergolado" },
      { src: `${GJ_ED}/cozinha-materiais.jpg`, alt: "Madeira, metal e revestimento da cozinha" },
    ],
    subtitle: "De quintal ocioso a espaço de convívio, descanso e encontro.",
    shortText: "Reforma residencial em Borda da Mata, MG, com cozinha, estar e lazer integrados.",
    location: "Borda da Mata, MG",
    // TODO: "projetada por Pedro Braga" contradiz o crédito oficial (autoria
    // de Nathalia Trotta Arquitetura). Texto novo proposto no PR, aguardando
    // aprovação antes de trocar.
    metaDescription:
      "Área Gourmet G&J: reforma residencial de 106m² em Borda da Mata, MG, de Nathalia Trotta Arquitetura, com modelagem e desenho técnico de Pedro Braga — cozinha, estar e lazer num só espaço.",
    hero: {
      src: `${GJ_ED}/capa-patio-manha.jpg`,
      alt: "Pátio da Área Gourmet G&J pela manhã: o banco com plantas, a lareira em mármore e a cozinha aberta atrás do caixilho preto",
    },
    model3d: [
      {
        src: `${GJ}/modelo-3d-01.jpg`,
        alt: "Modelo 3D da área gourmet: lounge com sofá e plantas, a cozinha aberta ao fundo e a borda da banheira de hidromassagem",
      },
      {
        src: `${GJ}/modelo-3d-02.jpg`,
        alt: "Modelo 3D mostrando a cozinha com ilha e banquetas, a sala de jogos e a poltrona suspensa sob o pergolado",
      },
      {
        src: `${GJ}/modelo-3d-03.jpg`,
        alt: "Modelo 3D da varanda com pergolado, poltrona suspensa, deck de madeira e banheira de hidromassagem",
      },
      {
        src: `${GJ}/modelo-3d-04.jpg`,
        alt: "Modelo 3D da cozinha gourmet com ilha, banquetas, coifa e mesa de sinuca em primeiro plano",
      },
      {
        src: `${GJ}/modelo-3d-05.jpg`,
        alt: "Modelo 3D do lavabo, com bancada, espelho orgânico e revestimento cinza",
      },
    ],
    model3dText:
      "O modelo 3D, feito no SketchUp, guiou a integração entre cozinha, estar e lazer: a posição da ilha, o pergolado sobre o deck e a distribuição do mobiliário antes da obra.",
    opening: [],
    sections: [
      {
        title: "O conceito",
        body: "O projeto surgiu da proposta de transformar um quintal pouco utilizado em uma área gourmet voltada ao convívio entre amigos e familiares. A intervenção buscou criar um ambiente confortável e acolhedor, integrando cozinha, estar e lazer em um mesmo espaço, pensado para receber sem perder a sensação de casa.",
        media: [
          {
            layout: "landscape",
            images: [
              {
                src: `${GJ_ED}/deck-sala-jogos-manha.jpg`,
                alt: "Pátio pela manhã, da sala de jogos ao deck: a mesa de sinuca atrás do caixilho aberto, a poltrona suspensa e a hidromassagem sob o pergolado",
              },
            ],
          },
          {
            layout: "pair",
            images: [
              {
                src: `${GJ_ED}/cozinha-patio.jpg`,
                alt: "Cozinha vista de dentro, com a ilha em madeira, as banquetas e o pendente com plantas, aberta para o banco e o jardim do pátio",
              },
              {
                src: `${GJ_ED}/deck-pergolado-sombras.jpg`,
                alt: "Poltrona suspensa e hidromassagem no deck de madeira, com a sombra do pergolado riscando a parede branca",
              },
            ],
          },
          {
            layout: "landscape",
            images: [
              {
                src: `${GJ_ED}/patio-hora-azul.jpg`,
                alt: "Pátio ao anoitecer visto de frente: a cozinha e a sala de jogos acesas atrás do caixilho, e a hidromassagem sob o pergolado",
              },
            ],
          },
        ],
      },
      {
        title: "Os materiais",
        body: "A linguagem contemporânea incorpora referências industriais por meio das estruturas metálicas, esquadrias e elementos em preto, equilibradas pela presença da madeira, da vegetação e de uma iluminação predominantemente quente. O paisagismo participa dos ambientes e contribui para tornar o conjunto mais leve e convidativo — mais do que uma nova função para o quintal, um espaço de permanência.",
        media: [
          {
            layout: "right",
            images: [
              {
                src: `${GJ_ED}/cozinha-materiais.jpg`,
                alt: "Cozinha de frente, com a bancada e a ilha em madeira, a coifa em inox, o revestimento estampado e as luminárias entre as folhagens",
              },
            ],
          },
          {
            layout: "landscape",
            images: [
              {
                src: `${GJ_ED}/patio-cozinha-tarde.jpg`,
                alt: "Cozinha vista do pátio no fim da tarde, com o banco de alvenaria e o cubo de mármore da lareira em primeiro plano e o caixilho preto aberto",
              },
            ],
          },
          {
            layout: "left",
            images: [
              {
                src: `${GJ_ED}/lareira-materiais-manha.jpg`,
                alt: "Lareira em mármore, mesa em madeira e aço e banco de alvenaria com almofadas verdes, sob a sombra das folhagens na parede branca",
              },
            ],
          },
        ],
      },
    ],
    numbers: [
      { value: 3, label: "Ambientes integrados", animate: true },
      { value: 106, unit: "m²", label: "Área reformada", animate: true },
      { value: 2026, label: "Ano do projeto", animate: false, plain: true },
    ],
    // TODO: Uso, Área do terreno, CA e TO não existem para este projeto —
    // as linhas ficam fora da ficha até o Pedro passar os dados.
    specs: [{ label: "Local", value: "Borda da Mata, MG" }],
    software: { value: "SketchUp + AutoCAD", label: "Modelagem e desenho técnico" },
    credits: {
      office: {
        name: "Nathalia Trotta Arquitetura",
        href: "https://www.nathaliatrottaarquiteta.com.br/",
      },
      // Texto original do campo de autoria, mantido aqui mas NÃO exibido:
      // contradiz o crédito oficial do escritório (decisão de out/2026 —
      // usar só a linha de crédito).
      // "Arquitetura e Design de Interiores — Pedro Braga" /
      // "Responsável por todas as etapas do projeto, da concepção à escolha
      // de materiais, buscando equilibrar linguagem industrial e acolhimento
      // no mesmo espaço."
    },
    // Corte A sempre antes do Corte B.
    drawings: [
      {
        src: `${GJ}/estudo-croqui-tecnico.jpg`,
        alt: "Estudo em croqui técnico — Área Gourmet G&J",
        caption: "Estudo em croqui técnico",
      },
      {
        src: `${GJ}/planta-baixa.jpg`,
        alt: "Planta baixa — Área Gourmet G&J",
        caption: "Planta baixa",
      },
      {
        src: `${GJ}/corte-a-tecnico.png`,
        alt: "Corte técnico A — Área Gourmet G&J",
        caption: "Corte técnico A",
      },
      {
        src: `${GJ}/corte-b-tecnico.jpg`,
        alt: "Corte técnico B — Área Gourmet G&J",
        caption: "Corte técnico B",
      },
    ],
    cardAuthor: "Nathalia Trotta Arquitetura",
    cardAuthorHref: "https://www.nathaliatrottaarquiteta.com.br/",
    cardLabel: "Área Gourmet G&J — 2026",
    order: 2,
  },
];

export const sortedProjects = [...projects].sort((a, b) => a.order - b.order);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

/** Próximo projeto na ordem da Home (volta ao primeiro depois do último). */
export function getNextProject(slug: string): Project {
  const index = sortedProjects.findIndex((project) => project.slug === slug);
  return sortedProjects[(index + 1) % sortedProjects.length];
}
