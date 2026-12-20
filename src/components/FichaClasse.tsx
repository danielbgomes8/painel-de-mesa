"use client";

import { useState } from "react";
import type { HabilidadeNaFicha } from "@/lib/classesSrd";
import type {
  Atributo,
  CampoModificavel,
  ClasseBase,
  ClassePersonagem,
  Modificador,
  Personagem,
  TipoConjurador,
} from "@/lib/tipos";
import { NOME_CLASSE } from "@/lib/classesNomes";
// A LISTA de subclasses entra direto (poucos KB, e o seletor tem de existir
// antes do catálogo grande chegar); o TEXTO das características vem junto com o
// catálogo baixado sob demanda. Se um dia o catálogo de subclasses crescer como
// o de habilidades, mova também pra trás do `useCatalogoClasses`.
import { subclassePorId, subclassesDaClasse } from "@/lib/subclasses";
import { useCatalogoClasses } from "@/hooks/useCatalogoClasses";
import { bonusProficiencia, espacosDeMagia, nivelTotal, PREFIXO_ESPACO_MAGIA } from "@/lib/regras";
import { CampoNumero } from "@/components/CampoNumero";
import { BotaoRemover } from "@/components/BotaoRemover";
import { SecaoRecolhivel } from "@/components/SecaoRecolhivel";
import { EtiquetaAcao } from "@/components/EtiquetaAcao";

const ATRIBUTOS: { chave: Atributo; nome: string }[] = [
  { chave: "for", nome: "Força" },
  { chave: "des", nome: "Destreza" },
  { chave: "con", nome: "Constituição" },
  { chave: "int", nome: "Inteligência" },
  { chave: "sab", nome: "Sabedoria" },
  { chave: "car", nome: "Carisma" },
];

const TIPOS_CONJURADOR: { valor: TipoConjurador; nome: string }[] = [
  { valor: "nenhum", nome: "Não conjura" },
  { valor: "terco", nome: "Terço (Cavaleiro Arcano, Trapaceiro Arcano)" },
  { valor: "meio", nome: "Meio (Paladino, Patrulheiro)" },
  { valor: "completo", nome: "Completo (Bardo, Clérigo, Druida, Feiticeiro, Mago)" },
  { valor: "pacto", nome: "Pacto de magia (Bruxo)" },
];

const CLASSES_BASE = (Object.keys(NOME_CLASSE) as ClasseBase[]).map((valor) => ({ valor, nome: NOME_CLASSE[valor] }));


/** Enquanto as habilidades de classe não chegam (baixam à parte, ver
 *  useCatalogoClasses): "carregando", ou — sem internet e sem ter baixado
 *  antes — o aviso com "tentar de novo". */
export function AvisoCatalogo({ falhou, tentarDeNovo }: { falhou: boolean; tentarDeNovo: () => void }) {
  if (!falhou) return <p className="fc-sub">Carregando as habilidades da classe…</p>;
  return (
    <p className="catcopiado falhou">
      Não deu pra carregar as habilidades da classe — sem internet?{" "}
      <button type="button" className="linkbtn" onClick={tentarDeNovo}>
        tentar de novo
      </button>
    </p>
  );
}

