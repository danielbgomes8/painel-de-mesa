# Fichas, classes e progressão

> Parte do `AGENTS.md` (dividido em 09/10/2026; o texto é o mesmo de antes, só mudou de lugar). **Leia quando:** Antes de mexer em ficha de personagem, em `atualizarPersonagem`/`alterarListasDoPersonagem` ou em qualquer coluna que viaja inteira.

- **Ficha clássica do jogador** (`FichaClassicaJogador.tsx`, 01/10/2026, sem
  migration). **Quem joga abre a própria ficha já na folha; o resumo de
  combate completo é só do Mestre** (combinado com o Daniel; a primeira versão
  deixou a folha atrás de "+ ver ficha completa" pra todo mundo e ele
  cobrou). `FichaPersonagem` tem `modoJogador = !souMestre && !p.is_npc`: o
  jogador vê PV (−/+, máx/atual/temp), os testes de morte **no topo quando
  está a 0 PV**, inspiração/concentração, CA/iniciativa/deslocamento/PP/CD
  editáveis, **a folha** (`modo="jogador"`: não repete CA/iniciativa/
  deslocamento, e chama o cartão de "resumo", que é o que o Mestre vê), ataques
  e descansos, exaustão/dados de vida/condições, recursos, munição,
  vantagens, notas, "Classe e conjuração" e as seções da ficha completa — sem
  botão pra abrir; a linha editável de "Bônus de resistência" some (os blocos
  da folha cobrem). O Mestre vê o cartão resumido de sempre, com o "+ ver ficha
  completa" (que abre a mesma folha). A 375px o cartão do jogador tem ~3.600px
  numa ficha enxuta e **5.030px na do Tibério** (o do Mestre, ~1.800px): é uma
  ficha inteira, as seções recolhem. Medido em 01/10/2026: com as quatro seções
  de `FichaClasse` abertas o Tibério dava 6.170px (só "Classe e conjuração" tinha
  1.572px), e a ficha completa, recolhida, ficava empurrada lá pra baixo. Hoje
  "Classe e conjuração", "Espaços de magia" (é só o botão de gerar) e "Habilidades
  de <classe>" abrem **recolhidas**; "Modificadores" abre aberta porque é onde se
  liga/desliga bônus durante a luta; e "Classe e conjuração" abre aberta quando o
  personagem não tem classe (a folha manda cadastrar ali). Seção nova de
  configuração nasce recolhida. **O arranjo
  da folha é o da folha de papel** (o Daniel pediu o arranjo, não o visual de
  papel: a paleta é a do app): faixa de identidade ("Classe · Nível ·
  Proficiência"), card recolhido "Próximo nível · Paladino 2" (o que a classe
  ganha, `habilidadesDoNivel`, e o PV ao subir, `pvAoSubir`: valor fixo do dado
  + CON, só com uma classe) — desde 02/10/2026 com o botão que SOBE o nível (ver "Subir de nível"), tiles (CA, iniciativa e deslocamento só leitura —
  edita-se no cartão —, percepção passiva, CD e ataque de magia) e **seis blocos
  de atributo**: caixa à esquerda (sigla, modificador grande, valor editável) e,
  à direita, a resistência e as perícias DAQUELE atributo (o agrupamento sai de
  `PERICIAS[].atributo`, não de memória), com bolinha de proficiência e ×2 pra
  especialista. A 375px os blocos empilham (1.180px, tudo à vista); a partir de
  560px viram duas colunas empacotadas (`column-count`, sem esticar um bloco até
  a altura do vizinho). **As contas são todas de `regras.ts`**
  (`bonusResistencia`, `bonusPericia`, `cdMagia`...) — nada reimplementado.
  **Calcular continua sendo sugestão**: o cartão de combate manda (item mágico
  soma por cima da fórmula), então cada diferença aparece como "cartão +0 ·
  usar", e há um "usar todos os calculados" que grava só as colunas que
  mudaram. O que era do `FichaClasse` (grade de atributos, resistências,
  perícias, PP/CD) saiu de lá; ficou "Classe e conjuração", espaços de magia,
  modificadores e habilidades por nível. `FichaPersonagem` (o cartão de
  combate) não mudou. Dado conferido: Paladino de FOR 20/CON 14/CAR 14 dá CD
  12, ataque +4, Atletismo +7 — os números da ficha real do Daniel Gracewick.
  A primeira versão (discos + listas separadas, perícias recolhida) foi
  publicada e o Daniel disse que não era a folha de papel: lição, **mostrar o
  arranjo antes de portar pro app**.
- **Ficha completa** (`ficha_secoes`/`ficha_epiteto`, migration `0012`,
  componente `FichaCompleta.tsx`): seções genéricas (texto ou lista de
  título+tag+descrição) dentro da mesma linha do personagem — história,
  características, magias, itens mágicos, trejeitos... Sem regra de D&D
  embutida, igual `Recurso`/`ItemEquip`. Fica atrás de "+ ver ficha completa"
  na aba Fichas, só pra jogador.
- **Ficha de classe calculada** (`nivel`/`atributos`/`proficiencias`/
  `conjurador`/`atributo_conjuracao`/`classe_base`/`modificadores`, migration
  `0013`, componente `FichaClasse.tsx`, no mesmo toggle "+ ver ficha
  completa"): calcula resistência/perícia/CD de magia/percepção passiva a
  partir de atributo + nível + proficiência (fórmulas em `regras.ts`,
  conferidas contra `api.open5e.com/v2/classes` — mesma disciplina do
  catálogo de monstros). **Não sobrescreve os campos manuais sozinha** — só
  mostra "calculado: X" com um botão "usar"; quem decide se aceita é o
  jogador, porque item mágico e feito somam por cima da fórmula. "Gerar
  espaços de magia" preenche `resources` com pips clicáveis (reaproveita
  `TrilhaDeUsos`), igual Fúria/Ki. `Modificadores` é a peça pra bônus que
  liga/desliga (ex.: Feitiçaria Inata do Feiticeiro, CD +1 por 1 minuto) —
  cadastro livre, sem regra de classe embutida. O catálogo de habilidades por
  nível (`classesSrd.ts`, `habilidadesAte()`) só cobre a classe **base**, sem
  subclasse — as 12 classes do SRD 2024 já estão todas populadas. **Pegadinha
  já achada aqui**: a `open5e` erra o nível de algumas habilidades (viu isso
  no Monge — "Deflect Attacks" veio sem nível, "Stunning Strike" veio em dois
  níveis diferentes — e no Bardo, "Bard Subclass" veio sem nível);
  quando o nível não fechar sozinho, cruzar com uma segunda fonte
  (aidedd.org, Roll20 Compendium) antes de confiar.
- **Subclasse** (`src/lib/subclasses.ts` + seletor no `FichaClasse`,
  19/12/2026, **sem migration**): a coluna `classes` é `jsonb` (migration
  `0014`) e ganhou o campo `subclasse` (o `id` da subclasse), que ficha antiga
  simplesmente não tem. Só as subclasses que o app traz aparecem no seletor —
  hoje **uma**, a que o Daniel pediu pra mesa: **Guerreiro da Névoa Pestilenta**
  (Monge). Classe sem subclasse cadastrada nem mostra o seletor, e tudo o mais
  continua como era: quem joga Feiticeiro Dracônico segue cadastrando à mão na
  ficha completa. `habilidadesAte()` não mudou; quem junta as duas listas são
  `habilidadesMulticlasse()` e `habilidadesDoNivel()` (ganhou um 3º parâmetro
  opcional), então o "Próximo nível" e o "Subir de nível" já anotam a
  característica de subclasse na ficha sem caso especial.
  **Por que arquivo separado e não dentro do `classesSrd.ts`**: aquele catálogo
  inteiro é SRD 2024 conferível na `open5e`, e a Névoa Pestilenta é de
  terceiros (**The Crooked Moon**, da Legends of Avantris, vendido no D&D
  Beyond). Cada subclasse carrega `fonte` e `nomeOriginal`, e a ficha escreve
  os dois num cabeçalho antes do bloco (`.fc-subclassehead`) — no meio do jogo
  tem de dar pra ver que aquilo não é regra oficial. **Três características
  estão com regra incompleta de propósito** (CD da Praga Miasmática, duração do
  Turíbulo, dano da Epidemia): o texto oficial está no livro pago e as fontes
  públicas que dava pra ler — guias de fãs — não fecham esses números, então a
  descrição manda "confira no livro" em vez de chutar. Há teste em
  `subclasses.test.ts` que **quebra se alguém tirar esse aviso** sem ter a
  fonte: quem conferir no PDF fecha o buraco e ajusta o teste junto.
