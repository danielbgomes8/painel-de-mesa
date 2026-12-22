// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Sala } from "@/hooks/useSala";
import type { Tempo } from "@/hooks/useTempo";
import type { Personagem } from "@/lib/tipos";

vi.mock("@/lib/registrarUso", () => ({ registrarUso: vi.fn() }));

const { AcoesEmMassa } = await import("./AcoesEmMassa");

/**
 * Internet lenta + Mestre impaciente: o segundo toque em "Aplicar dano" (ou XP)
 * antes de o banco responder não pode aplicar de novo.
 */

afterEach(cleanup);

const ana = { id: "1", name: "Ana", is_npc: false, hp: 40, hp_max: 40, hp_temp: 0, cond: {}, xp: 0 } as unknown as Personagem;

function montar() {
  const responder: ((ok: boolean) => void)[] = [];
  const atualizarVariosPersonagens = vi.fn(() => new Promise<boolean>((r) => responder.push(r)));
  const registrarVariosLogs = vi.fn();
  const lembrarDesfazer = vi.fn();
  const sala = { personagens: [ana], atualizarVariosPersonagens, registrarVariosLogs, lembrarDesfazer } as unknown as Sala;
  const tempo = { tempo: null, efeitos: [] } as unknown as Tempo;
  render(createElement(AcoesEmMassa, { sala, tempo }));
  fireEvent.click(screen.getByRole("button", { name: "Ana" }));
  return { responder, atualizarVariosPersonagens, registrarVariosLogs, lembrarDesfazer };
}

const botao = (nome: RegExp) => screen.getByRole<HTMLButtonElement>("button", { name: nome });

describe("toque duplo nas ações em massa", () => {
  it.each([
    ["dano", "valor", /Aplicar dano/],
    ["cura", "valor", /Aplicar cura/],
    ["XP", "XP", /XP pra cada/],
  ])("%s: dois toques com o banco sem responder são uma escrita só", async (_, campo, nome) => {
    const { responder, atualizarVariosPersonagens, registrarVariosLogs } = montar();
    fireEvent.change(screen.getByPlaceholderText(campo), { target: { value: "20" } });
    fireEvent.click(botao(nome));
    fireEvent.click(botao(nome));
    expect(atualizarVariosPersonagens).toHaveBeenCalledTimes(1);
    expect(botao(/Adicionar condição/).disabled).toBe(true);
    await act(async () => responder[0](true));
    expect(registrarVariosLogs).toHaveBeenCalledTimes(1);
    expect(botao(nome).disabled).toBe(false);
  });

  it("o banco recusou: o botão volta, e nada vai pro log nem pro desfazer", async () => {
    const { responder, registrarVariosLogs, lembrarDesfazer } = montar();
    fireEvent.change(screen.getByPlaceholderText("valor"), { target: { value: "20" } });
    fireEvent.click(botao(/Aplicar dano/));
    await act(async () => responder[0](false));
    expect(botao(/Aplicar dano/).disabled).toBe(false);
    expect(registrarVariosLogs).not.toHaveBeenCalled();
    expect(lembrarDesfazer).not.toHaveBeenCalled();
  });
});
