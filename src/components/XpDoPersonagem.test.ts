// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { XpDoPersonagem } from "./XpDoPersonagem";

/**
 * O placar de XP da ficha. As contas (tabela, quanto falta, dividir) são de `lib/experiencia.ts`, que
 * tem teste próprio; aqui é o que a tela promete: o placar aparece mesmo sem classe cadastrada — antes
 * a seção inteira sumia —, e quando o XP já dá pro próximo nível o aviso vem junto com o atalho pra
 * seção "Próximo nível". O atalho só leva até lá: quem sobe é o jogador, no fluxo de sempre.
 */

afterEach(cleanup);

type Props = Parameters<typeof XpDoPersonagem>[0];

function montar(props: Partial<Props> = {}) {
  const onSalvar = vi.fn();
  const aoIrParaSubida = vi.fn();
  render(
    createElement(XpDoPersonagem, {
      xp: 0,
      nivel: 1,
      mestreEdita: false,
      onSalvar,
      aoIrParaSubida,
      ...props,
    }),
  );
  return { onSalvar, aoIrParaSubida };
}

describe("ficha sem classe cadastrada", () => {
  it("mostra o placar e que nível esse XP daria", () => {
    montar({ xp: 1000, nivel: 0 });
    expect(screen.getByText("1.000")).toBeTruthy();
    expect(screen.getByText(/Esse XP dá nível 3/)).toBeTruthy();
  });

  it("com XP zerado, o placar aparece sem repetir o aviso de classe que a ficha já dá", () => {
    montar({ xp: 0, nivel: 0 });
    expect(screen.getByText("0")).toBeTruthy();
    expect(screen.queryByText(/cadastre a classe/i)).toBeNull();
  });

  it("o Mestre já consegue lançar o XP", () => {
    const { onSalvar } = montar({ xp: 0, nivel: 0, mestreEdita: true });
    const campo = screen.getByLabelText("XP do personagem");
    fireEvent.change(campo, { target: { value: "300" } });
    fireEvent.blur(campo);
    expect(onSalvar).toHaveBeenCalledWith(300);
  });

  it("o jogador não ganha campo pra mexer", () => {
    montar({ xp: 300, nivel: 0 });
    expect(screen.queryByLabelText("XP do personagem")).toBeNull();
  });
});

describe("com classe cadastrada", () => {
  it("falta XP: diz quanto falta e não oferece atalho nenhum", () => {
    montar({ xp: 100, nivel: 1 });
    expect(screen.getByText("Faltam 200 XP pro nível 2.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Próximo nível/ })).toBeNull();
  });

  it("XP suficiente: avisa e o atalho leva pro Próximo nível", () => {
    const { aoIrParaSubida } = montar({ xp: 300, nivel: 1 });
    expect(screen.getByText("XP suficiente pro nível 2.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Próximo nível/ }));
    expect(aoIrParaSubida).toHaveBeenCalledTimes(1);
  });

  it("sem lugar pra onde ir, o aviso fica mas o atalho não aparece", () => {
    montar({ xp: 300, nivel: 1, aoIrParaSubida: undefined });
    expect(screen.getByText("XP suficiente pro nível 2.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Próximo nível/ })).toBeNull();
  });

  it("no nível 20 não há próximo nível pra oferecer", () => {
    montar({ xp: 400000, nivel: 20 });
    expect(screen.getByText("Nível máximo.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Próximo nível/ })).toBeNull();
  });
});
