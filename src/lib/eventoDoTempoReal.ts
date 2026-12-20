/** O que fazer com a linha que chega pelo tempo real.
 *
 *  **O Postgres não manda coluna grande que o UPDATE não mudou.** Um valor
 *  que não cabe confortavelmente na linha (jsonb ou texto de uns 2 KB pra
 *  cima) é guardado fora dela, numa área à parte que o Postgres chama de
 *  TOAST. Quando um UPDATE não encosta nessa coluna, a replicação — de onde
 *  o Supabase tira os eventos de tempo real — economiza e **não repete o
 *  valor**: o evento chega sem a coluna, não com ela vazia.
 *
 *  Quem recebe não pode, então, trocar a linha da tela pela que chegou: as
 *  colunas que faltam sumiriam da tela até a pessoa recarregar a página.
 *  Medido em 20/12/2026, na ficha do Thorgrim (sala forgotten-realms): um
 *  UPDATE só de `classes` — escolher a subclasse no seletor — chegou nos
 *  outros aparelhos **sem `ficha_secoes`** (5,3 KB) e **sem `magias`**
 *  (1,9 KB), e na tela a ficha completa inteira virava "Nada cadastrado
 *  ainda — toque em 'editar ficha' pra começar" e a lista de magias ficava
 *  vazia. Nada se perdia no banco; era só a tela, mas é um susto e tanto
 *  pra quem está jogando. O mesmo acontecia a cada dano que o Mestre
 *  aplicasse: qualquer UPDATE numa ficha apagava as duas colunas grandes da
 *  tela de todo mundo, menos da de quem escreveu (essa ignora o próprio eco).
 *
 *  A saída é juntar, não trocar: **coluna que não veio é coluna que não
 *  mudou**, então o que a tela já tem continua valendo. Quando a coluna
 *  muda de verdade — inclusive pra vazia ou nula — ela VEM no evento, e aí
 *  o valor novo entra por cima, como antes.
 *
 *  Só vale pra UPDATE de linha que a tela já tem. Linha nova (INSERT) chega
 *  completa e não tem com o que ser juntada.
 *
 *  Por que não `replica identity full`: aquilo muda o que vem em `old`, não
 *  em `new` — não traz de volta a coluna TOAST que o UPDATE não mexeu. A
 *  tabela `cena_nevoa` usa `full` (migration 0018) por outro motivo, pra
 *  poder apagar a pincelada certa, e não sofre disto porque só recebe
 *  insert e delete, nunca update.
 *
 *  Medido junto, pra não corrigir no escuro: das 28 tabelas que o app
 *  escuta, só `characters` tem coluna grande que UPDATE parcial alcança.
 *  `cena_nevoa.dados` chega a 6,9 KB mas só nasce e morre; nenhuma outra
 *  passa de 1,5 KB nas duas salas reais. */
export function linhaCompleta<T extends object>(local: T | undefined, chegou: T): T {
  if (!local) return chegou;
  return { ...local, ...chegou };
}