function sinal(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

/** Configuração de classe da ficha: classes e conjuração, espaços de magia,
 *  modificadores que ligam/desligam e as habilidades por nível. Os atributos,
 *  as resistências, as perícias e os valores calculados (PP, CD, ataque de
 *  magia) moram em FichaClassicaJogador, logo acima — que calcula como
 *  sugestão, nunca sobrescreve o cartão de combate sozinha. */
export function FichaClasse({
  personagem: p,
  editavel,
  patch,
}: {
  personagem: Personagem;
  editavel: boolean;
  patch: (mudanca: Partial<Personagem>) => void;
}) {
  // `??`: janela entre publicar este código e rodar a migration 0013/0014.
  const classes = p.classes ?? [];
  const modificadores = p.modificadores ?? [];

  const nivel = nivelTotal(classes);
  const conjuradoras = classes.filter((c) => c.conjurador !== "nenhum" && c.atributo_conjuracao);

  // O catálogo de habilidades baixa à parte (ver useCatalogoClasses); até lá, null.
  const catalogoClasses = useCatalogoClasses();
  const habilidades = catalogoClasses.catalogo?.habilidadesMulticlasse(classes) ?? null;

  function patchClasse(i: number, mudanca: Partial<ClassePersonagem>) {
    patch({
      classes: classes.map((c, idx) => {
        if (idx !== i) return c;
        const atualizada = { ...c, ...mudanca };
        if (atualizada.conjurador === "nenhum") atualizada.atributo_conjuracao = null;
        return atualizada;
      }),
    });
  }

  function adicionarClasse() {
    const nova: ClassePersonagem = { classe: "barbaro", nivel: 1, conjurador: "nenhum", atributo_conjuracao: null };
    patch({ classes: [...classes, nova] });
  }

  function removerClasse(i: number) {
    patch({ classes: classes.filter((_, idx) => idx !== i) });
  }

  function gerarEspacos() {
    if (conjuradoras.length !== 1) return;
    const conjuradora = conjuradoras[0];
    const gerados = espacosDeMagia(conjuradora.conjurador, conjuradora.nivel);
    if (gerados.length === 0) return;
    if (!confirm("Substituir os espaços de magia gerados antes (se houver) pelos calculados agora?")) return;
    const preservados = p.resources.filter((r) => !r.name.startsWith(PREFIXO_ESPACO_MAGIA));
    const novos = gerados.map((e) => ({
      name: `${PREFIXO_ESPACO_MAGIA}${e.nivel}`,
      max: e.max,
      cur: e.max,
      short_rest: conjuradora.conjurador === "pacto",
    }));
    patch({ resources: [...preservados, ...novos] });
  }

  function alternarModificador(i: number) {
    patch({ modificadores: modificadores.map((m, idx) => (idx === i ? { ...m, ativo: !m.ativo } : m)) });
  }

  function removerModificador(i: number) {
    patch({ modificadores: modificadores.filter((_, idx) => idx !== i) });
  }

  // Reaproveita um modificador já cadastrado com o mesmo nome em vez de
  // duplicar — "+ ativar agora" clicado duas vezes (ou dois aparelhos quase
  // juntos) não deve empilhar dois "Feitiçaria Inata".
  function adicionarModificador(m: Modificador) {
    const existente = modificadores.findIndex((x) => x.nome === m.nome);
    if (existente === -1) {
      patch({ modificadores: [...modificadores, m] });
      return;
    }
    patch({ modificadores: modificadores.map((x, idx) => (idx === existente ? m : x)) });
  }

  return (
    <div className="fichaclasse">
      {/* Configuração e consulta abrem recolhidas (a ficha do Tibério passava de
          6.000px com tudo aberto); "Modificadores" fica aberta porque é onde se
          liga/desliga bônus durante a luta. Sem classe cadastrada, abre: a
          ficha de cima manda cadastrar aqui. */}
      <SecaoRecolhivel abertoInicial={classes.length === 0} titulo={<h4>Classe e conjuração</h4>}>
        {classes.length > 0 && (
          <p className="fc-sub">
            Nível total {nivel} · proficiência {sinal(bonusProficiencia(nivel))}
          </p>
        )}
        <div className="fc-classes">
          {classes.length === 0 && <p className="empty-note">Nenhuma classe cadastrada.</p>}
          {classes.map((c, i) => (
            <div key={i} className="fc-classerow">
              {editavel ? (
                <>
                  <select value={c.classe} onChange={(e) => patchClasse(i, { classe: e.target.value as ClasseBase })}>
                    {CLASSES_BASE.map((cb) => (
                      <option key={cb.valor} value={cb.valor}>
                        {cb.nome}
                      </option>
                    ))}
                  </select>
                  <CampoNumero
                    className="num"
                    valor={c.nivel}
                    onCommit={(n) => patchClasse(i, { nivel: Math.min(20, Math.max(1, n)) })}
                  />
                  <select value={c.conjurador} onChange={(e) => patchClasse(i, { conjurador: e.target.value as TipoConjurador })}>
                    {TIPOS_CONJURADOR.map((t) => (
                      <option key={t.valor} value={t.valor}>
                        {t.nome}
                      </option>
                    ))}
                  </select>
                  {c.conjurador !== "nenhum" && (
                    <select
                      value={c.atributo_conjuracao ?? ""}
                      onChange={(e) => patchClasse(i, { atributo_conjuracao: (e.target.value || null) as Atributo | null })}
                    >
                      <option value="">atributo de conjuração</option>
                      {ATRIBUTOS.map((a) => (
                        <option key={a.chave} value={a.chave}>
                          {a.nome}
                        </option>
                      ))}
                    </select>
                  )}
                  {/* Desde 20/12/2026 as 12 classes base têm pelo menos a do SRD
                      2024, então o seletor aparece sempre. Subclasse que o SRD
                      não publica (Grande Antigo, Domínio da Luz…) segue
                      cadastrada à mão na ficha completa — é o que a opção vazia
                      quer dizer. A condição fica: subclasse de terceiros entra e
                      sai do catálogo, e classe sem nenhuma não pode ganhar um
                      seletor vazio. */}
                  {subclassesDaClasse(c.classe).length > 0 && (
                    <select
                      aria-label="subclasse"
                      value={c.subclasse ?? ""}
                      onChange={(e) => patchClasse(i, { subclasse: e.target.value || null })}
                    >
                      <option value="">subclasse: cadastrada à mão</option>
                      {subclassesDaClasse(c.classe).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nome}
                        </option>
                      ))}
                    </select>
                  )}
                  <BotaoRemover aria={`remover classe ${CLASSES_BASE.find((cb) => cb.valor === c.classe)?.nome}`} onConfirmar={() => removerClasse(i)} />
                </>
              ) : (
                <span>
                  {CLASSES_BASE.find((cb) => cb.valor === c.classe)?.nome} {c.nivel}
                  {subclassePorId(c.subclasse) ? ` · ${subclassePorId(c.subclasse)!.nome}` : ""}
                </span>
              )}
            </div>
          ))}
          {editavel && (
            <button type="button" className="minilink" onClick={adicionarClasse}>
              + classe
            </button>
          )}
        </div>
      </SecaoRecolhivel>

      {conjuradoras.length === 1 && editavel && (
        <SecaoRecolhivel abertoInicial={false} titulo={<h4>Espaços de magia</h4>}>
          <button type="button" className="btn" onClick={gerarEspacos}>
            gerar espaços de magia (nível {conjuradoras[0].nivel} de {CLASSES_BASE.find((cb) => cb.valor === conjuradoras[0].classe)?.nome})
          </button>
          <p className="fc-sub">Entram em Recursos, com pips clicáveis igual Fúria/Ki.</p>
        </SecaoRecolhivel>
      )}
      {conjuradoras.length > 1 && (
        <SecaoRecolhivel abertoInicial={false} titulo={<h4>Espaços de magia</h4>}>
          <p className="fc-sub">
            Mais de uma classe conjurando ao mesmo tempo ainda não calcula sozinho — cadastre os espaços à mão em Recursos, como sempre foi.
          </p>
        </SecaoRecolhivel>
      )}

      <SecaoRecolhivel
        titulo={<h4>Modificadores</h4>}
        cabecalhoExtra={<span className="fc-sub">Bônus que liga/desliga (ex.: Feitiçaria Inata)</span>}
      >
        {modificadores.length === 0 && <p className="empty-note">Nenhum cadastrado.</p>}
        <div className="fc-mods">
          {modificadores.map((m, i) => (
            <div key={i} className="fc-modrow">
              <button
                type="button"
                className={`chip flag${m.ativo ? " on" : ""}`}
                aria-pressed={m.ativo}
                disabled={!editavel}
                onClick={() => alternarModificador(i)}
              >
                {m.nome} · {NOME_CAMPO[m.campo]} {sinal(m.delta)}
              </button>
              {editavel && <BotaoRemover aria={`remover modificador ${m.nome}`} onConfirmar={() => removerModificador(i)} />}
            </div>
          ))}
        </div>
        {editavel && <FormModificador onAdicionar={adicionarModificador} />}
      </SecaoRecolhivel>

      {classes.map((c, indice) => {
        const habilidadesDaClasse = habilidades?.filter((h) => h.classeIndice === indice) ?? [];
        // A subclasse ganha bloco próprio, com a fonte escrita: o resto do
        // catálogo é SRD conferido, e a tradição da Névoa Pestilenta não é —
        // no meio do jogo tem de dar pra ver de onde a regra saiu.
        const daBase = habilidadesDaClasse.filter((h) => !h.subclasse);
        const daSubclasse = habilidadesDaClasse.filter((h) => h.subclasse);
        const subclasse = subclassePorId(c.subclasse);
        return (
          <SecaoRecolhivel abertoInicial={false} key={indice} titulo={<h4>Habilidades de {CLASSES_BASE.find((cb) => cb.valor === c.classe)?.nome}</h4>}>
            {habilidades === null ? (
              <AvisoCatalogo falhou={catalogoClasses.falhou} tentarDeNovo={catalogoClasses.tentarDeNovo} />
            ) : (
              habilidadesDaClasse.length === 0 && <p className="empty-note">Nenhuma até o nível {c.nivel}.</p>
            )}
            {daBase.map((h, i) => (
              <HabilidadeDaFicha
                key={i}
                habilidade={h}
                editavel={editavel}
                onAtivarModificador={adicionarModificador}
              />
            ))}
            {subclasse && daSubclasse.length > 0 && (
              <>
                <div className="fc-subclassehead">
                  <h5>{subclasse.nome}</h5>
                  <p className="fc-sub">
                    {subclasse.nomeOriginal} · {subclasse.fonte}
                  </p>
                </div>
                {daSubclasse.map((h, i) => (
                  <HabilidadeDaFicha
                    key={i}
                    habilidade={h}
                    editavel={editavel}
                    onAtivarModificador={adicionarModificador}
                  />
                ))}
              </>
            )}
            {subclasse && daSubclasse.length === 0 && habilidades !== null && (
              <p className="fc-sub">{subclasse.nome}: nada ainda — as características começam no nível 3.</p>
            )}
          </SecaoRecolhivel>
        );
      })}
    </div>
  );
}

