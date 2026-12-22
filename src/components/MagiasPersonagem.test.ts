// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Personagem } from "@/lib/tipos";

vi.mock("@/lib/supabase", () => ({ supabaseConfigurado: true, supabase: {} }));

const { MagiasPersonagem } = await import("./MagiasPersonagem");

/** "Conjurou" só depois de o banco aceitar, e um toque duplo não gasta dois
 *  espaços. Gravar, logar e guardar o desfazer juntos é de `gravarMagiaComLog`,
 *  testado com o banco falso em `useSala.test.ts`. */

afterEach(cleanup);

function montar(extra: Partial<Personagem> = {}) {
  const responder: ((ok: boolean) => void)[] = [];
  const gravar = vi.fn<(mudanca: Partial<Personagem>, linha: string | null, rotulo: string) => Promise<boolean>>(
    () => new Promise<boolean>((r) => responder.push(r)),
  );
  const ana = {
    id: "1", name: "Ana", ac: 18, classes: [], modificadores: [], concentration: false, concentration_on: "",
    resources: [{ name: "Espaço de magia Nv. 1", cur: 2, max: 2, short_rest: false }],
    magias: [
      { nome: "Luz", nivel: 0 },
      { nome: "Bênção", nivel: 1, preparada: true, concentracao: true },
    ],
    ...extra,
  } as unknown as Personagem;
  render(createElement(MagiasPersonagem, { personagem: ana, editavel: true, patch: vi.fn(), alterarListas: vi.fn(), gravar }));
  fireEvent.click(screen.getByText("Magias"));
  const botoes = () => screen.getAllByRole<HTMLButtonElement>("button", { name: "conjurar" });
  return { gravar, responder, botoes };
}

describe("conjurar", () => {
  it("só diz Conjurou depois que gravou, e o toque duplo grava uma vez", async () => {
    const { gravar, responder, botoes } = montar();
    fireEvent.click(botoes()[1]);
    fireEvent.click(botoes()[1]);
    expect(gravar).toHaveBeenCalledTimes(1);
    expect(gravar.mock.calls[0][0]).toMatchObject({ concentration: true, concentration_on: "Bênção" });
    expect(gravar.mock.calls[0][1]).toContain("Ana conjura Bênção");
    expect(screen.queryByText(/Conjurou/)).toBeNull();
    await act(async () => responder[0](true));
    expect(screen.getByText(/Conjurou Bênção.*1 restante/)).toBeTruthy();
    expect(botoes()[1].disabled).toBe(false);
  });

  it("o banco recusou: nada de Conjurou, e avisa que não salvou", async () => {
    const { responder, botoes } = montar();
    fireEvent.click(botoes()[1]);
    await act(async () => responder[0](false));
    expect(screen.queryByText(/Conjurou/)).toBeNull();
    expect(screen.getByText("Não salvou: confira a conexão e tente de novo.")).toBeTruthy();
    expect(botoes()[1].disabled).toBe(false);
  });
});

describe("encerrar um efeito", () => {
  const efeito = { nome: "Escudo Arcano", campo: "ca", delta: 5, ativo: true };

  it("só confirma depois que gravou", async () => {
    const { gravar, responder } = montar({ modificadores: [efeito] } as unknown as Partial<Personagem>);
    fireEvent.click(screen.getByRole("button", { name: "encerrar" }));
    expect(gravar.mock.calls[0][1]).toBeNull();
    expect(screen.queryByText(/Escudo Arcano encerrada/)).toBeNull();
    await act(async () => responder[0](true));
    expect(screen.getByText(/Escudo Arcano encerrada/)).toBeTruthy();
  });

  it("o banco recusou: avisa em vez de confirmar", async () => {
    const { responder } = montar({ modificadores: [efeito] } as unknown as Partial<Personagem>);
    fireEvent.click(screen.getByRole("button", { name: "encerrar" }));
    await act(async () => responder[0](false));
    expect(screen.queryByText(/Escudo Arcano encerrada/)).toBeNull();
    expect(screen.getByText(/Não salvou/)).toBeTruthy();
  });
});
