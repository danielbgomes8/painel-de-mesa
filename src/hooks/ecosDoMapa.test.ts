// @vitest-environment happy-dom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoFalso } from "./bancoFalsoParaTeste";

/**
 * `useCenas` e `useMarcas` de verdade contra o banco falso, com o aviso de tempo real ATRASADO: o eco de uma
 * gravação anterior chega no meio da seguinte. A tela não pode voltar atrás, porque o próximo gesto parte dela (o
 * passo da grade é `lado atual + passo`; girar um desenho parte dos pontos que estão na tela).
 */

const banco = vi.hoisted(() => ({ atual: null as unknown as { cliente: unknown } }));
vi.mock("@/lib/supabase", () => ({
  supabaseConfigurado: true,
  get supabase() {
    return banco.atual.cliente;
  },
}));

const { useCenas } = await import("./useCenas");
const { useMarcas } = await import("./useMarcas");

const SALA = "teste";
const CENA = "cena-1";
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

const esperar = (ms: number) =>
  act(async () => {
    await new Promise((ok) => setTimeout(ok, ms));
  });

const soltar = (quantos?: number) =>
  act(async () => {
    bd.soltarEcos(quantos);
    await new Promise((ok) => setTimeout(ok, 10));
  });

async function abrirCenas() {
  bd.semear("cenas", [{ id: CENA, room_code: SALA, nome: "Taverna", imagem: null, largura: 900, altura: 600, grade_px: 30, grade_dx: 0, grade_dy: 0 }]);
  const { result } = renderHook(() => useCenas(SALA));
  await waitFor(() => expect(result.current.carregando).toBe(false));
  // O canal assina um instante depois da primeira leitura.
  await esperar(20);
  const mudar = (mudanca: Parameters<typeof result.current.atualizarCena>[1]) =>
    act(async () => {
      await result.current.atualizarCena(CENA, mudanca);
    });
  return { result, mudar, cena: () => result.current.cenas[0] };
}

const RETO = [[300, 200], [400, 200]] as [number, number][];
const MAIOR = [[300, 200], [600, 200]] as [number, number][];
const MOVIDO = [[310, 210], [410, 210]] as [number, number][];

async function abrirMarcas() {
  const { id } = bd.semear("cena_marcas", [{ cena_id: CENA, room_code: SALA, tipo: "traco", cor: "#f0c24b", pontos: RETO, visivel: true }])[0] as { id: string };
  const { result } = renderHook(() => useMarcas(CENA, SALA));
  await waitFor(() => expect(result.current.carregando).toBe(false));
  await esperar(20);
  const mudar = (patch: Parameters<typeof result.current.atualizar>[1]) =>
    act(async () => {
      await result.current.atualizar(id, patch);
    });
  return { mudar, id, marca: () => result.current.marcas[0] };
}

describe("useCenas: ajustes seguidos com o eco atrasado", () => {
  it("o passo da grade não parte do valor velho quando chega o eco de um arrasto anterior", async () => {
    const { mudar, cena } = await abrirCenas();
    bd.reterEcos();
    await mudar({ grade_dx: 12 });
    await mudar({ grade_px: 30.1 });
    // O eco do arrasto traz a linha inteira, ainda com o lado antigo (30).
    await soltar(1);
    expect(cena().grade_px).toBe(30.1);
    await mudar({ grade_px: cena().grade_px - 1 });
    expect(bd.linhas("cenas")[0].grade_px).toBeCloseTo(29.1);
  });

  it("trocar o mapa da mesa duas vezes seguidas não volta pro primeiro com o eco atrasado", async () => {
    const { result } = await abrirCenas();
    const outra = "cena-2";
    await act(async () => {
      bd.semear("cenas", [{ id: outra, room_code: SALA, nome: "Cripta", imagem: null, largura: 900, altura: 600, grade_px: 30 }]);
      document.dispatchEvent(new Event("visibilitychange"));
      await new Promise((ok) => setTimeout(ok, 20));
    });
    expect(result.current.cenas).toHaveLength(2);
    bd.reterEcos();
    await act(async () => void (await result.current.mandarParaMesa(CENA)));
    await act(async () => void (await result.current.mandarParaMesa(outra)));
    await soltar(1);
    expect(result.current.cenas.filter((c) => c.na_mesa).map((c) => c.id)).toEqual([outra]);
  });

  it("uma releitura no meio da gravação não devolve a tela ao valor velho", async () => {
    const { mudar, cena } = await abrirCenas();
    bd.reterEcos();
    await mudar({ grade_px: 31 });
    // A releitura (voltar pro app) responde com uma foto tirada antes da gravação.
    bd.comoOutroAparelho("cenas", (l) => l.id === CENA, { grade_px: 30 }, { avisar: false });
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
      await new Promise((ok) => setTimeout(ok, 20));
    });
    expect(cena().grade_px).toBe(31);
  });

  it("o que OUTRO aparelho mudou durante a janela aparece quando ela fecha", async () => {
    const { mudar, cena } = await abrirCenas();
    await mudar({ grade_px: 31 });
    bd.comoOutroAparelho("cenas", (l) => l.id === CENA, { nome: "Taverna em chamas" });
    await waitFor(() => expect(cena().nome).toBe("Taverna em chamas"), { timeout: 5000 });
    expect(cena().grade_px).toBe(31);
  });

  it("sem gravação nossa, o aviso de outro aparelho entra na hora (controle)", async () => {
    const { cena } = await abrirCenas();
    bd.comoOutroAparelho("cenas", (l) => l.id === CENA, { nevoa_ligada: true });
    await esperar(20);
    expect(cena().nevoa_ligada).toBe(true);
  });
});

describe("useMarcas: gestos seguidos no desenho com o eco atrasado", () => {
  it("redimensionar logo depois de mover não perde o tamanho novo", async () => {
    const { mudar, marca } = await abrirMarcas();
    bd.reterEcos();
    await mudar({ pontos: MOVIDO });
    await mudar({ pontos: MAIOR });
    await soltar(1);
    expect(marca().pontos).toEqual(MAIOR);
  });

  it("o que OUTRO aparelho mudou durante a janela aparece quando ela fecha", async () => {
    const { mudar, marca, id } = await abrirMarcas();
    await mudar({ pontos: MAIOR });
    bd.comoOutroAparelho("cena_marcas", (l) => l.id === id, { visivel: false });
    await waitFor(() => expect(marca().visivel).toBe(false), { timeout: 5000 });
    expect(marca().pontos).toEqual(MAIOR);
  });
});
