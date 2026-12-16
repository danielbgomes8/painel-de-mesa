import { NOME_ACAO, ROTULO_ACAO, type Acao } from "@/lib/acoes";

/**
 * A pílula de economia de ação — "ação", "bônus", "reação", "livre" — do lado do nome de
 * um ataque, de uma magia ou de uma habilidade de classe. É só leitura: não é botão, não
 * recebe toque, então não entra na regra do alvo de 32px.
 *
 * Mesma pílula nos três lugares de propósito: quem procura o que ainda dá pra fazer no
 * turno aprende uma cor só. `acao` vazio/`null` não desenha nada — a ficha prefere ficar
 * calada a chutar a etiqueta errada (ver `lib/acoes.ts`).
 */
export function EtiquetaAcao({ acao, className = "" }: { acao: Acao | "" | null | undefined; className?: string }) {
  if (!acao) return null;
  return (
    <span className={`acaotag acaotag-${acao} ${className}`.trim()} title={NOME_ACAO[acao]}>
      {ROTULO_ACAO[acao]}
    </span>
  );
}
