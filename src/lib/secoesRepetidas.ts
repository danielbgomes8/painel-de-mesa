/**
 * Seção escrita à mão que o app passou a montar sozinho.
 *
 * A ficha completa (migration 0012) é de propósito um caderno livre: o jogador
 * cria a seção que quiser, com o título que quiser. Só que o app foi ganhando
 * partes calculadas com os MESMOS títulos — "Habilidades de Paladino" (do
 * catálogo de classe), "Magias" (a lista de magias, migration 0026),
 * "Inventário e moedas". Quem cadastrou a seção à mão ANTES disso ficou com a
 * mesma coisa duas vezes na ficha, uma embaixo da outra: na do Daniel Gracewick
 * são duas "Habilidades de Paladino" e duas "Magias", e isso vale pros seis
 * personagens da mesa da Forgotten Realms.
 *
 * **Isto só AVISA — não apaga nada, nem esconde nada.** Uma seção de mesmo nome
 * costuma ter conteúdo que o app não monta: a "Magias" do Gracewick tem as
 * notas táticas dele ("com uma Bárbara e um Monge no grupo, Bless é a de maior
 * proveito"), e a "Habilidades de Bruxo" do Umberto tem o Pacto do Vestígio,
 * que é Unearthed Arcana e nunca vai sair de catálogo nenhum. Quem decide o que
 * fica é o dono da ficha, no botão de remover que o modo edição já tem.
 */
import { NOME_CLASSE } from "./classesNomes";
import type { ClasseBase } from "./tipos";

/** Onde, na própria ficha, está a versão que o app monta. `onde` já vem com a
 *  preposição ("no catálogo…", "na lista…"), porque o aviso encaixa a frase
 *  direto: escrever "em {onde}" dava "em o catálogo da classe". */
export type ParteDoApp = { titulo: string; onde: string };

function chave(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * As partes que o app monta sozinho na ficha deste personagem, com o título que
 * cada uma mostra na tela. Tem de andar junto com os títulos de verdade dos
 * componentes (`FichaClasse`, `MagiasPersonagem`, `InventarioPersonagem`) —
 * há teste que confere que esta lista não inventa nome.
 */
export function partesQueOAppMonta(classes: { classe: ClasseBase }[]): ParteDoApp[] {
  const partes: ParteDoApp[] = [
    { titulo: "Magias", onde: "na lista de magias da ficha" },
    { titulo: "Inventário e moedas", onde: "no inventário da ficha" },
    { titulo: "Classe e conjuração", onde: "em “Classe e conjuração”" },
    { titulo: "Espaços de magia", onde: "em “Classe e conjuração”" },
    { titulo: "Modificadores", onde: "em “Classe e conjuração”" },
  ];
  for (const c of classes) {
    const nome = NOME_CLASSE[c.classe];
    if (!nome) continue;
    const titulo = `Habilidades de ${nome}`;
    if (!partes.some((x) => chave(x.titulo) === chave(titulo))) {
      partes.push({ titulo, onde: "no catálogo da classe, logo acima" });
    }
  }
  return partes;
}

/** A parte do app que tem o mesmo nome desta seção escrita à mão, se houver.
 *  Acento e caixa não contam ("MAGIAS" e "Magias" são a mesma coisa). */
export function parteDoAppComMesmoNome(titulo: string, partes: ParteDoApp[]): ParteDoApp | undefined {
  const k = chave(titulo);
  if (!k) return undefined;
  return partes.find((p) => chave(p.titulo) === k);
}
