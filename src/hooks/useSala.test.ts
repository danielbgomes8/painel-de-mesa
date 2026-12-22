// @vitest-environment happy-dom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BancoFalso } from "./bancoFalsoParaTeste";
import { mudancaDe } from "@/lib/desfazer";
import type { Peca } from "@/lib/pecas";
import type { ItemIniciativa } from "@/lib/tipos";

/**
 * O `useSala` de verdade (o hook inteiro, não pedaços dele) contra um banco
 * falso em memória (bancoFalsoParaTeste.ts). Cobre o que o robô de tela não
 * alcança: corridas entre aparelhos (o aviso de tempo real que ainda não
 * chegou), a fila de quando a internet cai e o desfazer que não pode atropelar
 * ninguém. As regras puras de cada coisa já têm teste próprio em src/lib; aqui
 * é a costura delas com o banco.
 */

const banco = vi.hoisted(() => ({ atual: null as unknown as { cliente: unknown } }));
vi.mock("@/lib/supabase", () => ({
  supabaseConfigurado: true,
  get supabase() {
    return banco.atual.cliente;
  },
}));

// Importa depois do mock (o vi.mock sobe pro topo, mas deixa explícito).
const { useSala } = await import("./useSala");
const { avancarTurno } = await import("@/components/RastreadorCombate");
const { gravarMagiaComLog } = await import("@/components/FichaPersonagem");

const SALA = "teste";
let bd: BancoFalso;
let errosNoConsole: unknown[][];

beforeEach(() => {
  bd = new BancoFalso();
  banco.atual = bd;
  errosNoConsole = [];
  vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
    errosNoConsole.push(args);
  });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

async function abrir() {
  const r = renderHook(() => useSala(SALA));
  await waitFor(() => expect(r.result.current.carregando).toBe(false));
  await waitFor(() => expect(r.result.current.conectado).toBe(true));
  return r;
}

function ficha(slug: string, nome: string, extra: Record<string, unknown> = {}) {
  return bd.semear("characters", [{ room_code: SALA, slug, name: nome, ...extra }])[0] as { id: string; slug: string };
}

const daSala = (l: Record<string, unknown>) => l.room_code === SALA;
const ordemNoBanco = () => (bd.linhas("combat_state")[0].order_json as ItemIniciativa[]).map((o) => o.slug);

describe("useSala: abrir a sala", () => {
  it("garante as linhas da sala e lê as fichas do banco", async () => {
    ficha("tiberio", "Tibério Vaz");
    const { result } = await abrir();
    expect(result.current.erro).toBeNull();
    expect(result.current.personagens.map((p) => p.name)).toEqual(["Tibério Vaz"]);
    expect(bd.linhas("rooms")).toEqual([expect.objectContaining({ code: SALA })]);
    expect(bd.linhas("combat_state")[0]).toMatchObject({ room_code: SALA, version: 0 });
    expect(errosNoConsole).toEqual([]);
  });

  it("o que outro aparelho grava chega na tela pelo tempo real", async () => {
    const t = ficha("tiberio", "Tibério Vaz", { hp: 20 });
    const { result } = await abrir();
    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { hp: 11 });
    await waitFor(() => expect(result.current.personagens[0].hp).toBe(11));
  });
});

