"use client";

import { useEffect, useRef, useState } from "react";

/** <textarea> que grava com atraso (debounce) e não é sobrescrito pelo valor
 *  vindo do servidor enquanto está em foco. Usado nas notas rápidas do card e
 *  nas notas do Mestre. */
export function CampoTextoAdiado({
  valor,
  onSalvar,
  placeholder,
  maxLength = 2000,
  atrasoMs = 500,
}: {
  valor: string;
  onSalvar: (texto: string) => void;
  placeholder?: string;
  maxLength?: number;
  atrasoMs?: number;
}) {
  const [rascunho, setRascunho] = useState(valor);
  const focado = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Digitou e ainda não salvou? Sair sem isso não regrava: o texto que está
   *  aqui pode ser mais velho do que o que outro aparelho acabou de gravar. */
  const mexeu = useRef(false);
  /** O valor que estava valendo quando o temporizador salvou neste foco. Se ao
   *  sair ele ainda for (ou voltou a ser) esse, a escrita falhou: tenta de novo. */
  const antesDeSalvar = useRef<string | null>(null);
  const valorAtual = useRef(valor);

  useEffect(() => {
    valorAtual.current = valor;
    if (!focado.current) setRascunho(valor);
  }, [valor]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function digitou(texto: string) {
    setRascunho(texto);
    if (timer.current) clearTimeout(timer.current);
    mexeu.current = true;
    timer.current = setTimeout(() => {
      mexeu.current = false;
      antesDeSalvar.current = valorAtual.current;
      onSalvar(texto);
    }, atrasoMs);
  }

  function gravarAgora() {
    focado.current = false;
    if (timer.current) clearTimeout(timer.current);
    const falta = mexeu.current || antesDeSalvar.current === valor;
    mexeu.current = false;
    if (!falta) setRascunho(valor);
    else if (rascunho !== valor) onSalvar(rascunho);
  }

  return (
    <textarea
      value={rascunho}
      maxLength={maxLength}
      placeholder={placeholder}
      onFocus={() => {
        focado.current = true;
        antesDeSalvar.current = null;
      }}
      onBlur={gravarAgora}
      onChange={(e) => digitou(e.target.value)}
    />
  );
}
