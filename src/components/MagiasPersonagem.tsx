"use client";

import { useMemo, useState } from "react";
import type { AlterarListas, ClassePersonagem, MagiaPersonagem, Personagem } from "@/lib/tipos";
import { acharIgual } from "@/lib/inventario";
import { acaoDoTempoDeMagia } from "@/lib/acoes";
import { EtiquetaAcao } from "@/components/EtiquetaAcao";
import { useCatalogoMagias } from "@/hooks/useCatalogoMagias";
import type { MagiaCatalogo } from "@/lib/magiasSrd";
import {
  agruparPorNivel,
  conjurar,
  contarPreparadas,
  contarSempre,
  contarTruques,
  contarTruquesExtras,
  espacosDosRecursos,
  espacosPossiveis,
  jaTemMagia,
  limiteDePreparadas,
  limiteDeTruques,
  magiaNova,
  normalizarMagias,
  rotuloDeNivel,
} from "@/lib/magias";
import { NOME_CLASSE } from "@/lib/classesNomes";
import { faltasDeSubclasse, porMagiasDaSubclasse } from "@/lib/magiasDeSubclasse";
import { subclassePorId } from "@/lib/subclasses";
import { efeitosDeCa } from "@/lib/regras";
import { CampoTexto } from "@/components/CampoTexto";
import { CampoTextoAdiado } from "@/components/CampoTextoAdiado";
import { BotaoRemover } from "@/components/BotaoRemover";
import { SecaoRecolhivel } from "@/components/SecaoRecolhivel";

const MAX_RESULTADOS = 8;
const NAO_SALVOU = "Não salvou: confira a conexão e tente de novo.";

/** Lista de magias do personagem: preparar, conjurar (gasta o espaço de magia
 *  que já está nos Recursos e liga a concentração) e buscar no catálogo do SRD
 *  5.2. As contas moram em `lib/magias.ts`. */
