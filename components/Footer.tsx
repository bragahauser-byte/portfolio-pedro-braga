import { sortedProjects } from "@/data/projects";
import { contactLinks } from "@/lib/contact";
import { ui, type Lang } from "@/lib/i18n-core";
import { BackToTop } from "./BackToTop";
import { FOOTER_COLUMNS, Grid } from "./Grid";
import { TransitionLink } from "./providers/PageTransition";
import { RollText } from "./RollText";

/**
 * Rodapé de contato (âncora #contato): créditos nas colunas 1–4 e os
 * contatos — WhatsApp (com mensagem pronta), Email e LinkedIn — começando
 * na coluna da tipografia (5), de duas em duas colunas (FOOTER_COLUMNS).
 * `theme="dark"` continua o bloco preto das páginas de projeto e o Sobre mim.
 */
export function Footer({
  theme = "light",
  lang = "pt",
  variant = "full",
}: {
  theme?: "light" | "dark";
  lang?: Lang;
  /** "project": fecho das páginas de projeto (identidade, páginas, contato). */
  variant?: "full" | "project";
}) {
  const dark = theme === "dark";
  const t = ui(lang);

  if (variant === "project") {
    const column = "col-span-2 flex flex-col items-start gap-y-2 md:gap-y-3";
    return (
      <footer
        id="contato"
        data-surface-dark={dark ? "" : undefined}
        className={`w-full pb-page-bottom ${dark ? "theme-dark bg-night text-paper" : "bg-paper text-ink"}`}
      >
        <Grid className="gap-y-12 text-16">
          <div className={`col-span-full border-t ${dark ? "border-paper/20" : "border-rule"}`} />
          <p className="col-span-full md:col-span-2 xl:col-span-4">
            Pedro Braga
            <span className="block text-muted">{t.role}</span>
            <span className="block text-muted">{t.region}</span>
          </p>
          <nav aria-label={t.projects} className={`${column} md:col-start-3 md:col-span-3 xl:col-start-5 xl:col-span-4`}>
            {sortedProjects.map((project) => (
              <TransitionLink key={project.slug} href={`/projetos/${project.slug}`} className="link-underline focus-ring">
                {project.wheelName}
              </TransitionLink>
            ))}
            <TransitionLink href="/sobre-mim" className="link-underline focus-ring">
              {t.about}
            </TransitionLink>
          </nav>
          <div className={`${column} md:col-start-6 md:col-span-3 xl:col-start-9 xl:col-span-4`}>
            {contactLinks(lang).map((item) => {
              const external = item.href.startsWith("http");
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="link-underline focus-ring"
                >
                  {item.label}
                </a>
              );
            })}
          </div>
          <p className="col-span-2 mt-6 text-14 text-muted md:col-span-5 md:mt-16 xl:col-span-8">© 2026 Pedro Braga</p>
          <div className="col-span-2 mt-6 text-14 md:col-start-6 md:col-span-3 md:mt-16 xl:col-start-9 xl:col-span-4">
            <BackToTop label={t.backToTop} />
          </div>
        </Grid>
      </footer>
    );
  }

  return (
    <footer
      id="contato"
      className={`w-full pb-page-bottom ${dark ? "theme-dark bg-night text-paper" : "bg-paper text-ink"}`}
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
