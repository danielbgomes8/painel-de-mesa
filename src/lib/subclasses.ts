import type { Acao } from "./acoes";
import type { ClasseBase } from "./tipos";

/**
 * Catálogo de SUBCLASSES — o irmão mais novo de `classesSrd.ts`, que cobre só a
 * classe base. Nasceu em 19/12/2026 porque o Daniel pediu a tradição de Monge
 * **Warrior of the Pestilent Haze** pra mesa, e ela não cabia em lugar nenhum:
 * a ficha mandava cadastrar característica de subclasse à mão, em seções.
 *
 * **Desde 20/12/2026 o arquivo tem DOIS tipos de entrada** e cada uma diz o que
 * é no campo `fonte`:
 *
 * 1. **As 12 do SRD 2024** (`fonte: "SRD 2024"`), uma por classe — Caminho do
 *    Furioso, Colégio do Conhecimento, Patrono Corruptor, Domínio da Vida,
 *    Círculo da Terra, Feitiçaria Dracônica, Campeão, Ladrão, Evocador,
 *    Guerreiro da Mão Aberta, Juramento de Devoção e Caçador. É tudo o que o
 *    SRD 5.2 publica de subclasse: as outras (Grande Antigo, Domínio da Luz,
 *    Ladino Assassino…) estão no livro, não no SRD, e seguem sendo cadastradas
 *    à mão na ficha completa. Conferidas contra
 *    `api.open5e.com/v2/classes/?document__key=srd-2024`, CC-BY-4.0, mesma
 *    disciplina do catálogo de monstros.
 *
 *    **Dois erros da `open5e` achados e corrigidos aqui** (cruzados com uma
 *    segunda fonte, como manda o `classesSrd.ts`):
 *    - **Companheiro Dragão** (Feitiçaria Dracônica) veio no **nível 19**. O
 *      Feiticeiro ganha característica de subclasse em 3/6/14/**18**, e a
 *      transcrição do livro confirma 18. Gravado 18.
 *    - **Círculo da Terra**: a `open5e` embaralhou as duas últimas. O texto das
 *      árvores espectrais veio em "Nature's Ward" (nível 10) e "Nature's
 *      Sanctuary" (14) veio com o texto REPETIDO de "Natural Recovery" (6).
 *      O certo, conferido: nível 10 = imunidade a Envenenado + resistência pelo
 *      terreno; nível 14 = as árvores espectrais. Gravado assim.
 *
 *    Não "corrigir" esses dois de volta ao que a API devolve.
 *
 * 2. **As de terceiros**, que a mesa pediu e não são oficiais — hoje só a do
 *    Monge, descrita abaixo. A `fonte` traz o livro, e a ficha escreve isso na
 *    tela antes do bloco: no meio do jogo tem de dar pra ver o que é regra
 *    oficial e o que não é.
 *
 * **A Névoa Pestilenta NÃO é SRD.** O `classesSrd.ts` inteiro vem de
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
  // ---------------------------------------------------------------------
  // SRD 2024 — uma subclasse por classe, as 12 que o SRD 5.2 publica.
  // ---------------------------------------------------------------------
  {
    id: "barbaro-caminho-do-furioso",
    classe: "barbaro",
    nome: "Caminho do Furioso",
    nomeOriginal: "Path of the Berserker",
    fonte: "SRD 2024",
    resumo: "A Fúria vira violência pura: dano extra, imunidade a medo e um troco em quem te acerta de perto.",
  },
  {
    id: "bardo-colegio-do-conhecimento",
    classe: "bardo",
    nome: "Colégio do Conhecimento",
    nomeOriginal: "College of Lore",
    fonte: "SRD 2024",
    resumo: "Bardo estudioso: mais perícias, magias de outras listas e a Inspiração usada pra atrapalhar o inimigo.",
  },
  {
    id: "bruxo-patrono-corruptor",
    classe: "bruxo",
    nome: "Patrono Corruptor",
    nomeOriginal: "Fiend Patron",
    fonte: "SRD 2024",
    resumo: "Pacto com os Planos Inferiores: fogo, PV temporário a cada abate e sorte emprestada do patrono.",
  },
  {
    id: "clerigo-dominio-da-vida",
    classe: "clerigo",
    nome: "Domínio da Vida",
    nomeOriginal: "Life Domain",
    fonte: "SRD 2024",
    resumo: "O clérigo curandeiro: toda cura rende mais, e o Canalizar Divindade reergue o grupo de uma vez.",
  },
  {
    id: "druida-circulo-da-terra",
    classe: "druida",
    nome: "Círculo da Terra",
    nomeOriginal: "Circle of the Land",
    fonte: "SRD 2024",
    resumo: "Magias que mudam com o terreno escolhido (árido, polar, temperado ou tropical) e espaços de volta no descanso curto.",
  },
  {
    id: "feiticeiro-feiticaria-draconica",
    classe: "feiticeiro",
    nome: "Feitiçaria Dracônica",
    nomeOriginal: "Draconic Sorcery",
    fonte: "SRD 2024",
    resumo: "Sangue de dragão: PV e CA a mais sem armadura, resistência a um elemento e, lá na frente, asas.",
  },
  {
    id: "guerreiro-campeao",
    classe: "guerreiro",
    nome: "Campeão",
    nomeOriginal: "Champion",
    fonte: "SRD 2024",
    resumo: "O guerreiro direto: crítico em 19-20 (depois 18-20), vantagem na iniciativa e difícil de derrubar.",
  },
  {
    id: "ladino-ladrao",
    classe: "ladino",
    nome: "Ladrão",
    nomeOriginal: "Thief",
    fonte: "SRD 2024",
    resumo: "O aventureiro clássico: ação bônus pra usar objeto, deslocamento de escalada e proveito de item mágico.",
  },
  {
    id: "mago-evocador",
    classe: "mago",
    nome: "Evocador",
    nomeOriginal: "Evoker",
    fonte: "SRD 2024",
    resumo: "Mago de explosão: poupa os aliados da própria área, truque que machuca mesmo errando e dano máximo quando precisa.",
  },
  {
    id: "monge-mao-aberta",
    classe: "monge",
    nome: "Guerreiro da Mão Aberta",
    nomeOriginal: "Warrior of the Open Hand",
    fonte: "SRD 2024",
    resumo: "Mestre do combate desarmado: a Rajada de Golpes empurra, derruba e trava reação, e ele se cura sozinho.",
  },
  {
    id: "paladino-juramento-de-devocao",
    classe: "paladino",
    nome: "Juramento de Devoção",
    nomeOriginal: "Oath of Devotion",
    fonte: "SRD 2024",
    resumo: "O cavaleiro de armadura reluzente: arma sagrada, aura que protege de encanto e, no 20, um nimbo de luz solar.",
  },
  {
    id: "patrulheiro-cacador",
    classe: "patrulheiro",
    nome: "Caçador",
    nomeOriginal: "Hunter",
    fonte: "SRD 2024",
    resumo: "Caça por escolha: dano extra contra ferido ou um segundo ataque na turba, e defesa trocável a cada descanso.",
  },

  // ---------------------------------------------------------------------
  // Fora do SRD — o que a mesa pediu. A ficha escreve a fonte na tela.
  // ---------------------------------------------------------------------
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
  // ---------------------------------------------------------------------
  // SRD 2024 — características das 12 subclasses acima, na ordem de nível.
  // ---------------------------------------------------------------------

  // --- Bárbaro · Caminho do Furioso ---
  {
    subclasse: "barbaro-caminho-do-furioso",
    classe: "barbaro",
    nivel: 3,
    nome: "Frenesi",
    nomeOriginal: "Frenzy",
    descricao:
      "Usando Ataque Imprudente com a Fúria ativa, o primeiro alvo que você acertar no turno com um ataque baseado em Força leva dano extra: role tantos d6 quanto o seu bônus de dano da Fúria. O tipo de dano é o da arma (ou do golpe desarmado).",
  },
  {
    subclasse: "barbaro-caminho-do-furioso",
    classe: "barbaro",
    nivel: 6,
    nome: "Fúria Insensata",
    nomeOriginal: "Mindless Rage",
    descricao:
      "Com a Fúria ativa, você é imune às condições Enfeitiçado e Amedrontado — e, se já estiver com uma delas ao entrar em Fúria, a condição acaba.",
  },
  {
    subclasse: "barbaro-caminho-do-furioso",
    classe: "barbaro",
    nivel: 10,
    nome: "Retaliação",
    nomeOriginal: "Retaliation",
    acao: "reacao",
    descricao:
      "Reação, ao levar dano de uma criatura a até 1,5 m: um ataque corpo a corpo contra ela, com arma ou golpe desarmado.",
  },
  {
    subclasse: "barbaro-caminho-do-furioso",
    classe: "barbaro",
    nivel: 14,
    nome: "Presença Intimidadora",
    nomeOriginal: "Intimidating Presence",
    acao: "bonus",
    descricao:
      "Ação bônus: cada criatura à sua escolha numa Emanação de 9 m faz resistência de Sabedoria (CD 8 + Força + proficiência). Quem falha fica Amedrontado por 1 minuto, repetindo a resistência no fim de cada turno dela. 1 uso, que volta no descanso longo — ou gastando um uso de Fúria (sem ação).",
  },

  // --- Bardo · Colégio do Conhecimento ---
  {
    subclasse: "bardo-colegio-do-conhecimento",
    classe: "bardo",
    nivel: 3,
    nome: "Proficiências Adicionais",
    nomeOriginal: "Bonus Proficiencies",
    descricao: "Proficiência em três perícias à sua escolha.",
  },
  {
    subclasse: "bardo-colegio-do-conhecimento",
    classe: "bardo",
    nivel: 3,
    nome: "Palavras Cortantes",
    nomeOriginal: "Cutting Words",
    acao: "reacao",
    descricao:
      "Reação, quando uma criatura que você vê a até 18 m rola dano ou passa num teste ou ataque: gasta um uso da Inspiração de Bardo, rola o dado e SUBTRAI do resultado dela — pode virar o sucesso em falha.",
  },
  {
    subclasse: "bardo-colegio-do-conhecimento",
    classe: "bardo",
    nivel: 6,
    nome: "Descobertas Mágicas",
    nomeOriginal: "Magical Discoveries",
    descricao:
      "Aprende duas magias à escolha das listas de Clérigo, Druida ou Mago (truque ou de círculo que você já conjure). Ficam sempre preparadas, e a cada novo nível de Bardo dá pra trocar uma.",
  },
  {
    subclasse: "bardo-colegio-do-conhecimento",
    classe: "bardo",
    nivel: 14,
    nome: "Perícia Insuperável",
    nomeOriginal: "Peerless Skill",
    descricao:
      "Falhou num teste de habilidade ou ataque: gasta um uso da Inspiração de Bardo e soma o dado ao d20, podendo virar a falha em sucesso. Se ainda assim falhar, o uso não é gasto.",
  },

  // --- Bruxo · Patrono Corruptor ---
  {
    subclasse: "bruxo-patrono-corruptor",
    classe: "bruxo",
    nivel: 3,
    nome: "Bênção do Soturno",
    nomeOriginal: "Dark One's Blessing",
    descricao:
      "Ao reduzir um inimigo a 0 PV, você ganha PV temporário igual a Carisma + nível de Bruxo (mínimo 1). Vale também quando outra pessoa derruba um inimigo a até 3 m de você.",
  },
  {
    subclasse: "bruxo-patrono-corruptor",
    classe: "bruxo",
    nivel: 3,
    nome: "Magias do Corruptor",
    nomeOriginal: "Fiend Spells",
    descricao:
      "Sempre preparadas, conforme o nível de Bruxo: 3 — Mãos Flamejantes, Comando, Raio Ardente, Sugestão; 5 — Bola de Fogo, Nuvem Fétida; 7 — Escudo de Fogo, Muralha de Fogo; 9 — Missão, Praga de Insetos.",
  },
  {
    subclasse: "bruxo-patrono-corruptor",
    classe: "bruxo",
    nivel: 6,
    nome: "Sorte do Soturno",
    nomeOriginal: "Dark One's Own Luck",
    descricao:
      "Num teste de habilidade ou resistência, soma 1d10 — dá pra decidir depois de ver o d20, antes do efeito. Usos iguais ao seu Carisma (mínimo 1), no máximo um por rolagem, de volta no descanso longo.",
  },
  {
    subclasse: "bruxo-patrono-corruptor",
    classe: "bruxo",
    nivel: 10,
    nome: "Resiliência Diabólica",
    nomeOriginal: "Fiendish Resilience",
    descricao:
      "No fim de cada descanso curto ou longo, escolhe um tipo de dano (menos Energético): você tem resistência a ele até escolher outro.",
  },
  {
    subclasse: "bruxo-patrono-corruptor",
    classe: "bruxo",
    nivel: 14,
    nome: "Arremessar pelo Inferno",
    nomeOriginal: "Hurl Through Hell",
    descricao:
      "Uma vez por turno, ao acertar um ataque: resistência de Carisma contra a sua CD de magia. Falhou, o alvo some pelos Planos Inferiores, leva 8d10 de dano Psíquico (se não for um diabrete) e fica Incapacitado até o fim do seu próximo turno, quando volta. 1 uso, que volta no descanso longo — ou gastando um espaço de Magia de Pacto (sem ação).",
  },

  // --- Clérigo · Domínio da Vida ---
  {
    subclasse: "clerigo-dominio-da-vida",
    classe: "clerigo",
    nivel: 3,
    nome: "Discípulo da Vida",
    nomeOriginal: "Disciple of Life",
    descricao:
      "Toda magia sua que cura PV com um espaço de magia cura 2 + o círculo do espaço a mais, no turno em que você conjura.",
  },
  {
    subclasse: "clerigo-dominio-da-vida",
    classe: "clerigo",
    nivel: 3,
    nome: "Magias do Domínio da Vida",
    nomeOriginal: "Life Domain Spells",
    descricao:
      "Sempre preparadas, conforme o nível de Clérigo: 3 — Auxílio, Bênção, Curar Ferimentos, Restauração Menor; 5 — Palavra Curativa em Massa, Reviver; 7 — Aura da Vida, Proteção contra a Morte; 9 — Restauração Maior, Curar Ferimentos em Massa.",
  },
  {
    subclasse: "clerigo-dominio-da-vida",
    classe: "clerigo",
    nivel: 3,
    nome: "Preservar a Vida",
    nomeOriginal: "Preserve Life",
    acao: "acao",
    descricao:
      "Ação mágica: gasta um uso de Canalizar Divindade e distribui, entre criaturas Ensanguentadas a até 9 m (você inclusive), um total de PV igual a 5 × o seu nível de Clérigo. Não passa da metade do PV máximo de cada uma.",
  },
  {
    subclasse: "clerigo-dominio-da-vida",
    classe: "clerigo",
    nivel: 6,
    nome: "Curandeiro Abençoado",
    nomeOriginal: "Blessed Healer",
    descricao:
      "Logo depois de conjurar, com espaço de magia, uma cura em outra pessoa, você recupera 2 + o círculo do espaço em PV.",
  },
  {
    subclasse: "clerigo-dominio-da-vida",
    classe: "clerigo",
    nivel: 17,
    nome: "Cura Suprema",
    nomeOriginal: "Supreme Healing",
    descricao:
      "Onde você rolaria dados pra curar (magia ou Canalizar Divindade), não role: use o valor máximo de cada dado. 2d6 de cura viram 12.",
  },

  // --- Druida · Círculo da Terra ---
  {
    subclasse: "druida-circulo-da-terra",
    classe: "druida",
    nivel: 3,
    nome: "Magias do Círculo da Terra",
    nomeOriginal: "Circle of the Land Spells",
    descricao:
      "A cada descanso longo você escolhe um tipo de terra e fica com as magias dela preparadas, até o seu nível. Árido: 3 — Borrão, Mãos Flamejantes, Raio de Fogo; 5 — Bola de Fogo; 7 — Definhar; 9 — Muralha de Pedra. Polar: 3 — Nuvem de Neblina, Imobilizar Pessoa, Raio de Gelo; 5 — Tempestade de Granizo; 7 — Tempestade de Gelo; 9 — Cone de Frio. Temperado: 3 — Passo Nebuloso, Toque Chocante, Sono; 5 — Relâmpago; 7 — Liberdade de Movimento; 9 — Passo Arbóreo. Tropical: 3 — Respingo Ácido, Raio da Enfermidade, Teia; 5 — Nuvem Fétida; 7 — Metamorfose; 9 — Praga de Insetos.",
  },
  {
    subclasse: "druida-circulo-da-terra",
    classe: "druida",
    nivel: 3,
    nome: "Auxílio da Terra",
    nomeOriginal: "Land's Aid",
    acao: "acao",
    descricao:
      "Ação mágica: gasta um uso de Forma Selvagem e faz brotar flores e espinhos numa Esfera de 3 m de raio a até 18 m. Cada criatura à sua escolha dentro dela faz resistência de Constituição contra a sua CD de magia, levando 2d6 de dano Necrótico (metade se passar), e uma criatura à sua escolha ali recupera 2d6 PV. Sobe 1d6 nos níveis 10 (3d6) e 14 (4d6).",
  },
  {
    subclasse: "druida-circulo-da-terra",
    classe: "druida",
    nivel: 6,
    nome: "Recuperação Natural",
    nomeOriginal: "Natural Recovery",
    descricao:
      "Conjura de graça (sem gastar espaço) uma das magias de círculo 1 ou maior que você tem preparada pelas Magias do Círculo — 1 vez por descanso longo. Além disso, ao terminar um descanso curto você recupera espaços de magia somando até metade do seu nível de Druida (arredondado pra cima), nenhum de 6º círculo ou mais; 1 vez por descanso longo.",
  },
  {
    subclasse: "druida-circulo-da-terra",
    classe: "druida",
    nivel: 10,
    nome: "Guarda da Natureza",
    nomeOriginal: "Nature's Ward",
    descricao:
      "Você fica imune à condição Envenenado e ganha resistência a um tipo de dano conforme a terra escolhida: Árido = Fogo, Polar = Frio, Temperado = Elétrico, Tropical = Veneno.",
  },
  {
    subclasse: "druida-circulo-da-terra",
    classe: "druida",
    nivel: 14,
    nome: "Santuário da Natureza",
    nomeOriginal: "Nature's Sanctuary",
    acao: "acao",
    descricao:
      "Ação mágica: gasta um uso de Forma Selvagem e faz surgir árvores e vinhas espectrais num Cubo de 4,5 m no chão, a até 36 m. Duram 1 minuto, ou até você ficar Incapacitado ou morrer. Você e seus aliados têm Meia Cobertura ali dentro, e os aliados ganham a resistência da sua Guarda da Natureza. Ação bônus: move o Cubo até 18 m.",
  },

  // --- Feiticeiro · Feitiçaria Dracônica ---
  {
    subclasse: "feiticeiro-feiticaria-draconica",
    classe: "feiticeiro",
    nivel: 3,
    nome: "Resiliência Dracônica",
    nomeOriginal: "Draconic Resilience",
    descricao:
      "PV máximo +3, e +1 a cada novo nível de Feiticeiro. Sem armadura, a sua CA base passa a ser 10 + Destreza + Carisma (escamas de dragão).",
  },
  {
    subclasse: "feiticeiro-feiticaria-draconica",
    classe: "feiticeiro",
    nivel: 3,
    nome: "Magias Dracônicas",
    nomeOriginal: "Draconic Spells",
    descricao:
      "Sempre preparadas, conforme o nível de Feiticeiro: 3 — Alterar-se, Orbe Cromático, Comando, Sopro do Dragão; 5 — Medo, Voo; 7 — Olho Arcano, Enfeitiçar Monstro; 9 — Lenda e Tradição, Convocar Dragão.",
  },
  {
    subclasse: "feiticeiro-feiticaria-draconica",
    classe: "feiticeiro",
    nivel: 6,
    nome: "Afinidade Elemental",
    nomeOriginal: "Elemental Affinity",
    descricao:
      "Escolhe um tipo de dano de dragão — Ácido, Frio, Fogo, Elétrico ou Veneno. Você tem resistência a ele e, ao conjurar uma magia desse tipo, soma o seu Carisma a uma rolagem de dano dela.",
  },
  {
    subclasse: "feiticeiro-feiticaria-draconica",
    classe: "feiticeiro",
    nivel: 14,
    nome: "Asas de Dragão",
    nomeOriginal: "Dragon Wings",
    acao: "bonus",
    descricao:
      "Ação bônus: nascem asas nas suas costas por 1 hora (ou até você dispensá-las, sem ação), com deslocamento de voo de 18 m. 1 uso, que volta no descanso longo — ou gastando 3 Pontos de Feitiçaria (sem ação).",
  },
  {
    subclasse: "feiticeiro-feiticaria-draconica",
    classe: "feiticeiro",
    nivel: 18,
    nome: "Companheiro Dragão",
    nomeOriginal: "Dragon Companion",
    descricao:
      "Conjura Convocar Dragão sem o componente material, e 1 vez por descanso longo sem gastar espaço de magia. Pode também abrir mão da concentração ao conjurar — nesse caso a magia dura 1 minuto.",
  },

  // --- Guerreiro · Campeão ---
  {
    subclasse: "guerreiro-campeao",
    classe: "guerreiro",
    nivel: 3,
    nome: "Crítico Aprimorado",
    nomeOriginal: "Improved Critical",
    descricao: "Os seus ataques com arma e golpe desarmado são crítico em 19 ou 20 no d20.",
  },
  {
    subclasse: "guerreiro-campeao",
    classe: "guerreiro",
    nivel: 3,
    nome: "Atleta Notável",
    nomeOriginal: "Remarkable Athlete",
    descricao: "Vantagem nas rolagens de iniciativa e nos testes de Força (Atletismo).",
  },
  {
    subclasse: "guerreiro-campeao",
    classe: "guerreiro",
    nivel: 7,
    nome: "Estilo de Combate Adicional",
    nomeOriginal: "Additional Fighting Style",
    descricao: "Ganha mais um feito de Estilo de Combate à sua escolha.",
  },
  {
    subclasse: "guerreiro-campeao",
    classe: "guerreiro",
    nivel: 10,
    nome: "Guerreiro Heroico",
    nomeOriginal: "Heroic Warrior",
    descricao: "Durante o combate, você se dá Inspiração Heroica sempre que começa um turno sem ela.",
  },
  {
    subclasse: "guerreiro-campeao",
    classe: "guerreiro",
    nivel: 15,
    nome: "Crítico Superior",
    nomeOriginal: "Superior Critical",
    descricao: "Os seus ataques com arma e golpe desarmado passam a ser crítico em 18, 19 ou 20 no d20.",
  },
  {
    subclasse: "guerreiro-campeao",
    classe: "guerreiro",
    nivel: 18,
    nome: "Sobrevivente",
    nomeOriginal: "Survivor",
    descricao:
      "Desafiar a Morte: vantagem nos testes de resistência contra a morte, e 18-20 conta como 20. Ímpeto Heroico: no começo de cada turno seu, estando Ensanguentado e com pelo menos 1 PV, você recupera 5 + Constituição em PV.",
  },

  // --- Ladino · Ladrão ---
  {
    subclasse: "ladino-ladrao",
    classe: "ladino",
    nivel: 3,
    nome: "Mãos Rápidas",
    nomeOriginal: "Fast Hands",
    acao: "bonus",
    descricao:
      "Ação bônus, uma das duas: um teste de Destreza (Prestidigitação) pra arrombar fechadura, desarmar armadilha ou bater carteira; ou a ação Utilizar (inclusive a ação mágica pra usar um item mágico que a exija).",
  },
  {
    subclasse: "ladino-ladrao",
    classe: "ladino",
    nivel: 3,
    nome: "Trabalho de Segundo Andar",
    nomeOriginal: "Second-Story Work",
    descricao:
      "Escalador: deslocamento de escalada igual ao seu deslocamento. Saltador: calcula a distância dos seus saltos pela Destreza, não pela Força.",
  },
  {
    subclasse: "ladino-ladrao",
    classe: "ladino",
    nivel: 9,
    nome: "Furtividade Suprema",
    nomeOriginal: "Supreme Sneak",
    descricao:
      "Ganha a opção de Golpe Astuto “Ataque Furtivo” (custo: 1d6): estando Invisível pela ação de Se Esconder, o ataque não tira essa condição se você terminar o turno atrás de Três Quartos de Cobertura ou Cobertura Total.",
  },
  {
    subclasse: "ladino-ladrao",
    classe: "ladino",
    nivel: 13,
    nome: "Usar Dispositivo Mágico",
    nomeOriginal: "Use Magic Device",
    descricao:
      "Sintonização: até quatro itens mágicos ao mesmo tempo. Cargas: ao gastar carga de um item, role 1d6 — num 6, a carga não é gasta. Pergaminhos: usa qualquer Pergaminho de Magia com Inteligência; truque e 1º círculo saem direto, acima disso precisa de um teste de Inteligência (Arcanismo) CD 10 + o círculo (falhou, o pergaminho vira pó).",
  },
  {
    subclasse: "ladino-ladrao",
    classe: "ladino",
    nivel: 17,
    nome: "Reflexos do Ladrão",
    nomeOriginal: "Thief's Reflexes",
    descricao:
      "Na primeira rodada de qualquer combate você joga dois turnos: um na sua iniciativa e outro na sua iniciativa menos 10.",
  },

  // --- Mago · Evocador ---
  {
    subclasse: "mago-evocador",
    classe: "mago",
    nivel: 3,
    nome: "Sábio da Evocação",
    nomeOriginal: "Evocation Savant",
    descricao:
      "Duas magias de Mago da escola de Evocação, de até 2º círculo, entram de graça no seu grimório. Depois, a cada novo círculo de espaços que você destrava, mais uma de Evocação de graça.",
  },
  {
    subclasse: "mago-evocador",
    classe: "mago",
    nivel: 3,
    nome: "Truque Potente",
    nomeOriginal: "Potent Cantrip",
    descricao:
      "Errou o ataque do truque, ou o alvo passou na resistência: ele ainda leva metade do dano do truque (sem os efeitos extras).",
  },
  {
    subclasse: "mago-evocador",
    classe: "mago",
    nivel: 6,
    nome: "Esculpir Magias",
    nomeOriginal: "Sculpt Spells",
    descricao:
      "Ao conjurar uma magia de Evocação que pegue outras criaturas que você vê, escolhe 1 + o círculo da magia delas: passam automaticamente na resistência e não levam dano nenhum onde levariam metade.",
  },
  {
    subclasse: "mago-evocador",
    classe: "mago",
    nivel: 10,
    nome: "Evocação Fortalecida",
    nomeOriginal: "Empowered Evocation",
    descricao: "Soma a sua Inteligência a uma rolagem de dano de qualquer magia de Mago da escola de Evocação.",
  },
  {
    subclasse: "mago-evocador",
    classe: "mago",
    nivel: 14,
    nome: "Sobrecarregar",
    nomeOriginal: "Overchannel",
    descricao:
      "Numa magia de Mago de 1º a 5º círculo que cause dano, você causa o dano máximo. A primeira vez sai de graça; repetindo antes de um descanso longo, você leva 2d12 de dano Necrótico por círculo do espaço (e mais 1d12 por círculo a cada repetição), ignorando resistência e imunidade.",
  },

  // --- Monge · Guerreiro da Mão Aberta ---
  {
    subclasse: "monge-mao-aberta",
    classe: "monge",
    nivel: 3,
    nome: "Técnica da Mão Aberta",
    nomeOriginal: "Open Hand Technique",
    descricao:
      "Ao acertar com um ataque da Rajada de Golpes, impõe um efeito ao alvo: Atordoar — ele não faz Ataques de Oportunidade até o começo do próximo turno dele; Empurrar — resistência de Força ou é empurrado até 4,5 m; Derrubar — resistência de Destreza ou fica Caído.",
  },
  {
    subclasse: "monge-mao-aberta",
    classe: "monge",
    nivel: 6,
    nome: "Plenitude do Corpo",
    nomeOriginal: "Wholeness of Body",
    acao: "bonus",
    descricao:
      "Ação bônus: rola o seu dado de Artes Marciais e recupera esse valor + Sabedoria em PV (mínimo 1). Usos iguais à sua Sabedoria (mínimo 1), todos de volta no descanso longo.",
  },
  {
    subclasse: "monge-mao-aberta",
    classe: "monge",
    nivel: 11,
    nome: "Passo Veloz",
    nomeOriginal: "Fleet Step",
    descricao:
      "Ao usar uma ação bônus que não seja o Passo do Vento, você usa o Passo do Vento logo em seguida, de graça.",
  },
  {
    subclasse: "monge-mao-aberta",
    classe: "monge",
    nivel: 17,
    nome: "Palma Trêmula",
    nomeOriginal: "Quivering Palm",
    descricao:
      "Ao acertar um golpe desarmado, gasta 4 Pontos de Foco e deixa vibrações no corpo do alvo por tantos dias quanto o seu nível de Monge. Pra encerrá-las (precisa estar no mesmo plano), gasta uma ação ou abre mão de um ataque da ação de Ataque: resistência de Constituição, 10d12 de dano de Força (metade se passar). Só uma criatura por vez; dá pra encerrar sem dano, sem ação.",
  },

  // --- Paladino · Juramento de Devoção ---
  {
    subclasse: "paladino-juramento-de-devocao",
    classe: "paladino",
    nivel: 3,
    nome: "Arma Sagrada",
    nomeOriginal: "Sacred Weapon",
    descricao:
      "Ao usar a ação de Ataque, gasta um uso de Canalizar Divindade e abençoa uma arma corpo a corpo que esteja segurando. Por 10 minutos (ou até usar de novo): soma o seu Carisma nos ataques com ela (mínimo +1), o dano pode ser Radiante, e ela acende luz plena em 6 m e penumbra por mais 6 m. Encerra quando quiser (sem ação), ou ao largar a arma.",
  },
  {
    subclasse: "paladino-juramento-de-devocao",
    classe: "paladino",
    nivel: 3,
    nome: "Magias do Juramento de Devoção",
    nomeOriginal: "Oath of Devotion Spells",
    descricao:
      "Sempre preparadas, conforme o nível de Paladino: 3 — Proteção contra o Bem e o Mal, Escudo da Fé; 5 — Auxílio, Zona da Verdade; 9 — Facho de Esperança, Dissipar Magia; 13 — Liberdade de Movimento, Guardião da Fé; 17 — Comunhão, Chama Divina.",
  },
  {
    subclasse: "paladino-juramento-de-devocao",
    classe: "paladino",
    nivel: 7,
    nome: "Aura de Devoção",
    nomeOriginal: "Aura of Devotion",
    descricao:
      "Você e os seus aliados são imunes à condição Enfeitiçado dentro da sua Aura de Proteção — e um aliado já Enfeitiçado que entre nela fica livre do efeito enquanto estiver ali.",
  },
  {
    subclasse: "paladino-juramento-de-devocao",
    classe: "paladino",
    nivel: 15,
    nome: "Golpe de Proteção",
    nomeOriginal: "Smite of Protection",
    descricao:
      "Sempre que você conjura Golpe Divino, você e os seus aliados ganham Meia Cobertura dentro da Aura de Proteção, até o começo do seu próximo turno.",
  },
  {
    subclasse: "paladino-juramento-de-devocao",
    classe: "paladino",
    nivel: 20,
    nome: "Nimbo Sagrado",
    nomeOriginal: "Holy Nimbus",
    acao: "bonus",
    descricao:
      "Ação bônus: por 10 minutos, a sua Aura de Proteção ganha — Guarda Sagrada: vantagem em resistência forçada por diabrete ou morto-vivo; Dano Radiante: inimigo que começa o turno na aura leva Carisma + proficiência de dano Radiante; Luz do Sol: a aura se enche de luz solar plena. 1 uso, que volta no descanso longo — ou gastando um espaço de 5º círculo (sem ação).",
  },

  // --- Patrulheiro · Caçador ---
  {
    subclasse: "patrulheiro-cacador",
    classe: "patrulheiro",
    nivel: 3,
    nome: "Saber do Caçador",
    nomeOriginal: "Hunter's Lore",
    descricao:
      "Enquanto uma criatura estiver marcada pela sua Marca do Caçador, você sabe se ela tem imunidades, resistências ou vulnerabilidades — e quais são.",
  },
  {
    subclasse: "patrulheiro-cacador",
    classe: "patrulheiro",
    nivel: 3,
    nome: "Presa do Caçador",
    nomeOriginal: "Hunter's Prey",
    descricao:
      "Escolhe uma das duas (troca a cada descanso curto ou longo). Matador de Colossos: ao acertar com uma arma, 1d8 de dano extra se o alvo estiver ferido — uma vez por turno. Quebrador de Hordas: uma vez por turno, ao atacar com uma arma, um ataque extra com ela contra outra criatura a até 1,5 m do alvo, dentro do alcance e que você ainda não atacou neste turno.",
  },
  {
    subclasse: "patrulheiro-cacador",
    classe: "patrulheiro",
    nivel: 7,
    nome: "Táticas Defensivas",
    nomeOriginal: "Defensive Tactics",
    descricao:
      "Escolhe uma das duas (troca a cada descanso curto ou longo). Escapar da Horda: Ataques de Oportunidade contra você têm desvantagem. Defesa contra Ataques Múltiplos: quando alguém te acerta, essa criatura fica com desvantagem em todos os outros ataques contra você neste turno.",
  },
  {
    subclasse: "patrulheiro-cacador",
    classe: "patrulheiro",
    nivel: 11,
    nome: "Presa Superior do Caçador",
    nomeOriginal: "Superior Hunter's Prey",
    descricao:
      "Uma vez por turno, ao causar dano a uma criatura marcada pela Marca do Caçador, você causa o dano extra da magia também a outra criatura que você veja a até 9 m da primeira.",
  },
  {
    subclasse: "patrulheiro-cacador",
    classe: "patrulheiro",
    nivel: 15,
    nome: "Defesa Superior do Caçador",
    nomeOriginal: "Superior Hunter's Defense",
    acao: "reacao",
    descricao:
      "Reação, ao levar dano: você ganha resistência a esse dano, e a todo dano do mesmo tipo, até o fim do turno em curso.",
  },

  // ---------------------------------------------------------------------
  // Fora do SRD — Guerreiro da Névoa Pestilenta (The Crooked Moon).
  // ---------------------------------------------------------------------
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