describe("useSala: coluna grande que o eco não traz", () => {
  /** O Postgres não repete, no eco de um UPDATE, o valor de uma coluna grande
   *  que o UPDATE não mudou (ver `lib/eventoDoTempoReal.ts`). Antes disto, o
   *  Mestre mudar um PV fazia a ficha completa e a lista de magias sumirem da
   *  tela dos outros até alguém recarregar a página. */
  it("o Mestre muda o PV: a ficha completa e as magias continuam na tela", async () => {
    bd.colunasGrandes("characters", ["ficha_secoes", "magias"]);
    const t = ficha("thorgrim", "Thorgrim Martelo de Pedra", {
      hp: 35,
      ficha_secoes: [{ titulo: "Características" }, { titulo: "Equipamento" }],
      magias: [{ nome: "Bênção" }, { nome: "Curar ferimentos" }],
    });
    const { result } = await abrir();

    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { hp: 20 });

    await waitFor(() => expect(result.current.personagens[0].hp).toBe(20));
    expect(result.current.personagens[0].ficha_secoes).toHaveLength(2);
    expect(result.current.personagens[0].magias).toHaveLength(2);
  });

  it("quando a coluna grande MUDA de verdade, o valor novo entra — inclusive vazio", async () => {
    bd.colunasGrandes("characters", ["ficha_secoes", "magias"]);
    const t = ficha("thorgrim", "Thorgrim Martelo de Pedra", {
      ficha_secoes: [{ titulo: "Características" }],
      magias: [{ nome: "Bênção" }],
    });
    const { result } = await abrir();

    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { magias: [], ficha_secoes: [{ titulo: "Nova" }] });

    await waitFor(() => expect(result.current.personagens[0].magias).toEqual([]));
    expect(result.current.personagens[0].ficha_secoes).toEqual([{ titulo: "Nova" }]);
  });
});

describe("useSala: escrever sem atropelar outro celular", () => {
  it("dano manda só as colunas que mudaram: a nota que outro celular acabou de gravar fica", async () => {
    const t = ficha("tiberio", "Tibério Vaz", { hp: 20, hp_max: 20 });
    const { result } = await abrir();
    // Outro celular grava uma nota e o aviso ainda não chegou neste.
    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { notes: "devendo 3 po" }, { avisar: false });
    await act(() => result.current.atualizarVariosPersonagens([{ id: t.id, patch: { hp: 15 } }]));
    expect(bd.linhas("characters")[0]).toMatchObject({ hp: 15, notes: "devendo 3 po" });
    const enviados = bd.pedidos.filter((p) => p.tabela === "characters" && p.op === "update").map((p) => p.carga);
    expect(enviados).toEqual([{ hp: 15 }]);
  });

  it("ordem de iniciativa: se outro aparelho gravou no meio, refaz a conta em cima da ordem nova (ninguém some)", async () => {
    const { result } = await abrir();
    const goblin = { slug: "goblin", name: "Goblin", init: 12 };
    const tiberio = { slug: "tiberio", name: "Tibério Vaz", init: 15 };
    // O Mestre, de outro aparelho, põe o goblin — e o aviso não chegou aqui.
    bd.comoOutroAparelho("combat_state", daSala, { order_json: [goblin], version: 1 }, { avisar: false });
    await act(async () => {
      await result.current.definirCombate((atual) => ({ order: [...atual.order, tiberio] }));
    });
    expect(ordemNoBanco()).toEqual(["goblin", "tiberio"]);
    expect(bd.linhas("combat_state")[0].version).toBe(2);
    expect(result.current.combate.order.map((o) => o.slug)).toEqual(["goblin", "tiberio"]);
  });
});

describe("passar a vez com o Mestre e o jogador tocando quase juntos", () => {
  const ana = { slug: "ana", name: "Ana", init: 18 };
  const beto = { slug: "beto", name: "Beto", init: 12 };
  const goblin = { slug: "goblin", name: "Goblin", init: 5 };
  const comecar = (round: number, turn: number, order: ItemIniciativa[]) =>
    bd.semear("combat_state", [{ room_code: SALA, version: 0, round, turn, order_json: order }]);
  const textosDoLog = () => bd.linhas("combat_log").map((l) => l.text);

  it("o outro aparelho já passou a vez: anda uma casa só, sem log nem desfazer", async () => {
    // Na última da ordem: a segunda passada viraria a rodada DE NOVO na conta errada.
    comecar(1, 1, [ana, beto, goblin]);
    const { result } = await abrir();
    bd.comoOutroAparelho("combat_state", daSala, { turn: 2, version: 1 }, { avisar: false });
    await act(async () => {
      await avancarTurno(result.current);
    });
    expect(bd.linhas("combat_state")[0]).toMatchObject({ round: 1, turn: 2 });
    expect(result.current.combate.turn).toBe(2);
    expect(textosDoLog()).toEqual([]);
    expect(result.current.desfazivel).toBeNull();
  });

  it("o outro só pôs alguém na ordem: a vez ainda é da mesma pessoa, então passa normal", async () => {
    comecar(1, 0, [ana, goblin]);
    const { result } = await abrir();
    const dragao = { slug: "dragao", name: "Dragão", init: 25 };
    bd.comoOutroAparelho("combat_state", daSala, { order_json: [dragao, ana, goblin], turn: 1, version: 1 }, { avisar: false });
    await act(async () => {
      await avancarTurno(result.current);
    });
    expect(bd.linhas("combat_state")[0]).toMatchObject({ round: 1, turn: 2 });
    expect(result.current.desfazivel).not.toBeNull();
  });

  it("sem ninguém no meio, a virada de rodada continua igual (log e desfazer)", async () => {
    comecar(1, 1, [ana, goblin]);
    const { result } = await abrir();
    await act(async () => {
      await avancarTurno(result.current);
    });
    expect(bd.linhas("combat_state")[0]).toMatchObject({ round: 2, turn: 0 });
    expect(textosDoLog()).toEqual(["Rodada 2 começou"]);
    expect(result.current.desfazivel).not.toBeNull();
  });
});