/** Um bloco de característica na lista — o mesmo desenho pra classe base e pra
 *  subclasse. `nomeOriginal` só vem nas de subclasse: é o nome do livro, em
 *  inglês, pra quem for conferir a regra na fonte. */
export function HabilidadeDaFicha({
  habilidade: h,
  editavel,
  onAtivarModificador,
}: {
  habilidade: HabilidadeNaFicha;
  editavel: boolean;
  onAtivarModificador: (m: Modificador) => void;
}) {
  return (
    <div className="fc-habilidade">
      <div className="fc-itemhead">
        <span className="fc-tag">Nv. {h.nivel}</span>
        <h5>{h.nome}</h5>
        {h.nomeOriginal && <span className="fc-sub">{h.nomeOriginal}</span>}
        {/* Só aparece onde a descrição conferida declara o custo (ver classesSrd). */}
        <EtiquetaAcao acao={h.acao} />
        {editavel && h.sugestaoModificador && (
          <button
            type="button"
            className="minilink rm"
            onClick={() =>
              onAtivarModificador({
                nome: h.nome,
                campo: h.sugestaoModificador!.campo,
                delta: h.sugestaoModificador!.delta,
                ativo: true,
              })
            }
          >
            + ativar agora
          </button>
        )}
      </div>
      <p>{h.descricao}</p>
    </div>
  );
}

