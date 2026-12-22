"use client";

import { useEffect, useRef, useState } from "react";

/** Campo numérico que grava só ao perder o foco (evita disparar update a
 *  cada tecla digitada). Usado nas fichas e na biblioteca de NPCs.
 *
 *  Rascunho próprio + guarda de foco (mesmo esquema do CampoTextoAdiado):
 *  antes era `key={valor}` com `defaultValue`, que remontava o input do zero
 *  a cada mudança externa — se chegasse uma atualização de outro aparelho
 *  (Realtime) enquanto alguém digitava aqui, o remonte apagava a digitação
 *  em andamento sem aviso nenhum. */
export function CampoNumero({
  valor,
  onCommit,
  className = "",
  rotulo,
}: {
  valor: number;
  onCommit: (n: number) => void;
  className?: string;
  /** Nome do campo pra quem usa leitor de tela, onde não há `<label>` em volta (a ficha costuma pôr só
   *  o título da seção ao lado). */
  rotulo?: string;
}) {
  const [rascunho, setRascunho] = useState(String(valor));
  const focado = useRef(false);
  /** Digitou desde que entrou no campo? Sem isso, tocar e sair regravava o
   *  valor velho por cima do que outro aparelho mudou nesse meio-tempo. */
  const mexeu = useRef(false);

  useEffect(() => {
    if (!focado.current) setRascunho(String(valor));
  }, [valor]);

  function commit() {
    if (!mexeu.current) {
      setRascunho(String(valor));
      return;
    }
    mexeu.current = false;
    const n = Number.parseInt(rascunho, 10);
    if (Number.isNaN(n)) {
      setRascunho(String(valor));
      return;
    }
    if (n !== valor) onCommit(n);
  }

  return (
    <input
      className={className}
      aria-label={rotulo}
      type="number"
      inputMode="numeric"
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