describe("o Escudo Arcano acaba no começo do turno de quem conjurou", () => {
  const arcano = { nome: "Escudo arcano", campo: "ca", delta: 5, ativo: true };
  const fe = { nome: "Escudo da Fé", campo: "ca", delta: 2, ativo: true, concentracao: true };
  const apagado = { ...arcano, ativo: false };
  const comecar = (turn: number) =>
    bd.semear("combat_state", [
      { room_code: SALA, version: 0, round: 1, turn, order_json: [{ slug: "ana", name: "Ana", init: 18 }, { slug: "mago", name: "Mago", init: 9 }] },
    ]);
  const mago = (extra: Record<string, unknown> = {}) => ficha("mago", "Mago", { modificadores: [fe, arcano], ...extra });
  const doMago = () => bd.linhas("characters").find((l) => l.slug === "mago")!;
  const textosDoLog = () => bd.linhas("combat_log").map((l) => l.text);
  const passar = (r: Awaited<ReturnType<typeof abrir>>) =>
    act(async () => {
      await avancarTurno(r.result.current);
    });

  it("a vez chega nele: só o Escudo Arcano desliga, e o log conta", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    await passar(r);
    expect(doMago().modificadores).toEqual([fe, apagado]);
    await waitFor(() => expect(textosDoLog()).toEqual(["Mago: Escudo Arcano terminou"]));
  });

  it("a vez vai pra outra pessoa: não mexe", async () => {
    comecar(1);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    await passar(r);
    expect(doMago().modificadores).toEqual([fe, arcano]);
  });

  it("outro aparelho já tinha passado esta vez: não mexe", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    bd.comoOutroAparelho("combat_state", daSala, { turn: 1, version: 1 }, { avisar: false });
    await passar(r);
    expect(doMago().modificadores).toEqual([fe, arcano]);
  });

  it("inimigo oculto: o log não diz quem é", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago({ is_npc: true, revealed: false });
    const r = await abrir();
    await passar(r);
    await waitFor(() => expect(textosDoLog()).toEqual(["Um inimigo: Escudo Arcano terminou"]));
  });

  it("o mago acabou de pôr outro modificador no celular dele e o aviso não chegou: ele fica", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    const anel = { nome: "Anel de proteção", campo: "ca", delta: 1, ativo: true };
    bd.comoOutroAparelho("characters", (l) => l.slug === "mago", { modificadores: [fe, arcano, anel] }, { avisar: false });
    await passar(r);
    expect(doMago().modificadores).toEqual([fe, apagado, anel]);
  });

  it("alguém grava na ficha ENTRE a leitura e a escrita: refaz em cima da lista nova", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    const anel = { nome: "Anel de proteção", campo: "ca", delta: 1, ativo: true };
    bd.antesDoProximoUpdate("characters", () =>
      bd.comoOutroAparelho("characters", (l) => l.slug === "mago", { modificadores: [fe, arcano, anel] }, { avisar: false }),
    );
    await passar(r);
    expect(doMago().modificadores).toEqual([fe, apagado, anel]);
  });

  it("desfazer devolve a vez e o +5", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    await passar(r);
    await act(async () => {
      await r.result.current.desfazer();
    });
    expect(doMago().modificadores).toEqual([fe, arcano]);
    expect(bd.linhas("combat_state")[0]).toMatchObject({ round: 1, turn: 0 });
    await waitFor(() => expect(textosDoLog().at(-1)).toBe("↩ Desfeito: Mago: Escudo Arcano terminou"));
  });

  it("o mago mexeu nos modificadores depois (e o aviso não chegou): desfazer não apaga o que ele fez", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    await passar(r);
    bd.comoOutroAparelho("characters", (l) => l.slug === "mago", { modificadores: [apagado] }, { avisar: false });
    let volta: { ok: boolean } | undefined;
    await act(async () => {
      volta = await r.result.current.desfazer();
    });
    expect(volta?.ok).toBe(false);
    expect(doMago().modificadores).toEqual([apagado]);
  });

  it("sem internet: desliga na tela e vai pro banco quando a conexão volta", async () => {
    comecar(0);
    ficha("ana", "Ana");
    mago();
    const r = await abrir();
    bd.semRede = true;
    await passar(r);
    expect(r.result.current.personagens.find((p) => p.slug === "mago")!.modificadores).toEqual([fe, apagado]);
    bd.semRede = false;
    act(() => void window.dispatchEvent(new Event("online")));
    await waitFor(() => expect(doMago().modificadores).toEqual([fe, apagado]));
  });
});

