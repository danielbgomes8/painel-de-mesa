import { describe, expect, it } from "vitest";
import { regiaoDoGrupo, type PecaParaEnquadre } from "./enquadreDoGrupo";

/** O mapa da Salamina: em pé, que é o caso que motivou tudo isto. */
const CENA = { largura: 1213, altura: 1500 };

const peao = (x: number, y: number, extra: Partial<PecaParaEnquadre> = {}): PecaParaEnquadre => ({
  x,
  y,
  diametro: 30,
  observa: true,
  oculto: false,
  ...extra,
});

describe("região do grupo", () => {
  it("sem peão de jogador no mapa, não enquadra nada (mostra o mapa todo)", () => {
    expect(regiaoDoGrupo([], CENA)).toBeNull();
    expect(regiaoDoGrupo([peao(100, 100, { observa: false })], CENA)).toBeNull();
  });

  it("inimigo e peão oculto NÃO entram na conta — a câmera entregaria onde eles estão", () => {
    const soInimigos = [peao(100, 100, { observa: false }), peao(1100, 1400, { oculto: true })];
    expect(regiaoDoGrupo(soInimigos, CENA)).toBeNull();

    // Com o grupo num canto, o inimigo do outro canto não pode esticar o enquadre.
    const comInimigoLonge = regiaoDoGrupo([peao(200, 200), peao(260, 240), peao(1150, 1450, { observa: false })], CENA)!;
    expect(comInimigoLonge.x + comInimigoLonge.w).toBeLessThan(1000);
    expect(comInimigoLonge.y + comInimigoLonge.h).toBeLessThan(1200);
  });

  it("grupo num canto vira uma janela pequena em volta dele, dentro do mapa", () => {
    const r = regiaoDoGrupo([peao(200, 300), peao(260, 330), peao(230, 360)], CENA)!;
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.y).toBeGreaterThanOrEqual(0);
    expect(r.x + r.w).toBeLessThanOrEqual(CENA.largura);
    expect(r.y + r.h).toBeLessThanOrEqual(CENA.altura);
    // Bem menor que o mapa: é isso que enche a tela deitada.
    expect(r.w).toBeLessThan(CENA.largura * 0.6);
  });

  it("um peão só não vira zoom de microscópio — e sobra tela pra ver quem chega", () => {
    const r = regiaoDoGrupo([peao(600, 700)], CENA)!;
    expect(r.w).toBeGreaterThanOrEqual(30 * 16);
    expect(r.h).toBeGreaterThanOrEqual(30 * 16);
  });

  it("grupo espalhado pelo mapa inteiro: não aproxima (devolve null)", () => {
    const espalhado = [peao(40, 40), peao(1170, 40), peao(40, 1460), peao(1170, 1460)];
    expect(regiaoDoGrupo(espalhado, CENA)).toBeNull();
  });

  it("grupo encostado na borda: a janela encolhe pra caber, sem sair do mapa", () => {
    const r = regiaoDoGrupo([peao(10, 10), peao(40, 25)], CENA)!;
    expect(r.x).toBe(0);
    expect(r.y).toBe(0);
  });
});

describe("a câmera fica parada enquanto o grupo anda por perto", () => {
  it("passo curto dentro do mesmo encaixe devolve a MESMA janela", () => {
    const antes = regiaoDoGrupo([peao(600, 700), peao(630, 700)], CENA)!;
    // Um quadradinho pra direita (30px): não pode mexer na câmera.
    const depois = regiaoDoGrupo([peao(630, 700), peao(660, 700)], CENA)!;
    expect(depois).toEqual(antes);
  });

  it("o grupo mudando de pedaço do mapa move a janela", () => {
    const perto = regiaoDoGrupo([peao(200, 300)], CENA)!;
    const longe = regiaoDoGrupo([peao(900, 1200)], CENA)!;
    expect(longe).not.toEqual(perto);
    expect(longe.x).toBeGreaterThan(perto.x);
    expect(longe.y).toBeGreaterThan(perto.y);
  });

  it("o grupo se espalhando abre a janela", () => {
    const juntos = regiaoDoGrupo([peao(600, 700), peao(630, 700)], CENA)!;
    const espalhados = regiaoDoGrupo([peao(300, 400), peao(900, 1000)], CENA)!;
    expect(espalhados.w).toBeGreaterThan(juntos.w);
    expect(espalhados.h).toBeGreaterThan(juntos.h);
  });
});
