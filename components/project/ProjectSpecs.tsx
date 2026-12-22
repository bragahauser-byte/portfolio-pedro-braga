import { ReactNode } from "react";
import { Grid, HEADING_SPACE, SECTION_TITLE, SECTION_SPACE, TEXT_COLUMN, TEXT_COLUMN_WIDE } from "@/components/Grid";
import { FadeIn } from "@/components/motion/FadeIn";
import type { Project } from "@/data/projects";
import { ui, type Lang } from "@/lib/i18n-core";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <FadeIn className="border-t border-rule py-10 first:border-t-0 first:pt-0">
      <dt className="text-20 md:text-24">{label}</dt>
      <dd className="mt-2 max-w-small text-pretty text-16">{children}</dd>
    </FadeIn>
  );
}

/**
 * Ficha técnica nas linhas da referência ("Arquitetura Isay Weinfeld /
 * Paisagismo Rodrigo Oliveira"): rótulo 24/32 e valor 16/24 embaixo, fio
 * de 1px #EEE entre as linhas, tudo na coluna da tipografia.
 */
export function ProjectSpecs({ project, lang }: { project: Project; lang: Lang }) {
  const { specs, software, credits } = project;
  const t = ui(lang);

  return (
    <section aria-labelledby="ficha" className={SECTION_SPACE}>
      <Grid>
        <FadeIn className={TEXT_COLUMN}>
          <h2 id="ficha" className={SECTION_TITLE}>
            {t.specs}
          </h2>
        </FadeIn>
        <dl className={`${TEXT_COLUMN_WIDE} ${HEADING_SPACE} border-b border-rule`}>
          {specs.map((spec) => (
            <Row key={spec.label} label={spec.label}>
              {spec.value}
            </Row>
          ))}
          <Row label={t.tools}>
            {software.value}
            <span className="block text-muted">{software.label}</span>
          </Row>
          <Row label={t.images}>{t.imagesNote}</Row>
          {credits.office ? (
            <Row label={t.credits}>
              {t.projectBy}{" "}
              <a
                href={credits.office.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline link-underline-static focus-ring"
              >
                {credits.office.name}
              </a>
              . {t.modeledBy}
            </Row>
          ) : (
            credits.authorship && (
              <Row label={t.authorship}>
                {credits.authorship.title}
                <span className="block text-muted">{credits.authorship.body}</span>
              </Row>
            )
          )}
        </dl>
      </Grid>
    </section>
  );
}
