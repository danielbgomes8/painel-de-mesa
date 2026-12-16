/**
 * Etiqueta de economia de ação — o que custa **ação**, **ação bônus**, **reação** ou nada
 * ("livre"). As regras puras ficam aqui; quem desenha é a ficha (`EtiquetaAcao.tsx`).
 *
 * Por que existe: no meio do turno ninguém lê descrição pra descobrir se Impor as Mãos é
 * ação bônus. O jogador quer bater o olho e ver o que ainda dá pra fazer neste turno. O
 * Daniel pediu em 16/12/2026 ("na hora do jogo fica meio confuso ficar procurando").
 *
 * De onde sai a etiqueta, por peça da ficha (nenhuma coluna nova — ver AGENTS.md):
 *  - **ataque calculado** (`ataques`, migration 0027): campo `acao` dentro do próprio JSON,
 *    escolhido num seletor. É o único lugar onde alguém digita a etiqueta.
 *  - **ataque em texto livre** (`ataque`, migration 0008): etiqueta no começo da linha,
 *    entre colchetes — `[bônus] Impor as Mãos: cura 5 PV`. Precisa existir porque ficha
 *    antiga (a do Daniel Gracewick, por exemplo) tem TODOS os ataques no texto livre, e
 *    recadastrar tudo como ataque calculado só pra ganhar etiqueta não vale o trabalho.
 *  - **magia**: sai do `tempo` que o catálogo já guarda ("1 ação bônus"). Nada a digitar.
 *  - **habilidade de classe** (`classesSrd.ts`): campo `acao` do próprio catálogo,
 *    preenchido só onde a descrição conferida no SRD declara o custo. Já teve um
 *    detector que lia a descrição: ele perdia a Fúria do Bárbaro ("Ação bônus (sem
 *    armadura pesada)") e as três Reações do Monge/Ladino, e marcava como ação bônus
 *    habilidades que só MENCIONAM uma (o Bote Instintivo, que anda junto com a Fúria).
 *    Etiqueta errada no meio do turno é pior que etiqueta nenhuma — virou campo curado.
 */

/** As quatro faixas do turno. "livre" é o que não gasta nada (falar, largar um item). */
export type Acao = "acao" | "bonus" | "reacao" | "livre";

/** Ordem em que aparecem no seletor e na tela: é a ordem do turno. */
export const ACOES: readonly Acao[] = ["acao", "bonus", "reacao", "livre"];

/** O que vai dentro da pílula, na tela (curto: cabe a 375px). */
export const ROTULO_ACAO: Record<Acao, string> = {
  acao: "ação",
  bonus: "bônus",
  reacao: "reação",
  livre: "livre",
};

/** Nome por extenso — seletor de cadastro e leitor de tela. */
export const NOME_ACAO: Record<Acao, string> = {
  acao: "Ação",
  bonus: "Ação bônus",
  reacao: "Reação",
  livre: "Não gasta ação",
};

function semAcento(t: string): string {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** O que está gravado no JSON vira `Acao`; qualquer outra coisa vira "" (não foi dito). */
export function normalizarAcao(v: unknown): Acao | "" {
  return typeof v === "string" && (ACOES as readonly string[]).includes(v) ? (v as Acao) : "";
}

/** Uma palavra solta ("bônus", "acao bonus", "AB") vira `Acao`. `null` se não for nenhuma
 *  das quatro — é isso que faz `[item mágico]` continuar sendo texto, e não etiqueta. */
export function acaoPorNome(bruto: string): Acao | null {
  const t = semAcento(bruto).trim().replace(/\s+/g, " ");
  if (t === "ab" || t === "bonus" || t === "acao bonus" || t === "1 acao bonus") return "bonus";
  if (t === "r" || t === "reacao" || t === "1 reacao") return "reacao";
  if (t === "a" || t === "acao" || t === "1 acao") return "acao";
  if (t === "livre" || t === "sem acao" || t === "nenhuma") return "livre";
  return null;
}

// "1 ação bônus" tem "ação" dentro: a alternativa mais longa vem primeiro, senão toda
// ação bônus viraria ação. O motor tenta as alternativas da esquerda pra direita na
// primeira posição em que alguma casa.
const FRASE_ACAO = /\bacao bonus\b|\breacao\b|\bacao\b/;

/** A etiqueta de uma magia, pelo `tempo` do catálogo ("1 ação", "1 ação bônus", "1 reação").
 *  `null` quando o tempo não é uma faixa do turno ("1 minuto", "10 minutos", "1 hora") —
 *  aí a magia não ganha pílula, que é o certo: não é algo que se lança no turno. */
export function acaoDoTempoDeMagia(tempo: string): Acao | null {
  const achou = FRASE_ACAO.exec(semAcento(tempo));
  if (!achou) return null;
  return achou[0] === "acao bonus" ? "bonus" : achou[0] === "reacao" ? "reacao" : "acao";
}

/** Uma linha do texto livre de ataques, separada na etiqueta e no resto:
 *  `"[bônus] Impor as Mãos: cura 5"` → `{ acao: "bonus", resto: "Impor as Mãos: cura 5" }`.
 *  Colchete com qualquer outra coisa dentro fica no `resto`, intocado. */
export function lerEtiquetaDeAcao(linha: string): { acao: Acao | null; resto: string } {
  const achou = /^\[([^\]]{1,24})\]\s*/.exec(linha.trimStart());
  if (!achou) return { acao: null, resto: linha };
  const acao = acaoPorNome(achou[1]);
  if (!acao) return { acao: null, resto: linha };
  return { acao, resto: linha.trimStart().slice(achou[0].length) };
}

/** O mesmo texto sem as etiquetas reconhecidas, uma linha por vez. É o que vai pro painel
 *  de rolagem da iniciativa: sem isso o botão sairia "🎲 [bônus] Impor as Mãos". */
export function semEtiquetasDeAcao(texto: string): string {
  return texto
    .split("\n")
    .map((linha) => lerEtiquetaDeAcao(linha).resto)
    .join("\n");
}
