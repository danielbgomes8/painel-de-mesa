import { describe, expect, it } from "vitest";
import {
  ACOES,
  acaoDoTempoDeMagia,
  acaoPorNome,
  lerEtiquetaDeAcao,
  normalizarAcao,
  semEtiquetasDeAcao,
} from "./acoes";
import { HABILIDADES_CLASSE } from "./classesSrd";

describe("normalizarAcao", () => {
  it("aceita as quatro e recusa o resto", () => {
    expect(normalizarAcao("bonus")).toBe("bonus");
    expect(normalizarAcao("reacao")).toBe("reacao");
    expect(normalizarAcao("movimento")).toBe("");
    expect(normalizarAcao(undefined)).toBe("");
    expect(normalizarAcao(3)).toBe("");
  });
});

describe("acaoPorNome", () => {
  it("entende o que o jogador digita, com acento ou sem", () => {
    expect(acaoPorNome("bônus")).toBe("bonus");
    expect(acaoPorNome("ação bônus")).toBe("bonus");
    expect(acaoPorNome(" AB ")).toBe("bonus");
    expect(acaoPorNome("Reação")).toBe("reacao");
    expect(acaoPorNome("ação")).toBe("acao");
    expect(acaoPorNome("livre")).toBe("livre");
  });

  it("não inventa etiqueta pro que não é uma", () => {
    expect(acaoPorNome("item mágico")).toBe(null);
    expect(acaoPorNome("2 ações")).toBe(null);
    expect(acaoPorNome("")).toBe(null);
  });
});

describe("acaoDoTempoDeMagia", () => {
  it("lê o tempo que o catálogo já guarda", () => {
    expect(acaoDoTempoDeMagia("1 ação")).toBe("acao");
    expect(acaoDoTempoDeMagia("1 ação bônus")).toBe("bonus");
    expect(acaoDoTempoDeMagia("1 reação")).toBe("reacao");
  });

  // A pegadinha: "ação bônus" tem "ação" dentro. Se a ordem das alternativas virar,
  // Escudo da Fé (ação bônus) passa a aparecer como ação — e o jogador gasta a ação
  // errada no turno.
  it("ação bônus não vira ação", () => {
    expect(acaoDoTempoDeMagia("1 ação bônus")).not.toBe("acao");
    expect(acaoDoTempoDeMagia("1 reação, que você faz quando é atingido")).toBe("reacao");
  });

  it("não etiqueta o que não cabe num turno", () => {
    expect(acaoDoTempoDeMagia("1 minuto")).toBe(null);
    expect(acaoDoTempoDeMagia("10 minutos")).toBe(null);
    expect(acaoDoTempoDeMagia("1 hora")).toBe(null);
    expect(acaoDoTempoDeMagia("")).toBe(null);
  });
});

describe("etiqueta no texto livre", () => {
  it("separa a etiqueta do ataque", () => {
    expect(lerEtiquetaDeAcao("[bônus] Impor as Mãos: cura 5 PV")).toEqual({
      acao: "bonus",
      resto: "Impor as Mãos: cura 5 PV",
    });
    expect(lerEtiquetaDeAcao("[reação] Aparar: −1d10 de dano")).toEqual({
      acao: "reacao",
      resto: "Aparar: −1d10 de dano",
    });
  });

  it("colchete que não é etiqueta fica onde está", () => {
    const linha = "[item mágico] Espada Longa +1: +8, 1d8+6 cortante";
    expect(lerEtiquetaDeAcao(linha)).toEqual({ acao: null, resto: linha });
  });

  it("linha sem colchete não muda", () => {
    const linha = "Espada Longa, uma mão: +7, 1d8+5 cortante";
    expect(lerEtiquetaDeAcao(linha)).toEqual({ acao: null, resto: linha });
  });

  // O painel de rolagem lê o texto: com a etiqueta dentro, o botão sairia
  // "🎲 [bônus] Impor as Mãos".
  it("tira as etiquetas do texto que vai pro painel de rolagem", () => {
    const texto = "[ação] Espada Longa: +7, 1d8+5 cortante\n[bônus] Azagaia: +7, 1d6+5 perfurante\nGolpe desarmado: +7, 6";
    expect(semEtiquetasDeAcao(texto)).toBe(
      "Espada Longa: +7, 1d8+5 cortante\nAzagaia: +7, 1d6+5 perfurante\nGolpe desarmado: +7, 6",
    );
  });
});

describe("etiqueta das habilidades de classe (campo curado)", () => {
  const achar = (classe: string, nome: string) =>
    HABILIDADES_CLASSE.find((h) => h.classe === classe && h.nome === nome);

  it("as que a descrição declara estão etiquetadas", () => {
    expect(achar("barbaro", "Fúria")?.acao).toBe("bonus");
    expect(achar("paladino", "Impor as Mãos")?.acao).toBe("bonus");
    expect(achar("guerreiro", "Segundo Fôlego")?.acao).toBe("bonus");
    expect(achar("monge", "Desviar Ataques")?.acao).toBe("reacao");
    expect(achar("ladino", "Esquiva Inata")?.acao).toBe("reacao");
    expect(achar("clerigo", "Intervenção Divina")?.acao).toBe("acao");
    expect(achar("bardo", "Fonte de Inspiração")?.acao).toBe("livre");
  });

  // O que a descrição NÃO declara fica sem etiqueta: o Clérigo não ganha "ação" de
  // brinde só porque o Paladino ganhou, e o Bote Instintivo não vira ação bônus por
  // mencionar a Fúria. Se alguém "completar" o catálogo de memória, isto quebra.
  it("o que a descrição não declara continua sem etiqueta", () => {
    expect(achar("clerigo", "Canalizar Divindade")?.acao).toBe(undefined);
    expect(achar("barbaro", "Bote Instintivo")?.acao).toBe(undefined);
    expect(achar("guerreiro", "Surto de Ação")?.acao).toBe(undefined);
    expect(achar("paladino", "Ataque Extra")?.acao).toBe(undefined);
  });

  it("toda etiqueta do catálogo é uma das quatro", () => {
    for (const h of HABILIDADES_CLASSE) {
      if (h.acao !== undefined) expect(ACOES).toContain(h.acao);
    }
  });
});
