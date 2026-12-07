import { contactLinks } from "@/lib/contact";
import { ui, type Lang } from "@/lib/i18n-core";
import { FOOTER_COLUMNS, Grid } from "./Grid";
import { RollText } from "./RollText";

/**
 * Rodapé de contato (âncora #contato): créditos nas colunas 1–4 e os
 * contatos — WhatsApp (com mensagem pronta), Email e LinkedIn — começando
 * na coluna da tipografia (5), de duas em duas colunas (FOOTER_COLUMNS).
 * `theme="dark"` continua o bloco preto das páginas de projeto e o Sobre mim.
 */
// Rodapé das páginas de projeto (o de antes): só os contatos, o primeiro
// na margem, o segundo na coluna da tipografia e o terceiro duas colunas
// depois (1 / 5 / 7 no desktop, 1 / 3 / 5 no tablet).
const LINK_COLUMNS = [
  "col-span-2 md:col-span-2 xl:col-span-4",
  "col-span-2 md:col-start-3 md:col-span-2 xl:col-start-5",
  "col-span-2 md:col-start-5 md:col-span-2 xl:col-start-7",
];

export function Footer({
  theme = "light",
  lang = "pt",
  variant = "full",
}: {
  theme?: "light" | "dark";
  lang?: Lang;
  /** "links": só os contatos (páginas de projeto). */
  variant?: "full" | "links";
}) {
  const dark = theme === "dark";
  const t = ui(lang);

  if (variant === "links") {
    return (
      <footer
        id="contato"
        className={`w-full py-6 md:py-10 ${dark ? "theme-dark bg-night text-paper" : "bg-paper text-ink"}`}
      >
        <Grid as="ul" className="items-center gap-y-2">
          {contactLinks(lang).map((item, index) => {
            const external = item.href.startsWith("http");
            return (
              <li key={item.label} className={LINK_COLUMNS[index]}>
                <a
                  href={item.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="link-underline focus-ring tap-target text-16 text-muted"
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </Grid>
      </footer>
    );
  }

  return (
    <footer
      id="contato"
      className={`w-full py-6 md:py-10 ${dark ? "theme-dark bg-night text-paper" : "bg-paper text-ink"}`}
    >
      <Grid className="items-start gap-y-4 text-14 md:text-16">
        <p className={`text-muted ${FOOTER_COLUMNS[0]}`}>
          © 2026 Pedro Braga
          <br />
          {t.role} — {t.region}
        </p>
        {contactLinks(lang).map((item, index) => {
          const external = item.href.startsWith("http");
          return (
            <a
              key={item.label}
              href={item.href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className={`roll-host focus-ring tap-target w-fit ${FOOTER_COLUMNS[index + 1]}`}
            >
              <RollText>{item.label}</RollText>
            </a>
          );
        })}
      </Grid>
    </footer>
  );
}
