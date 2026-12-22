"use client";

import { useEffect, useRef, useState } from "react";
import type { Sala } from "@/hooks/useSala";
import { alertarSuaVez } from "@/lib/alerta";
import { avancarTurno } from "@/components/RastreadorCombate";
import { PainelDoTurno } from "@/components/PainelDoTurno";
import { TestesDeMorte } from "@/components/TestesDeMorte";
import { CONDICOES_QUE_QUEBRAM_CONCENTRACAO, estaCaido } from "@/lib/regras";
import type { Personagem } from "@/lib/tipos";

/** "É a sua vez!" — aparece pro jogador quando o turno atual do rastreador
 *  de combate é o do personagem dele, com vibração + bipe (só funciona com a
 *  aba aberta em primeiro plano) — e um botão pra passar a própria vez sem
 *  precisar pedir pro Mestre. Só existe quando `minhaVez` é verdadeiro, então
 *  ninguém passa a vez de outro personagem por aqui.
 *
 *  Desde 20/12/2026 traz junto o **painel do turno** (`PainelDoTurno`): a lista
 *  do que dá pra fazer agora, montada dos ataques, das magias preparadas e das
 *  habilidades de classe. Fica aqui, e não dentro da ficha, de propósito — o
 *  banner aparece em qualquer aba (Combate, Mapa, Campanha), que é onde o
 *  jogador está quando chega a vez dele. Sem personagem (o Mestre, ou jogador
 *  cuja ficha ainda não existe) o painel simplesmente não é desenhado.
 *
 *  A 0 PV entra o teste de morte no lugar da lista, e Atordoado (ou outra
 *  condição que inclui Incapacitado) vira um aviso: listar ataque pra quem não
 *  pode agir manda a pessoa fazer o que a regra não deixa. */
export function BannerSuaVez({
  sala,
  meuSlug,
  meuPersonagem,
}: {
  sala: Sala;
  meuSlug: string;
  meuPersonagem?: Personagem | null;
}) {
  const { combate } = sala;
  const atual = combate.order[combate.turn];
  const minhaVez = Boolean(atual && atual.slug === meuSlug);
  const [ocupado, setOcupado] = useState(false);

  const eraMinhaVez = useRef(false);
  useEffect(() => {
    if (minhaVez && !eraMinhaVez.current) alertarSuaVez();
    eraMinhaVez.current = minhaVez;
  }, [minhaVez]);

  if (!minhaVez) return null;

  async function passar() {
    if (ocupado) return;
    setOcupado(true);
    await avancarTurno(sala);
    setOcupado(false);
  }

  return (
    <>
      <div className="turnbanner" role="status">
        <span>É a sua vez! · Rodada {combate.round}</span>
        <button type="button" className="turnbanner-pass" onClick={passar} disabled={ocupado}>
          Passar a vez →
        </button>
      </div>
      {meuPersonagem && <OQueFazerNaVez sala={sala} personagem={meuPersonagem} />}
    </>
  );
}

function OQueFazerNaVez({ sala, personagem: p }: { sala: Sala; personagem: Personagem }) {
  if (estaCaido(p.hp)) {
    return (
      <div className="turnopcoes turnopcoes-impedido">
        <TestesDeMorte sala={sala} personagem={p} editavel titulo="Testes de morte" />
      </div>
    );
  }
  // As que quebram a concentração são as que incluem Incapacitado: sem ação, ação bônus nem reação (SRD 5.2).
  const impede = CONDICOES_QUE_QUEBRAM_CONCENTRACAO.find((c) => p.cond?.[c]);
  if (impede) {
    return (
      <p className="turnopcoes turnopcoes-impedido">
        Você está {impede}: sem ação, ação bônus nem reação neste turno.
      </p>
    );
  }
  return <PainelDoTurno personagem={p} />;
}