- **As 12 subclasses do SRD 2024** (`src/lib/subclasses.ts`, 20/12/2026, **sem
  migration**): uma por classe base — Caminho do Furioso, Colégio do
  Conhecimento, Patrono Corruptor, Domínio da Vida, Círculo da Terra,
  Feitiçaria Dracônica, Campeão, Ladrão, Evocador, Guerreiro da Mão Aberta,
  Juramento de Devoção e Caçador. **É tudo o que o SRD 5.2 publica**: Grande
  Antigo, Domínio da Luz, Assassino e companhia estão no livro e NÃO no SRD,
  então seguem cadastrados à mão na ficha completa — é o que a opção vazia do
  seletor ("subclasse: cadastrada à mão") quer dizer. Nada de novo na tela: o
  seletor, o bloco com a fonte escrita, o "Próximo nível" e o "Subir de nível"
  já sabiam lidar com subclasse desde 19/12/2026; só o catálogo cresceu.
  **Dois erros da `open5e` achados aqui e corrigidos à mão** (a mesma pegadinha
  de nível que o `classesSrd.ts` já documenta; os dois estão travados em
  `subclasses.test.ts`, com a explicação no topo de `subclasses.ts`):
  - **Companheiro Dragão** (Feitiçaria Dracônica) veio no **nível 19**. O
    Feiticeiro ganha característica de subclasse em 3/6/14/**18**, e a
    transcrição do livro confirma 18.
  - **Círculo da Terra**: a API embaralhou as duas últimas — pôs o texto das
    árvores espectrais em "Nature's Ward" (nível 10) e repetiu o texto de
    "Natural Recovery" (6) em "Nature's Sanctuary" (14). O certo: nível 10 é
    imunidade a Envenenado + resistência pelo terreno; nível 14 são as árvores.

  Regra que vale pra toda subclasse nova: a `acao` (pílula ação/bônus/reação)
  só entra onde a descrição do SRD declara o custo, e a descrição em português
  **repete o custo em palavras** — há teste que confere as duas coisas juntas.

- **O texto "ficam na ficha completa" (20/12/2026, sem migration)**: a
  característica de nível 3 de cada classe (`Subclasse de X`, em
  `classesSrd.ts`) mandava cadastrar a subclasse na ficha completa — verdade
  enquanto o app não tinha subclasse nenhuma, e **mentira desde 19/12/2026**,
  porque as características agora aparecem na MESMA lista, logo abaixo da
  frase. Só o Monge tinha sido reescrito, na época da Névoa Pestilenta; as
  outras onze ficaram para trás e foram corrigidas aqui, no mesmo molde: onde
  se escolhe (o seletor "Classe e conjuração"), que as características
  aparecem nesta lista, e que **o que o app não traz continua indo pra ficha
  completa** — as três metades estão travadas em `classesSrd.test.ts`
  (conferido: voltar uma frase antiga faz o teste falhar nomeando a classe).
  O texto é genérico de propósito, sem listar as subclasses que o app tem,
  **para não precisar de manutenção a cada subclasse nova**.

- **Mais três subclasses de fora do SRD** (`src/lib/subclasses.ts`, 20/12/2026,
  **sem migration**): as que os personagens da Forgotten Realms escolheram e
  o seletor não tinha — **Caminho da Árvore do Mundo** (Bárbaro, da Brunhilda),
  **Colégio da Lua** (Bardo, do Lino) e **Pacto do Vestígio** (Bruxo, do
  Umberto). Elas já estavam escritas à mão na ficha completa de cada um; o que
  este trabalho fez foi pôr no seletor, com a fonte à mostra, e **o quanto cada
  uma foi conferida é bem diferente — isso está escrito na própria descrição,
  na tela, não só aqui**:
  - **Caminho da Árvore do Mundo** (Player's Handbook 2024): a melhor das três.
    Duas fontes que batem — a ficha que a mesa já tinha e a página do Bárbaro
    2024 do `aidedd.org`, que traz o texto das quatro características com os
    números. Sem ⚠ em nenhuma.
  - **Pacto do Vestígio** — o nome é o que a mesa usa, e o `id` é
    `bruxo-patrono-vestigio` (de quando eu traduzi "Vestige Patron" ao pé da
    letra, em 20/12/2026). **Os dois não batem de propósito**: o id está
    gravado na ficha do Umberto, e trocá-lo deixaria a ficha dele sem
    subclasse até o banco ser corrigido — quem quiser alinhar migra a ficha
    junto. Travado em `subclasses.test.ts`.
    Fonte (Arcana Unleashed, saído da Unearthed Arcana "Mystic
    Subclasses", jan/2026): números completos de uma fonte de fãs que
    transcreve o livro, e que **batem com a ficha do Umberto**, escrita antes a
    partir do playtest. Mudou do playtest pro livro: a resistência desceu do
    nível 10 pro 6, o 10 virou o retorno do companheiro e a forma grande virou
    o 14. Quem publica o Arcana Unleashed só uma fonte de fãs afirma — por isso
    a `fonte` diz o livro e não a editora.
  - **Colégio da Lua** (Forgotten Realms: Heroes of Faerûn): **a mais fraca**.
    As fontes públicas que achei (TheGamer, ScreenRant) são resenhas: confirmam
    o que cada característica FAZ e o nome da de nível 3 ("Moon's Inspiration"),
    mas quase nenhum outro nome e quase nenhum número. Os nomes que vieram de
    wiki de fã estão marcados com ⚠, e **a característica de nível 10 está
    cadastrada como um buraco assumido** — "⚠ falta a característica de nível
    10" —, porque nenhuma fonte pública a traz. Preferir o buraco ao chute é a
    regra de ouro 4 aplicada; `subclasses.test.ts` **quebra se alguém apagar os
    ⚠** sem ter conferido no livro.

  **Nenhuma das três entra em `MAGIAS_DE_SUBCLASSE`**, e por motivos
  diferentes: Bárbaro não conjura; o Colégio da Lua não dá magia de subclasse;
  e o Pacto do Vestígio **dá**, mas só depois que o jogador escolhe um domínio
  de Clérigo (Vida, Luz, Trapaça ou Guerra) — e aquela tabela é fixa por
  subclasse, então escolher por ele poria magia errada em três de cada quatro
  fichas. A característica na tela manda cadastrar as quatro à mão e marcar
  "sempre preparada". Travado em `magiasDeSubclasse.test.ts`.

- **Vantagens & resistências** (`vantagens_resistencias`, migration `0011`):
  campo próprio na ficha, separado das Notas rápidas, só pra personagem de
  jogador. Antes isso ficava misturado em texto livre.
- **Ataques do jogador** (`AtaquesPersonagem.tsx`, mesma coluna `ataque`, sem
  migration): no topo da ficha, logo abaixo do PV, uma linha por ataque no
  formato "Nome: acerto, dano" (`separarAtaques()` em `regras.ts` só separa o
  nome pra destacar — não interpreta número). Aparece como lista de ler, com
  "editar" atrás: a ficha do jogador está sempre editável pra ele e pro
  Mestre, e um campo de texto rolando por dentro não dá pra ler no turno.
  Antes os ataques do jogador ficavam escondidos em "+ ver ficha completa".
- **Etiqueta de ação / bônus / reação** (`lib/acoes.ts` + `EtiquetaAcao.tsx`,
  16/12/2026, **sem migration**): pílula colorida do lado do nome, nos três
  lugares onde se procura o que fazer no turno — ataque, magia e habilidade de
  classe. O Daniel pediu olhando a ficha do Paladino: "não mostra o que é ação,
  o que é bônus, na hora do jogo fica meio confuso ficar procurando".
  Cada peça tira a etiqueta de um lugar diferente, e **nenhuma coluna nova**:
  - **ataque calculado**: campo `acao` dentro do JSON de `ataques` (migration
    0027 já guarda objeto livre), escolhido no seletor "custa no turno".
  - **ataque em texto livre**: `[bônus]` no começo da linha (também `[ação]`,
    `[reação]`, `[livre]`, com ou sem acento). Precisa existir porque ficha
    antiga tem TODOS os ataques no texto livre — a do Gracewick, por exemplo.
    **`textoEfetivoDeAtaques` tira as etiquetas**: é o texto que o painel de
    rolagem lê, e com elas dentro o botão sairia "🎲 [bônus] Impor as Mãos".
    Quem desenha a pílula é a ficha, que lê a coluna `ataque` crua.
  - **magia**: sai do `tempo` que o catálogo já guarda ("1 ação bônus").
    Pegadinha testada: "ação bônus" **contém** "ação" — a alternativa longa vem
    primeiro na regex, senão Escudo da Fé vira "ação" e o jogador gasta a ação
    errada. Tempo que não cabe num turno ("1 minuto") não ganha pílula.
  - **habilidade de classe**: campo `acao` **curado** em `classesSrd.ts`,
    preenchido só onde a descrição conferida no SRD declara o custo ("Ação
    bônus:", "Reação contra…", "(sem ação)"). Começou como detector que lia a
    descrição e **foi trocado**: ele perdia a Fúria do Bárbaro ("Ação bônus
    (sem armadura pesada)" — o parêntese não casava) e as três Reações do
    Monge/Ladino, e marcava como bônus o Bote Instintivo, que só MENCIONA a
    Fúria. 21 habilidades etiquetadas. **Onde a descrição não diz, não há
    etiqueta** (o Canalizar Divindade do Clérigo não tem, o do Paladino tem):
    no meio do turno, etiqueta errada é pior que etiqueta nenhuma. Guarda em
    `acoes.test.ts` — se alguém "completar" o catálogo de memória, quebra.
  Custo medido a 375px: a pílula não mexe na altura da lista de ataques; na
  lista de magias o nome quebra numa linha a mais e a linha vai de ~52px pra
  ~67px (o botão do nome tem 115px fixos). A pílula é **só leitura**, não é
  alvo de toque — não vale a regra dos 32px.
- **Ficha completa abre pra LER** (`FichaCompleta.tsx`): texto inteiro, sem a
  caixinha de 3 linhas com rolagem por dentro, e as seções vêm **recolhidas**
  (sumário; a ficha do Daniel Gracewick ia de ~22 mil px pra ~5 mil). Quem pode
  editar liga o modo edição no botão "✎ editar ficha" do topo (`editando`,
  local — fecha junto com a ficha). Seção criada agora nasce **aberta**
  (`qtdAoAbrir`), senão sumiria da tela. O cabeçalho inteiro de qualquer
  `SecaoRecolhivel` abre/fecha ao toque, não só a setinha (campo/botão dentro do
  cabeçalho seguem funcionando: o clique só alterna se não veio de
  `button, input, select, textarea, a`).
- **Nome de ataque não leva parênteses** (`lerSegmentoAtaque`): tudo entre `()`
  é descartado como observação, então "Espada Longa (1 mão)" e "(2 mãos)" viravam
  dois botões 🎲 idênticos. Use "Espada Longa, uma mão: +7, 1d8+5 …".

- **Atalhos da ficha presos no topo** (`.fichaatalhos`, 20/12/2026, **sem
  migration**, só CSS): a fileira ⚔⏳✨🔮🎒 já existia, mas rolava junto com a
  ficha — e a ficha do jogador passa de 5.800px a 375px (medido na do Daniel
  Gracewick, Paladino 3), então depois de rolar até as condições ela sumia e
  só voltava rolando tudo pro topo, bem na hora do turno. Hoje fica presa a
  40px (altura das abas). **A armadilha que custou a descoberta**: `.card`
  tinha `overflow: hidden`, o que faz do cartão um contêiner de rolagem e
  **mata o `position: sticky` de qualquer filho** — o `sticky` não dava erro
  nenhum, simplesmente não grudava. Virou `overflow: clip`, que recorta o
  canto arredondado igual sem criar contêiner de rolagem. Antes de pôr
  `sticky` em qualquer coisa dentro de um cartão, confira o `overflow` dos
  pais. O `scroll-margin-top` do `.alvo-atalho` subiu de 56px pra 100px (as
  abas mais a fileira), senão o pulo joga o título embaixo da própria fileira.

## Painel do turno (20/12/2026, sem migration)

"O que dá pra fazer neste turno": a lista única que aparece **logo abaixo do
"É a sua vez!"** (`PainelDoTurno.tsx`, regras puras em `lib/turno.ts`, testadas
em `turno.test.ts`). Junta ataques, magias preparadas e habilidades de classe e
de subclasse, agrupados pelo que cada coisa custa no turno.

- **Por que existe**: as etiquetas de ação/bônus/reação (16/12/2026) resolveram
  o *quanto custa*, mas não o *onde está* — ataque no topo da ficha, magia numa
  seção recolhida, habilidade de classe em outra, dentro de 5.800px de rolagem.
- **Por que mora no banner e não na ficha**: o banner aparece em **qualquer
  aba** (Combate, Mapa, Campanha), que é onde o jogador está quando chega a vez
  dele. Dentro da ficha seria mais uma seção pra rolar até.
- **Só nome e um detalhe curto**, não a ficha de novo: duas cópias do mesmo
  número divergem, e a ficha é a que manda. Medido a 375px: **262px aberto,
  45px fechado**; o cabeçalho é o único alvo de toque, com 44px.
- **Nada é chutado.** Linha de ataque sem `[etiqueta]` cai num grupo "Sem
  etiqueta na ficha", NÃO no grupo "ação". Parece óbvio supor que todo ataque é
  a ação de Atacar, mas o campo livre guarda também o que não é ataque (a ficha
  do Gracewick tem "Impor as Mãos" ali, que é ação bônus). O grupo some sozinho
  quando não sobra nada nele, então ele funciona como lista do que falta
  etiquetar.
- **Magia entra só se estiver preparada** e só se o tempo couber num turno:
  "1 minuto" e "10 minutos" ficam de fora de propósito.
- **Nome repetido no mesmo grupo é cortado**, guardando a linha do ataque (a que
  o jogador escreveu, com os números dele): ficha antiga digitou a habilidade de
  classe à mão no campo de ataques e o catálogo traz a mesma. Em grupos
  diferentes os dois ficam — é divergência de ficha, e esconder uma seria
  escolher qual está certa.
- Aberto por padrão, e o aparelho lembra se você fechar
  (`mesa-painel-turno` no localStorage, igual à vista do Quadro).
- **Quem não pode agir não vê a lista** (22/12/2026, `OQueFazerNaVez` em
  `BannerSuaVez.tsx`): a 0 PV entra o `TestesDeMorte` no lugar, e com
  Incapacitado, Paralisado, Petrificado, Atordoado ou Inconsciente aparece "Você
  está Atordoado: sem ação, ação bônus nem reação neste turno". Na aba Fichas o
  teste de morte aparece duas vezes (na faixa e na ficha): é aceito.

## Seção da ficha que o app passou a montar sozinho (20/12/2026, sem migration)

A ficha completa (migration 0012) é um caderno livre de propósito. Só que o app
foi ganhando partes calculadas com os MESMOS títulos — "Habilidades de
<classe>" (catálogo da classe), "Magias" (migration 0026), "Inventário e
moedas" — e quem cadastrou a seção à mão antes disso ficou com a mesma coisa
duas vezes na ficha. Em 20/12/2026, **os seis personagens da Forgotten Realms**
tinham uma "Habilidades de <classe>" escrita à mão, e o Gracewick tinha também
uma "Magias".

Hoje a seção nessa situação ganha uma etiqueta "também no app" no cabeçalho e,
aberta, uma linha dizendo onde está a versão que o app monta
(`lib/secoesRepetidas.ts`, testada em `secoesRepetidas.test.ts`).

**Só avisa — não apaga, não esconde.** Foi decisão: seção de mesmo nome quase
sempre tem junto algo que o app NÃO monta. A "Magias" do Gracewick carrega as
notas táticas dele ("com uma Bárbara e um Monge no grupo, Bless é a de maior
proveito"), e a "Habilidades de Bruxo" do Umberto tem o Pacto do Vestígio, que é
Unearthed Arcana e nunca vai sair de catálogo nenhum. Apagar por conta própria
levaria isso junto. Quem decide é o dono da ficha, no botão de remover que o
modo edição já tem.

**A lista de títulos é uma cópia do que os componentes desenham**, então há um
teste que abre `FichaClasse.tsx`, `MagiasPersonagem.tsx` e
`InventarioPersonagem.tsx` e confere que cada `<h4>` ainda existe — renomear na
tela sem mexer aqui faria o aviso sumir calado.

## Magias que a subclasse dá de graça (20/12/2026, sem migration)

O Daniel subiu a ficha pra Juramento de Devoção e pediu "coloca as magias do
juramento pra me ajudar a organizar". A tabela já estava no app, mas só como
TEXTO dentro da característica: pra a magia entrar no contador de preparadas e
no painel do turno, ele teria de digitar as duas à mão e lembrar de marcar
"sempre preparada". Hoje o painel de "+ magia" abre com um bloco que diz o que
o juramento dá e põe tudo de uma vez (`lib/magiasDeSubclasse.ts`, testada em
`magiasDeSubclasse.test.ts`).

- **Quatro subclasses das doze dão magia**: Juramento de Devoção (Paladino),
  Domínio da Vida (Clérigo), Patrono Corruptor (Bruxo) e Feitiçaria Dracônica
  (Feiticeiro). O Paladino é meio-conjurador e por isso ganha em 3/5/9/13/17;
  os outros três, em 3/5/7/9.
- **O Círculo da Terra ficou de fora de propósito.** As magias dele dependem do
  terreno escolhido a cada descanso longo, então não são "sempre preparadas"
  fixas: um botão que gravasse as quatro listas daria uma ficha errada. Seguem
  no texto da característica. Se um dia valer a pena, o caminho é um seletor de
  terreno — não uma linha na tabela.
- **A chave da tabela é o nome em INGLÊS**, e o nome em português sai do
  catálogo de magias. Isso não é preciosismo: eu tinha escrito os textos das
  características traduzindo à mão, e **cinco** nomes não batiam com a lista do
  app — "Auxílio" onde o catálogo diz "Ajuda", "Facho de Esperança" onde ele diz
  "Farol de esperança", "Chama Divina" onde ele diz "Coluna de chamas", e mais
  duas no Círculo da Terra. O jogador procurava e não achava. Os cinco textos
  foram alinhados ao catálogo no mesmo PR. **Não traduza nome de magia à mão:
  pegue do catálogo.** O próprio teste pegou um sexto caso enquanto eu escrevia
  (eu tinha posto "Abençoar"; o catálogo diz "Bênção").
- **O catálogo é PASSADO, não importado.** `magiasSrd.ts` pesa ~340 KB e só
  baixa quando a lista de magias abre (`useCatalogoMagias`). Um `import` em
  `magiasDeSubclasse.ts` jogaria esse peso no pacote que todo celular da mesa
  baixa na abertura. Por isso as funções recebem o catálogo de fora, como
  `buscarMagias` já fazia — e por isso o bloco mora dentro do painel de
  adicionar magia, que é onde o catálogo existe, e não no cabeçalho da seção.
- **Não mexe no que já está lá.** Magia que o jogador digitou à mão fica como
  está, inclusive sem o "sempre" marcado: a descrição pode ser dele. O botão só
  acrescenta o que falta, e some quando não falta mais nada.
- **Grava sobre a versão fresca do banco** (`aoTransformar` → `gravarLista`),
  não sobre a lista que está na tela — é a mesma regra da "Corrida de escrita"
  logo abaixo.
- Num multiclasse, cada classe ganha o seu bloco e o seu botão, e magia que duas
  subclasses dão (Comando é do Corruptor e da Dracônica, Ajuda é do Domínio e do
  Juramento) entra uma vez só.
- **Fonte**: `api.open5e.com/v2/classes/?document__key=srd-2024`, cruzada com a
  transcrição 2024 da aidedd.org, que bate linha a linha nas cinco do Juramento
  de Devoção. Os 57 nomes foram conferidos um a um contra o catálogo de magias,
  e um teste tranca isso — se a regeração do catálogo mudar um nome em inglês, a
  suíte acusa em vez de a magia entrar na ficha sem escola nem tempo.

## Inventário, magias e baú do grupo (02/10/2026, migration `0026`)

O Daniel pediu "o que falta pra ficar completo" e escolheu inventário + magias. Três peças:

- **Inventário e moedas** (`InventarioPersonagem.tsx`, regras em `lib/inventario.ts`, testadas): colunas
  `moedas`/`inventario` em `characters` (viajam no backup sozinhas). Peso em **kg** por unidade;
  capacidade = Força × 7,5 kg (a tradução brasileira de "Força × 15 lb"); moeda pesa 0,01 kg; sintonia
  máxima 3 (o botão recusa o 4º). Item comum repetido empilha; mágico nunca empilha.
- **Magias** (`MagiasPersonagem.tsx`, regras em `lib/magias.ts`, testadas): coluna `magias`. **Espaço de
  magia NÃO é campo novo** — continua sendo o recurso "Espaço de magia Nv. N" que a calculadora de classe
  gera (`PREFIXO_ESPACO_MAGIA`); conjurar só gasta esse recurso e liga a concentração que a ficha já tinha
  (`concentration`/`concentration_on`, e segurar outra larga a anterior e avisa). Truque não gasta;
  ritual (só se a magia for ritual) não gasta; escolher espaço maior sobe o nível. O gasto vai pro log do
  combate ("X conjura Y"). Magia não preparada fica esmaecida mas pode ser conjurada (conhecida × preparada
  varia por classe; não travar a mesa).
- **Catálogo do SRD 5.2** (339 magias): `scripts/gerar-magias-srd.mjs` baixa da open5e e grava
  `lib/magiasSrdGerados.ts` (**não editar à mão**). Dados (nível, escola, tempo, alcance em metros, duração,
  dano, salvaguarda, classes) vêm da fonte e são traduzidos por tabelas no gerador. **O texto das regras
  está em português**: foi traduzido com a skill baoyu-translate (modo normal, estilo técnico, glossário em
  `.baoyu-skills/baoyu-translate/EXTEND.md`, pés/milhas → metros) e vive em `scripts/magias-ptbr.json`;
  `scripts/importar-traducao-magias.mjs` só aceita tradução em que toda magia e seção existem, os dados de
  rolagem (8d6...) são idênticos e não sobrou pé/milha. O gerador recusa rodar se faltar magia no JSON.
  O nome em português segue a tradução do livro de **2014**; 18 ficaram em inglês por falta de nome em que
  se confie — pode divergir do livro de 2024. A fonte tem duas lacunas: Invisibilidade Maior vem sem texto
  (`TEXTO_FALTANTE` no gerador) e Tsunami tem um "### U-Z Spells" solto do PDF (a tradução já tirou).
  O catálogo é **lazy** (`useCatalogoMagias`, ~340 KB, só baixa ao abrir "+ magia"), busca-primeiro como o de monstros.
- **Baú do grupo** (aba Campanha → 🎒 Baú; `useBau.ts`, `BauDoGrupo.tsx`): tabela `bau_itens`, uma linha por
  item; **o dinheiro também é linha** (`moeda` preenchida, única por tipo e sala). Mexer na quantidade é
  "troco só se ninguém mexeu antes" (`update ... where qtd = a que li`, repete até 6×): dois celulares
  tirando a mesma poção não tiram a mesma unidade. Passar do baú pra ficha é DOIS passos (tira do baú, põe no
  personagem); se o segundo falha, o primeiro é desfeito. **A escrita no personagem lê o inventário da cópia
  em memória** (igual o resto da ficha): dois aparelhos mexendo no inventário da MESMA pessoa no mesmo segundo
  ainda podem se atropelar. Qualquer um da mesa guarda/pega; o Mestre escolhe quem recebe. Não escreve no
  log de combate (seria ruído); se a mesa quiser histórico de quem pegou o quê, é a próxima melhoria.
- **Tolerante à migration ausente**: `normalizar*` aceitam coluna inexistente; o baú mostra "falta rodar a
  0026" (`ehTabelaAusente`). Mesmo assim, **rode a 0026 antes do push**: sem ela, gravar inventário/magias falha.
- Fora do escopo desta leva (decidido; o limite de preparadas, a subida de nível e o histórico do baú
  entraram depois, ver abaixo): backup do baú dentro do botão "backup" do app (ele entra no backup bruto diário,
  `TABELAS_COM_SALA`, como o Quadro).

## A coluna grande que o tempo real não traz (20/12/2026, sem migration)

**Sintoma**: o Daniel escolhe a subclasse na ficha e, uns 200 ms depois, a ficha completa inteira vira "Nada cadastrado
ainda — toque em 'editar ficha' pra começar" e a lista de magias fica vazia. Nada se perde no banco; recarregar a
página traz tudo de volta. Acontecia também **a cada dano que o Mestre aplicasse**, na tela de todo mundo menos na de
quem escreveu — essa ignora o próprio eco (ver "Corrida de escrita", item 2), e foi por isso que demorou a aparecer.

**Causa**: valor que não cabe confortavelmente na linha (jsonb ou texto de uns 2 KB pra cima) o Postgres guarda fora
dela, numa área à parte ("TOAST"). Quando um UPDATE não encosta nessa coluna, a replicação — de onde saem os eventos
de tempo real — **não repete o valor**: o evento chega **sem a coluna**, não com ela vazia. O `useSala` trocava a
pessoa da tela pela linha que chegou, e as colunas ausentes sumiam.

Medido na ficha do Thorgrim (sala `forgotten-realms`), com um UPDATE só de `classes`: chegaram **50 das 52 colunas** —
faltaram `ficha_secoes` (5,3 KB) e `magias` (1,9 KB).

**Correção**: `lib/eventoDoTempoReal.ts` (`linhaCompleta`) — **juntar, não trocar**. Coluna que não veio é coluna que
não mudou, então o que a tela já tem continua valendo; coluna que mudou de verdade vem no evento, inclusive vazia ou
nula, e entra por cima. Testado nos dois níveis: a função pura em `eventoDoTempoReal.test.ts` e a costura com o banco
em `useSala.test.ts` ("coluna grande que o eco não traz"), onde o `BancoFalso` ganhou `colunasGrandes(tabela, colunas)`
pra imitar o Postgres.

**Não adianta `replica identity full`**: aquilo muda o que vem em `old`, não em `new`.

**Só `characters` precisa disto, e isso foi medido** — das 28 tabelas que o app escuta, nenhuma outra tem coluna grande
que um UPDATE parcial alcance. `cena_nevoa.dados` chega a 6,9 KB mas a tabela só recebe insert e delete; nenhuma outra
passa de 1,5 KB nas duas salas reais. Ao criar coluna jsonb ou de texto que possa crescer, confira se a tabela recebe
UPDATE parcial — se receber, ela precisa do mesmo cuidado.

## Corrida de escrita da ficha (02/10/2026) — LEIA antes de mexer em `atualizarPersonagem`

O robô do inventário perdia item/magia adicionado em sequência (2 de 3 salvavam). Era um defeito antigo do app, que o
inventário e as magias (listas inteiras numa coluna) só deixaram mais visível. **Quatro causas, todas fechadas no
`useSala.ts`**:

1. **Escritas em paralelo na mesma ficha chegavam ao banco trocadas** (a mais velha por último desfazia a mais nova).
   Agora `escreverNaFicha` serializa as escritas de **cada ficha** (`cadeiaDeEscritaRef`); fichas diferentes seguem em
   paralelo. `atualizarPersonagem` e `atualizarVariosPersonagens` passam por ela.
2. **O eco do tempo real de uma escrita ANTERIOR chegava no meio da seguinte e revertia a tela**, e a ação seguinte
   partia da lista velha. O evento da ficha é **ignorado enquanto há escrita nossa em voo**; quando a fila da ficha
   esvazia, ela é **relida uma vez** (isso também traz o que outro aparelho mudou nesse meio tempo).
3. **Evento fora de ordem** (o tempo real não garante a ordem): `lib/ecoAtrasado.ts` descarta o evento mais velho que a
   linha da tela, pelo `updated_at` (trigger `tocar_updated_at`, migration 0001). Sem carimbo legível, o evento passa.
4. **A releitura da sala inteira (`carregar`, roda a cada inscrição do canal) trazia uma foto lida antes da escrita.**
   Ficha com escrita em voo, ou mais nova na tela que na foto, é mantida.

Armadilha que custou horas: eu tinha feito um hook (`useValorOtimista`) que "lembrava o último valor gravado até o banco
confirmar" — **não funcionava**, porque a "lista do banco" que o componente enxerga já é o estado OTIMISTA do `useSala`
(igual ao que acabou de gravar desde o primeiro milissegundo), então a confirmação vinha na hora. O log mostrou
"PEND set" e "PEND limpa" com 20 ms de diferença, antes do PATCH sair. Foi removido. Lição: **achar a causa no log
(console.log temporário + o PATCH que saiu) antes de empilhar remendo**; três remendos seguidos só mudaram a taxa de falha.
Os robôs `inventario`/`recap` rodaram 15 vezes seguidas sem falhar, sem nenhuma espera artificial.

### Mesma corrida nas tabelas do mapa e da campanha (12/10/2026)

Tudo acima vale para `characters`/`combat_state`, as únicas tabelas com `updated_at`. As outras (`cena_paredes`, `relogios`,
`cena_pecas`, `cena_armadilhas`, `cena_marcas`...) trocam a linha inteira pelo `msg.new` do tempo real, sem filtro. Resultado
**reproduzido em teste de hook** (`useRelogios.test.ts`, `useParedes.test.ts`, com o banco falso segurando os ecos): em toques
seguidos o eco do PRIMEIRO chega depois de a tela já ter ido ao segundo, a tela volta atrás, e o toque seguinte parte do valor
velho (relógio: três toques davam 2 fatias; porta: abrir, fechar, abrir deixava fechada). É a explicação mais provável de um dos
testes instáveis do robô (a caixa "secreta" da porta piscava e o `uncheck()` não clicava) e, sem reprodução, do de `andarComParedes`.

- **`lib/escudoDeEco.ts`**: sem `updated_at` o critério é o TEMPO. Ao gravar numa linha, `escudo.proteger(id)`; durante 3 s o
  aviso dessa linha é ignorado (`escudo.protegido(id)`); passada a janela o hook RELÊ a tabela uma vez (`escudo.aoFechar`), o que
  traz o que outro aparelho mudou nesse meio tempo. Falta só o atraso, nunca o dado.
- **Aplicado em** `useRelogios` (`atualizar`), `useParedes` (`alternarPorta`, `atualizarPorta`), `usePecas` e, desde 23/12/2026,
  `useCenas` (`atualizarCena`, `mandarParaMesa`) e `useMarcas` (`atualizar`), com teste em `ecosDoMapa.test.ts`. **Não precisa** de `loja`, `bau` e
  `tempo`: eles gravam por comparar-e-trocar contra o BANCO (leem a linha, só gravam se ela ainda for a que leram), não contra a tela.
- **Se for escrever hook novo** que grava valor CALCULADO do que a tela mostra (`cheias + 1`, `!aberta`), use o escudo, ou
  compare-e-troque contra o banco como `useBau.ajustar`. Teste com `bd.reterEcos()` / `bd.soltarEcos(n)` (`bancoFalsoParaTeste.ts`).
- **O caso de `useCenas` e `useMarcas`** (achado pelo robô, que falhava "sozinho" em `alinharGrade` e `editarDesenho`): os botões
  −1/+0,1 da grade e girar/redimensionar um desenho partem do que está NA TELA, então o eco atrasado fazia o segundo toque valer
  sobre o número velho. Nesses dois, a releitura também respeita o escudo (foto tirada antes da gravação não volta a tela atrás).
- **Limpar a lista inteira não olha a tela**: `limparTodos` de `useEfeitos` e `useEventos` parava se a lista estivesse vazia aqui,
  e o efeito que outro aparelho acabara de criar sobrava depois de "Reiniciar combate" (`limparCombate.test.ts`).
- **Ainda sem escudo**: `useArmadilhas`, `useEfeitos`, `useNevoa`, `useFolhas`, `useQuadro`. Numa
  BUSCA por contas sobre o estado (`+ delta`, `!x.aberta`...) não achei gravação calculada da tela neles (não li um por um), então
  no pior caso piscam por instantes. Se aparecer toque perdido num deles, o conserto é o mesmo e já tem molde pronto.
~~O que NÃO foi resolvido: dois aparelhos mexendo na MESMA lista da MESMA pessoa~~ — resolvido em 05/10/2026, ver "Listas da
ficha com trava de versão" logo abaixo.

### Listas da ficha com trava de versão (05/10/2026, migration `0032_versao_listas.sql`, rodada e conferida)

`inventario`, `magias` e `moedas` viajam como a lista INTEIRA, montada a partir da cópia local. O caso real: o Mestre passa um
item do baú pro inventário de um jogador (`BauDoGrupo`) enquanto o jogador edita o dele — quem gravasse por último apagava a
mudança do outro. **O baú em si nunca teve esse problema** (uma linha por item, moeda troca só se ninguém mexeu).
- **Coluna `characters.versao_listas`** (inteiro, começa em 0). **`alterarListasDoPersonagem(id, fazer)`** no `useSala`:
  `fazer(fichaDeAgora)` devolve o patch, ou `null` se o que a pessoa tocou já não existe. O UPDATE leva
  `.eq("versao_listas", v)` e soma 1; se zero linhas mudam (outro aparelho mexeu), relê a ficha direto do banco e chama `fazer`
  de novo em cima dela (até 5 vezes, `MAX_TENTATIVAS_VERSAO`). Devolve `"ok" | "mudou" | "erro"`. Roda dentro da mesma fila por
  ficha das outras escritas (`naCadeiaDaFicha`), então a ordem se mantém.
- **Edição por item acha o item pelo CONTEÚDO, não pela posição** (`acharIgual` em `lib/inventario.ts`): a posição muda quando
  alguém apaga ou acrescenta antes. Item que saiu ou mudou → não grava e a tela diz "mudou em outro aparelho".
- **Lista nova da ficha (ou qualquer coluna que viaje inteira) passa por aqui, nunca por `atualizarPersonagem`.** Os componentes
  recebem `alterarListas` (tipo `AlterarListas` em `tipos.ts`); `patch` fica pro resto (PV, concentração, recursos).
- **Dividir moedas do baú**: se uma escrita falha, só a parte de quem não recebeu volta ao baú (antes devolvia tudo e duplicava
  o dinheiro de quem já tinha recebido).
- **Compatibilidade**: sem a coluna (linha de antes da migration) ou sem internet, cai no caminho antigo (a fila sem internet já
  só grava o que o banco ainda tem como a mudança encontrou). O resto da ficha continua mandando só a coluna que mudou.
- **Testes**: `useSala.test.ts` (grava e soma a versão; outro aparelho mexeu no meio → nenhum item some; item saiu → "mudou").
  Conferido plantando o defeito (tirar o `.eq` da versão): 2 testes falham. **Não testado com dois celulares de verdade** — só
  o banco de mentira. `versao_listas` entrou na lista de `e2e/esquema.e2e.ts`.

## Subir de nível (02/10/2026, sem migration)

Antes existia só a PRÉVIA ("Próximo nível · Paladino 2": o que a classe ganha e o PV sugerido) e o jogador somava tudo
à mão. Agora o card tem **⬆ Subir para o nível N** (`SubirDeNivel.tsx`, regras puras em `lib/subirDeNivel.ts`, 33 testes):
mostra EXATAMENTE o que vai mudar, e só então grava tudo numa escrita, escreve no log ("X subiu para o nível N (Classe N)") e
entra no botão ↩ Desfazer (`lembrarDesfazer`, igual aos PV). Quem pode: o dono da ficha e o Mestre (`editavel`).

- **PV**: valor fixo (metade do dado + 1) ou o que o jogador rolou (1 até as faces), mais Constituição, **no mínimo 1**. O dado
  é o **da classe que sobe** (`DADO_DE_VIDA`, conferido na fonte), não o `hd_die` da ficha — importa na multiclasse. PV atual
  sobe junto, **menos pra quem está a 0** (nível não levanta ninguém caído). Dado de vida +1 (o gasto continua gasto); `hd_die`
  só é trocado quando há UMA classe.
- **Aumento de atributo** nos níveis 4, 8, 12 e 16 (**6 e 14 pro Guerreiro, 10 pro Ladino**; `NIVEIS_DE_ATRIBUTO`, tabela própria
  porque o catálogo de habilidades só marca o nível 4): +2 num atributo ou +1 em dois, ninguém passa de 20, ou "talento" (o app
  não conhece os efeitos: manda anotar). A Constituição vale pro nível novo e, **se o modificador dela sobe, soma o retroativo de
  todos os níveis de antes** (+1 PV por nível por ponto). Nível 19: só avisa da Dádiva Épica.
- **Espaços de magia**: só quando há UMA classe conjuradora e é ela que sobe; mexe só nos recursos "Espaço de magia Nv. N" que
  a calculadora gerou. O máximo sobe e **o que já foi gasto continua gasto**. Sem espaços gerados na ficha: não inventa, avisa.
  Duas conjuradoras (tabela de multiclasse): avisa e deixa pra pessoa. Pacto do Bruxo: o nível do espaço sobe e o antigo some.
- **Habilidades novas** (do catálogo) listadas na confirmação; marcada a opção (liga por padrão), vão pra uma seção de lista
  "Habilidades de <Classe>" na ficha completa — sem duplicar se o nível for refeito e sem apagar o que o jogador escreveu.
- **A etiqueta do cartão (`cls`) sobe junto** (18/12/2026, `etiquetaComNivelNovo`, 7 testes). **O nível mora em DOIS lugares**: nas
  `classes` da ficha (de onde sai todo cálculo) e dentro da `cls`, texto livre escrito à mão ("Monge 1 · Tabaxi"). Quem mostra o
  nível no **cartão de combate, no Portão e no telão** é a `cls` — só a ficha clássica usa as classes (`textoClasses || p.cls`).
  Até aqui subir de nível não tocava na `cls`, então ela ficava velha **pra sempre**: o Daniel viu "Monge 1 · Tabaxi" em quem já
  estava no 2 e achou que o nível tinha se perdido. Agora o patch troca **só o número logo depois do nome da classe que subiu**
  (acha o nome com ou sem acento, sem mudar o tamanho do texto — daí o `semAcentoMesmoTamanho`, porque o `semAcento` de NFD
  desloca as posições), e deixa o resto como a pessoa escreveu: espécie, subclasse entre parênteses, a outra classe do
  multiclasse ("Monge 5 (Kensei) · Guerreiro 2" → só o Guerreiro muda). **Devolve `null` = não grava nada** quando a etiqueta não
  cita a classe seguida de número, cita duas vezes, ou o número já está certo — chutar onde o número entra estragaria o texto da
  pessoa. Não "melhore" isso montando a etiqueta inteira a partir das classes: ela carrega espécie e subclasse que o app não sabe.
- **Bônus de proficiência** é derivado do nível (nada a gravar), mas CD/resistências/percepção do cartão NÃO mudam sozinhos
  (o cartão manda, item mágico soma por cima): quando a proficiência sobe, a confirmação manda usar "usar o calculado".
- **Contadores da classe** (19/10/2026, `RECURSOS_DE_CLASSE`): o botão também sobe o máximo de Fúria, Canalizar Divindade, Segundo Fôlego,
  Pontos de Foco, Pontos de Feitiçaria e Mãos Consagradas (valores da tabela do SRD 5.2). Acha o contador pelo nome (sem acento), o
  gasto continua gasto, e cria o contador só no nível em que a habilidade nasce. Forma Selvagem fica de fora (fonte sem tabela). Antes
  só os espaços subiam e o resto ficava velho — foi o "ficou pela metade" do Daniel e da Bárbara.
- **Multiclasse nova** (primeiro nível de uma classe que o personagem ainda não tem) NÃO está aqui: continua sendo cadastrar a
  classe em "Classe e conjuração". O botão sobe níveis de classes que já estão na ficha. Teto de 20 no total.
- Robô: `e2e/subirDeNivel.e2e.ts` (Paladino 3→4 com +1 FOR/+1 CON, PV retroativo, log, habilidades na ficha completa e desfazer).

## Limite de magias preparadas (03/10/2026, sem migration)

Em Magias, o contador virou "3/5 preparadas" (`limiteDePreparadas` em `lib/magias.ts`, 4 testes). O limite é a soma, por
classe, da coluna "Prepared Spells" da tabela de classe do SRD 5.2 no nível dela (lida da open5e `srd-2024`, conferida
linha a linha; Bardo, Clérigo, Druida, Feiticeiro, Bruxo, Mago, Paladino, Patrulheiro). **É aviso, não trava**: preparar
acima do limite funciona, o contador fica na cor de alerta e aparece uma frase, porque magia sempre preparada de
subclasse/juramento não conta no limite e o app não sabe quais são (mesmo critério da conjuração sem espaço travado).
Multiclasse soma, porque a ficha não guarda de qual classe é cada magia. **Fica sem limite** (mostra só o número, como
antes): personagem sem classe cadastrada e Guerreiro/Ladino/Bárbaro/Monge — Cavaleiro Arcano e Trapaceiro Arcano são
subclasses que o SRD não publica, e não chutei tabela. Truque não conta nas preparadas (já era assim).

**Truques conhecidos** (mesmo dia): ao lado do contador, "2/3 truques" (`limiteDeTruques`/`contarTruques`, 3 testes), coluna "Cantrips" do SRD 5.2, mesma soma por classe e mesmo critério de aviso (truque de espécie, talento e subclasse vêm de fora da tabela). Só Bardo, Clérigo, Druida, Feiticeiro, Bruxo e Mago têm coluna; Paladino/Patrulheiro não têm truque. Sem truque na lista, o contador não aparece.

**Sempre preparada** (04/10/2026, sem migration — `magias` é jsonb): campo `sempre` na magia (`MagiaPersonagem.sempre`), marcado
num checkbox nos detalhes da magia ("sempre preparada: subclasse, juramento, espécie"; só nível 1+). Marcar liga
`preparada` junto; `normalizarMagia` também faz isso se o banco trouxer `sempre` sem `preparada`, e ficha antiga lê como
`false`. Magia sempre preparada **não conta** em `contarPreparadas` (nem no limite), e o contador mostra "3/5 preparadas · +2
sempre". O chip vira "sempre" (desabilitado; desmarcar é nos detalhes). Isso fecha a ressalva dos avisos de limite: quem
marca fica exato. Truque extra de subclasse/espécie/talento usa o mesmo campo `sempre`: no truque (nível 0) o checkbox dos detalhes vira "truque extra", ele sai de `contarTruques` e o contador mostra "4/3 truques · +1 extra" (`contarTruquesExtras`). Marcar não mexe em `preparada` (truque não se prepara).

## Ataques calculados do jogador (04/10/2026, migration `0027`)

Na ficha do jogador, "Ataques" → "editar" ganhou **ataques calculados** (`AtaquesPersonagem.tsx`, regras em `lib/ataquesFicha.ts`, 13
testes): cada um guarda atributo, proficiência, bônus extra de acerto e de dano, dado (`1d8`) e tipo. O acerto e o dano saem dos
atributos e do nível total NA HORA (nada de resultado guardado: subiu a Força ou o nível, muda sozinho). Acerto = modificador +
proficiência (se marcada) + extra; dano = dado + modificador + extra (proficiência só no acerto). Coluna `ataques jsonb` em
`characters` (máx. 30). **O campo livre `ataque` continua valendo**: a lista mostra os calculados primeiro e o texto livre depois,
então ficha antiga não perde nada e o que não cabe na conta (magia de ataque, ataque especial) segue como texto.
**O painel de rolagem da iniciativa não mudou**: `textoEfetivoDeAtaques(p)` devolve o texto no mesmo formato do campo livre ("Espada
longa: +7, 1d8+4 cortante", sinal ASCII `-`, não o `−` da ficha clássica) e o `RolarAtaques`/`lerAtaquesRolaveis` lê igual; o teste
confere que o texto gerado volta com o mesmo acerto e dano. NPC só usa o texto livre. Não cobre: dano versátil/duas mãos, ataque
extra, crítico de classe, arma de ataque à distância com desvantagem, bônus de estilo de luta automático (vai em "acerto/dano extra").


## XP do personagem (04/10/2026, migration `0030`)

Coluna `xp integer` em `characters` (0 a 10.000.000). **Só o Mestre mexe** (a trava é na tela): pelas **Ações em massa** (aba
Combate: "🏅 XP pra cada" dá o mesmo valor a cada selecionado, "🏅 Dividir XP" reparte um prêmio — o que não divide certo sobra e
o aviso diz quanto; valor negativo só no "pra cada", pra corrigir erro; NPC não tem XP; vai pro log e dá pra desfazer) ou
acertando o número na ficha (`XpDoPersonagem.tsx`, dentro da ficha clássica, acima dos cards "Próximo nível": placar "1.250 / 2.700",
barra e "Faltam 1.450 XP pro nível 4" ou "XP suficiente pro nível 4"). Contas em `lib/experiencia.ts` (10 testes).
- **O XP não sobe o nível nem trava nada.** Campanha por marco simplesmente não usa (a barra fica vazia e o "Subir de nível" da ficha
  continua valendo pros dois jeitos de jogar). O nível mostrado vem das classes da ficha, não do XP.
- **Quando o XP dá o próximo nível, a ficha avisa e encurta o caminho** (13/12/2026): o texto fica na cor de destaque, o card
  "Próximo nível" da primeira classe que ainda sobe **já vem aberto** em vez de fechado, e o placar ganha o atalho
  "⬆ Ver “Próximo nível”", que só rola até esse card (`aoIrParaSubida`, um `ref` no primeiro `.fj-proximo`). **Nada sobe sozinho**:
  quem aplica continua sendo o jogador, no `SubirDeNivel` de sempre, e o Mestre segue podendo subir sem olhar o XP. Antes disto o
  número era informação morta — ninguém achava o caminho do XP até o nível, que era a queixa.
- **O placar aparece mesmo sem classe cadastrada** (13/12/2026): antes o bloco inteiro do XP sumia quando `nivelTotal` era 0
  (`nivel > 0 &&` na ficha), então o Mestre não tinha onde lançar XP de quem está com a ficha pela metade. Sem classe não há escada:
  mostra o total, o nível que aquele XP daria e o campo do Mestre — sem repetir o "cadastre a classe" que a ficha já diz logo acima.
  O campo do Mestre ganhou nome pra leitor de tela (`CampoNumero rotulo=`). Tela: `XpDoPersonagem.test.ts` (8 testes).
- **Tabela de XP por nível**: a do livro (igual em 2014 e 2024). O SRD 5.2 na open5e só me deixou conferir dois pontos (64.000 no nível
  10 e 355.000 no 20); o resto veio do livro básico. Multiclasse usa o nível TOTAL.
- Log: toda linha começa com 🏅 ("🏅 Ana ganhou 300 XP (total 1.250)"); o recap da sessão ganhou a seção "XP" com essas linhas.
- **Não cobre**: XP por jogador diferente no mesmo prêmio e subir o nível automático ao bater o limite (decisão, não falta: ver o
  item acima). Calcular o XP pelos monstros derrotados passou a existir no "Encerrar combate" (o Mestre confirma quem conta).

## Efeito de magia na CA (19/10/2026, sem migration)

O Daniel jogou de Paladino e conjurou Escudo da Fé: o app gastava o espaço e ligava a concentração, mas a CA não mudava. Hoje `conjurar` (`lib/magias.ts`) também liga um **Modificador** de campo `"ca"` (o mesmo sistema de "Modificadores" da ficha de classe, então sem coluna nova) para as magias de `EFEITOS_DE_CA`: Escudo da Fé +2 e Velocidade +2 (concentração), Escudo Arcano +5 (sem concentração, **acaba sozinho** no começo do turno de quem conjurou; ver abaixo). **A CA digitada (`p.ac`) nunca é alterada**: as telas mostram `p.ac + efeitosDeCa(p).bonus` (`regras.ts`). Efeito de concentração (`Modificador.concentracao`) só conta enquanto `concentration_on` for o nome dele — perdeu a concentração, a CA volta sozinha. Armadura Arcana fica de fora de propósito (troca a conta da CA, não soma). Tela de CA nova deve usar `efeitosDeCa`. Os espaços de magia agora ficam no cabeçalho da seção Magias (visíveis fechada), e conjurar mostra uma confirmação (`.mg-feito`) **só depois que o banco aceitou** (`gravarMagiaComLog`, 22/12/2026: antes o log e o "Conjurou" saíam mesmo sem salvar); o ↩ Desfazer devolve espaço, concentração e CA juntos. Robô: `e2e/inventario.e2e.ts`.

**Escudo Arcano encerra sozinho** (decidido pelo Daniel em 22/12/2026; antes o jogador encerrava à mão e, se esquecesse, ficava com +5 o
combate inteiro). Está em `avancarTurno`: quando a vez chega em quem tem o efeito ligado, `encerrarNoComecoDoTurno` (`lib/magias.ts`)
desliga só ele (Escudo da Fé e Velocidade ficam), o log diz "Ana: Escudo Arcano terminou" (com `nomeNoLog`) e o ↩ Desfazer devolve.
- **`modificadores` é lista inteira e NÃO passa por `alterarListasDoPersonagem`**: conjurar, encerrar e a ficha de classe gravam sem somar
  `versao_listas`, então essa trava não veria a mudança. Como aqui quem grava é o aparelho de OUTRA pessoa, existe `alterarModificadores`
  (`useSala`): lê a ficha do banco e só grava se `updated_at` ainda for o lido, refazendo a conta se não for. O desfazer de qualquer ação
  que mexa em `modificadores` confere do mesmo jeito.
- **O que sobra**: a escrita do próprio dono continua partindo da tela dele. Se ele mexer nos modificadores no instante em que a vez chega,
  antes de receber o aviso, a lista dele vale por último e pode religar o escudo. E o aparelho que passa a vez só age se já souber que o
  escudo está ligado.

## Subir de nível sobe também os contadores da classe (19/10/2026, sem migration)

Antes só os espaços de magia subiam; Fúria, Pontos de Foco etc. ficavam velhos. `RECURSOS_DE_CLASSE` (`lib/subirDeNivel.ts`) lista, por classe, o contador, o nível em que nasce e os valores da tabela do SRD 5.2 (Fúria, Canalizar Divindade, Segundo Fôlego, Pontos de Foco, Pontos de Feitiçaria, Mãos Consagradas). Sobe o máximo e o que já foi gasto continua gasto; cria o contador só no nível de origem (se a pessoa apagou depois, não recria); dois contadores iguais em classes diferentes (Canalizar Divindade de Clérigo e Paladino) só avisam. Forma Selvagem do Druida fica de fora (a fonte não traz a tabela).

## Dinheiro do personagem no topo da ficha (18/12/2026, sem migration)

O Daniel disse que o dinheiro de cada um estava "muito escondido": as moedas só existiam dentro de
**Inventário e moedas**, seção fechada por padrão e no fim da ficha. Pra saber se dava pra pagar a pousada
era rolar a ficha inteira e abrir a seção. Agora:

- **Cartão "💰 Dinheiro" na `.statsrow`**, ao lado de CA e Iniciativa (`FichaPersonagem.tsx`), com o total
  somado em PO (`resumoEmPo`, em `lib/inventario.ts`, testada) e a conta cheia no `title`. **Não cresceu
  nada na tela**: a 375px a fileira já quebrava em 3 + 2 cartões (medido: 126px com 5 e com 6), então o
  novo ocupa a vaga que sobrava. Monstro não tem bolso — `p.is_npc` fica de fora.
- **Na ficha de quem joga o valor é um botão** que rola até a seção do inventário
  (`irParaParteDaFicha`, a mesma função da fileira de atalhos — antes ela era uma closure dentro de
  `AtalhosDaFicha`). Alvo de toque de ~40px vindo de um `::after` absoluto (o truque do `.minilink`),
  então o cartão não engordou. Na ficha que o Mestre olha é texto, não botão: lá os alvos de atalho nem
  existem, e `irParaParteDaFicha` não faria nada.
- **O cabeçalho da seção mostra `💰 12 PO · 5 PP · 8 PC` com ela fechada** (`cabecalhoExtra`, igual aos
  espaços de magia). Com três tipos de moeda a linha quebra a 375px e o cabeçalho vai de 33px pra 58px —
  o mesmo que "Modificadores" já fazia; foi aceito de propósito, porque a conta cheia é o que se quer ver
  antes de abrir.
- `resumoEmPo` ("12,5 PO", "1.250 PO", "0,05 PO") substituiu o `String(valorEmPo(...)).replace(".", ",")`
  que estava solto no `.inv-resumo`. O baú do grupo (`BauDoGrupo.tsx`) continua com o formato antigo —
  se for mexer lá, passe a usar a mesma função.
- Conferido a 375px com uma sala de teste à parte; `e2e/inventario.e2e.ts` passou sem mudança (ele clica
  em `.fc-sechead` por `hasText`, que continua casando com o texto novo no cabeçalho).
