# Portfólio — Pedro Braga

Portfólio de Pedro Braga, arquiteto e urbanista — https://phbraga.com.br

Linguagem editorial inspirada na Idea Zarvos (tipografia, respiro, grid de 12
colunas) com a home, as transições e os tempos de movimento do
guidopardini.com: roda de projetos, foto que expande até a capa ao abrir o
projeto e volta ao fechar, loading com disco que abre. PT / EN no topo
(português é o padrão).

## Stack

- [Next.js 14](https://nextjs.org/) (App Router) + TypeScript, `output: "export"` (site estático)
- [Tailwind CSS](https://tailwindcss.com/): tokens de tipografia, cor e espaçamento em `tailwind.config.ts`
- [Framer Motion](https://www.framer.com/motion/): abertura da primeira visita, fades, count-up e cortina entre páginas
- [Lenis](https://lenis.darkroom.engineering/): smooth scroll (desligado com `prefers-reduced-motion`)
- PP Neue Montreal (Book 400 no texto, Medium 500 em títulos, Bold 700 se precisar) via `next/font/local`, em `app/fonts/`
- [sharp](https://sharp.pixelplumbing.com/) (dev): gera as imagens responsivas

## Rodando localmente

```bash
npm install
npm run dev     # http://localhost:3000 — tecla G mostra o grid
npm run build   # gera /out (o mesmo que vai para o GitHub Pages)
npm run lint
```

## Deploy

Todo push na `main` dispara `.github/workflows/deploy.yml`, que builda e publica
`/out` no GitHub Pages com o domínio `phbraga.com.br` (`public/CNAME`).
**Merge na `main` = site no ar.**

## Estrutura

```
/app
  layout.tsx               fonte, abertura, Lenis, cortina de transição, overlay do grid (dev)
  page.tsx                 Home
  projetos/[slug]/page.tsx página de projeto (gerada para cada item de data/projects.ts)
  sobre-mim/page.tsx       Sobre mim
  sitemap.ts / robots.ts   SEO
/components
  Grid.tsx                 grid 12/8/4 colunas (obrigatório em toda página)
  Header.tsx / Footer.tsx
  providers/               Intro (abertura), SmoothScroll (Lenis) e PageTransition (cortina + TransitionLink)
  motion/                  RevealImage, SplitLines, FadeIn, CountUp
  media/Picture.tsx        <picture> com AVIF/WebP responsivos + width/height reais
  home/  project/  about/  blocos de cada página
  dev/GridOverlay.tsx
/data
  projects.ts              todo o conteúdo dos projetos
  image-manifest.json      gerado por `npm run images`
/lib
  motion.ts                easing e durações (fonte única)
  intro.ts                 quando a abertura toca (1ª página de cada aba) e quando termina
  seo.ts                   metadata, Open Graph e JSON-LD
  contact.ts               e-mail e redes
/scripts
  optimize-images.mjs      gera /public/images/optimized + manifesto
```

## Grid

Sempre `<Grid>` de `@/components/Grid`, nunca margens hardcoded.

| Tela      | Colunas | Margem | Gutter |
| --------- | ------- | ------ | ------ |
| ≥ 1280px  | 12      | 40px   | 24px   |
| 768–1279  | 8       | 32px   | 20px   |
| < 768px   | 4       | 24px   | 16px   |

A Home é a referência: toda página usa a largura inteira, com as mesmas margens
dos dois lados. A barra de rolagem cabe dentro da margem direita. As medidas
ficam em `app/globals.css`: `--grid-margin`, `--grid-gutter`, `--grid-cols`,
`--page-top` (24 / 40 / 48px), `--page-bottom` (40 / 24 / 24px), `--space-header`
(60 / 80 / 80px) e `--space-section` (80 / 120 / 180px).

**Regra da tipografia:** todo texto começa sempre na mesma coluna — a 5 no desktop,
a 3 no tablet, a margem no mobile (`TEXT_COLUMN` / `TEXT_COLUMN_WIDE` em
`components/Grid.tsx`). Só as imagens mudam de posição. Valores medidos nas
referências da Idea Zarvos.

**Imagens:** só quatro composições (`COMPOSITIONS`), tiradas do projeto
Idea!Zarvos da Paravela:

- `landscape`: uma deitada, de margem a margem, na proporção do arquivo.
- `left`: uma vertical à esquerda (1–6), com vazio à direita.
- `right`: uma vertical à direita (7–12), com vazio à esquerda.
- `pair`: duas verticais lado a lado, na mesma base.

As verticais são exibidas em 3:4; `focal`, em `data/projects.ts`, escolhe o
enquadramento. O arquivo não muda e o visualizador mostra a imagem inteira.
Desenho técnico e modelo 3D nunca são recortados.

**Ritmo vertical:** um intervalo só, `--space-section`, entre seções, do texto às
imagens e entre composições. `HEADING_SPACE` do título ao conteúdo.

**Tamanhos:** 12, 14, 16, 20, 24, 28, 32, 40, 56, 80 e 120px (classes `text-12`…`text-120`).
Títulos grandes em Book, títulos de seção e rótulos em Medium, texto corrido em
Book. Entrelinhas e espaçamentos sempre em múltiplos de 4.

**Qualidade das imagens:** `npm run images` mantém a resolução original (a
maior variante é a largura do arquivo) e comprime quase sem perda (AVIF q92
4:4:4, WebP q100). Fotos novas entram em `public/images/projects/<slug>/` ou
`public/images/pages/<página>/`; `npm run images -- novas` gera só as que faltam,
sem tocar nas que já existem.

**Visualizações editoriais:** `public/assets/editorial/<slug>/`, geradas por IA
sobre o modelo 3D e conferidas contra ele (pavimentos, vãos e materiais). Não são
fotografias. Referências, prompts, dimensões e verificação de cada uma em
`docs/editorial/manifest.json`. As visualizações anteriores continuam em
`public/images/projects/`.
Quando a rua aparece, o entorno segue o lugar real (planta, Street View e
OpenStreetMap), nunca um bairro genérico.

**Cores:** texto #000, secundário #999, fios #EEE.

## Galerias e visualizador

- `HorizontalGallery` (modelo 3D e desenhos): a seção fica presa e a rolagem
  vertical leva a fila da margem esquerda até a última imagem encostar na
  direita; depois a página segue. Com movimento reduzido vira rolagem lateral
  comum. Não há corte, contador nem linha de progresso.
- `Lightbox`: abre por qualquer imagem do projeto (`OpenImage`). A ordem vem de
  `galleryItems` em `lib/gallery.ts` e tem de ser a mesma da página.
  Véu translúcido com desfoque, sem texto na tela; cursor em disco preto. A
  imagem sai do lugar dela na página e volta para o mesmo lugar (`VIEWER`, em
  `lib/motion.ts`).
- Plantas, cortes, croquis e vistas do modelo nunca são editados: só exibidos.

## Movimento e tema

- **Abertura:** loading e cartões que se espalham tocam uma vez por aba, e só
  quando a visita começa pela home (`lib/intro.ts`). Toda outra chegada à home é
  um fade.
- **Hover da home:** a foto não se move; o nome surge na base e o cursor vira um
  disco que inverte as cores por baixo (`mix-blend-mode: difference`).
- **Fundo preto:** quando um bloco com `data-surface-dark` chega no cabeçalho,
  `Surface` liga `data-surface="dark"` no `<html>` e cabeçalho e barra de rolagem
  viram juntos.

## Adicionando um projeto

1. Coloque as imagens em `/public/images/projects/<slug>/` com nomes descritivos.
   Desenhos técnicos começam com `planta-`, `corte-`, `elevacao-`, `legenda-` ou `estudo-`:
   eles nunca são cortados nem aparados.
2. Rode `npm run images -- novas` para gerar as variantes AVIF/WebP e atualizar o manifesto.
3. Adicione uma entrada em `data/projects.ts`: `hero`, `opening`, `sections[]` (com
   `media[].layout`: um nome de `COMPOSITIONS`),
   `numbers[]`, `specs[]`, `credits` e `drawings[]`. A página é gerada sozinha.

Regra de conteúdo: textos, números e créditos vêm do Pedro. A diagramação muda;
o texto, não.

## Pendências

Os `TODO` no código marcam informação que falta:

- Número de lojas do Eixo Oratório: o texto diz "Catorze", os números dizem 16.
- Ano do TFG (para os metadados da abertura).
- Uso, Área do terreno, CA e TO da Área Gourmet G&J (essas linhas ficam fora da ficha até lá).
- Meta description do G&J (texto novo aguardando aprovação).
- Foto/croqui do Sobre mim.
