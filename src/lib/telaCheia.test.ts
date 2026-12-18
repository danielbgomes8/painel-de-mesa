import { describe, expect, it } from "vitest";
import { prepararTelaCheia, type DocumentoBruto, type ElementoBruto } from "./telaCheia";

/** Navegador falso: entra e sai de verdade, e dá pra sair "por fora" (Esc). */
function navegadorFalso({
  prefixado = false,
  permitido = true as boolean | undefined,
  recusarPedido = false,
} = {}) {
  let cheio: Element | null = null;
  const ouvintes = new Map<string, Set<() => void>>();
  const alvo = {} as Element;
  const avisar = (evento: string) => ouvintes.get(evento)?.forEach((fn) => fn());
  const nomeDoEvento = prefixado ? "webkitfullscreenchange" : "fullscreenchange";

  const doc: DocumentoBruto = {
    get fullscreenElement() {
      return prefixado ? null : cheio;
    },
    get webkitFullscreenElement() {
      return prefixado ? cheio : null;
    },
    fullscreenEnabled: prefixado ? undefined : permitido,
    webkitFullscreenEnabled: prefixado ? permitido : undefined,
    ...(prefixado
      ? {
          webkitExitFullscreen: () => {
            cheio = null;
            avisar(nomeDoEvento);
          },
        }
      : {
          exitFullscreen: async () => {
            cheio = null;
            avisar(nomeDoEvento);
          },
        }),
    addEventListener: (tipo, fn) => {
      if (!ouvintes.has(tipo)) ouvintes.set(tipo, new Set());
      ouvintes.get(tipo)!.add(fn);
    },
    removeEventListener: (tipo, fn) => void ouvintes.get(tipo)?.delete(fn),
  };

  const entrar = async () => {
    if (recusarPedido) throw new TypeError("precisa de um gesto da pessoa");
    cheio = alvo;
    avisar(nomeDoEvento);
  };
  const elemento: ElementoBruto = prefixado ? { webkitRequestFullscreen: entrar } : { requestFullscreen: entrar };

  return {
    doc,
    elemento,
    /** O que o sistema faz quando a pessoa aperta Esc ou usa o gesto do aparelho. */
    sairPorFora() {
      cheio = null;
      avisar(nomeDoEvento);
    },
    quantosOuvintes: () => (ouvintes.get(nomeDoEvento)?.size ?? 0),
  };
}

describe("tela cheia do telão", () => {
  it("entra e sai, e o estado vem sempre do navegador", async () => {
    const n = navegadorFalso();
    const tc = prepararTelaCheia(n.doc, n.elemento)!;
    expect(tc.estaCheia()).toBe(false);

    expect(await tc.alternar()).toBe(true);
    expect(tc.estaCheia()).toBe(true);

    expect(await tc.alternar()).toBe(true);
    expect(tc.estaCheia()).toBe(false);
  });

  it("sair por fora (Esc, gesto do sistema) avisa e muda o estado", async () => {
    const n = navegadorFalso();
    const tc = prepararTelaCheia(n.doc, n.elemento)!;
    let avisos = 0;
    const parar = tc.aoMudar(() => void avisos++);

    await tc.alternar();
    expect(avisos).toBe(1);
    n.sairPorFora();
    expect(avisos).toBe(2);
    expect(tc.estaCheia()).toBe(false);

    parar();
    expect(n.quantosOuvintes()).toBe(0);
  });

  it("navegador recusou o pedido: devolve false e NÃO finge que entrou", async () => {
    const n = navegadorFalso({ recusarPedido: true });
    const tc = prepararTelaCheia(n.doc, n.elemento)!;
    expect(await tc.alternar()).toBe(false);
    expect(tc.estaCheia()).toBe(false);
  });

  it("Safari antigo (com prefixo) funciona igual", async () => {
    const n = navegadorFalso({ prefixado: true });
    const tc = prepararTelaCheia(n.doc, n.elemento)!;
    expect(await tc.alternar()).toBe(true);
    expect(tc.estaCheia()).toBe(true);
    expect(await tc.alternar()).toBe(true);
    expect(tc.estaCheia()).toBe(false);
  });

  it("sem suporte (iPhone) ou proibido (iframe): null, pra não mostrar botão morto", () => {
    expect(prepararTelaCheia(navegadorFalso().doc, {})).toBeNull();
    const proibido = navegadorFalso({ permitido: false });
    expect(prepararTelaCheia(proibido.doc, proibido.elemento)).toBeNull();
  });

  it("navegador que nem tem o campo de permissão ainda serve", () => {
    const n = navegadorFalso({ permitido: undefined });
    expect(prepararTelaCheia(n.doc, n.elemento)).not.toBeNull();
  });
});