describe("useSala: listas da ficha com trava de versão (0032)", () => {
  const corda = { nome: "Corda", qtd: 1, peso: 5, descricao: "", magico: false, raridade: "", equipado: false, sintonia: 0 as const };
  const pocao = { ...corda, nome: "Poção de cura", peso: 0.5 };
  const inventarioNoBanco = () => (bd.linhas("characters")[0].inventario as { nome: string }[]).map((i) => i.nome);

  it("grava a lista e soma a versão", async () => {
    const t = ficha("tiberio", "Tibério Vaz");
    const { result } = await abrir();
    let r: string | undefined;
    await act(async () => {
      r = await result.current.alterarListasDoPersonagem(t.id, (f) => ({ inventario: [...(f.inventario ?? []), corda] }));
    });
    expect(r).toBe("ok");
    expect(inventarioNoBanco()).toEqual(["Corda"]);
    expect(bd.linhas("characters")[0].versao_listas).toBe(1);
  });

  it("se outro aparelho mexeu no inventário no meio, refaz a conta em cima da lista nova (nenhum item some)", async () => {
    const t = ficha("tiberio", "Tibério Vaz");
    const { result } = await abrir();
    // O Mestre passou uma poção do baú pro jogador e o aviso ainda não chegou neste aparelho.
    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { inventario: [pocao], versao_listas: 1 }, { avisar: false });
    let r: string | undefined;
    await act(async () => {
      r = await result.current.alterarListasDoPersonagem(t.id, (f) => ({ inventario: [...(f.inventario ?? []), corda] }));
    });
    expect(r).toBe("ok");
    expect(inventarioNoBanco()).toEqual(["Poção de cura", "Corda"]);
    expect(bd.linhas("characters")[0].versao_listas).toBe(2);
  });

  it("se o item que a pessoa tocou já saiu da lista, não grava nada e avisa que mudou", async () => {
    const t = ficha("tiberio", "Tibério Vaz", { inventario: [corda], versao_listas: 0 });
    const { result } = await abrir();
    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { inventario: [], versao_listas: 1 }, { avisar: false });
    let r: string | undefined;
    await act(async () => {
      r = await result.current.alterarListasDoPersonagem(t.id, (f) => {
        const k = (f.inventario ?? []).findIndex((i) => i.nome === "Corda");
        return k === -1 ? null : { inventario: [] };
      });
    });
    expect(r).toBe("mudou");
    expect(inventarioNoBanco()).toEqual([]);
    expect(bd.linhas("characters")[0].versao_listas).toBe(1);
  });

  it("escrever PV continua mandando só a coluna do PV (a versão das listas não entra)", async () => {
    const t = ficha("tiberio", "Tibério Vaz", { hp: 20, hp_max: 20 });
    const { result } = await abrir();
    await act(() => result.current.atualizarPersonagem(t.id, { hp: 12 }));
    const enviados = bd.pedidos.filter((p) => p.tabela === "characters" && p.op === "update").map((p) => p.carga);
    expect(enviados).toEqual([{ hp: 12 }]);
  });
});

