/**
 * Magias que a SUBCLASSE dá de graça — as "sempre preparadas".
 *
 * Nasceu em 20/12/2026: o Daniel subiu a ficha do Gracewick (Paladino 3,
 * Juramento de Devoção) e pediu "coloca as magias do juramento pra me ajudar a
 * organizar". O catálogo de subclasses (`subclasses.ts`) já trazia a tabela,
 * mas só como TEXTO dentro da característica — pra entrar na lista de magias da
 * ficha, e portanto no contador de preparadas e no painel do turno, ele teria
 * de digitar as duas à mão e lembrar de marcar "sempre preparada".
 *
 * **O que é a regra** (SRD 5.2 / PHB 2024): ao chegar a um nível da tabela, a
 * magia fica SEMPRE preparada — não conta no limite de preparadas da classe. É
 * o `sempre: true` da `MagiaPersonagem` (ver `tipos.ts`), que a ficha já sabia
 * marcar à mão desde a migration 0026.
 *
 * **Por que a chave é o nome em INGLÊS.** A tabela guarda `en`, não o nome em
 * português, e a magia é resolvida no catálogo. Dois motivos:
 *  - o nome em inglês é o que a fonte publica e não muda;
 *  - o nome em português tem de ser o do catálogo de magias, senão o jogador
 *    procura "Facho de Esperança" numa lista onde a magia se chama "Farol de
 *    esperança" e conclui que o app não tem. Resolvendo pelo `en`, o nome na
 *    tela sai sempre igual ao da lista.
 *
 * **Por que o catálogo é PASSADO e não importado.** `magiasSrd.ts` pesa ~340 KB
 * e só baixa quando a lista de magias abre (`useCatalogoMagias`). Um `import`
 * daqui jogaria esse peso no pacote que TODO celular da mesa baixa na abertura.
 * Então estas funções recebem o catálogo de fora, como `buscarMagias` já faz
 * com o parâmetro dela. Só o tipo é importado, e tipo some na compilação.
 *
 * **Fonte**: `api.open5e.com/v2/classes/?document__key=srd-2024`, CC-BY-4.0,
 * campo `features[].desc` da característica "…Spells" de cada subclasse.
 * Cruzada com a transcrição 2024 da aidedd.org (`/en/paladin-2024`), que bate
 * linha a linha nas cinco linhas do Juramento de Devoção. Os 57 nomes desta
 * tabela foram conferidos um a um contra o catálogo de magias do app: todos os
 * 57 existem, então nenhuma linha daqui entra na ficha sem dados de consulta.
 * `magiasDeSubclasse.test.ts` tranca isso, pra regeração do catálogo não poder
 * quebrar um nome sem ninguém ver.
 *
 * **Só quatro das doze subclasses dão magia**, e a quinta ficou de fora de
 * propósito:
 *  - o **Círculo da Terra** (Druida) NÃO está aqui. As magias dele dependem do
 *    terreno escolhido a cada descanso longo (árido, polar, temperado,
 *    tropical), então não são "sempre preparadas" fixas: trocam de manhã. Um
 *    botão que gravasse as quatro listas de uma vez daria uma ficha errada.
 *    Elas seguem no texto da característica, e quem joga de Druida da Terra
 *    marca à mão o terreno do dia. Se um dia valer a pena, o jeito é um
 *    seletor de terreno na ficha — não uma linha nesta tabela.
 *  - as outras sete não dão magia nenhuma no SRD.
 */
import { jaTemMagia, magiaNova } from "./magias";
import type { MagiaCatalogo } from "./magiasSrd";
import type { MagiaPersonagem } from "./tipos";

/** O pedaço de `magiasSrd` que estas funções usam. O componente já tem o módulo
 *  inteiro carregado (`useCatalogoMagias`) e passa ele direto. */
export type CatalogoDeMagias = {
  MAGIAS_SRD: MagiaCatalogo[];
  magiaDoCatalogo: (m: MagiaCatalogo) => MagiaPersonagem;
};

/** Uma linha da tabela do livro: ao chegar neste nível de classe, estas magias
 *  ficam sempre preparadas. `en` é o nome original, chave no catálogo. */
