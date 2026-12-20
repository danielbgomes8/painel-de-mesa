import { describe, expect, it } from "vitest";
import { linhaCompleta } from "./eventoDoTempoReal";

/** O recorte da ficha que estes testes usam. Tudo opcional porque é
 *  exatamente isto que o evento faz: chegar sem a coluna que não mudou — e o
 *  `useSala` entrega o que chegou já tratado como `Personagem` (`msg.new as
 *  Personagem`), coluna faltando e tudo. */
type Linha = {
  id: string;
  name?: string;
  hp?: number;
  notes?: string | null;
  classes?: { classe: string; nivel: number; subclasse: string | null }[];
  magias?: { nome: string }[];
  ficha_secoes?: { titulo: string }[];
};

/** O caso real que deu origem a isto: a ficha do Thorgrim na tela, e o evento
 *  de um UPDATE só de `classes` chegando sem as duas colunas grandes. */
const naTela: Linha = {
  id: "p1",
  name: "Thorgrim Martelo de Pedra",
  hp: 35,
  classes: [{ classe: "clerigo", nivel: 3, subclasse: null }],
  magias: [{ nome: "Bênção" }, { nome: "Curar ferimentos" }],
  ficha_secoes: [{ titulo: "Características" }, { titulo: "Equipamento" }],
};

describe("linha que chega pelo tempo real", () => {
  it("mantém na tela a coluna grande que o evento não trouxe", () => {
    const { magias, ficha_secoes, ...semAsGrandes } = naTela;
    void magias;
    void ficha_secoes;
    const chegou = { ...semAsGrandes, classes: [{ classe: "clerigo", nivel: 3, subclasse: "clerigo-dominio-da-vida" }] };

    const r = linhaCompleta(naTela, chegou);

    expect(r.ficha_secoes).toHaveLength(2);
    expect(r.magias).toHaveLength(2);
    expect(r.classes?.[0].subclasse).toBe("clerigo-dominio-da-vida");
  });

  it("aceita o valor novo quando a coluna grande VEM no evento, mesmo vazia", () => {
    const chegou = { ...naTela, ficha_secoes: [], magias: [] };

    const r = linhaCompleta(naTela, chegou);

    expect(r.ficha_secoes).toEqual([]);
    expect(r.magias).toEqual([]);
  });

  it("aceita nulo que veio no evento — apagar de verdade continua apagando", () => {
    const chegou: Linha = { ...naTela, notes: null };
    const r = linhaCompleta({ ...naTela, notes: "nota antiga" }, chegou);
    expect(r.notes).toBeNull();
  });

  it("linha que a tela ainda não tem entra como chegou", () => {
    const r = linhaCompleta(undefined, naTela);
    expect(r).toBe(naTela);
  });

  it("não mexe na linha que já estava na tela nem na que chegou", () => {
    const { magias, ...semMagias } = naTela;
    void magias;
    const chegou = { ...semMagias, hp: 20 };
    const copiaDaTela = JSON.stringify(naTela);

    linhaCompleta(naTela, chegou);

    expect(JSON.stringify(naTela)).toBe(copiaDaTela);
    expect("magias" in chegou).toBe(false);
  });

  it("o resultado é um objeto novo, pra o React enxergar a mudança", () => {
    const chegou = { ...naTela, hp: 1 };
    const r = linhaCompleta(naTela, chegou);
    expect(r).not.toBe(naTela);
    expect(r.hp).toBe(1);
  });
});
