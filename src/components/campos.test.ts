// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CampoNumero } from "./CampoNumero";
import { CampoTexto } from "./CampoTexto";
import { CampoTextoAdiado } from "./CampoTextoAdiado";

/**
 * Os três campos da ficha com dois celulares na mesma sala: tocar num campo e
 * sair sem digitar não pode regravar o valor velho por cima do que outro
 * aparelho mudou nesse meio-tempo (o dano da Ana sumia assim), e o que a
 * pessoa digitou não pode se perder.
 */

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("CampoNumero", () => {
  function montar(valor: number) {
    const onCommit = vi.fn();
    const el = (v: number) => createElement(CampoNumero, { valor: v, onCommit, rotulo: "PV atual" });
    const { rerender } = render(el(valor));
    return { onCommit, chegou: (v: number) => rerender(el(v)), campo: screen.getByLabelText<HTMLInputElement>("PV atual") };
  }

  it("tocou, outro aparelho mudou, saiu sem digitar: não regrava e mostra o valor novo", () => {
    const { onCommit, chegou, campo } = montar(20);
    fireEvent.focus(campo);
    chegou(12);
    fireEvent.blur(campo);
    expect(onCommit).not.toHaveBeenCalled();
    expect(campo.value).toBe("12");
  });

  it("digitou e saiu: grava", () => {
    const { onCommit, campo } = montar(20);
    fireEvent.focus(campo);
    fireEvent.change(campo, { target: { value: "15" } });
    fireEvent.blur(campo);
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(15);
  });

  it("digitar uma vez não deixa o toque seguinte regravar valor velho", () => {
    const { onCommit, chegou, campo } = montar(20);
    fireEvent.focus(campo);
    fireEvent.change(campo, { target: { value: "15" } });
    fireEvent.blur(campo);
    chegou(15);
    fireEvent.focus(campo);
    chegou(9);
    fireEvent.blur(campo);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(campo.value).toBe("9");
  });
});

describe("CampoTexto", () => {
  function montar(valor: string) {
    const onCommit = vi.fn();
    const el = (v: string) => createElement(CampoTexto, { valor: v, onCommit });
    const { rerender } = render(el(valor));
    return { onCommit, chegou: (v: string) => rerender(el(v)), campo: screen.getByRole<HTMLInputElement>("textbox") };
  }

  it("saiu sem digitar: não regrava e mostra o valor novo", () => {
    const { onCommit, chegou, campo } = montar("Mago 3");
    fireEvent.focus(campo);
    chegou("Mago 4");
    fireEvent.blur(campo);
    expect(onCommit).not.toHaveBeenCalled();
    expect(campo.value).toBe("Mago 4");
  });

  it("digitou e saiu: grava", () => {
    const { onCommit, campo } = montar("Mago 3");
    fireEvent.focus(campo);
    fireEvent.change(campo, { target: { value: "Mago 5" } });
    fireEvent.blur(campo);
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("Mago 5");
  });
});

describe("CampoTextoAdiado", () => {
  function montar(valor: string) {
    vi.useFakeTimers();
    const onSalvar = vi.fn();
    const el = (v: string) => createElement(CampoTextoAdiado, { valor: v, onSalvar });
    const { rerender } = render(el(valor));
    const campo = screen.getByRole<HTMLTextAreaElement>("textbox");
    return {
      onSalvar,
      chegou: (v: string) => rerender(el(v)),
      campo,
      digitar: (texto: string) => fireEvent.change(campo, { target: { value: texto } }),
      esperar: () => act(() => vi.advanceTimersByTime(600)),
    };
  }

  it("saiu sem digitar: não regrava e mostra o valor novo", () => {
    const { onSalvar, chegou, campo } = montar("a");
    fireEvent.focus(campo);
    chegou("b");
    fireEvent.blur(campo);
    expect(onSalvar).not.toHaveBeenCalled();
    expect(campo.value).toBe("b");
  });

  it("digitou e saiu antes do tempo: grava uma vez", () => {
    const { onSalvar, campo, digitar, esperar } = montar("a");
    fireEvent.focus(campo);
    digitar("ab");
    fireEvent.blur(campo);
    esperar();
    expect(onSalvar).toHaveBeenCalledExactlyOnceWith("ab");
  });

  it("já salvou sozinho e outro aparelho mudou depois: sair não regrava", () => {
    const { onSalvar, chegou, campo, digitar, esperar } = montar("a");
    fireEvent.focus(campo);
    digitar("ab");
    esperar();
    chegou("ab");
    chegou("escrito no outro celular");
    fireEvent.blur(campo);
    expect(onSalvar).toHaveBeenCalledExactlyOnceWith("ab");
    expect(campo.value).toBe("escrito no outro celular");
  });

  it("o salvamento sozinho falhou (o valor voltou ao de antes): sair tenta de novo", () => {
    const { onSalvar, chegou, campo, digitar, esperar } = montar("a");
    fireEvent.focus(campo);
    digitar("ab");
    esperar();
    chegou("ab");
    chegou("a");
    fireEvent.blur(campo);
    expect(onSalvar.mock.calls).toEqual([["ab"], ["ab"]]);
  });

  it("salvou, digitou mais e saiu: grava o texto inteiro", () => {
    const { onSalvar, chegou, campo, digitar, esperar } = montar("a");
    fireEvent.focus(campo);
    digitar("ab");
    esperar();
    chegou("ab");
    digitar("abc");
    fireEvent.blur(campo);
    expect(onSalvar.mock.calls).toEqual([["ab"], ["abc"]]);
  });
});