export type LinhaDeMagias = { nivel: number; en: string[] };

/** Chave: o `id` da subclasse em `subclasses.ts`. Subclasse que não dá magia
 *  simplesmente não aparece aqui. */
export const MAGIAS_DE_SUBCLASSE: Record<string, LinhaDeMagias[]> = {
  // Oath of Devotion Spells — Paladino é meio-conjurador, por isso a tabela
  // vai até 17 em vez de parar no 9 como as dos conjuradores plenos.
  "paladino-juramento-de-devocao": [
    { nivel: 3, en: ["Protection from Evil and Good", "Shield of Faith"] },
    { nivel: 5, en: ["Aid", "Zone of Truth"] },
    { nivel: 9, en: ["Beacon of Hope", "Dispel Magic"] },
    { nivel: 13, en: ["Freedom of Movement", "Guardian of Faith"] },
    { nivel: 17, en: ["Commune", "Flame Strike"] },
  ],
  // Life Domain Spells
  "clerigo-dominio-da-vida": [
    { nivel: 3, en: ["Aid", "Bless", "Cure Wounds", "Lesser Restoration"] },
    { nivel: 5, en: ["Mass Healing Word", "Revivify"] },
    { nivel: 7, en: ["Aura of Life", "Death Ward"] },
    { nivel: 9, en: ["Greater Restoration", "Mass Cure Wounds"] },
  ],
  // Fiend Spells
  "bruxo-patrono-corruptor": [
    { nivel: 3, en: ["Burning Hands", "Command", "Scorching Ray", "Suggestion"] },
    { nivel: 5, en: ["Fireball", "Stinking Cloud"] },
    { nivel: 7, en: ["Fire Shield", "Wall of Fire"] },
    { nivel: 9, en: ["Geas", "Insect Plague"] },
  ],
  // Draconic Spells
  "feiticeiro-feiticaria-draconica": [
    { nivel: 3, en: ["Alter Self", "Chromatic Orb", "Command", "Dragon's Breath"] },
    { nivel: 5, en: ["Fear", "Fly"] },
    { nivel: 7, en: ["Arcane Eye", "Charm Monster"] },
    { nivel: 9, en: ["Legend Lore", "Summon Dragon"] },
  ],
};

/** Uma magia de subclasse já resolvida no catálogo. `nome` é o que a ficha vai
 *  escrever; `noCatalogo` falso quer dizer que o nome sumiu do catálogo e a
 *  magia entraria só com o nome — hoje não acontece com nenhuma das 57. */
export type MagiaDeSubclasse = {
  /** Nível de classe em que a magia é ganha. */
  nivel: number;
  en: string;
  nome: string;
  /** Círculo da magia (0 = truque), pro contador e pra ordenação. */
  circulo: number;
  noCatalogo: boolean;
};

/** A subclasse concede magia? (Serve pra tela nem mostrar o botão.) */
export function subclasseDaMagias(id: string | null | undefined): boolean {
  return Boolean(id && MAGIAS_DE_SUBCLASSE[id]);
}

/** A tabela inteira da subclasse, inclusive o que ainda não chegou — pro texto
 *  da ficha poder mostrar o que vem pela frente. */
export function tabelaDaSubclasse(id: string | null | undefined): LinhaDeMagias[] {
  if (!id) return [];
  return MAGIAS_DE_SUBCLASSE[id] ?? [];
}

/** As magias que a subclasse já concedeu até este nível de classe, na ordem da
 *  tabela. Id vazio, desconhecido ou sem tabela devolve lista vazia. */
export function magiasDaSubclasseAte(
  id: string | null | undefined,
  nivel: number,
  catalogo: CatalogoDeMagias,
): MagiaDeSubclasse[] {
  const fora: MagiaDeSubclasse[] = [];
  for (const linha of tabelaDaSubclasse(id)) {
    if (linha.nivel > nivel) continue;
    for (const en of linha.en) {
      const m = catalogo.MAGIAS_SRD.find((x) => x.en === en);
      fora.push({ nivel: linha.nivel, en, nome: m ? m.nome : en, circulo: m ? m.nivel : 0, noCatalogo: Boolean(m) });
    }
  }
  return fora;
}

