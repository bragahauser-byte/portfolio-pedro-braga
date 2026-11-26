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
export function Footer({ theme = "light", lang = "pt" }: { theme?: "light" | "dark"; lang?: Lang }) {
  const dark = theme === "dark";
  const t = ui(lang);

  return (
    <footer
      id="contato"
      className={`w-full py-6 md:py-10 ${dark ? "theme-dark bg-night text-paper" : "bg-paper text-ink"}`}
    >
      <Grid className="items-start gap-y-4 text-14 md:text-16">
        <p className={`text-muted ${FOOTER_COLUMNS[0]}`}>
          © 2026 Pedro Braga
          <br />
          {t.role} — {t.city}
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
