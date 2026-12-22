// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import type { Sala } from "@/hooks/useSala";
import type { Personagem } from "@/lib/tipos";
import { comAcoesLendarias } from "@/lib/lendarias";
import { LendariasNaLinha } from "./LendariasNaLinha";

afterEach(cleanup);

it.each([
  [true, 1],
  [false, 0],
])("gastar ação lendária: gravou = %s, então %i linha no log", async (gravou, linhas) => {
  const registrarLog = vi.fn();
  const sala = {
    atualizarPersonagem: vi.fn(async () => {}),
    atualizarVariosPersonagens: vi.fn(async () => gravou),
    registrarLog,
  } as unknown as Sala;
  const dragao = { id: "1", name: "Dragão", is_npc: true, revealed: false, resources: comAcoesLendarias([]) } as unknown as Personagem;
  render(createElement(LendariasNaLinha, { sala, personagem: dragao }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "gastar 1" }));
  });
  expect(registrarLog).toHaveBeenCalledTimes(linhas);
});
