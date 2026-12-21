import { describe, it, expect } from "vitest";
import * as catalogo from "./magiasSrd";
import { SUBCLASSES } from "./subclasses";
import { magiaNova } from "./magias";
import { opcoesDoTurno } from "./turno";
import {
  MAGIAS_DE_SUBCLASSE,
  faltasDeSubclasse,
  porMagiasDasSubclasses,
  magiasDaSubclasseAte,
  magiasDeSubclasseQueFaltam,
  porMagiasDaSubclasse,
  subclasseDaMagias,
  tabelaDaSubclasse,
} from "./magiasDeSubclasse";

const DEVOCAO = "paladino-juramento-de-devocao";

describe("tabela de magias de subclasse", () => {
  it("as chaves são ids que existem mesmo no catálogo de subclasses", () => {
    // Se alguém renomear um id em `subclasses.ts`, a tabela daqui vira letra
    // morta em silêncio: nada quebra, o botão só some da ficha. Este teste é a
    // única coisa que avisa.
    const ids = SUBCLASSES.map((s) => s.id);
    for (const chave of Object.keys(MAGIAS_DE_SUBCLASSE)) expect(ids).toContain(chave);
  });

  it("só as quatro subclasses do SRD que dão magia estão na tabela", () => {
    expect(Object.keys(MAGIAS_DE_SUBCLASSE).sort()).toEqual([
      "bruxo-patrono-corruptor",
      "clerigo-dominio-da-vida",
      "feiticeiro-feiticaria-draconica",
      "paladino-juramento-de-devocao",
    ]);
  });

  /** O Pacto do Vestígio DÁ magias sempre preparadas, mas só depois que o
   *  jogador escolhe um domínio de Clérigo (Vida, Luz, Trapaça ou Guerra) —
   *  e a tabela daqui é fixa por subclasse. Pôr uma das quatro listas
   *  escolhendo pelo jogador seria dar magia errada pra três em cada quatro
   *  fichas, então ele fica de fora e a característica na ficha manda
   *  cadastrar à mão. As outras duas de fora do SRD não dão magia nenhuma. */
  it("as subclasses de fora do SRD ficam de fora da tabela, cada uma por um motivo", () => {
    for (const id of ["bruxo-patrono-vestigio", "bardo-colegio-da-lua", "barbaro-caminho-da-arvore-do-mundo", "monge-nevoa-pestilenta"]) {
      expect(subclasseDaMagias(id), id).toBe(false);
      expect(magiasDaSubclasseAte(id, 20, catalogo), id).toEqual([]);
    }
  });

  it("o Círculo da Terra fica de fora de propósito (as magias trocam a cada descanso longo)", () => {
    expect(subclasseDaMagias("druida-circulo-da-terra")).toBe(false);
    expect(magiasDaSubclasseAte("druida-circulo-da-terra", 20, catalogo)).toEqual([]);
  });

  it("os níveis de cada tabela são os do livro", () => {
    // Paladino é meio-conjurador: 3/5/9/13/17. Os três conjuradores plenos (e o
    // Bruxo) ganham em 3/5/7/9. Trocar isso é erro de regra, não de gosto.
    expect(tabelaDaSubclasse(DEVOCAO).map((l) => l.nivel)).toEqual([3, 5, 9, 13, 17]);
    expect(tabelaDaSubclasse("clerigo-dominio-da-vida").map((l) => l.nivel)).toEqual([3, 5, 7, 9]);
    expect(tabelaDaSubclasse("bruxo-patrono-corruptor").map((l) => l.nivel)).toEqual([3, 5, 7, 9]);
    expect(tabelaDaSubclasse("feiticeiro-feiticaria-draconica").map((l) => l.nivel)).toEqual([3, 5, 7, 9]);
  });

  it("todos os nomes da tabela existem no catálogo de magias", () => {
    // Trava contra a regeração do catálogo: se `gerar-magias-srd.mjs` mudar o
    // nome em inglês de uma magia, a linha entraria na ficha sem escola, tempo
    // nem alcance, e ninguém perceberia olhando a tela.
    const semCatalogo: string[] = [];
    for (const id of Object.keys(MAGIAS_DE_SUBCLASSE)) {
      for (const m of magiasDaSubclasseAte(id, 20, catalogo)) if (!m.noCatalogo) semCatalogo.push(m.en);
    }
    expect(semCatalogo).toEqual([]);
  });

  it("id vazio ou desconhecido não devolve nada", () => {
    expect(magiasDaSubclasseAte(null, 20, catalogo)).toEqual([]);
    expect(magiasDaSubclasseAte("", 20, catalogo)).toEqual([]);
    expect(magiasDaSubclasseAte("subclasse-que-nao-existe", 20, catalogo)).toEqual([]);
    expect(subclasseDaMagias(null)).toBe(false);
  });
});

