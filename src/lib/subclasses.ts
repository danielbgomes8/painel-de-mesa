import type { Acao } from "./acoes";
import type { ClasseBase } from "./tipos";

/**
 * Catálogo de SUBCLASSES — o irmão mais novo de `classesSrd.ts`, que cobre só a
 * classe base. Nasceu em 19/12/2026 porque o Daniel pediu a tradição de Monge
 * **Warrior of the Pestilent Haze** pra mesa, e ela não cabia em lugar nenhum:
 * a ficha mandava cadastrar característica de subclasse à mão, em seções.
 *
 * **Isto NÃO é SRD.** O `classesSrd.ts` inteiro vem de
 * `api.open5e.com/v2/classes` (SRD 2024, CC-BY-4.0) e é conferível linha a
 * linha. A Névoa Pestilenta é de terceiros: sai do **The Crooked Moon — Part
 * One: Player Options & Campaign Setting**, da Legends of Avantris, vendido no
 * D&D Beyond como conteúdo de terceiros. Por isso mora em arquivo separado,
 * cada entrada carrega a `fonte`, e a tela diz de onde veio — ninguém pode
 * confundir com regra oficial no meio do jogo.
 *
 * **O que foi conferido e o que NÃO foi** (19/12/2026, busca na web): o texto
 * oficial está no livro pago e as fontes públicas são guias de fãs
 * (dungeonmister.com, altoholism.blogspot.com) que concordam nos nomes, nos
 * níveis e no miolo da Praga Miasmática (1 Ponto de Foco, resistência de
 * Constituição, 1 minuto, Envenenado + 1 dado de Artes Marciais de dano
 * necrótico uma vez por turno) e no Turíbulo (2 Pontos de Foco, Emanação de
 * 6m). **Não** foi possível confirmar a CD da resistência, a duração do
 * Turíbulo e o valor do dano da Epidemia. Seguindo a regra da casa ("dizer
 * errado é pior que não dizer", ver `acoes.ts`), a descrição manda conferir no
 * livro onde a fonte não fechou — não há número chutado aqui dentro. Quem tiver
 * o PDF e fechar esses buracos: edite a descrição e tire o aviso.
 *
 * Como cresce: acrescente a subclasse em `SUBCLASSES` e as características em
 * `HABILIDADES_SUBCLASSE`. A ficha monta o seletor sozinha a partir da classe
 * (`subclassesDaClasse`), então classe sem subclasse cadastrada não ganha
 * seletor nenhum.
 */

/** Uma subclasse disponível no seletor da ficha. `id` é o que fica gravado no
 *  JSON da coluna `classes` (migration 0014) — não renomear depois de usado em
 *  mesa, senão a ficha perde a escolha. */
export type Subclasse = {
  id: string;
  classe: ClasseBase;
  /** Como aparece na tela, em português. */
  nome: string;
  /** O nome do livro, em inglês — quem consulta a fonte precisa achar. */
  nomeOriginal: string;
  /** De onde saiu a regra. "SRD 2024" quando for oficial; aqui, o livro. */
  fonte: string;
  /** Uma linha sobre o conceito, pro seletor não ser só nome solto. */
  resumo: string;
};

export const SUBCLASSES: Subclasse[] = [
  {
    id: "monge-nevoa-pestilenta",
    classe: "monge",
    nome: "Guerreiro da Névoa Pestilenta",
    nomeOriginal: "Warrior of the Pestilent Haze",
    fonte: "The Crooked Moon (Legends of Avantris) — fora do SRD",
    resumo: "Monge que carrega a peste: os golpes espalham praga, envenenam e somam dano necrótico.",
  },
];

/** Uma característica de subclasse. O formato é o mesmo de `HabilidadeClasse`
 *  (`classesSrd.ts`) de propósito: assim a ficha desenha com o mesmo bloco e o
 *  "Próximo nível" / "Subir de nível" anota na ficha sem caso especial. */
export type HabilidadeSubclasse = {
  /** `id` da subclasse em `SUBCLASSES`. */
  subclasse: string;
  classe: ClasseBase;
  nivel: number;
  nome: string;
  /** O nome em inglês, do livro — a tela mostra ao lado, miúdo. */
  nomeOriginal?: string;
  /** Mesma disciplina do catálogo base: só preenchido onde a fonte declara o
   *  custo no turno. Onde não diz, fica vazio e não sai pílula. */
  acao?: Acao;
  descricao: string;
};