describe("conjurar grava antes de contar pra mesa (gravarMagiaComLog)", () => {
  const cheio = { name: "Espaço de magia Nv. 1", cur: 2, max: 2, short_rest: false };
  const escudo = { nome: "Escudo da Fé", campo: "ca", delta: 2, ativo: true, concentracao: true } as const;
  const mudanca = { resources: [{ ...cheio, cur: 1 }], concentration: true, concentration_on: "Escudo da Fé", modificadores: [escudo] };
  const linha = "Ana conjura Escudo da Fé";
  const textosDoLog = () => bd.linhas("combat_log").map((l) => l.text);

  it("gravou: vai pro log, e desfazer devolve o espaço, a concentração e a CA", async () => {
    ficha("ana", "Ana", { resources: [cheio], concentration: false, concentration_on: "", modificadores: [] });
    const { result } = await abrir();
    let ok: boolean | undefined;
    await act(async () => {
      ok = await gravarMagiaComLog(result.current, result.current.personagens[0], mudanca, linha, linha);
    });
    expect(ok).toBe(true);
    await waitFor(() => expect(textosDoLog()).toEqual([linha]));
    expect(bd.linhas("characters")[0]).toMatchObject(mudanca);
    await act(async () => {
      await result.current.desfazer();
    });
    expect(bd.linhas("characters")[0]).toMatchObject({ resources: [cheio], concentration: false, concentration_on: "", modificadores: [] });
    await waitFor(() => expect(textosDoLog()).toEqual([linha, `↩ Desfeito: ${linha}`]));
  });

  it("não gravou: nada no log nem no desfazer", async () => {
    ficha("ana", "Ana", { resources: [cheio] });
    const { result } = await abrir();
    const sala = { ...result.current, atualizarVariosPersonagens: async () => false };
    let ok: boolean | undefined;
    await act(async () => {
      ok = await gravarMagiaComLog(sala, result.current.personagens[0], mudanca, linha, linha);
    });
    expect(ok).toBe(false);
    expect(textosDoLog()).toEqual([]);
    expect(result.current.desfazivel).toBeNull();
  });

  it("truque não muda a ficha: só o log, sem escrita nem desfazer", async () => {
    ficha("ana", "Ana");
    const { result } = await abrir();
    await act(async () => {
      await gravarMagiaComLog(result.current, result.current.personagens[0], {}, "Ana conjura Luz", "Ana conjura Luz");
    });
    await waitFor(() => expect(textosDoLog()).toEqual(["Ana conjura Luz"]));
    expect(bd.pedidos.filter((p) => p.tabela === "characters" && p.op === "update")).toEqual([]);
    expect(result.current.desfazivel).toBeNull();
  });
});

