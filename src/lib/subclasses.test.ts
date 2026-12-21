import { describe, expect, it } from "vitest";
import {
  HABILIDADES_SUBCLASSE,
  SUBCLASSES,
  habilidadesDaSubclasseAte,
  habilidadesDaSubclasseDoNivel,
  subclassePorId,
  subclassesDaClasse,
} from "./subclasses";
import { habilidadesAte, habilidadesDoNivel, habilidadesMulticlasse } from "./classesSrd";
import type { ClasseBase } from "./tipos";

const NEVOA = "monge-nevoa-pestilenta";
const ARVORE = "barbaro-caminho-da-arvore-do-mundo";
const LUA = "bardo-colegio-da-lua";
const VESTIGIO = "bruxo-patrono-vestigio";

/** As de fora do SRD: a mesa pediu, e cada uma tem que dizer de onde saiu. */
const FORA_DO_SRD = [NEVOA, ARVORE, LUA, VESTIGIO];

describe("catálogo de subclasses", () => {
  it("toda característica aponta pra uma subclasse que existe, e da mesma classe", () => {
    for (const h of HABILIDADES_SUBCLASSE) {
      const s = subclassePorId(h.subclasse);
      expect(s, `${h.nome} aponta pra subclasse inexistente (${h.subclasse})`).toBeDefined();
      expect(s!.classe, `${h.nome} está na classe errada`).toBe(h.classe);
    }
  });

  it("nenhum id repetido e nenhuma característica duplicada", () => {
    const ids = SUBCLASSES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const chaves = HABILIDADES_SUBCLASSE.map((h) => `${h.subclasse}:${h.nivel}:${h.nome}`);
    expect(new Set(chaves).size).toBe(chaves.length);
  });

  // Subclasse só começa no nível 3 (é quando toda classe do SRD 2024 escolhe a
  // dela): característica marcada em nível 1 ou 2 seria erro de cadastro.
  it("nenhuma característica antes do nível 3", () => {
    for (const h of HABILIDADES_SUBCLASSE) {
      expect(h.nivel, `${h.nome} está no nível ${h.nivel}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("toda subclasse diz de onde a regra saiu (fonte) — a mesa não confunde com SRD", () => {
    for (const s of SUBCLASSES) {
      expect(s.fonte.trim().length, `${s.nome} sem fonte`).toBeGreaterThan(0);
      expect(s.nomeOriginal.trim().length, `${s.nome} sem o nome do livro`).toBeGreaterThan(0);
    }
  });

  it("subclassesDaClasse só devolve as da classe pedida", () => {
    expect(subclassesDaClasse("monge").map((s) => s.id)).toContain(NEVOA);
    expect(subclassesDaClasse("barbaro").every((s) => s.classe === "barbaro")).toBe(true);
    expect(subclassesDaClasse("barbaro").map((s) => s.id)).toEqual(["barbaro-caminho-do-furioso", ARVORE]);
    expect(subclassesDaClasse("bardo").map((s) => s.id)).toEqual(["bardo-colegio-do-conhecimento", LUA]);
    expect(subclassesDaClasse("bruxo").map((s) => s.id)).toEqual(["bruxo-patrono-corruptor", VESTIGIO]);
    // A do SRD vem primeiro no seletor, sempre: é a que vale sem combinar nada.
    for (const classe of ["barbaro", "bardo", "bruxo", "monge"] as ClasseBase[]) {
      expect(subclassesDaClasse(classe)[0].fonte, `${classe}: a primeira do seletor`).toBe("SRD 2024");
    }
  });

  it("subclasse de fora do SRD nunca se passa por SRD, e diz o livro", () => {
    for (const id of FORA_DO_SRD) {
      const s = subclassePorId(id)!;
      expect(s, id).toBeDefined();
      expect(s.fonte, `${s.nome} tem que dizer que está fora do SRD`).toContain("fora do SRD");
      expect(s.fonte).not.toBe("SRD 2024");
    }
  });

  it("as três novas têm característica em 3, 6, 10 e 14 — nenhum nível em branco na ficha", () => {
    for (const id of [ARVORE, LUA, VESTIGIO]) {
      const niveis = new Set(HABILIDADES_SUBCLASSE.filter((h) => h.subclasse === id).map((h) => h.nivel));
      expect([...niveis].sort((a, b) => a - b), id).toEqual([3, 6, 10, 14]);
    }
  });

  /** O que não foi conferido na fonte fica MARCADO na tela, não escondido:
   *  o Colégio da Lua saiu de resenha e de wiki de fã, e a característica de
   *  nível 10 ninguém publicou. Se alguém abrir o livro e preencher, é só
   *  tirar o ⚠ — este teste existe pra ninguém apagar o aviso sem querer. */
  it("Colégio da Lua: o que veio de wiki de fã está marcado com ⚠", () => {
    const daLua = HABILIDADES_SUBCLASSE.filter((h) => h.subclasse === LUA);
    const comAviso = daLua.filter((h) => `${h.nome} ${h.descricao}`.includes("⚠"));
    expect(comAviso.length, "toda característica do Colégio da Lua devia estar marcada").toBe(daLua.length);
    const dez = daLua.find((h) => h.nivel === 10)!;
    expect(dez.descricao).toContain("Não achei");
  });

  /** O `id` fala "patrono" e o nome fala "Pacto". Não é descuido: o id está
   *  gravado na coluna `classes` da ficha do Umberto, e trocá-lo deixaria a
   *  ficha dele sem subclasse até alguém corrigir o banco. O nome é o que a
   *  mesa usa; "Vestige Patron" é como o livro chama. Quem quiser alinhar os
   *  dois tem de migrar a ficha junto — e aí ajusta este teste. */
  it("Pacto do Vestígio: o nome é o da mesa, o id antigo fica como está", () => {
    const sub = subclassePorId(VESTIGIO)!;
    expect(sub.nome).toBe("Pacto do Vestígio");
    expect(sub.nomeOriginal).toBe("Vestige Patron");
    expect(VESTIGIO).toBe("bruxo-patrono-vestigio");
  });

  it("Pacto do Vestígio: a ficha avisa que o app não põe as magias do domínio sozinho", () => {
    const magias = HABILIDADES_SUBCLASSE.find((h) => h.subclasse === VESTIGIO && h.nome === "Magias do Vestígio")!;
    expect(magias).toBeDefined();
    expect(magias.descricao).toContain("à mão");
  });

  it("id vazio ou desconhecido não quebra — devolve nada", () => {
    expect(subclassePorId(null)).toBeUndefined();
    expect(subclassePorId("nao-existe")).toBeUndefined();
    expect(habilidadesDaSubclasseAte(null, 20)).toEqual([]);
    expect(habilidadesDaSubclasseAte("nao-existe", 20)).toEqual([]);
    expect(habilidadesDaSubclasseDoNivel(undefined, 3)).toEqual([]);
  });
});

describe("Guerreiro da Névoa Pestilenta", () => {
  it("nível 2 não tem nada; o nível 3 traz as três primeiras", () => {
    expect(habilidadesDaSubclasseAte(NEVOA, 2)).toEqual([]);
    expect(habilidadesDaSubclasseAte(NEVOA, 3).map((h) => h.nome)).toEqual([
      "Disciplina Contagiosa: Garras da Pestilência",
      "Disciplina Contagiosa: Praga Miasmática",
      "Dádiva da Pestilência",
    ]);
  });

  it("ganha coisa nos níveis 3, 6, 11 e 17 — e em nenhum outro", () => {
    const niveis = [...new Set(habilidadesDaSubclasseAte(NEVOA, 20).map((h) => h.nivel))].sort((a, b) => a - b);
    expect(niveis).toEqual([3, 6, 11, 17]);
  });

  it("o Turíbulo custa ação (a fonte diz “ação mágica”) e é a única com etiqueta", () => {
    const comEtiqueta = habilidadesDaSubclasseAte(NEVOA, 20).filter((h) => h.acao);
    expect(comEtiqueta.map((h) => h.nome)).toEqual(["Turíbulo Dobrante"]);
    expect(comEtiqueta[0].acao).toBe("acao");
  });

  // Guarda contra "completar de memória" o que a fonte não fechou (CD da
  // resistência, duração da nuvem, dano da Epidemia): enquanto o livro não for
  // conferido, a descrição TEM de mandar conferir. Quem tiver o PDF: feche o
  // buraco na descrição e ajuste este teste junto.
  it("as três características de regra incompleta mandam conferir no livro", () => {
    for (const nome of ["Disciplina Contagiosa: Praga Miasmática", "Turíbulo Dobrante", "Epidemia"]) {
      const h = habilidadesDaSubclasseAte(NEVOA, 20).find((x) => x.nome === nome);
      expect(h, `${nome} sumiu do catálogo`).toBeDefined();
      expect(h!.descricao.toLowerCase(), `${nome} deveria mandar conferir no livro`).toContain("confira no livro");
    }
  });
});

describe("subclasse junto com a classe base", () => {
  it("a lista da ficha traz a base e, depois, a da subclasse escolhida", () => {
    const comSub = habilidadesMulticlasse([{ classe: "monge", nivel: 6, subclasse: NEVOA }]);
    const semSub = habilidadesMulticlasse([{ classe: "monge", nivel: 6 }]);
    expect(semSub.every((h) => !h.subclasse)).toBe(true);
    expect(semSub.map((h) => h.nome)).toEqual(habilidadesAte("monge", 6).map((h) => h.nome));
    // Nada da classe base se perdeu, e as da subclasse vêm depois.
    expect(comSub.slice(0, semSub.length).map((h) => h.nome)).toEqual(semSub.map((h) => h.nome));
    expect(comSub.slice(semSub.length).map((h) => h.nome)).toEqual([
      "Disciplina Contagiosa: Garras da Pestilência",
      "Disciplina Contagiosa: Praga Miasmática",
      "Dádiva da Pestilência",
      "Praga Potente",
      "Turíbulo Dobrante",
    ]);
    expect(comSub.every((h) => h.classeIndice === 0)).toBe(true);
  });

  it("multiclasse: a subclasse fica no grupo da classe certa", () => {
    const h = habilidadesMulticlasse([
      { classe: "ladino", nivel: 5 },
      { classe: "monge", nivel: 3, subclasse: NEVOA },
    ]);
    expect(h.filter((x) => x.subclasse).every((x) => x.classeIndice === 1)).toBe(true);
  });

  // No nível 6 o Monge da Névoa Pestilenta ganha DUAS coisas de subclasse além
  // das da classe base — o card "Próximo nível" tem de mostrar as quatro.
  it("“Próximo nível” junta classe base e subclasse", () => {
    const seis = habilidadesDoNivel("monge", 6, NEVOA).map((h) => h.nome);
    expect(seis).toContain("Golpes Fortalecidos");
    expect(seis).toContain("Praga Potente");
    expect(seis).toContain("Turíbulo Dobrante");
    expect(habilidadesDoNivel("monge", 6).map((h) => h.nome)).toEqual(["Golpes Fortalecidos"]);
  });

  it("sem subclasse escolhida, nada muda no catálogo base", () => {
    expect(habilidadesDoNivel("monge", 3)).toEqual(habilidadesDoNivel("monge", 3, null));
  });
});

// ---------------------------------------------------------------------------
// As 12 do SRD 2024 (20/12/2026). Estes testes são a guarda contra "completar
// de memória": o SRD 5.2 publica UMA subclasse por classe, e os níveis em que
// cada uma ganha coisa são fixos por classe. Mexeu aqui sem conferir na fonte,
// quebra.
// ---------------------------------------------------------------------------
const SRD: { classe: ClasseBase; id: string; niveis: number[] }[] = [
  { classe: "barbaro", id: "barbaro-caminho-do-furioso", niveis: [3, 6, 10, 14] },
  { classe: "bardo", id: "bardo-colegio-do-conhecimento", niveis: [3, 6, 14] },
  { classe: "bruxo", id: "bruxo-patrono-corruptor", niveis: [3, 6, 10, 14] },
  { classe: "clerigo", id: "clerigo-dominio-da-vida", niveis: [3, 6, 17] },
  { classe: "druida", id: "druida-circulo-da-terra", niveis: [3, 6, 10, 14] },
  { classe: "feiticeiro", id: "feiticeiro-feiticaria-draconica", niveis: [3, 6, 14, 18] },
  { classe: "guerreiro", id: "guerreiro-campeao", niveis: [3, 7, 10, 15, 18] },
  { classe: "ladino", id: "ladino-ladrao", niveis: [3, 9, 13, 17] },
  { classe: "mago", id: "mago-evocador", niveis: [3, 6, 10, 14] },
  { classe: "monge", id: "monge-mao-aberta", niveis: [3, 6, 11, 17] },
  { classe: "paladino", id: "paladino-juramento-de-devocao", niveis: [3, 7, 15, 20] },
  { classe: "patrulheiro", id: "patrulheiro-cacador", niveis: [3, 7, 11, 15] },
];

describe("subclasses do SRD 2024", () => {
  it("as 12 classes base têm a sua, e nenhuma classe ficou de fora", () => {
    const porClasse = SUBCLASSES.filter((s) => s.fonte === "SRD 2024");
    expect(porClasse).toHaveLength(12);
    expect(new Set(porClasse.map((s) => s.classe)).size).toBe(12);
    for (const { classe, id } of SRD) {
      expect(subclassesDaClasse(classe).map((s) => s.id), `${classe} sem a do SRD`).toContain(id);
    }
  });

  it("cada uma ganha coisa exatamente nos níveis que a classe dela prevê", () => {
    for (const { id, niveis } of SRD) {
      const achados = [...new Set(habilidadesDaSubclasseAte(id, 20).map((h) => h.nivel))].sort((a, b) => a - b);
      expect(achados, `${id} nos níveis errados`).toEqual(niveis);
    }
  });

  it("nenhuma característica do SRD ficou sem descrição ou sem o nome do livro", () => {
    for (const h of HABILIDADES_SUBCLASSE) {
      if (!SRD.some((x) => x.id === h.subclasse)) continue;
      expect(h.descricao.trim().length, `${h.nome} sem descrição`).toBeGreaterThan(30);
      expect(h.nomeOriginal?.trim().length ?? 0, `${h.nome} sem o nome em inglês`).toBeGreaterThan(0);
    }
  });

  // A `open5e` devolve ERRADO estes dois; os valores abaixo vieram de uma
  // segunda fonte (transcrição do livro de 2024) e NÃO devem voltar ao que a
  // API diz. Ver o comentário no topo de `subclasses.ts`.
  it("Companheiro Dragão fica no nível 18, não no 19 que a open5e devolve", () => {
    const h = HABILIDADES_SUBCLASSE.find((x) => x.nome === "Companheiro Dragão");
    expect(h, "Companheiro Dragão sumiu do catálogo").toBeDefined();
    expect(h!.nivel).toBe(18);
    expect(habilidadesDaSubclasseAte("feiticeiro-feiticaria-draconica", 17).map((x) => x.nome)).not.toContain(
      "Companheiro Dragão",
    );
  });

  it("Círculo da Terra: a open5e trocou as duas últimas — aqui estão certas", () => {
    const ate20 = habilidadesDaSubclasseAte("druida-circulo-da-terra", 20);
    const guarda = ate20.find((h) => h.nome === "Guarda da Natureza");
    const santuario = ate20.find((h) => h.nome === "Santuário da Natureza");
    expect(guarda?.nivel).toBe(10);
    expect(santuario?.nivel).toBe(14);
    // Nível 10 é a imunidade/resistência; as árvores espectrais são do 14.
    expect(guarda!.descricao).toContain("Envenenado");
    expect(guarda!.descricao).not.toContain("espectrais");
    expect(santuario!.descricao).toContain("espectrais");
    // E o 14 não pode ser cópia do texto do 6, como a API devolve.
    const recuperacao = ate20.find((h) => h.nome === "Recuperação Natural");
    expect(santuario!.descricao).not.toBe(recuperacao!.descricao);
  });

  it("etiqueta de ação só onde a descrição declara o custo", () => {
    const comEtiqueta = HABILIDADES_SUBCLASSE.filter((h) => SRD.some((x) => x.id === h.subclasse) && h.acao);
    expect(comEtiqueta.map((h) => h.nome).sort()).toEqual(
      [
        "Asas de Dragão",
        "Auxílio da Terra",
        "Defesa Superior do Caçador",
        "Mãos Rápidas",
        "Nimbo Sagrado",
        "Palavras Cortantes",
        "Plenitude do Corpo",
        "Presença Intimidadora",
        "Preservar a Vida",
        "Retaliação",
        "Santuário da Natureza",
      ].sort(),
    );
    // A descrição sempre repete o custo em palavras — é o que o jogador lê.
    for (const h of comEtiqueta) {
      const diz =
        (h.acao === "bonus" && h.descricao.startsWith("Ação bônus")) ||
        (h.acao === "reacao" && h.descricao.startsWith("Reação")) ||
        (h.acao === "acao" && h.descricao.startsWith("Ação"));
      expect(diz, `${h.nome}: a etiqueta diz "${h.acao}" e a descrição começa com "${h.descricao.slice(0, 20)}"`).toBe(
        true,
      );
    }
  });

  it("o Monge tem as duas: a do SRD e a da mesa, e elas não se misturam", () => {
    expect(subclassesDaClasse("monge").map((s) => s.id).sort()).toEqual(["monge-mao-aberta", NEVOA].sort());
    const maoAberta = habilidadesDaSubclasseAte("monge-mao-aberta", 20);
    expect(maoAberta.every((h) => h.subclasse === "monge-mao-aberta")).toBe(true);
    expect(maoAberta.map((h) => h.nome)).not.toContain("Praga Potente");
  });

  it("“Próximo nível” do Paladino de Devoção anota a Aura de Devoção no 7", () => {
    const sete = habilidadesDoNivel("paladino", 7, "paladino-juramento-de-devocao").map((h) => h.nome);
    expect(sete).toContain("Aura de Devoção");
    expect(habilidadesDoNivel("paladino", 7).map((h) => h.nome)).not.toContain("Aura de Devoção");
  });
});