/** Das magias que a subclasse concede até este nível, as que AINDA NÃO estão na
 *  lista do personagem (mesmo nome, ignorando maiúscula e acento).
 *
 *  Comparar pelo nome, e não pelo `en`, é de propósito: a magia pode ter sido
 *  digitada à mão antes, e aí ela não tem `en` nenhum — só o nome na tela. */
export function magiasDeSubclasseQueFaltam(
  magias: MagiaPersonagem[],
  id: string | null | undefined,
  nivel: number,
  catalogo: CatalogoDeMagias,
): MagiaDeSubclasse[] {
  return magiasDaSubclasseAte(id, nivel, catalogo).filter((m) => !jaTemMagia(magias, m.nome));
}

/** A lista do personagem com as magias que faltavam acrescentadas, todas
 *  `sempre: true` (e portanto `preparada: true`, fora do limite da classe).
 *
 *  **Não mexe no que já está lá**: magia que o jogador digitou à mão fica como
 *  está, inclusive se ele esqueceu de marcar "sempre". Mudar a magia dele
 *  calado seria escolher por ele — a ficha mostra a contagem e ele decide. */
export function porMagiasDaSubclasse(
  magias: MagiaPersonagem[],
  id: string | null | undefined,
  nivel: number,
  catalogo: CatalogoDeMagias,
): MagiaPersonagem[] {
  const faltam = magiasDeSubclasseQueFaltam(magias, id, nivel, catalogo);
  if (faltam.length === 0) return magias;
  const novas = faltam.map((f) => {
    const m = catalogo.MAGIAS_SRD.find((x) => x.en === f.en);
    const base = m ? catalogo.magiaDoCatalogo(m) : magiaNova(f.nome, f.circulo);
    return { ...base, preparada: true, sempre: true };
  });
  return [...magias, ...novas];
}

/** O que a ficha precisa saber de cada classe do personagem. Frouxo de
 *  propósito: `ClassePersonagem` tem conjurador e atributo de conjuração, que
 *  aqui não entram em nada — e assim o teste não precisa inventá-los. */
export type ClasseComSubclasse = { nivel: number; subclasse?: string | null };

/** Uma subclasse do personagem que concede magia, e o que falta dela na lista.
 *  Multiclasse rende uma entrada por classe (Paladino 3 + Clérigo 2 pode ter
 *  duas tabelas correndo ao mesmo tempo). */
export type FaltaDeSubclasse = { subclasse: string; nivel: number; faltam: MagiaDeSubclasse[] };

/** Por classe do personagem, o que a subclasse dela concede e ainda não está na
 *  lista. Só devolve a entrada quando falta alguma coisa — a ficha não precisa
 *  mostrar nada quando está tudo em dia. */
export function faltasDeSubclasse(
  magias: MagiaPersonagem[],
  classes: ClasseComSubclasse[],
  catalogo: CatalogoDeMagias,
): FaltaDeSubclasse[] {
  const fora: FaltaDeSubclasse[] = [];
  for (const c of classes) {
    if (!subclasseDaMagias(c.subclasse)) continue;
    const faltam = magiasDeSubclasseQueFaltam(magias, c.subclasse, c.nivel, catalogo);
    if (faltam.length > 0) fora.push({ subclasse: c.subclasse as string, nivel: c.nivel, faltam });
  }
  return fora;
}

/** A lista com as magias de TODAS as subclasses do personagem acrescentadas.
 *  Passa uma classe de cada vez pra magia que duas subclasses concedem (Comando
 *  é do Corruptor e da Dracônica) não entrar duas vezes. */
export function porMagiasDasSubclasses(
  magias: MagiaPersonagem[],
  classes: ClasseComSubclasse[],
  catalogo: CatalogoDeMagias,
): MagiaPersonagem[] {
  let fora = magias;
  for (const c of classes) fora = porMagiasDaSubclasse(fora, c.subclasse, c.nivel, catalogo);
  return fora;
}
