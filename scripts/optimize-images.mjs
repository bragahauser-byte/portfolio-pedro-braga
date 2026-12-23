// Gera versões responsivas (.avif + .webp) de cada imagem em
// public/images/projects/<slug>/, public/images/pages/<página>/ e
// public/assets/editorial/<slug>/ (visualizações editoriais), e um
// manifesto com as dimensões reais, lido por components/media/Picture.tsx
// para montar o srcset e reservar o aspect-ratio (zero layout shift).
// Os originais nunca são alterados.
//
// Regra de qualidade (exigência do cliente): TODA imagem sai na qualidade
// máxima. Ou seja:
// - resolução original preservada: a maior variante é a própria largura do
//   arquivo (sem teto), e nunca se amplia;
// - compressão quase sem perda: AVIF q92 com croma 4:4:4 (sem perda de cor
//   nas bordas finas de esquadrias e desenhos), ~47 dB de PSNR — sem perda
//   visível — e WebP q100 como alternativa;
// - redução com lanczos3 e sem aparar nada: o enquadramento é o do arquivo.
//
// Uso: npm run images -- novas  (só o que ainda não está no manifesto: os
//        arquivos já gerados não são tocados, byte a byte)
//      npm run images           (apaga e regera tudo)
import { readdir, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCES = [
  { dir: "public/images/projects", out: (group) => group },
  { dir: "public/images/pages", out: (group) => `pages-${group}` },
  { dir: "public/assets/editorial", out: (group) => `editorial-${group}` },
];
const OUTPUT_DIR = "public/images/optimized";
const MANIFEST = "data/image-manifest.json";
// Larguras intermediárias; a maior variante é sempre a largura original.
const WIDTHS = [640, 1080, 1600, 2400, 3200];
const AVIF = { quality: 92, effort: 6, chromaSubsampling: "4:4:4" };
const WEBP = { quality: 100, smartSubsample: true, effort: 6 };

const onlyNew = process.argv.includes("novas");
if (!onlyNew) await rm(OUTPUT_DIR, { recursive: true, force: true });
const manifest = onlyNew ? JSON.parse(await readFile(MANIFEST, "utf8")) : {};

for (const source of SOURCES) {
  const { dir } = source;
  for (const group of (await readdir(dir)).sort()) {
    const files = (await readdir(path.join(dir, group))).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort();
    const out = path.join(OUTPUT_DIR, source.out(group));
    await mkdir(out, { recursive: true });

    for (const file of files) {
      const input = path.join(dir, group, file);
      const src = `/${path.relative("public", input).split(path.sep).join("/")}`;
      if (onlyNew && manifest[src]) continue;
      // rotate() aplica a orientação EXIF (fotos de celular).
      const { data, info } = await sharp(input).rotate().toBuffer({ resolveWithObject: true });
      const { width, height } = info;
      const name = file.replace(/\.[^.]+$/, "");
      const widths = [...WIDTHS.filter((w) => w < width), width];

      for (const w of widths) {
        const base = path.join(out, `${name}-${w}`);
        const resized = () => sharp(data).resize({ width: w, kernel: "lanczos3" });
        await resized().avif(AVIF).toFile(`${base}.avif`);
        await resized().webp(WEBP).toFile(`${base}.webp`);
      }

      const publicBase = `/${path.relative("public", out).split(path.sep).join("/")}/${name}`;
      manifest[src] = { width, height, base: publicBase, widths };
      console.log(`${src} ${width}x${height} → ${widths.join(", ")}`);
    }
  }
}

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Manifesto: ${MANIFEST} (${Object.keys(manifest).length} imagens)`);
