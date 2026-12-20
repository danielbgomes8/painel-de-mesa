import { describe, expect, it } from "vitest";
import { opcoesDoTurno, quantasOpcoesDoTurno, type FichaDoTurno } from "./turno";
import { magiaNova } from "./magias";
import type { AtaqueFicha } from "./tipos";

function ataque(p: Partial<AtaqueFicha>): AtaqueFicha {
  return {
    nome: "Espada",
    atributo: "for",
    proficiente: true,
    bonusAcerto: 0,
    dado: "1d8",
    bonusDano: 0,
    tipo: "cortante",
    acao: "",
    ...p,
  };
}

function ficha(p: Partial<FichaDoTurno> = {}): FichaDoTurno {
  return { ataqueTexto: "", ataques: [], magias: [], classes: [], ...p };
}

describe("opções do turno", () => {
  it("ficha vazia não gera grupo nenhum", () => {
    expect(opcoesDoTurno(ficha())).toEqual([]);
    expect(quantasOpcoesDoTurno([])).toBe(0);
  });

  it("os grupos saem na ordem do turno: ação, bônus, reação, livre e, por último, sem etiqueta", () => {
    const g = opcoesDoTurno(
      ficha({
        ataqueTexto: "Sem etiqueta: +3\n[livre] Largar o escudo\n[reação] Aparar: −1d4\n[bônus] Impor as Mãos: cura 5",
        ataques: [ataque({ nome: "Espada Longa", acao: "acao" })],
      }),
    );
    expect(g.map((x) => x.acao)).toEqual(["acao", "bonus", "reacao", "livre", null]);
    expect(quantasOpcoesDoTurno(g)).toBe(5);
  });

  // A regra que mais importa: inventar que todo ataque é "ação" seria errado —
  // o campo livre guarda também o que não é ataque (Impor as Mãos é bônus).
  it("ataque sem etiqueta vai pro grupo “sem etiqueta”, nunca pro de ação", () => {
    const g = opcoesDoTurno(ficha({ ataques: [ataque({ nome: "Azagaia", acao: "" })] }));
    expect(g).toHaveLength(1);
    expect(g[0].acao).toBeNull();
    expect(g[0].opcoes[0].nome).toBe("Azagaia");
  });

  it("linha de texto livre: o nome vem antes do “:”, e linha sem “:” vira o nome inteiro", () => {
    const g = opcoesDoTurno(
      ficha({ ataqueTexto: "[ação] Espada Longa, uma mão: +7, 1d8+5 cortante\n[ação] Agarrar" }),
    );
    expect(g[0].opcoes).toEqual([
      { fonte: "ataque", nome: "Espada Longa, uma mão", detalhe: "+7, 1d8+5 cortante" },
      { fonte: "ataque", nome: "Agarrar", detalhe: "" },
    ]);
  });

  it("colchete que não é etiqueta continua fazendo parte do nome", () => {
    const g = opcoesDoTurno(ficha({ ataqueTexto: "[item mágico] Chama: 2d6" }));
    expect(g[0].acao).toBeNull();
    expect(g[0].opcoes[0].nome).toBe("[item mágico] Chama");
  });

  it("linha em branco e ataque sem nome não viram opção", () => {
    const g = opcoesDoTurno(ficha({ ataqueTexto: "\n   \n", ataques: [ataque({ nome: "  " })] }));
    expect(g).toEqual([]);
  });

  it("magia só entra se estiver preparada", () => {
    const g = opcoesDoTurno(
      ficha({
        magias: [
          { ...magiaNova("Escudo da Fé", 1), tempo: "1 ação bônus", preparada: true },
          { ...magiaNova("Bola de Fogo", 3), tempo: "1 ação", preparada: false },
          { ...magiaNova("Comando", 1), tempo: "1 ação", sempre: true },
        ],
      }),
    );
    const nomes = g.flatMap((x) => x.opcoes.map((o) => o.nome));
    expect(nomes).toContain("Escudo da Fé");
    expect(nomes).toContain("Comando");
    expect(nomes).not.toContain("Bola de Fogo");
  });

  // "1 ação bônus" contém "ação": se a ordem da regex virasse, Escudo da Fé
  // apareceria no grupo errado e o jogador gastaria a ação errada no turno.
  it("“1 ação bônus” cai em bônus, não em ação", () => {
    const g = opcoesDoTurno(
      ficha({ magias: [{ ...magiaNova("Escudo da Fé", 1), tempo: "1 ação bônus", preparada: true }] }),
    );
    expect(g[0].acao).toBe("bonus");
  });

  it("magia que não cabe num turno fica de fora", () => {
    const g = opcoesDoTurno(
      ficha({
        magias: [
          { ...magiaNova("Ritual Longo", 1), tempo: "10 minutos", preparada: true },
          { ...magiaNova("Aviso", 2), tempo: "1 minuto", preparada: true },
        ],
      }),
    );
    expect(g).toEqual([]);
  });

  it("truque aparece como “truque” e magia de círculo com o número", () => {
    const g = opcoesDoTurno(
      ficha({
        magias: [
          { ...magiaNova("Chama Sagrada", 0), tempo: "1 ação", preparada: true },
          { ...magiaNova("Curar Ferimentos", 1), tempo: "1 ação", preparada: true },
        ],
      }),
    );
    expect(g[0].opcoes.map((o) => o.detalhe)).toEqual(["truque", "1º"]);
  });

  it("habilidade de classe entra só quando o catálogo declara o custo", () => {
    const g = opcoesDoTurno(ficha({ classes: [{ classe: "paladino", nivel: 3 }] }));
    const nomes = g.flatMap((x) => x.opcoes.map((o) => o.nome));
    // Impor as Mãos é ação bônus no catálogo; Conjuração não tem custo declarado.
    expect(nomes).toContain("Impor as Mãos");
    expect(nomes).not.toContain("Conjuração");
    expect(g.find((x) => x.acao === "bonus")!.opcoes.some((o) => o.nome === "Impor as Mãos")).toBe(true);
  });

  it("a subclasse escolhida entra junto com a classe base", () => {
    const g = opcoesDoTurno(ficha({ classes: [{ classe: "monge", nivel: 6, subclasse: "monge-nevoa-pestilenta" }] }));
    const nomes = g.flatMap((x) => x.opcoes.map((o) => o.nome));
    // Do catálogo da subclasse, só o Turíbulo declara o custo ("ação mágica").
    expect(nomes).toContain("Turíbulo Dobrante");
    expect(nomes).not.toContain("Praga Potente");
  });

  // Caso real: ficha antiga tem a habilidade de classe digitada à mão no campo
  // de ataques (a do Gracewick tem "Impor as Mãos" lá) e o catálogo traz a
  // mesma — sem isto, o painel mostrava as duas, uma embaixo da outra.
  it("o mesmo nome não aparece duas vezes no mesmo grupo; fica a linha do ataque", () => {
    const g = opcoesDoTurno(
      ficha({ ataqueTexto: "[bônus] Impor as Mãos: cura até 15 PV", classes: [{ classe: "paladino", nivel: 3 }] }),
    );
    const bonus = g.find((x) => x.acao === "bonus")!;
    const impor = bonus.opcoes.filter((o) => o.nome === "Impor as Mãos");
    expect(impor).toHaveLength(1);
    expect(impor[0].fonte).toBe("ataque");
    expect(impor[0].detalhe).toBe("cura até 15 PV");
  });

  it("acento e caixa não escapam da deduplicação", () => {
    const g = opcoesDoTurno(ficha({ ataqueTexto: "[ação] Investida Divina: 2d8\n[ação] INVESTIDA DIVINA" }));
    expect(g[0].opcoes).toHaveLength(1);
  });

  it("o mesmo nome em grupos diferentes continua aparecendo nos dois", () => {
    const g = opcoesDoTurno(ficha({ ataqueTexto: "[ação] Agarrar\n[bônus] Agarrar" }));
    expect(g.map((x) => x.acao)).toEqual(["acao", "bonus"]);
    expect(g.every((x) => x.opcoes.length === 1)).toBe(true);
  });

  it("multiclasse soma as duas listas", () => {
    const g = opcoesDoTurno(
      ficha({
        classes: [
          { classe: "paladino", nivel: 3 },
          { classe: "guerreiro", nivel: 1 },
        ],
      }),
    );
    const nomes = g.flatMap((x) => x.opcoes.map((o) => o.nome));
    expect(nomes).toContain("Impor as Mãos");
    expect(nomes).toContain("Segundo Fôlego");
  });

  it("as três fontes aparecem juntas, cada uma marcada de onde veio", () => {
    const g = opcoesDoTurno(
      ficha({
        ataqueTexto: "[ação] Espada: +7",
        magias: [{ ...magiaNova("Chama Sagrada", 0), tempo: "1 ação", preparada: true }],
        classes: [{ classe: "clerigo", nivel: 3 }],
      }),
    );
    const acao = g.find((x) => x.acao === "acao")!;
    expect(acao.opcoes.map((o) => o.fonte)).toContain("ataque");
    expect(acao.opcoes.map((o) => o.fonte)).toContain("magia");
  });
});
