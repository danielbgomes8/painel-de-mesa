/**
 * O que o personagem pode fazer NESTE turno, numa lista só.
 *
 * Por que existe: as etiquetas de ação/bônus/reação (ver `acoes.ts`, 16/12/2026)
 * já dizem o custo de cada coisa, mas cada uma mora num canto da ficha — os
 * ataques no topo, as magias numa seção recolhida, as habilidades de classe em
 * outra. A ficha do jogador passa de 5.800px no celular, então "o que eu faço
 * agora?" virava rolar e procurar em três lugares. Aqui as três fontes viram
 * uma lista única, agrupada pelo que cada coisa custa.
 *
 * **Nada de regra nova, nada de coluna nova.** Esta função só JUNTA o que as
 * peças já sabem dizer:
 *  - ataque calculado → o campo `acao` do JSON de `ataques` (migration 0027);
 *  - ataque em texto livre → o `[bônus]` do começo da linha (`lerEtiquetaDeAcao`);
 *  - magia → o `tempo` do catálogo, por `acaoDoTempoDeMagia`;
 *  - habilidade de classe e de subclasse → o campo `acao` curado do catálogo.
 *
 * **O que NÃO tem etiqueta não é chutado.** Uma linha de ataque sem `[...]` vai
 * pro grupo "sem etiqueta", não pro grupo "ação". Parece tentador supor que todo
 * ataque é a ação de Atacar, mas o campo livre guarda também o que não é ataque
 * nenhum — a ficha do Daniel Gracewick tem "Impor as Mãos" ali dentro, que é
 * ação bônus. É a mesma regra do `acoes.ts`: no meio do turno, etiqueta errada é
 * pior que etiqueta nenhuma. O grupo "sem etiqueta" é a lista do que falta
 * etiquetar, e some sozinho quando não sobra nada nele.
 *
 * **Magia só entra se estiver preparada** (ou "sempre preparada"), e só se o
 * tempo dela couber num turno: "1 minuto" e "1 hora" não viram linha, porque não
 * é coisa que se faça no turno.
 */
import { acaoDoTempoDeMagia, ACOES, lerEtiquetaDeAcao, normalizarAcao, type Acao } from "./acoes";
import { habilidadesMulticlasse } from "./classesSrd";
import { separarAtaques } from "./regras";
import type { AtaqueFicha, ClasseBase, MagiaPersonagem } from "./tipos";

/** De onde a linha veio — a tela usa pra pôr o ícone e pra ordenar. */
export type FonteDoTurno = "ataque" | "magia" | "habilidade";

/** Uma coisa que dá pra fazer, já com o custo resolvido. */
export type OpcaoDoTurno = {
  fonte: FonteDoTurno;
  nome: string;
  /** O complemento curto que cabe na mesma linha: "+7, 2d6+5", "2º nível", "Nv. 3". */
  detalhe: string;
};

/** Um grupo da lista. `acao: null` é o grupo "sem etiqueta". */
export type GrupoDoTurno = { acao: Acao | null; opcoes: OpcaoDoTurno[] };

export type FichaDoTurno = {
  /** O campo livre CRU, com as etiquetas `[bônus]` ainda dentro. */
  ataqueTexto: string;
  ataques: AtaqueFicha[];
  magias: MagiaPersonagem[];
  /** Só o que o catálogo precisa pra achar as habilidades — a coluna `classes`
   *  da ficha (`ClassePersonagem[]`) serve direto, e o teste não precisa
   *  inventar `conjurador`/`atributo_conjuracao`, que aqui não entram em nada. */
  classes: { classe: ClasseBase; nivel: number; subclasse?: string | null }[];
};

/** O texto que vai à direita de um ataque calculado. Não repete a conta de
 *  acerto/dano (quem faz isso é `AtaquesPersonagem`, com os atributos em mãos):
 *  aqui o painel é um índice do turno, não uma segunda ficha. */
function detalheDeAtaque(a: AtaqueFicha): string {
  return a.dado?.trim() ? a.dado.trim() : "";
}

