// Linguagem de movimento única do site — todo componente animado lê daqui
// em vez de inventar timing/easing próprios.
//
// Os tempos da home, da abertura/fechamento de projeto, do loading e das
// trocas de página seguem a referência guidopardini.com (medidos no site),
// para o movimento ser o mesmo em todo lugar.

export const EASE_EXPO_OUT = [0.22, 1, 0.36, 1] as const;

/** Curva suave e simétrica dos fades de imagem (surgem do branco). */
export const EASE_SOFT = [0.25, 0.1, 0.25, 1] as const;

/** Curvas da referência (nomes do GSAP → cubic-bezier equivalente). */
export const EASE = {
  power1Out: [0.5, 1, 0.89, 1],
  power2Out: [0.33, 1, 0.68, 1],
  power3Out: [0.25, 1, 0.5, 1],
  power2In: [0.32, 0, 0.67, 0],
  power2InOut: [0.65, 0, 0.35, 1],
  power3InOut: [0.76, 0, 0.24, 1],
  sineInOut: [0.37, 0, 0.63, 1],
} as const;

export const DURATION = {
  /** Fades de parágrafo, legendas. */
  fade: 0.7,
  /** Fade de imagem surgindo do branco — lento e leve. */
  image: 1.6,
  /** Linhas de título (subida de 105%). */
  line: 0.9,
  /** Count-up dos números. */
  count: 1.2,
  /** Hover em cards (zoom lento). */
  hover: 1.2,
  /** Fade curto que substitui tudo com prefers-reduced-motion. */
  reduced: 0.3,
} as const;

/** Atraso entre linhas de um título. */
export const LINE_STAGGER = 0.06;

/** Deslocamento do parágrafo no fade de entrada (sutil). */
export const FADE_Y = 8;

/**
 * Galeria da home (motion medido no brandonyasin.com): fila infinita com
 * inércia; entrada com os cartões empilhados no centro (40% → 70%) que
 * depois se espalham até o lugar; foto de 1,5× a 1× (repouso).
 */
export const GALLERY = {
  /** Fração do caminho percorrida por quadro (60 fps). */
  follow: 0.075,
  wheelFactor: 1.4,
  touchFactor: 1.6,
  maxDelta: 160,
  introDelay: 0.2,
  introFade: 0.4,
  introScale: [0.4, 0.7],
  introZoom: [1.5, 1.15],
  /** Em repouso a foto está em 1:1 com o cartão: nada a desfazer no voo. */
  rest: 1,
  introGrow: 1.3,
  introPause: 0.15,
  introSpread: 1.1,
  backFade: 0.6,
} as const;

/** Entrada da home (nome, bio, moldura). */
export const ENTRANCE = {
  duration: 0.9,
  bioDelay: 0.15,
  frameFade: 0.6,
  frameStagger: 0.06,
} as const;

/** Abrir / fechar projeto (a foto expande até a capa e volta). */
export const PROJECT = {
  // Tudo em volta (e o nome) termina de sumir antes da troca de página aos
  // 0,65s — nada desaparece "de uma vez" quando a home desmonta.
  fadeOut: 0.6,
  expandAt: 0.65,
  expand: 1.9,
  titleAt: 0.85,
  titleIn: 1.05,
  scrollTop: 0.6,
  backOut: 0.55,
  close: 1.6,
  againAt: 0.95,
} as const;

/** Visualizador: a imagem sai da página, cresce e volta ao mesmo lugar. */
export const VIEWER = {
  open: 0.7,
  close: 0.55,
  ease: "cubic-bezier(0.32, 0.72, 0, 1)",
} as const;

/** Troca de página comum (Sobre mim, próximo projeto…). */
export const PAGE = {
  fadeOut: 0.9,
  /** Cortina preta do Sobre mim. */
  cover: 1.2,
} as const;

/** Loading da primeira visita: ~3,8s de conteúdo + o disco que abre. */
export const LOADER = {
  countDelay: 0.25,
  count: 3.2,
  hold: 0.35,
  textOut: 0.35,
  disk: 1.1,
  holeDelay: 0.14,
  hole: 0.96,
  /** O furo nunca passa de 55% do disco enquanto ele cresce. */
  holeMaxRatio: 0.55,
} as const;
