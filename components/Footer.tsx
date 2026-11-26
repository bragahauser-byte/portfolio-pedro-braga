import { CONTACT_LINKS } from "@/lib/contact";
import { Grid, NAV_COLUMNS } from "./Grid";


/**
 * Rodapé de contato (âncora #contato do header): Email, LinkedIn e
 * Instagram numa linha, 16/24, cada um começando na mesma coluna dos
 * links do header (NAV_COLUMNS). `theme="dark"` continua o bloco preto das páginas
 * de projeto e o Sobre mim.
 */
export function Footer({ theme = "light" }: { theme?: "light" | "dark" }) {
  const dark = theme === "dark";

  return (
    <footer
      id="contato"
      className={`w-full py-6 md:py-10 ${dark ? "theme-dark bg-night text-paper" : "bg-paper text-ink"}`}
    >
      <Grid as="ul" className="items-center">
          {CONTACT_LINKS.map((item, index) => {
            const external = item.href.startsWith("http");
            return (
              <li key={item.label} className={NAV_COLUMNS[index]}>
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