describe("Juramento de Devoção", () => {
  it("no nível 3 concede as duas do juramento, com o nome do catálogo", () => {
    const m = magiasDaSubclasseAte(DEVOCAO, 3, catalogo);
    expect(m.map((x) => x.en)).toEqual(["Protection from Evil and Good", "Shield of Faith"]);
    // O nome na ficha tem de ser o MESMO da lista de magias, senão o jogador
    // procura e não acha. Por isso a tabela guarda o inglês e o nome sai daqui.
    expect(m.map((x) => x.nome)).toEqual(["Proteção contra o bem e o mal", "Escudo da fé"]);
    expect(m.every((x) => x.circulo === 1)).toBe(true);
  });

  it("não adianta magia de nível que ainda não chegou", () => {
    expect(magiasDaSubclasseAte(DEVOCAO, 3, catalogo)).toHaveLength(2);
    expect(magiasDaSubclasseAte(DEVOCAO, 4, catalogo)).toHaveLength(2);
    expect(magiasDaSubclasseAte(DEVOCAO, 5, catalogo)).toHaveLength(4);
    expect(magiasDaSubclasseAte(DEVOCAO, 9, catalogo)).toHaveLength(6);
    expect(magiasDaSubclasseAte(DEVOCAO, 13, catalogo)).toHaveLength(8);
    expect(magiasDaSubclasseAte(DEVOCAO, 17, catalogo)).toHaveLength(10);
    expect(magiasDaSubclasseAte(DEVOCAO, 20, catalogo)).toHaveLength(10);
  });

  it("no nível 1 e 2 não concede nada (a subclasse só entra no 3)", () => {
    expect(magiasDaSubclasseAte(DEVOCAO, 2, catalogo)).toEqual([]);
  });

  it("as dez magias são as da tabela, na ordem", () => {
    expect(magiasDaSubclasseAte(DEVOCAO, 20, catalogo).map((x) => x.en)).toEqual([
      "Protection from Evil and Good",
      "Shield of Faith",
      "Aid",
      "Zone of Truth",
      "Beacon of Hope",
      "Dispel Magic",
      "Freedom of Movement",
      "Guardian of Faith",
      "Commune",
      "Flame Strike",
    ]);
  });
});

describe("o que falta na lista do personagem", () => {
  it("lista vazia: falta tudo", () => {
    expect(magiasDeSubclasseQueFaltam([], DEVOCAO, 3, catalogo).map((m) => m.en)).toEqual([
      "Protection from Evil and Good",
      "Shield of Faith",
    ]);
  });

  it("magia já na lista não conta, mesmo digitada sem acento ou em caixa alta", () => {
    const lista = [magiaNova("ESCUDO DA FE", 1)];
    expect(magiasDeSubclasseQueFaltam(lista, DEVOCAO, 3, catalogo).map((m) => m.en)).toEqual([
      "Protection from Evil and Good",
    ]);
  });

  it("com tudo na lista, não falta nada", () => {
    const cheia = porMagiasDaSubclasse([], DEVOCAO, 3, catalogo);
    expect(magiasDeSubclasseQueFaltam(cheia, DEVOCAO, 3, catalogo)).toEqual([]);
  });
});

