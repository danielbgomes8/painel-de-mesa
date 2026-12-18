/**
 * Tela cheia do navegador — pro telão: no tablet da mesa a barra de status e a
 * barra de navegação do Android ficam ligadas o tempo todo, comem a altura e
 * os ícones do sistema ainda disputam com a faixa da vez.
 *
 * Duas coisas mandam no desenho disto:
 * - **Entrar só com um toque da pessoa.** O navegador recusa um pedido que não
 *   venha de um clique, então não dá pra ligar sozinho ao abrir o telão.
 * - **Sair pode vir de fora** (Esc, gesto do sistema, outra aba). Por isso o
 *   estado é sempre LIDO do navegador, nunca guardado por conta própria: a
 *   etiqueta do botão segue o que está valendo de verdade.
 *
 * Separado do componente, com o navegador passado de fora, pra dar pra testar
 * com um falso (igual `telaAcesa.ts`).
 */

/** O pedaço do documento que usamos, com e sem o prefixo do Safari. */
export interface DocumentoBruto {
  readonly fullscreenElement?: Element | null;
  readonly webkitFullscreenElement?: Element | null;
  readonly fullscreenEnabled?: boolean;
  readonly webkitFullscreenEnabled?: boolean;
  exitFullscreen?: () => Promise<void> | void;
  webkitExitFullscreen?: () => Promise<void> | void;
  addEventListener: (tipo: string, fn: () => void) => void;
  removeEventListener: (tipo: string, fn: () => void) => void;
}

/** O pedaço do elemento que vai ocupar a tela (na prática, o `<html>`). */
export interface ElementoBruto {
  requestFullscreen?: () => Promise<void> | void;
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export interface TelaCheia {
  /** Lido do navegador a cada chamada — ver o comentário do arquivo. */
  estaCheia(): boolean;
  /** `false` quando o navegador recusou (sem toque, política do aparelho). */
  alternar(): Promise<boolean>;
  /** Avisa a cada mudança, inclusive as que vieram de fora. Devolve como parar. */
  aoMudar(fn: () => void): () => void;
}

/**
 * Monta o controle da tela cheia, ou devolve `null` quando este navegador não
 * faz — o Safari do iPhone não põe elemento em tela cheia, e dentro de um
 * `<iframe>` sem permissão o navegador diz `fullscreenEnabled: false`. Nos dois
 * casos é pra NÃO mostrar o botão, em vez de mostrar um que não faz nada.
 */
export function prepararTelaCheia(doc: DocumentoBruto, elemento: ElementoBruto): TelaCheia | null {
  const padrao = typeof elemento.requestFullscreen === "function";
  const pedir = padrao ? elemento.requestFullscreen : elemento.webkitRequestFullscreen;
  if (typeof pedir !== "function") return null;

  // Só um `false` explícito é "não pode": navegador que nem tem o campo não conta.
  const permitido = padrao ? doc.fullscreenEnabled : doc.webkitFullscreenEnabled;
  if (permitido === false) return null;

  const largar = padrao ? doc.exitFullscreen : doc.webkitExitFullscreen;
  const evento = padrao ? "fullscreenchange" : "webkitfullscreenchange";
  const agora = () => (padrao ? doc.fullscreenElement : doc.webkitFullscreenElement) ?? null;

  const estaCheia = () => agora() !== null;

  return {
    estaCheia,
    async alternar() {
      try {
        if (estaCheia()) {
          if (typeof largar !== "function") return false;
          await largar.call(doc);
        } else {
          await pedir.call(elemento);
        }
        return true;
      } catch {
        // Recusa do navegador: a etiqueta do botão continua contando a verdade.
        return false;
      }
    },
    aoMudar(fn) {
      doc.addEventListener(evento, fn);
      return () => doc.removeEventListener(evento, fn);
    },
  };
}
