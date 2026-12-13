"use client";

import { CampoNumero } from "@/components/CampoNumero";
import { formatarXp, nivelPorXp, normalizarXp, progressoDeXp } from "@/lib/experiencia";

/** O XP do personagem e quanto falta pro próximo nível, na ficha. Todo mundo vê o placar; só o Mestre
 *  acerta o número (o prêmio normal vem das Ações em massa). Quando o XP já dá pro próximo nível, o
 *  texto avisa e aparece o atalho pro "Próximo nível" logo abaixo na ficha — o XP continua não subindo
 *  ninguém sozinho (campanha por marco sobe sem olhar o XP); ele só para de ser um número morto. As
 *  contas moram em `lib/experiencia.ts`. */
export function XpDoPersonagem({
  xp,
  nivel,
  mestreEdita,
  onSalvar,
  aoIrParaSubida,
}: {
  xp: unknown;
  nivel: number;
  mestreEdita: boolean;
  onSalvar: (xp: number) => void;
  /** Rola até a seção "Próximo nível" da ficha. Sem isto (ficha sem classe, ou ficha que não mostra a
   *  subida) o atalho não aparece — o aviso de texto fica do mesmo jeito. */
  aoIrParaSubida?: () => void;
}) {
  const total = normalizarXp(xp);
  const p = progressoDeXp(total, nivel);
  const editar = mestreEdita ? (
    <span className="xp-editar">
      <CampoNumero valor={total} onCommit={(n) => onSalvar(normalizarXp(n))} rotulo="XP do personagem" />
    </span>
  ) : null;

  // Sem classe cadastrada não há escada pra mostrar, mas o placar tem que aparecer assim mesmo: antes
  // disto a seção inteira do XP sumia da ficha, e o Mestre não tinha onde lançar o XP de quem ainda
  // está com a ficha pela metade.
  if (!p) {
    return (
      <div className="xp">
        <div className="xp-linha">
          <span className="sectitle">XP</span>
          <b className="xp-total">{formatarXp(total)}</b>
          {editar}
        </div>
        {/* Com XP zerado não há o que dizer: a ficha já avisa logo acima que falta cadastrar a classe,
            e repetir aqui embaixo vira dois pedidos iguais colados. */}
        {total > 0 && <p className="xp-texto">Esse XP dá nível {nivelPorXp(total)} — cadastre a classe pra acompanhar o progresso.</p>}
      </div>
    );
  }

  return (
    <div className="xp">
      <div className="xp-linha">
        <span className="sectitle">XP</span>
        <b className="xp-total">{formatarXp(total)}</b>
        {p.ate !== null && <span className="xp-ate">/ {formatarXp(p.ate)}</span>}
        {editar}
      </div>
      <div
        className="xp-barra"
        role="progressbar"
        aria-label="Progresso até o próximo nível"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p.fracao * 100)}
      >
        <div className="xp-cheio" style={{ width: `${Math.round(p.fracao * 100)}%` }} />
      </div>
      <p className="xp-texto" data-pronto={p.podeSubir || undefined}>
        {p.maximo
          ? "Nível máximo."
          : p.podeSubir
            ? `XP suficiente pro nível ${nivel + 1}.`
            : `Faltam ${formatarXp(p.faltam)} XP pro nível ${nivel + 1}.`}
      </p>
      {p.podeSubir && aoIrParaSubida && (
        <button type="button" className="minilink xp-subir" onClick={aoIrParaSubida}>
          ⬆ Ver “Próximo nível”
        </button>
      )}
    </div>
  );
}
