"use client";

import { MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { normalizePathname } from "@/lib/paths";
import { Grid, NAV_COLUMNS } from "./Grid";
import { TransitionLink, usePageTransition } from "./providers/PageTransition";
import { scrollToElement } from "./providers/SmoothScroll";

/**
 * Header: Pedro Braga (Medium) à esquerda, Sobre mim e Contato à direita,
 * 16/24 em todas as telas. O link da seção atual fica preto, os outros em cinza
 * (a Home e as páginas de projeto contam como "Pedro Braga").
 *
 * Fica fixo no topo com fundo branco enquanto a página rola, para a
 * navegação estar sempre à mão. Cada link começa numa coluna, como na
 * Idea Zarvos: o nome na 1, "Sobre mim" na coluna da tipografia (5 no
 * desktop, 3 no tablet e no mobile) e "Contato" duas colunas depois — as
 * mesmas posições do rodapé (NAV_COLUMNS, Grid.tsx).
 */
export function Header() {
  const pathname = normalizePathname(usePathname());
  const { navigate } = usePageTransition();
  const isSobre = pathname === "/sobre-mim";

  const base = "text-16 focus-ring tap-target link-underline";
  const active = "text-ink";
  const inactive = "text-muted";

  function handleContato(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    const footer = document.getElementById("contato");
    if (footer) scrollToElement(footer);
    else navigate("/#contato");
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-paper py-4 md:py-6">
      <Grid as="nav" aria-label="Principal" className="items-center">
        <div className={NAV_COLUMNS[0]}>
          <TransitionLink href="/" className={`${base} font-medium ${isSobre ? inactive : active}`}>
            Pedro Braga
          </TransitionLink>
        </div>
        <div className={NAV_COLUMNS[1]}>
          <TransitionLink href="/sobre-mim" className={`${base} whitespace-nowrap ${isSobre ? active : inactive}`}>
            Sobre mim
          </TransitionLink>
        </div>
        <div className={NAV_COLUMNS[2]}>
          <a href="#contato" onClick={handleContato} className={`${base} ${inactive}`}>
            Contato
          </a>
        </div>
      </Grid>
    </header>
  );
}
