"use client";

import { useEffect, useState } from "react";
import { EtiquetaAcao } from "@/components/EtiquetaAcao";
import { opcoesDoTurno, quantasOpcoesDoTurno, type FonteDoTurno } from "@/lib/turno";
import type { Personagem } from "@/lib/tipos";

const CHAVE_ABERTO = "mesa-painel-turno";

/** Fica aberto por padrão: o painel só existe na SUA vez, e é pra isso que ele
 *  serve. Quem achar que atrapalha fecha uma vez e o aparelho lembra. */
function lerAberto(): boolean {
  try {
    return localStorage.getItem(CHAVE_ABERTO) !== "0";
  } catch {
    return true;
  }
}

const ICONE: Record<FonteDoTurno, string> = {
  ataque: "⚔",
  magia: "🔮",
  habilidade: "✨",
};

const DE_ONDE: Record<FonteDoTurno, string> = {
  ataque: "ataque",
  magia: "magia",
  habilidade: "habilidade de classe",
};

/**
 * "O que dá pra fazer neste turno" — a lista única logo abaixo do "É a sua vez!".
 *
 * O Daniel pediu as etiquetas de ação/bônus/reação em 16/12/2026 ("na hora do
 * jogo fica meio confuso ficar procurando"); elas resolveram o "quanto custa",
 * mas não o "onde está": ataque no topo da ficha, magia numa seção recolhida,
 * habilidade de classe em outra, tudo dentro de 5.800px de rolagem. Aqui as três
 * viram uma lista só, agrupada pelo custo — **só nome**, que é o que se procura
 * no turno. Quem quer o texto inteiro continua indo na ficha; o painel é índice,
 * não segunda ficha (duas cópias do mesmo número divergem, e a ficha é a que
 * manda).
 *
 * Não é alvo de rolagem nem de edição: as linhas são de ler. Só o cabeçalho é
 * botão, e ele abre/fecha.
 *
 * As regras de quem entra na lista estão em `lib/turno.ts`, puras e testadas —
 * nada de etiqueta chutada aqui dentro.
 */
export function PainelDoTurno({ personagem }: { personagem: Personagem }) {
  const [aberto, setAberto] = useState(true);

  // O valor real só existe no navegador: o servidor desenha com o padrão
  // (aberto) e o aparelho corrige depois, igual à vista do Quadro.
  useEffect(() => {
    const salvo = lerAberto();
    if (!salvo) queueMicrotask(() => setAberto(false));
  }, []);

  function alternar() {
    const novo = !aberto;
    setAberto(novo);
    try {
      localStorage.setItem(CHAVE_ABERTO, novo ? "1" : "0");
    } catch {
      // sem armazenamento: vale só nesta sessão
    }
  }

  const grupos = opcoesDoTurno({
    ataqueTexto: personagem.ataque || "",
    ataques: personagem.ataques || [],
    magias: personagem.magias || [],
    classes: personagem.classes || [],
  });
  const quantas = quantasOpcoesDoTurno(grupos);

  // Ficha vazia (personagem recém-criado) não ganha painel vazio na cara.
  if (quantas === 0) return null;

  return (
    <div className="turnopcoes">
      <button type="button" className="turnopcoes-cab" onClick={alternar} aria-expanded={aberto}>
        <span aria-hidden="true">{aberto ? "▾" : "▸"}</span>
        <span>O que dá pra fazer neste turno</span>
        <span className="turnopcoes-qtd">{quantas}</span>
      </button>

      {aberto && (
        <div className="turnopcoes-corpo">
          {grupos.map((g) => (
            <div className="turnopcoes-grupo" key={g.acao ?? "sem"}>
              <div className="turnopcoes-titulo">
                {g.acao ? (
                  /* Só a pílula: é a MESMA de cada linha da ficha, com a mesma
                     cor e a mesma palavra. Repetir "Ação" ao lado dela só
                     ocupava linha ("AÇÃO ação"). */
                  <EtiquetaAcao acao={g.acao} className="acaotag-inicio" />
                ) : (
                  /* Sem etiqueta NÃO vira "ação" por conta própria — ver o
                     comentário de `lib/turno.ts`. Aparece como o que é: a lista
                     do que ainda falta etiquetar na ficha. */
                  <span className="turnopcoes-sem">Sem etiqueta na ficha</span>
                )}
              </div>
              <ul className="turnopcoes-lista">
                {g.opcoes.map((o, i) => (
                  <li key={`${o.fonte}-${o.nome}-${i}`}>
                    <span className="turnopcoes-icone" title={DE_ONDE[o.fonte]} aria-label={DE_ONDE[o.fonte]}>
                      {ICONE[o.fonte]}
                    </span>
                    <b>{o.nome}</b>
                    {o.detalhe && <span className="turnopcoes-det">{o.detalhe}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
