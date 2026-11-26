import { contactLinks } from "@/lib/contact";
import type { Lang } from "@/lib/i18n-core";
import { FOOTER_COLUMNS, Grid } from "./Grid";

/**
 * Rodapé de contato (âncora #contato): WhatsApp (com mensagem pronta),
 * Email, Instagram e LinkedIn, 16/24, cada um começando numa coluna
 * (FOOTER_COLUMNS). `theme="dark"` continua o bloco preto das páginas de
 * projeto e o Sobre mim.
 */
export function Footer({ theme = "light", lang = "pt" }: { theme?: "light" | "dark"; lang?: Lang }) {
  const dark = theme === "dark";

  return (
    <footer
      id="contato"
      className={`w-full py-6 md:py-10 ${dark ? "theme-dark bg-night text-paper" : "bg-paper text-ink"}`}
    >
      <Grid as="ul" className="items-center gap-y-2">
        {contactLinks(lang).map((item, index) => {
          const external = item.href.startsWith("http");
          return (
            <li key={item.label} className={FOOTER_COLUMNS[index]}>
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
