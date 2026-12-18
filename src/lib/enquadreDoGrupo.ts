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
  if (cobreQuaseOMapa(regiao, cena)) return null;
  return regiao;
}

function cobreQuaseOMapa(r: Regiao, cena: { largura: number; altura: number }): boolean {
  return r.w >= cena.largura * QUASE_TUDO && r.h >= cena.altura * QUASE_TUDO;
}

/**
 * A vista que chega do Mestre (ou a `camera` salva da cena) só vale se ele
 * estiver **conduzindo de verdade** — quer dizer, olhando um pedaço do mapa.
 *
 * Isto existe por causa de um defeito achado em 18/12/2026, com o telão já na
 * mesa: o celular do Mestre transmite o tempo todo enquanto ele está em
 * "Jogar" com o mapa na mesa, e ao entrar a tela dele enquadra o MAPA INTEIRO.
 * O telão copiava esse enquadramento — feito pra uma tela em pé — e numa TV
 * deitada o mapa virava um retângulo pequeno com preto em volta inteira.
 * Reproduzido lado a lado (celular 390×844 transmitindo, telão 1280×800).
 *
 * Então: mapa inteiro não é condução, é o estado de repouso. Devolve `null` e
 * quem chamou cai no enquadre do grupo. Assim que o Mestre aproxima de alguma
 * coisa, a vista dele volta a mandar, como sempre mandou.
 */
export function vistaConduzida(
  regiao: Regiao | null | undefined,
  cena: { largura: number; altura: number },
): Regiao | null {
  if (!regiao) return null;
  return cobreQuaseOMapa(regiao, cena) ? null : regiao;
}

/**
 * Põe a região no mesmo formato da tela, pra ela não sobrar faixa preta.
 *
 * Primeiro ESTICA (sem encolher, sem sair do mapa): quem olha continua vendo
 * tudo o que a região tinha, e o espaço que sobrava em preto ganha mais mapa.
 * Com `encher`, se esticar não bastou porque o MAPA ACABOU, aí sim corta o
 * outro lado — é o único jeito de uma tela deitada mostrar um mapa em pé sem
 * preto, e só o telão pede isso (num celular, cortar seria perder conteúdo à
 * toa; a faixa preta lá não incomoda ninguém).
 *
 * É a segunda metade do defeito de 18/12/2026. A primeira (`vistaConduzida`)
 * resolve o Mestre parado; esta resolve o Mestre conduzindo: o celular dele é
 * em pé, a TV é deitada, e qualquer janela em pé mostrada inteira numa tela
 * deitada deixa faixa preta dos dois lados. Medido na Salamina: pra encher
 * 1180x742 com um mapa de 1213 de largura, não dá pra mostrar mais que 763px
 * de altura — ou seja, metade da masmorra. Mostrar tudo e encher a tela são
 * coisas que não cabem juntas; o telão escolhe encher.
 */
export function ajustarAoFormatoDaTela(
  regiao: Regiao,
  larguraTela: number,
  alturaTela: number,
  cena: { largura: number; altura: number },
  encher = false,
): Regiao {
  if (larguraTela <= 0 || alturaTela <= 0 || regiao.w <= 0 || regiao.h <= 0) return regiao;
  const formato = larguraTela / alturaTela;
  // O mapa pode ser menor que a região (vista do Mestre com folga): aí o limite
  // é a própria região, senão esticar viraria encolher.
  const limiteW = Math.max(cena.largura, regiao.w);
  const limiteH = Math.max(cena.altura, regiao.h);
  let w = Math.min(Math.max(regiao.w, regiao.h * formato), limiteW);
  let h = Math.min(Math.max(regiao.h, regiao.w / formato), limiteH);
  if (encher) {
    // Esticar esbarrou na borda do mapa: corta o outro lado até o formato bater.
    if (w / h < formato) h = w / formato;
    else if (w / h > formato) w = h * formato;
  }
  return dentroDoMapa({ x: regiao.x + regiao.w / 2 - w / 2, y: regiao.y + regiao.h / 2 - h / 2, w, h }, limiteW, limiteH);
}
