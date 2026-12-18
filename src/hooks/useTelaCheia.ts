"use client";

import { useSyncExternalStore } from "react";
import { prepararTelaCheia, type TelaCheia } from "@/lib/telaCheia";

const semAssinatura = () => () => {};

/** O controle do navegador, montado uma vez só (o `document` é um só).
 *  `null` guardado quer dizer "este navegador não faz" — e isso não muda. */
let controle: TelaCheia | null | undefined;
function doNavegador(): TelaCheia | null {
  // No servidor não guarda nada: quem decide é o navegador de quem abriu.
  if (typeof document === "undefined") return null;
  if (controle === undefined) controle = prepararTelaCheia(document, document.documentElement);
  return controle;
}

const assinarMudanca = (aoMudar: () => void) => doNavegador()?.aoMudar(aoMudar) ?? (() => {});
const lerCheia = () => doNavegador()?.estaCheia() ?? false;
const lerSuporte = () => doNavegador() !== null;

/** A tela cheia do navegador pro telão (ver `lib/telaCheia.ts`).
 *  `null` = este navegador não faz: quem chama não mostra botão nenhum.
 *
 *  O estado vem do navegador por `useSyncExternalStore`, não de um `useState`
 *  nosso: sair da tela cheia pode vir de fora (Esc, gesto do aparelho), e aí a
 *  etiqueta do botão tem de acompanhar. */
export function useTelaCheia(): { cheia: boolean; alternar: () => void } | null {
  const cheia = useSyncExternalStore(assinarMudanca, lerCheia, () => false);
  const temSuporte = useSyncExternalStore(semAssinatura, lerSuporte, () => false);
  if (!temSuporte) return null;
  // Não se adianta mexendo em estado aqui: se o navegador recusar, o botão
  // continua dizendo "tela cheia" em vez de mentir que entrou.
  return { cheia, alternar: () => void doNavegador()?.alternar() };
}
