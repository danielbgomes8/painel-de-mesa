/**
 * Onde o telão enquadra quando ninguém está conduzindo a câmera.
 *
 * O problema real (18/12/2026): o mapa da Salamina é em pé (1213×1500) e a TV
 * da mesa é deitada. Mostrando o mapa INTEIRO, ele usa 48% da largura e sobram
 * ~307px de faixa preta de cada lado — e os peões ficam do tamanho de um grão
 * de arroz. Enquadrar onde o grupo está costuma dar uma janela mais larga que
 * alta, que enche a tela.
 *
 * Duas regras mandam aqui:
 *
 * - **Só peão de jogador entra na conta.** Inimigo (revelado ou não) e peão
 *   oculto ficam de fora de propósito: a câmera indo na direção de um inimigo
 *   que a mesa não deveria ver entrega onde ele está. Ver a regra de ouro 1 em
 *   AGENTS.md.
 *
 * - **A tela não pode ficar deslizando.** Se a janela fosse exatamente o
 *   retângulo do grupo, cada passo de peão mexeria na câmera e a mesa ficaria
 *   enjoada. Por isso ela ENCAIXA numa grade grossa (`PASSO_EM_PEOES`): andar
 *   dentro do mesmo encaixe devolve a MESMA janela, e a câmera só anda quando o
 *   grupo muda de pedaço do mapa. Isso é feito sem guardar estado nenhum — de
 *   propósito: o lint do projeto proíbe ler `ref` durante o render, e uma
 *   função pura ainda é testável.
 */
import type { Regiao } from "./cenas";

/** O que o enquadre usa de cada peão (os campos vêm de `PecaNaTela`). */
export type PecaParaEnquadre = {
  x: number;
  y: number;
  /** Diâmetro em px da imagem. */
  diametro: number;
  /** Peão de personagem de jogador — nunca inimigo, nunca marcador solto. */
  observa: boolean;
  oculto: boolean;
};

/** Folga em volta do grupo, contada em peões. */
const FOLGA_EM_PEOES = 4;
/**
 * Janela mínima, em peões. Não é só pra grupo juntinho não virar zoom de
 * microscópio: é o que deixa ver quem está CHEGANDO. Inimigo não entra na conta
 * do enquadre (entregaria onde ele está, ver acima), então a janela precisa ser
 * larga o bastante pra ele aparecer antes de encostar no grupo. 16 quadrados
 * ≈ 24 m — mais que o alcance da maioria dos ataques à distância comuns.
 */
const MINIMO_EM_PEOES = 16;
/** A grade em que a janela encaixa, em peões — o que segura a câmera parada. */
const PASSO_EM_PEOES = 4;
/** Chegando perto disto do mapa inteiro, não vale aproximar: mostra tudo. */
const QUASE_TUDO = 0.85;

/** Prende a região dentro do mapa, mantendo o tamanho quando dá. */
function dentroDoMapa(r: Regiao, largura: number, altura: number): Regiao {
  const w = Math.min(r.w, largura);
  const h = Math.min(r.h, altura);
  return {
    w,
    h,
    x: Math.max(0, Math.min(r.x, largura - w)),
    y: Math.max(0, Math.min(r.y, altura - h)),
  };
}

/**
 * A janela do mapa onde o grupo está, com folga e encaixada numa grade grossa —
 * ou `null` quando não vale a pena (ninguém no mapa, ou o grupo já ocupa quase
 * o mapa inteiro). `null` quer dizer "siga mostrando o mapa todo", que é o que
 * o app fazia antes disto existir.
 */
export function regiaoDoGrupo(
  pecas: readonly PecaParaEnquadre[],
  cena: { largura: number; altura: number },
): Regiao | null {
  if (cena.largura <= 0 || cena.altura <= 0) return null;
  const grupo = pecas.filter((p) => p.observa && !p.oculto);
  if (grupo.length === 0) return null;

  const peao = Math.max(1, ...grupo.map((p) => p.diametro));
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;
  for (const p of grupo) {
    x1 = Math.min(x1, p.x - p.diametro / 2);
    x2 = Math.max(x2, p.x + p.diametro / 2);
    y1 = Math.min(y1, p.y - p.diametro / 2);
    y2 = Math.max(y2, p.y + p.diametro / 2);
  }

  // Cresce em volta do centro até o mínimo: o grupo fica no meio, não num canto.
  const passo = peao * PASSO_EM_PEOES;
  const folga = peao * FOLGA_EM_PEOES;
  const minimo = peao * MINIMO_EM_PEOES;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const larga = Math.max(x2 - x1 + folga * 2, minimo);
  const alta = Math.max(y2 - y1 + folga * 2, minimo);

  // Só então encaixa na grade grossa — encaixar ANTES não adianta, porque
  // recentralizar depois desfaz o encaixe (dois peões andando 30px já moviam a
  // câmera 60px; achado escrevendo o teste do passo curto).
  const x = Math.floor((cx - larga / 2) / passo) * passo;
  const y = Math.floor((cy - alta / 2) / passo) * passo;
  const w = Math.ceil(larga / passo) * passo;
  const h = Math.ceil(alta / passo) * passo;
  const regiao = dentroDoMapa({ x, y, w, h }, cena.largura, cena.altura);

  // Já é quase o mapa todo: aproximar não ganharia nada e ainda esconderia o resto.
  if (regiao.w >= cena.largura * QUASE_TUDO && regiao.h >= cena.altura * QUASE_TUDO) return null;
  return regiao;
}
