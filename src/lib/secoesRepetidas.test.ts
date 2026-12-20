import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parteDoAppComMesmoNome, partesQueOAppMonta } from "./secoesRepetidas";

const PALADINO = [{ classe: "paladino" as const }];

describe("seção da ficha com o mesmo nome de uma parte do app", () => {
  it("a parte da classe entra com o nome da classe do personagem", () => {
    const partes = partesQueOAppMonta(PALADINO);
    expect(partes.map((p) => p.titulo)).toContain("Habilidades de Paladino");
    expect(partesQueOAppMonta([]).map((p) => p.titulo)).not.toContain("Habilidades de Paladino");
  });

  it("multiclasse traz uma parte por classe, sem repetir", () => {
    const partes = partesQueOAppMonta([{ classe: "monge" }, { classe: "ladino" }, { classe: "monge" }]);
    const habilidades = partes.filter((p) => p.titulo.startsWith("Habilidades de"));
    expect(habilidades.map((p) => p.titulo)).toEqual(["Habilidades de Monge", "Habilidades de Ladino"]);
  });

  it("acento e caixa não escapam", () => {
    const partes = partesQueOAppMonta(PALADINO);
    expect(parteDoAppComMesmoNome("MAGIAS", partes)?.titulo).toBe("Magias");
    expect(parteDoAppComMesmoNome("  habilidades de paladino ", partes)?.titulo).toBe("Habilidades de Paladino");
    expect(parteDoAppComMesmoNome("Inventario e moedas", partes)?.titulo).toBe("Inventário e moedas");
  });

  it("seção com nome próprio não é avisada, e título vazio nunca casa", () => {
    const partes = partesQueOAppMonta(PALADINO);
    expect(parteDoAppComMesmoNome("Quem ele é", partes)).toBeUndefined();
    expect(parteDoAppComMesmoNome("Notas de mesa", partes)).toBeUndefined();
    expect(parteDoAppComMesmoNome("Magias do Vestígio", partes)).toBeUndefined();
    expect(parteDoAppComMesmoNome("", partes)).toBeUndefined();
    expect(parteDoAppComMesmoNome("   ", partes)).toBeUndefined();
  });

  // Esta lista é uma CÓPIA dos títulos que os componentes desenham. Se alguém
  // renomear "Inventário e moedas" na tela e esquecer daqui, o aviso some sem
  // ninguém perceber — então o teste vai ler o título no próprio componente.
  it("todo título da lista existe mesmo na tela", () => {
    const fonte = [
      "src/components/FichaClasse.tsx",
      "src/components/MagiasPersonagem.tsx",
      "src/components/InventarioPersonagem.tsx",
    ]
      .map((f) => readFileSync(f, "utf8"))
      .join("\n");

    for (const titulo of ["Magias", "Inventário e moedas", "Classe e conjuração", "Espaços de magia", "Modificadores"]) {
      expect(fonte, `"${titulo}" não aparece mais como <h4> nos componentes`).toContain(`<h4>${titulo}</h4>`);
    }
    // A da classe é montada com o nome vindo do seletor, então o que se confere
    // é o prefixo.
    expect(fonte).toContain("<h4>Habilidades de ");
  });
});
