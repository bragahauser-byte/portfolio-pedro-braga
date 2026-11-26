import type { Lang } from "./i18n-core";

export const EMAIL = "phbraga93@gmail.com";
export const WHATSAPP_NUMBER = "5511944445982"; // +55 11 94444-5982

const WHATSAPP_MESSAGE: Record<Lang, string> = {
  pt: "Olá, Pedro! Vi seu portfólio e gostaria de conversar sobre um projeto.",
  en: "Hi, Pedro! I saw your portfolio and would like to talk about a project.",
};

/** Link do WhatsApp com a mensagem já escrita (no idioma da página). */
export function whatsappHref(lang: Lang = "pt") {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE[lang])}`;
}

export function contactLinks(lang: Lang = "pt") {
  return [
    { label: "WhatsApp", href: whatsappHref(lang) },
    { label: "Email", href: `mailto:${EMAIL}` },
    { label: "Instagram", href: "https://www.instagram.com/ph_braga10/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/pedro-braga10/" },
  ];
}