const NOME_CAMPO: Record<CampoModificavel, string> = {
  for: "Força",
  des: "Destreza",
  con: "Constituição",
  int: "Inteligência",
  sab: "Sabedoria",
  car: "Carisma",
  cd_magia: "CD de magia",
  ataque_magia: "Ataque de magia",
  pp: "PP",
  ca: "CA",
};

/** Formulário pra cadastrar um modificador novo — nome livre + campo que
 *  afeta + valor. Nasce desligado; o jogador liga quando a habilidade
 *  estiver ativa de verdade. */
function FormModificador({ onAdicionar }: { onAdicionar: (m: Modificador) => void }) {
  const [nome, setNome] = useState("");
  const [campo, setCampo] = useState<CampoModificavel>("cd_magia");
  const [delta, setDelta] = useState("");

  function adicionar() {
    const nomeLimpo = nome.trim();
    const d = Number.parseInt(delta, 10);
    if (!nomeLimpo || Number.isNaN(d) || d === 0) return;
    onAdicionar({ nome: nomeLimpo, campo, delta: d, ativo: false });
    setNome("");
    setDelta("");
  }

  return (
    <div className="addcombatant" style={{ marginTop: 8 }}>
      <input
        type="text"
        placeholder="nome (ex.: Feitiçaria Inata)"
        maxLength={40}
        value={nome}
        onChange={(e) => setNome(e.target.value)}
      />
      <select value={campo} onChange={(e) => setCampo(e.target.value as CampoModificavel)}>
        {Object.entries(NOME_CAMPO).map(([valor, nomeCampo]) => (
          <option key={valor} value={valor}>
            {nomeCampo}
          </option>
        ))}
      </select>
      <input
        className="num"
        type="number"
        inputMode="numeric"
        placeholder="valor (ex.: 1 ou -2)"
        value={delta}
        onChange={(e) => setDelta(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") adicionar();
        }}
      />
      <button type="button" className="btn" onClick={adicionar}>
        + modificador
      </button>
    </div>
  );
}