describe("useSala: desfazer", () => {
  it("volta o dano quando nada mudou depois", async () => {
    ficha("tiberio", "Tibério Vaz", { hp: 20, hp_max: 20 });
    const { result } = await abrir();
    const p = result.current.personagens[0];
    await act(async () => {
      await result.current.atualizarVariosPersonagens([{ id: p.id, patch: { hp: 12 } }]);
      result.current.lembrarDesfazer({ rotulo: "Tibério sofreu 8", textoLog: null, personagens: [mudancaDe(p, { hp: 12 })], combate: null, criados: [] });
    });
    await waitFor(() => expect(result.current.personagens[0].hp).toBe(12));
    let r: Awaited<ReturnType<typeof result.current.desfazer>> | undefined;
    await act(async () => {
      r = await result.current.desfazer();
    });
    expect(r).toEqual({ ok: true, rotulo: "Tibério sofreu 8" });
    expect(bd.linhas("characters")[0].hp).toBe(20);
  });

  it("não atropela outro aparelho: se a ordem mudou depois, recusa e não mexe no banco", async () => {
    const { result } = await abrir();
    await act(async () => {
      const feito = await result.current.definirCombate({ order: [{ slug: "tiberio", name: "Tibério Vaz", init: 15 }] });
      result.current.lembrarDesfazer({ rotulo: "Tibério entrou", textoLog: null, personagens: [], combate: feito, criados: [] });
    });
    // Outro aparelho vira a rodada, e o aviso chega aqui.
    const versao = bd.linhas("combat_state")[0].version as number;
    bd.comoOutroAparelho("combat_state", daSala, { round: 2, version: versao + 1 });
    await waitFor(() => expect(result.current.combate.round).toBe(2));
    let r: Awaited<ReturnType<typeof result.current.desfazer>> | undefined;
    await act(async () => {
      r = await result.current.desfazer();
    });
    expect(r).toEqual({ ok: false, motivo: "a ordem de iniciativa mudou depois disso" });
    expect(bd.linhas("combat_state")[0]).toMatchObject({ round: 2 });
    expect(ordemNoBanco()).toEqual(["tiberio"]);
  });

  it("escreve no log a frase do desfazer quando volta", async () => {
    ficha("tiberio", "Tibério Vaz", { hp: 20, hp_max: 20 });
    const { result } = await abrir();
    const p = result.current.personagens[0];
    await act(async () => {
      await result.current.atualizarVariosPersonagens([{ id: p.id, patch: { hp: 12 } }]);
      result.current.lembrarDesfazer({ rotulo: "Tibério sofreu 8", textoLog: "Desfeito: Tibério sofreu 8", personagens: [mudancaDe(p, { hp: 12 })], combate: null, criados: [] });
    });
    await act(async () => {
      await result.current.desfazer();
    });
    await waitFor(() => expect(bd.linhas("combat_log").map((l) => l.text)).toContain("Desfeito: Tibério sofreu 8"));
  });

  it("não atropela a ordem que outro aparelho mudou ANTES de o aviso chegar (a trava de versão acusa o conflito)", async () => {
    const { result } = await abrir();
    await act(async () => {
      const feito = await result.current.definirCombate({ order: [{ slug: "tiberio", name: "Tibério Vaz", init: 15 }] });
      result.current.lembrarDesfazer({ rotulo: "Tibério entrou", textoLog: null, personagens: [], combate: feito, criados: [], });
    });
    // Outro aparelho vira a rodada, mas o aviso de tempo real NÃO chega aqui:
    // a tela ainda acha que a ordem é a que a ação deixou.
    const versao = bd.linhas("combat_state")[0].version as number;
    bd.comoOutroAparelho("combat_state", daSala, { round: 2, version: versao + 1 }, { avisar: false });
    let r: Awaited<ReturnType<typeof result.current.desfazer>> | undefined;
    await act(async () => {
      r = await result.current.desfazer();
    });
    expect(r).toEqual({ ok: false, motivo: "a ordem de iniciativa mudou depois disso" });
    expect(bd.linhas("combat_state")[0]).toMatchObject({ round: 2 });
    expect(ordemNoBanco()).toEqual(["tiberio"]);
  });

  it("devolve o peão que saiu do mapa junto com o inimigo, no mesmo lugar", async () => {
    const goblin = { slug: "goblin", name: "Goblin", init: 12 };
    bd.semear("combat_state", [{ room_code: SALA, order_json: [goblin], version: 3 }]);
    const peca: Peca = { id: "p1", cena_id: "c1", room_code: SALA, slug: "goblin", nome: "", x: 150, y: 250, tamanho: 1, cor: null, oculto: true, aura: null, luz: null, created_at: "2026-10-01T20:00:00Z" };
    const { result } = await abrir();
    await act(async () => {
      const feito = await result.current.definirCombate({ order: [] });
      result.current.lembrarDesfazer({ rotulo: "Goblin saiu", textoLog: null, personagens: [], combate: feito, criados: [], pecas: { criadas: [], tiradas: [peca] } });
    });
    await act(async () => {
      await result.current.desfazer();
    });
    expect(ordemNoBanco()).toEqual(["goblin"]);
    expect(bd.linhas("cena_pecas")).toEqual([expect.objectContaining({ id: "p1", x: 150, y: 250, oculto: true })]);
  });
});