/** O nome de uma linha do texto livre. `separarAtaques` só quebra no primeiro
 *  ":" ("Espada Longa: +7, 1d8+5"); linha sem ":" volta inteira no detalhe, e
 *  aí o nome é a linha toda — é o que o jogador procura no turno. */
function nomeDeAtaqueLivre(linha: string): { nome: string; detalhe: string } {
  const [primeira] = separarAtaques(linha);
  if (!primeira) return { nome: linha.trim(), detalhe: "" };
  if (primeira.nome) return { nome: primeira.nome, detalhe: primeira.detalhe };
  return { nome: primeira.detalhe, detalhe: "" };
}

/**
 * Junta ataques, magias preparadas e habilidades de classe num índice do turno,
 * agrupado por custo e na ordem do turno (ação, bônus, reação, livre e, por
 * último, o que ainda não tem etiqueta). Grupo vazio não é devolvido.
 */
export function opcoesDoTurno(ficha: FichaDoTurno): GrupoDoTurno[] {
  const todas: { acao: Acao | null; opcao: OpcaoDoTurno }[] = [];

  for (const a of ficha.ataques) {
    const nome = a.nome?.trim();
    if (!nome) continue;
    todas.push({
      acao: normalizarAcao(a.acao) || null,
      opcao: { fonte: "ataque", nome, detalhe: detalheDeAtaque(a) },
    });
  }

  for (const bruta of (ficha.ataqueTexto || "").split("\n")) {
    if (!bruta.trim()) continue;
    const { acao, resto } = lerEtiquetaDeAcao(bruta);
    const { nome, detalhe } = nomeDeAtaqueLivre(resto);
    if (!nome) continue;
    todas.push({ acao, opcao: { fonte: "ataque", nome, detalhe } });
  }

  for (const m of ficha.magias) {
    if (!m.preparada && !m.sempre) continue;
    const nome = m.nome?.trim();
    if (!nome) continue;
    const acao = acaoDoTempoDeMagia(m.tempo || "");
    // Magia cujo tempo não cabe num turno fica de fora — não é escolha de turno.
    if (!acao) continue;
    todas.push({
      acao,
      opcao: { fonte: "magia", nome, detalhe: m.nivel === 0 ? "truque" : `${m.nivel}º` },
    });
  }

  for (const h of habilidadesMulticlasse(ficha.classes)) {
    if (!h.acao) continue;
    todas.push({
      acao: h.acao,
      opcao: { fonte: "habilidade", nome: h.nome, detalhe: `Nv. ${h.nivel}` },
    });
  }

  const ordem: (Acao | null)[] = [...ACOES, null];
  return ordem
    .map((acao) => ({ acao, opcoes: semRepetir(todas.filter((t) => t.acao === acao).map((t) => t.opcao)) }))
    .filter((g) => g.opcoes.length > 0);
}

/** Tira o nome repetido DENTRO de um grupo, guardando o primeiro.
 *
 *  Acontece de verdade: ficha antiga tem a habilidade de classe digitada à mão
 *  no campo de ataques (a do Daniel Gracewick tem "Impor as Mãos" lá), e o
 *  catálogo da classe traz a mesma habilidade. Sem isto, o painel mostrava as
 *  duas, uma embaixo da outra, no mesmo grupo.
 *
 *  Guarda-se a PRIMEIRA, que é a do ataque (a ordem é ataque, magia,
 *  habilidade): é a linha que o jogador escreveu, com os números dele.
 *
 *  Grupos diferentes não se misturam: se a mesma coisa aparece como ação num
 *  lugar e como bônus noutro, as duas ficam — é divergência de ficha, e
 *  esconder uma seria escolher qual está certa. */
function semRepetir(opcoes: OpcaoDoTurno[]): OpcaoDoTurno[] {
  const vistos = new Set<string>();
  return opcoes.filter((o) => {
    const chave = o.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    if (vistos.has(chave)) return false;
    vistos.add(chave);
    return true;
  });
}

/** Quantas coisas o painel vai listar — a tela usa pra não abrir um painel vazio. */
export function quantasOpcoesDoTurno(grupos: GrupoDoTurno[]): number {
  return grupos.reduce((n, g) => n + g.opcoes.length, 0);
}
