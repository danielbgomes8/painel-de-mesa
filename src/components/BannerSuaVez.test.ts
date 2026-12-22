// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Sala } from "@/hooks/useSala";
import type { Personagem } from "@/lib/tipos";

vi.mock("@/lib/alerta", () => ({ alertarSuaVez: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabaseConfigurado: true, supabase: {} }));

const { BannerSuaVez } = await import("./BannerSuaVez");

/** A faixa "É a sua vez!" mostra o que a pessoa PODE fazer: quem está a 0 PV
 *  faz o teste de morte, e quem está Atordoado não tem ação nenhuma. */

afterEach(cleanup);

function montar(extra: Partial<Personagem>) {
  const ana = {
    id: "1", slug: "ana", name: "Ana", is_npc: false, hp: 20, hp_max: 20, dss: 0, dsf: 0, cond: {},
    ataque: "Espada [ação]: +5, 1d8+3 cortante", ataques: [], magias: [], classes: [], ...extra,
  } as unknown as Personagem;
  const sala = { combate: { round: 2, turn: 0, order: [{ slug: "ana", name: "Ana", init: 12 }] } } as unknown as Sala;
  render(createElement(BannerSuaVez, { sala, meuSlug: "ana", meuPersonagem: ana }));
}

const lista = () => screen.queryByText("O que dá pra fazer neste turno");
const passar = () => screen.queryByRole("button", { name: /Passar a vez/ });

describe("o que a faixa mostra na vez do jogador", () => {
  it("de pé: a lista do turno", () => {
    montar({});
    expect(lista()).toBeTruthy();
    expect(screen.queryByText("Testes de morte")).toBeNull();
    expect(passar()).toBeTruthy();
  });

  it("a 0 PV: o teste de morte no lugar dos ataques", () => {
    montar({ hp: 0 });
    expect(lista()).toBeNull();
    expect(screen.getByRole("button", { name: /Rolar teste de morte/ })).toBeTruthy();
    expect(passar()).toBeTruthy();
  });

  it("a 0 PV e estável: diz que está estável, sem botão de rolar", () => {
    montar({ hp: 0, dss: 3 });
    expect(lista()).toBeNull();
    expect(screen.getByText(/Estável/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Rolar teste de morte/ })).toBeNull();
  });

  it("Atordoado: avisa que não há ação nenhuma, e ainda dá pra passar a vez", () => {
    montar({ cond: { Atordoado: true } });
    expect(lista()).toBeNull();
    expect(screen.getByText("Você está Atordoado: sem ação, ação bônus nem reação neste turno.")).toBeTruthy();
    expect(passar()).toBeTruthy();
  });

  it("Envenenado não tira a ação: a lista continua", () => {
    montar({ cond: { Envenenado: true } });
    expect(lista()).toBeTruthy();
  });
});
