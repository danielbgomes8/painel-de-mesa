"use client";

import { useEffect, useRef, useState } from "react";

/** Campo de texto de uma linha, grava ao perder o foco (mesmo espírito do
 *  CampoNumero, mesma guarda de foco do CampoTextoAdiado). Usado nas fichas
 *  e na biblioteca de NPCs. */
export function CampoTexto({
  valor,
  onCommit,
  placeholder,
  maxLength = 60,
}: {
  valor: string;
  onCommit: (texto: string) => void;
  placeholder?: string;
  maxLength?: number;
}) {
  const [rascunho, setRascunho] = useState(valor);
  const focado = useRef(false);
  /** Digitou desde que entrou no campo? Sem isso, tocar e sair regravava o
   *  valor velho por cima do que outro aparelho mudou nesse meio-tempo. */
  const mexeu = useRef(false);

  useEffect(() => {
    if (!focado.current) setRascunho(valor);
  }, [valor]);

  function commit() {
    if (!mexeu.current) {
      setRascunho(valor);
      return;
    }
    mexeu.current = false;
    if (rascunho !== valor) onCommit(rascunho);
  }

  return (
    <input
      type="text"
      className="campotexto"
      maxLength={maxLength}
      placeholder={placeholder}
      value={rascunho}
      onFocus={() => {
        focado.current = true;
        mexeu.current = false;
      }}
      onChange={(e) => {
        mexeu.current = true;
        setRascunho(e.target.value);
      }}
      onBlur={() => {
        focado.current = false;
        commit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}
