// @vitest-environment happy-dom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoFalso } from "./bancoFalsoParaTeste";

/**
 * Reiniciar ou encerrar o combate leva TODOS os efeitos e avisos do banco, mesmo o que outro aparelho acabou de criar
 * e cujo aviso de tempo real ainda não chegou aqui. Antes, com a lista vazia na tela, nada era apagado.
 */

const banco = vi.hoisted(() => ({ atual: null as unknown as { cliente: unknown } }));
vi.mock("@/lib/supabase", () => ({
  supabaseConfigurado: true,
  get supabase() {
    return banco.atual.cliente;
  },
}));

const { useEfeitos } = await import("./useEfeitos");
const { useEventos } = await import("./useEventos");

const SALA = "teste";
let bd: BancoFalso;

beforeEach(() => {
  bd = new BancoFalso();
  banco.atual = bd;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const CASOS = [
  { nome: "useEfeitos", tabela: "combate_efeitos", usar: useEfeitos, linha: { nome: "Bênção", alvo_slug: "ana", lancador_slug: "ana", termina_rodada: 3 } },
  { nome: "useEventos", tabela: "combate_eventos", usar: useEventos, linha: { tipo: "rodada", rodada: 3, slugs: [], texto: "O teto cai", publico: false, feito: false } },
];

describe.each(CASOS)("$nome: limparTodos", ({ tabela, usar, linha }) => {
  it("apaga o que este aparelho ainda não ficou sabendo, e só desta sala", async () => {
    const { result } = renderHook(() => usar(SALA));
    await waitFor(() => expect(result.current.indisponivel).toBe(false));
    await act(async () => {
      await new Promise((ok) => setTimeout(ok, 20));
    });
    // Gravados sem aviso: o tempo real ainda não chegou.
    bd.semear(tabela, [{ room_code: SALA, ...linha }, { room_code: "outra-mesa", ...linha }]);
    let ok = false;
    await act(async () => {
      ok = await result.current.limparTodos();
    });
    expect(ok).toBe(true);
    expect(bd.linhas(tabela).map((l) => l.room_code)).toEqual(["outra-mesa"]);
  });
});