describe("pôr as magias na ficha", () => {
  it("entram sempre preparadas e com os dados de consulta do catálogo", () => {
    const fora = porMagiasDaSubclasse([], DEVOCAO, 3, catalogo);
    expect(fora).toHaveLength(2);
    for (const m of fora) {
      expect(m.sempre).toBe(true);
      // `sempre` sem `preparada` deixaria a magia fora do painel do turno:
      // os dois andam juntos (ver o comentário em `tipos.ts`).
      expect(m.preparada).toBe(true);
      expect(m.escola).not.toBe("");
      expect(m.tempo).not.toBe("");
      expect(m.descricao.length).toBeGreaterThan(20);
    }
    expect(fora.map((m) => m.nome)).toEqual(["Proteção contra o bem e o mal", "Escudo da fé"]);
  });

  it("o Escudo da fé entra como ação bônus, que é o que o painel do turno lê", () => {
    const escudo = porMagiasDaSubclasse([], DEVOCAO, 3, catalogo).find((m) => m.nome === "Escudo da fé");
    expect(escudo?.tempo).toBe("1 ação bônus");
  });

  it("rodar duas vezes não duplica", () => {
    const uma = porMagiasDaSubclasse([], DEVOCAO, 3, catalogo);
    const duas = porMagiasDaSubclasse(uma, DEVOCAO, 3, catalogo);
    expect(duas).toHaveLength(2);
    expect(duas).toBe(uma);
  });

  it("não mexe na magia que o jogador já tinha, nem pra marcar sempre", () => {
    // Ele pode ter digitado à mão, com a descrição dele. Sobrescrever calado
    // apagaria o texto dele — a ficha mostra e ele decide.
    const dele = { ...magiaNova("Escudo da fé", 1), descricao: "anotação minha", preparada: false, sempre: false };
    const fora = porMagiasDaSubclasse([dele], DEVOCAO, 3, catalogo);
    expect(fora).toHaveLength(2);
    expect(fora[0]).toEqual(dele);
    expect(fora[1]?.nome).toBe("Proteção contra o bem e o mal");
  });

  it("subclasse sem tabela devolve a mesma lista", () => {
    const lista = [magiaNova("Mísseis mágicos", 1)];
    expect(porMagiasDaSubclasse(lista, "guerreiro-campeao", 20, catalogo)).toBe(lista);
    expect(porMagiasDaSubclasse(lista, null, 20, catalogo)).toBe(lista);
  });

  it("multiclasse: cada classe traz a tabela da subclasse dela", () => {
    // Paladino 5 (Protection, Escudo da fé, Ajuda, Zona da verdade) + Clérigo 3
    // (Ajuda, Bênção, Curar ferimentos, Restauração menor): a Ajuda está nas
    // duas tabelas e tem de entrar UMA vez só.
    const classes = [
      { nivel: 5, subclasse: DEVOCAO },
      { nivel: 3, subclasse: "clerigo-dominio-da-vida" },
    ];
    const fora = porMagiasDasSubclasses([], classes, catalogo);
    expect(fora).toHaveLength(7);
    expect(fora.filter((m) => m.nome === "Ajuda")).toHaveLength(1);
    expect(fora.every((m) => m.sempre)).toBe(true);
  });

  it("classe sem subclasse, ou com subclasse que não dá magia, é pulada", () => {
    const classes = [{ nivel: 5, subclasse: null }, { nivel: 4, subclasse: "guerreiro-campeao" }, { nivel: 3 }];
    expect(porMagiasDasSubclasses([], classes, catalogo)).toEqual([]);
    expect(faltasDeSubclasse([], classes, catalogo)).toEqual([]);
  });

  it("faltasDeSubclasse só devolve quem tem pendência", () => {
    const classes = [{ nivel: 3, subclasse: DEVOCAO }];
    const antes = faltasDeSubclasse([], classes, catalogo);
    expect(antes).toHaveLength(1);
    expect(antes[0]?.subclasse).toBe(DEVOCAO);
    expect(antes[0]?.nivel).toBe(3);
    expect(antes[0]?.faltam).toHaveLength(2);

    const depois = porMagiasDasSubclasses([], classes, catalogo);
    expect(faltasDeSubclasse(depois, classes, catalogo)).toEqual([]);
  });

  it("o Domínio da Vida põe as quatro do nível 3", () => {
    const fora = porMagiasDaSubclasse([], "clerigo-dominio-da-vida", 3, catalogo);
    expect(fora.map((m) => m.nome)).toEqual(["Ajuda", "Bênção", "Curar ferimentos", "Restauração menor"]);
    expect(fora.every((m) => m.sempre)).toBe(true);
  });
});

describe("a ponta que importa: o painel do turno enxerga as magias do juramento", () => {
  it("o Escudo da fé aparece como ação bônus no turno, sem o jogador preparar nada", () => {
    // É pra isso que a tabela existe. `sempre: true` + `preparada: true` é o que
    // `opcoesDoTurno` exige (ele descarta magia não preparada), então este teste
    // é o que garante que mexer num dos dois lados não solta o outro.
    const classes = [{ classe: "paladino" as const, nivel: 3, subclasse: DEVOCAO }];
    const magias = porMagiasDasSubclasses([], classes, catalogo);
    const grupos = opcoesDoTurno({ ataqueTexto: "", ataques: [], magias, classes });

    const bonus = grupos.find((g) => g.acao === "bonus");
    expect(bonus?.opcoes.map((o) => o.nome)).toContain("Escudo da fé");

    const acao = grupos.find((g) => g.acao === "acao");
    expect(acao?.opcoes.map((o) => o.nome)).toContain("Proteção contra o bem e o mal");
  });
});