export function MagiasPersonagem({
  personagem: p,
  editavel,
  patch,
  alterarListas,
  gravar,
}: {
  personagem: Personagem;
  editavel: boolean;
  patch: (mudanca: Partial<Personagem>) => void;
  /** Escrita da lista de magias com trava de versão (`alterarListasDoPersonagem` do useSala). */
  alterarListas: AlterarListas;
  /** Grava a conjuração e só depois escreve a linha no log ("Tibério conjura Bênção") e guarda
   *  pro desfazer (`gravarMagiaComLog`). `false` = o banco não aceitou. */
  gravar: (mudanca: Partial<Personagem>, linha: string | null, rotulo: string) => Promise<boolean>;
}) {
  const magias = normalizarMagias(p.magias);
  const grupos = useMemo(() => agruparPorNivel(magias), [magias]);
  const espacos = espacosDosRecursos(p.resources);
  const [aberta, setAberta] = useState<number | null>(null);
  const [conjurando, setConjurando] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  /** Confirmação do que acabou de acontecer ("Escudo da Fé conjurada...") — fica até o próximo toque. */
  const [feito, setFeito] = useState<string | null>(null);
  /** Uma gravação por vez: toque duplo em "conjurar" gastava dois espaços. */
  const [ocupado, setOcupado] = useState(false);
  const { efeitos } = efeitosDeCa(p);
  const modificadores = p.modificadores ?? [];
  const [adicionando, setAdicionando] = useState(false);
  const preparadas = contarPreparadas(magias);
  const sempre = contarSempre(magias);
  const limite = limiteDePreparadas(Array.isArray(p.classes) ? p.classes : []);
  const acima = limite !== null && preparadas > limite.total;
  const truques = contarTruques(magias);
  const truquesExtras = contarTruquesExtras(magias);
  const limiteTruques = limiteDeTruques(Array.isArray(p.classes) ? p.classes : []);
  const truquesAcima = limiteTruques !== null && truques > limiteTruques.total;
  const detalheTruques = limiteTruques
    ? `Limite pelas tabelas de classe do SRD: ${limiteTruques.porClasse.map((c) => `${NOME_CLASSE[c.classe]} ${c.nivel} = ${c.limite}`).join(" + ")}. Truque marcado como extra (espécie, talento, subclasse) não conta.`
    : undefined;
  const detalheLimite = limite
    ? `Limite pelas tabelas de classe do SRD: ${limite.porClasse.map((c) => `${NOME_CLASSE[c.classe]} ${c.nivel} = ${c.limite}`).join(" + ")}. Magia marcada como sempre preparada (subclasse, juramento, espécie) não conta.`
    : undefined;

  /** Preparar passando do limite é permitido (pode haver magia sempre preparada que ainda
   *  não foi marcada), mas avisa; despreparar limpa o aviso. */
  function alternarPreparada(i: number) {
    const virar = !magias[i].preparada;
    alterar(i, { preparada: virar });
    if (virar && limite && preparadas + 1 > limite.total) {
      setAviso(
        `Isso passa do limite: ${preparadas + 1} preparadas pra ${limite.total} permitidas. Se for sempre preparada (subclasse, juramento), abra a magia e marque “sempre preparada”.`,
      );
    } else {
      setAviso(null);
    }
  }

  /** Grava uma mudança da lista em cima da ficha de AGORA (outro aparelho pode ter mexido). */
  async function gravarLista(fazer: Parameters<AlterarListas>[0]) {
    const r = await alterarListas(fazer);
    if (r === "mudou") setAviso("Essa magia mudou em outro aparelho enquanto você mexia. Olhe de novo e tente outra vez.");
  }

  /** Muda a magia `i` (a que está na tela), achando-a de novo na lista atual pelo conteúdo. */
  function sobreMagia(i: number, fazer: (lista: MagiaPersonagem[], k: number) => MagiaPersonagem[]) {
    const vista = magias[i];
    return gravarLista((f) => {
      const lista = normalizarMagias(f.magias);
      const k = acharIgual(lista, vista);
      return k === -1 ? null : { magias: fazer(lista, k) };
    });
  }

  function alterar(i: number, mudanca: Partial<MagiaPersonagem>) {
    void sobreMagia(i, (lista, k) => lista.map((m, idx) => (idx === k ? { ...m, ...mudanca } : m)));
  }

  async function gravarUmaVez(mudanca: Partial<Personagem>, linha: string | null, rotulo: string): Promise<boolean> {
    setOcupado(true);
    try {
      return await gravar(mudanca, linha, rotulo);
    } finally {
      setOcupado(false);
    }
  }

  async function conjurarMagia(i: number, opcoes: { nivelDoEspaco?: number; comoRitual?: boolean }) {
    const magia = magias[i];
    const r = conjurar(
      { resources: p.resources, concentration: p.concentration, concentration_on: p.concentration_on, modificadores },
      magia,
      opcoes,
    );
    if (!r) {
      setAviso(`Sem espaço de magia pra ${magia.nome}.`);
      return;
    }
    const linha = `${p.name} conjura ${r.resumo}${r.largouConcentracao ? ` (larga a concentração em ${r.largouConcentracao})` : ""}`;
    if (!(await gravarUmaVez(r.mudanca, linha, linha))) {
      setAviso(NAO_SALVOU);
      return;
    }
    setAviso(r.largouConcentracao ? `Você largou a concentração em ${r.largouConcentracao}.` : null);
    const gasto = magia.nivel > 0 && !opcoes.comoRitual ? espacos.find((e) => e.nivel === (opcoes.nivelDoEspaco ?? magia.nivel)) : undefined;
    setFeito(`Conjurou ${r.resumo}${gasto ? ` · espaço de ${gasto.nivel}º: ${Math.max(0, gasto.cur - 1)} restante${gasto.cur - 1 === 1 ? "" : "s"}` : ""}.`);
    setConjurando(null);
  }

  /** Encerra um efeito ativo (e, se for de concentração, a própria concentração). */
  async function encerrarEfeito(nome: string, deConcentracao: boolean) {
    const mudanca: Partial<Personagem> = {
      modificadores: modificadores.map((m) => (m.campo === "ca" && m.nome === nome ? { ...m, ativo: false } : m)),
    };
    if (deConcentracao) Object.assign(mudanca, { concentration: false, concentration_on: "" });
    setAviso(null);
    setFeito(null);
    if (await gravarUmaVez(mudanca, null, `${nome} encerrada`)) setFeito(`${nome} encerrada.`);
    else setAviso(NAO_SALVOU);
  }

  /** Largar a concentração desliga os efeitos que dependiam dela. */
  function largarConcentracao() {
    patch({
      concentration: false,
      concentration_on: "",
      modificadores: modificadores.map((m) => (m.concentracao ? { ...m, ativo: false } : m)),
    });
    setFeito(null);
  }

  function aoToqueConjurar(i: number) {
    const magia = magias[i];
    setAviso(null);
    setFeito(null);
    // Truque: direto. Magia com um jeito só de conjurar: direto também.
    if (magia.nivel === 0) return conjurarMagia(i, {});
    const possiveis = espacosPossiveis(p.resources, magia.nivel);
    if (possiveis.length === 0 && !magia.ritual) {
      setAviso(`Sem espaço de magia disponível pra ${magia.nome}.`);
      return;
    }
    if (possiveis.length === 1 && !magia.ritual) return conjurarMagia(i, { nivelDoEspaco: possiveis[0].nivel });
    setConjurando(conjurando === i ? null : i);
  }

  return (
    <SecaoRecolhivel
      abertoInicial={false}
      titulo={<h4>Magias</h4>}
      cabecalhoExtra={
        // Os espaços ficam no cabeçalho pra aparecer mesmo com a seção fechada.
        <span className="mg-estado mg-cabeca">
          {espacos.map((e) => (
            <span key={e.nivel} className="mg-espaco" data-vazio={e.cur === 0 || undefined}>
              {e.nivel}º <b>{e.cur}</b>/{e.max}
            </span>
          ))}
          {p.concentration && <span title={`Concentrando${p.concentration_on ? ` em ${p.concentration_on}` : ""}`}>🧠</span>}
        </span>
      }
    >
      <div className="mg">
        <div className="mg-estado">
          {espacos.length === 0 && (
            <span className="empty-note">
              Sem espaços de magia — gere em “Classe e conjuração” ou cadastre em Recursos.
            </span>
          )}
          {truques + truquesExtras > 0 && (
            <span className="mg-contagem mg-truques" data-acima={truquesAcima || undefined} title={detalheTruques}>
              {limiteTruques ? `${truques}/${limiteTruques.total}` : truques} truques{truquesExtras > 0 ? ` · +${truquesExtras} extra` : ""}
            </span>
          )}
          <span className="mg-contagem" data-acima={acima || undefined} title={detalheLimite}>
            {limite ? `${preparadas}/${limite.total}` : preparadas} preparadas{sempre > 0 ? ` · +${sempre} sempre` : ""}
          </span>
        </div>

        {p.concentration && (
          <p className="mg-conc">
            🧠 Concentrando{p.concentration_on ? ` em ${p.concentration_on}` : ""}
            {editavel && (
              <button
                type="button"
                className="minilink"
                onClick={largarConcentracao}
              >
                largar
              </button>
            )}
          </p>
        )}
        {efeitos.length > 0 && (
          <div className="mg-efeitos" aria-label="Efeitos ativos">
            {efeitos.map((m) => (
              <span key={m.nome} className="mg-efeito">
                ✨ <b>{m.nome}</b> · CA {m.delta > 0 ? "+" : ""}
                {m.delta}
                {m.concentracao ? " · concentração" : ""}
                {editavel && (
                  <button type="button" className="minilink" disabled={ocupado} onClick={() => encerrarEfeito(m.nome, m.concentracao === true)}>
                    encerrar
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
        {feito && (
          <p className="mg-feito" role="status" aria-live="polite">
            ✓ {feito}
          </p>
        )}
        {aviso && (
          <p className="inv-alerta" role="status" aria-live="polite">
            {aviso}
          </p>
        )}

        {magias.length === 0 && !adicionando && (
          <p className="empty-note">{editavel ? "Nenhuma magia ainda." : "Nenhuma magia cadastrada."}</p>
        )}

        {grupos.map((g) => (
          <div key={g.nivel} className="mg-grupo">
            <span className="sectitle">{rotuloDeNivel(g.nivel)}</span>
            <ul className="mg-lista">
              {g.magias.map(({ magia, indice }) => {
                const detalhe = aberta === indice;
                const pronta = magia.nivel === 0 || magia.preparada || magia.sempre;
                return (
                  <li key={indice} className="mg-item" data-pronta={pronta || undefined}>
                    <div className="mg-linha">
                      <button
                        type="button"
                        className="mg-nome"
                        aria-expanded={detalhe}
                        onClick={() => setAberta(detalhe ? null : indice)}
                      >
                        {magia.nome || "(sem nome)"}
                        {/* Sai do `tempo` que a magia já guarda: nada a cadastrar. Some
                         *  quando o tempo não cabe num turno ("10 minutos"). */}
                        <EtiquetaAcao acao={acaoDoTempoDeMagia(magia.tempo)} />
                        {magia.concentracao && <span className="fc-tag" title="Concentração">C</span>}
                        {magia.ritual && <span className="fc-tag" title="Ritual">R</span>}
                      </button>
                      {magia.nivel > 0 && (
                        <button
                          type="button"
                          className="chip alvo"
                          aria-pressed={magia.preparada}
                          disabled={!editavel || magia.sempre}
                          title={magia.sempre ? "Sempre preparada: não conta no limite. Desmarque nos detalhes da magia." : undefined}
                          onClick={() => alternarPreparada(indice)}
                        >
                          {magia.sempre ? "sempre" : magia.preparada ? "✓ preparada" : "preparar"}
                        </button>
                      )}
                      {editavel && (
                        <button type="button" className="btn mg-conjurar" disabled={ocupado} onClick={() => aoToqueConjurar(indice)}>
                          conjurar
                        </button>
                      )}
                    </div>

                    {conjurando === indice && (
                      <div className="mg-escolha" role="group" aria-label={`Como conjurar ${magia.nome}`}>
                        <span>usar espaço de:</span>
                        {espacosPossiveis(p.resources, magia.nivel).map((e) => (
                          <button
                            key={e.nivel}
                            type="button"
                            className="chip alvo"
                            disabled={ocupado}
                            onClick={() => conjurarMagia(indice, { nivelDoEspaco: e.nivel })}
                          >
                            {e.nivel}º ({e.cur})
                          </button>
                        ))}
                        {magia.ritual && (
                          <button type="button" className="chip alvo" disabled={ocupado} onClick={() => conjurarMagia(indice, { comoRitual: true })}>
                            ritual (sem espaço)
                          </button>
                        )}
                      </div>
                    )}

                    {detalhe && (
                      <div className="mg-detalhe">
                        <p className="mg-dados">
                          {[magia.escola, magia.tempo, magia.alcance, magia.duracao].filter(Boolean).join(" · ")}
                        </p>
                        {magia.componentes && <p className="mg-dados">Componentes: {magia.componentes}</p>}
                        {editavel ? (
                          <>
                            <CampoTexto
                              valor={magia.nome}
                              maxLength={80}
                              placeholder="nome"
                              onCommit={(t) => alterar(indice, { nome: t })}
                            />
                            {magia.nivel === 0 && (
                              <label className="inv-mag">
                                <input
                                  type="checkbox"
                                  checked={magia.sempre}
                                  onChange={(e) => alterar(indice, { sempre: e.target.checked })}
                                />{" "}
                                truque extra (espécie, talento, subclasse): não conta no limite
                              </label>
                            )}
                            {magia.nivel > 0 && (
                              <label className="inv-mag">
                                <input
                                  type="checkbox"
                                  checked={magia.sempre}
                                  onChange={(e) =>
                                    alterar(indice, e.target.checked ? { sempre: true, preparada: true } : { sempre: false })
                                  }
                                />{" "}
                                sempre preparada (subclasse, juramento, espécie)
                              </label>
                            )}
                            <label className="inv-mag">
                              <input
                                type="checkbox"
                                checked={magia.concentracao}
                                onChange={(e) => alterar(indice, { concentracao: e.target.checked })}
                              />{" "}
                              exige concentração
                            </label>
                            <label className="inv-mag">
                              <input
                                type="checkbox"
                                checked={magia.ritual}
                                onChange={(e) => alterar(indice, { ritual: e.target.checked })}
                              />{" "}
                              pode ser ritual
                            </label>
                            <CampoTextoAdiado
                              valor={magia.descricao}
                              maxLength={4000}
                              atrasoMs={700}
                              placeholder="texto da magia"
                              onSalvar={(t) => alterar(indice, { descricao: t })}
                            />
                            <BotaoRemover
                              aria={`remover ${magia.nome || "magia"}`}
                              confirmar={`Tirar "${magia.nome || "magia"}" da lista?`}
                              onConfirmar={() => {
                                setAberta(null);
                                void sobreMagia(indice, (lista, k) => lista.filter((_, idx) => idx !== k));
                              }}
                              className="removechar"
                            >
                              remover magia
                            </BotaoRemover>
                          </>
                        ) : (
                          magia.descricao &&
                          magia.descricao.split(/\n{2,}/).map((t, k) => (
                            <p key={k} className="mg-texto">
                              {t}
                            </p>
                          ))
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {editavel &&
          (adicionando ? (
            <AdicionarMagia
              magias={magias}
              classes={Array.isArray(p.classes) ? p.classes : []}
              aoAdicionar={(m) => void gravarLista((f) => ({ magias: [...normalizarMagias(f.magias), m] }))}
              aoTransformar={(fazer) => void gravarLista((f) => ({ magias: fazer(normalizarMagias(f.magias)) }))}
              aoFechar={() => setAdicionando(false)}
            />
          ) : (
            <button type="button" className="btn" onClick={() => setAdicionando(true)}>
              + magia
            </button>
          ))}
      </div>
    </SecaoRecolhivel>
  );
}

/** Busca no catálogo do SRD (some por padrão e aparece ao digitar — ver a nota
 *  do AGENTS.md sobre listas no celular) ou cadastro à mão. */
function AdicionarMagia({
  magias,
  classes,
  aoAdicionar,
  aoTransformar,
  aoFechar,
}: {
  magias: MagiaPersonagem[];
  /** Pra saber o que a subclasse de cada classe concede, e em que nível. */
  classes: ClassePersonagem[];
  aoAdicionar: (m: MagiaPersonagem) => void;
  /** Muda a lista inteira de uma vez, sobre a versão FRESCA do banco — é assim
   *  que as magias da subclasse entram sem atropelar o que outro aparelho
   *  gravou nesse meio-tempo (ver "Corrida de escrita" em `fichas.md`). */
  aoTransformar: (fazer: (lista: MagiaPersonagem[]) => MagiaPersonagem[]) => void;
  aoFechar: () => void;
}) {
  const { catalogo, falhou, tentarDeNovo } = useCatalogoMagias(true);
  const [texto, setTexto] = useState("");
  const [nivel, setNivel] = useState<number | null>(null);
  const [classe, setClasse] = useState<string | null>(null);
  const [verTodos, setVerTodos] = useState(false);
  const [nomeManual, setNomeManual] = useState("");
  const [nivelManual, setNivelManual] = useState(1);
  const [recemAdicionada, setRecemAdicionada] = useState<string | null>(null);

  const buscando = texto.trim() !== "" || nivel !== null || classe !== null;
  const resultados = useMemo(
    () => (catalogo && buscando ? catalogo.buscarMagias({ texto, nivel, classe }, 60) : []),
    [catalogo, buscando, texto, nivel, classe],
  );
  const visiveis = verTodos ? resultados : resultados.slice(0, MAX_RESULTADOS);

  function adicionarDoCatalogo(m: MagiaCatalogo) {
    if (!catalogo) return;
    aoAdicionar(catalogo.magiaDoCatalogo(m));
    setRecemAdicionada(`${m.nome} entrou na lista.`);
  }

  /** O que a subclasse concede e ainda não está na lista. Só dá pra calcular
   *  com o catálogo na mão (o nome na tela é o dele), por isso mora aqui dentro
   *  e não no cabeçalho da seção: o catálogo pesa ~340 KB e só baixa quando
   *  este painel abre — ver `useCatalogoMagias`. */
  const faltas = useMemo(
    () => (catalogo ? faltasDeSubclasse(magias, classes, catalogo) : []),
    [catalogo, magias, classes],
  );

  /** Põe as magias de UMA subclasse — não as de todas. Num multiclasse com duas
   *  pendências, cada botão resolve a sua, que é o que o texto dele promete. */
  function porDaSubclasse(id: string) {
    const quais = faltas.find((f) => f.subclasse === id);
    if (!catalogo || !quais) return;
    aoTransformar((lista) => porMagiasDaSubclasse(lista, id, quais.nivel, catalogo));
    const nomes = quais.faltam.map((m) => m.nome);
    setRecemAdicionada(
      nomes.length === 1
        ? `${nomes[0]} entrou na lista, sempre preparada.`
        : `${nomes.join(", ")} entraram na lista, sempre preparadas.`,
    );
  }

  function adicionarManual() {
    const n = nomeManual.trim();
    if (!n) return;
    aoAdicionar(magiaNova(n, nivelManual));
    setRecemAdicionada(`${n} entrou na lista.`);
    setNomeManual("");
  }

  return (
    <div className="mg-adicionar">
      {faltas.map((f) => {
        const sub = subclassePorId(f.subclasse);
        return (
          <div key={f.subclasse} className="mg-subclasse">
            <p className="mg-subclasse-txt">
              <strong>{sub ? sub.nome : "A sua subclasse"}</strong> deixa{" "}
              {f.faltam.length === 1 ? "1 magia" : `${f.faltam.length} magias`} sempre preparada
              {f.faltam.length === 1 ? "" : "s"}, que não conta
              {f.faltam.length === 1 ? "" : "m"} no seu limite: {f.faltam.map((m) => m.nome).join(", ")}.
            </p>
            <button type="button" className="btn" onClick={() => porDaSubclasse(f.subclasse)}>
              + pôr {f.faltam.length === 1 ? "essa magia" : "essas magias"} na lista
            </button>
          </div>
        );
      })}
      <div className="mg-busca">
        <input
          type="search"
          placeholder="buscar magia (português ou inglês)"
          aria-label="buscar magia no catálogo"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setVerTodos(false);
          }}
        />
        <select
          aria-label="filtrar por nível"
          value={nivel ?? ""}
          onChange={(e) => setNivel(e.target.value === "" ? null : Number(e.target.value))}
        >
          <option value="">todo nível</option>
          {Array.from({ length: 10 }, (_, n) => (
            <option key={n} value={n}>
              {rotuloDeNivel(n)}
            </option>
          ))}
        </select>
        <select aria-label="filtrar por classe" value={classe ?? ""} onChange={(e) => setClasse(e.target.value || null)}>
          <option value="">toda classe</option>
          {(catalogo?.CLASSES_CONJURADORAS ?? []).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {falhou && (
        <p className="inv-alerta">
          Não consegui baixar o catálogo. <button type="button" className="minilink" onClick={tentarDeNovo}>tentar de novo</button>
        </p>
      )}
      {!catalogo && !falhou && <p className="empty-note">Baixando o catálogo…</p>}
      {catalogo && !buscando && <p className="empty-note">Digite um nome ou escolha nível/classe pra ver as magias do SRD.</p>}
      {catalogo && buscando && resultados.length === 0 && <p className="empty-note">Nenhuma magia encontrada.</p>}

      <ul className="mg-resultados">
        {visiveis.map((m) => {
          const ja = jaTemMagia(magias, m.nome);
          return (
            <li key={m.en} className="mg-resultado">
              <div>
                <b>{m.nome}</b>
                {m.nome !== m.en && <span className="mg-en"> {m.en}</span>}
                <div className="mg-dados">
                  {rotuloDeNivel(m.nivel)} · {m.escola} · {m.tempo}
                  {m.concentracao ? " · C" : ""}
                  {m.ritual ? " · R" : ""}
                </div>
              </div>
              <button type="button" className="btn" disabled={ja} onClick={() => adicionarDoCatalogo(m)}>
                {ja ? "já tem" : "+ adicionar"}
              </button>
            </li>
          );
        })}
      </ul>
      {!verTodos && resultados.length > MAX_RESULTADOS && (
        <button type="button" className="minilink" onClick={() => setVerTodos(true)}>
          ver as {resultados.length} encontradas
        </button>
      )}
      {recemAdicionada && (
        <p className="empty-note" role="status" aria-live="polite">
          {recemAdicionada}
        </p>
      )}

      <div className="addcombatant">
        <input
          type="text"
          placeholder="ou cadastre à mão: nome da magia"
          aria-label="nome da magia a cadastrar à mão"
          maxLength={80}
          value={nomeManual}
          onChange={(e) => setNomeManual(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && adicionarManual()}
        />
        <select aria-label="nível da magia" value={nivelManual} onChange={(e) => setNivelManual(Number(e.target.value))}>
          {Array.from({ length: 10 }, (_, n) => (
            <option key={n} value={n}>
              {rotuloDeNivel(n)}
            </option>
          ))}
        </select>
        <button type="button" className="btn" onClick={adicionarManual}>
          + cadastrar
        </button>
      </div>
      <button type="button" className="minilink" onClick={aoFechar}>
        fechar busca
      </button>
    </div>
  );
}