export const HABILIDADES_SUBCLASSE: HabilidadeSubclasse[] = [
  {
    subclasse: "monge-nevoa-pestilenta",
    classe: "monge",
    nivel: 3,
    nome: "Disciplina Contagiosa: Garras da Pestilência",
    nomeOriginal: "Contagious Discipline — Claws of Pestilence",
    descricao:
      "O dano de porrete do ataque desarmado pode virar cortante ou necrótico, e os golpes ganham uma rolagem extra do dado de Artes Marciais como dano necrótico. Confira no livro quais ataques entram e o custo exato em Pontos de Foco — as fontes públicas divergem nesse ponto.",
  },
  {
    subclasse: "monge-nevoa-pestilenta",
    classe: "monge",
    nivel: 3,
    nome: "Disciplina Contagiosa: Praga Miasmática",
    nomeOriginal: "Contagious Discipline — Miasmic Plague",
    descricao:
      "Ao acertar um ataque desarmado, gasta 1 Ponto de Foco: resistência de Constituição do alvo. Falhou = amaldiçoado por 1 minuto, fica Envenenado e leva dano necrótico extra de uma rolagem do dado de Artes Marciais nos seus ataques desarmados — no máximo uma vez por turno. Abrindo mão do dano extra das Garras da Pestilência, você usa sem gastar Foco. A CD não está nas fontes públicas; confira no livro (a do Foco do Monge é 8 + Sabedoria + proficiência).",
  },
  {
    subclasse: "monge-nevoa-pestilenta",
    classe: "monge",
    nivel: 3,
    nome: "Dádiva da Pestilência",
    nomeOriginal: "Gift of Pestilence",
    descricao:
      "Resistência a dano de veneno e necrótico, proteção contra a condição Envenenado e conversa com vermes e bichos pequenos — o que eles contam fica a critério do Mestre.",
  },
  {
    subclasse: "monge-nevoa-pestilenta",
    classe: "monge",
    nivel: 6,
    nome: "Praga Potente",
    nomeOriginal: "Potent Plague",
    descricao: "O seu dano de veneno e de necrótico ignora resistência.",
  },
  {
    subclasse: "monge-nevoa-pestilenta",
    classe: "monge",
    nivel: 6,
    nome: "Turíbulo Dobrante",
    nomeOriginal: "Tolling Censer",
    acao: "acao",
    descricao:
      "Ação mágica: gasta 2 Pontos de Foco e solta uma nuvem de miasma numa Emanação de 6m (20 pés) a partir de você, aplicando a Praga Miasmática em quem está dentro — dá pra poupar os aliados. A CD e a duração da nuvem não estão nas fontes públicas; confira no livro.",
  },
  {
    subclasse: "monge-nevoa-pestilenta",
    classe: "monge",
    nivel: 11,
    nome: "Contágio Miasmático",
    nomeOriginal: "Miasmic Contagion",
    descricao:
      "Quem resiste à sua Praga Miasmática rola com Desvantagem, e o Passo do Vento passa a espalhar a praga ao te levar pra perto dos inimigos.",
  },
  {
    subclasse: "monge-nevoa-pestilenta",
    classe: "monge",
    nivel: 17,
    nome: "Epidemia",
    nomeOriginal: "Epidemic",
    descricao:
      "Ignora imunidade à condição Envenenado e acrescenta dano necrótico extra contra quem já está sob a Praga Miasmática. O valor desse dano não está nas fontes públicas; confira no livro.",
  },
];

/** As subclasses que o app traz pra uma classe — é o que vira seletor na ficha.
 *  Classe sem nenhuma devolve lista vazia, e a ficha não mostra seletor. */
export function subclassesDaClasse(classe: ClasseBase): Subclasse[] {
  return SUBCLASSES.filter((s) => s.classe === classe);
}

/** A subclasse de um `id` gravado na ficha — `undefined` se o id não existir
 *  mais (subclasse removida do catálogo, ficha antiga). */
export function subclassePorId(id: string | null | undefined): Subclasse | undefined {
  if (!id) return undefined;
  return SUBCLASSES.find((s) => s.id === id);
}

/** Características da subclasse até (e incluindo) o nível dado, na ordem em que
 *  são ganhas. Id vazio ou desconhecido devolve lista vazia. */
export function habilidadesDaSubclasseAte(id: string | null | undefined, nivel: number): HabilidadeSubclasse[] {
  if (!id) return [];
  return HABILIDADES_SUBCLASSE.filter((h) => h.subclasse === id && h.nivel <= nivel).sort((a, b) => a.nivel - b.nivel);
}

/** O que a subclasse ganha exatamente neste nível — pro card "próximo nível". */
export function habilidadesDaSubclasseDoNivel(id: string | null | undefined, nivel: number): HabilidadeSubclasse[] {
  if (!id) return [];
  return HABILIDADES_SUBCLASSE.filter((h) => h.subclasse === id && h.nivel === nivel);
}