describe("useSala: sem internet", () => {
  it("o dano fica na tela e na fila, e vai pro banco quando a conexão volta", async () => {
    const t = ficha("tiberio", "Tibério Vaz", { hp: 20, hp_max: 20 });
    const { result } = await abrir();
    bd.semRede = true;
    await act(() => result.current.atualizarPersonagem(t.id, { hp: 7 }));
    expect(result.current.semInternet).toBe(true);
    expect(result.current.esperando).toBe(1);
    expect(result.current.personagens[0].hp).toBe(7);
    expect(bd.linhas("characters")[0].hp).toBe(20);

    bd.semRede = false;
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    await waitFor(() => expect(result.current.semInternet).toBe(false));
    expect(bd.linhas("characters")[0].hp).toBe(7);
    expect(result.current.esperando).toBe(0);
    expect(result.current.avisoFalha).toBeNull();
  });

  it("se outro aparelho mexeu na mesma ficha nesse meio-tempo, não atropela e avisa o que ficou de fora", async () => {
    const t = ficha("tiberio", "Tibério Vaz", { hp: 20, hp_max: 20 });
    const { result } = await abrir();
    bd.semRede = true;
    await act(() => result.current.atualizarPersonagem(t.id, { hp: 7 }));
    // Enquanto este estava sem internet, o Mestre curou o Tibério de outro celular.
    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { hp: 18 }, { avisar: false });
    bd.semRede = false;
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    await waitFor(() => expect(result.current.avisoFalha).toContain("Tibério Vaz"));
    expect(bd.linhas("characters")[0].hp).toBe(18);
    await waitFor(() => expect(result.current.personagens[0].hp).toBe(18));
  });
});

describe("useSala: sem internet (texto)", () => {
  it("nota escrita sem internet não apaga a que outro aparelho gravou no meio-tempo (texto não tem a trava do próprio UPDATE)", async () => {
    const t = ficha("tiberio", "Tibério Vaz", { notes: "" });
    const { result } = await abrir();
    bd.semRede = true;
    await act(() => result.current.atualizarPersonagem(t.id, { notes: "a do celular" }));
    bd.comoOutroAparelho("characters", (l) => l.id === t.id, { notes: "a do Mestre" }, { avisar: false });
    bd.semRede = false;
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    await waitFor(() => expect(result.current.avisoFalha).toContain("Tibério Vaz"));
    expect(bd.linhas("characters")[0].notes).toBe("a do Mestre");
  });
});

describe("useSala: ficha apagada", () => {
  it("tira a ficha da ordem e o peão dela de todos os mapas (marcador avulso fica)", async () => {
    const g = ficha("goblin", "Goblin", { is_npc: true });
    bd.semear("combat_state", [{ room_code: SALA, order_json: [{ slug: "goblin", name: "Goblin", init: 12 }], version: 1 }]);
    bd.semear("cena_pecas", [
      { cena_id: "c1", room_code: SALA, slug: "goblin", nome: "", x: 1, y: 1, tamanho: 1, oculto: false },
      { cena_id: "c2", room_code: SALA, slug: "goblin", nome: "", x: 2, y: 2, tamanho: 1, oculto: true },
      { cena_id: "c1", room_code: SALA, slug: null, nome: "Baú", x: 3, y: 3, tamanho: 1, oculto: false },
    ]);
    const { result } = await abrir();
    await act(() => result.current.removerPersonagem(g.id));
    await waitFor(() => expect(bd.linhas("cena_pecas").map((p) => p.nome)).toEqual(["Baú"]));
    expect(bd.linhas("characters")).toEqual([]);
    expect(ordemNoBanco()).toEqual([]);
  });
});
