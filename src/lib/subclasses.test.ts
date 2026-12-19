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

const NEVOA = "monge-nevoa-pestilenta";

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

  it("subclassesDaClasse só devolve as da classe pedida; classe sem subclasse devolve vazio", () => {
    expect(subclassesDaClasse("monge").map((s) => s.id)).toContain(NEVOA);
    expect(subclassesDaClasse("barbaro")).toEqual([]);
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
