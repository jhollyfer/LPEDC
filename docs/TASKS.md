# Tarefas do curso

**LPEDC** · divididas em fases

> Atualiza no mesmo commit em que a tarefa começa ou termina.

**Resumo:** 40 tarefas feitas · 1 substituída · 0 em andamento · 0 a fazer · atualizado 2026-11-29

Status: `A fazer` · `Em andamento` · `Feita` · `Bloqueada` (com motivo nas notas).
Prioridade: `Alta` · `Média` · `Baixa`.

## Fase 1 · Conteúdo (5/5)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 1.1 | Gerador de `.md` e de desenhos | Alta | Feita | `_gerador/` |
| 1.2 | Fichamentos dos livros | Alta | Feita | `_fontes/` |
| 1.3 | 29 módulos com assuntos, exemplos, exercícios e respostas | Alta | Feita | |
| 1.4 | Lista prática de 30 exercícios por módulo | Alta | Feita | |
| 1.5 | Mapa edital → assuntos | Alta | Feita | `PPGI.md` |

## Fase 2 · Revisão (5/5)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 2.1 | Um `.md` por módulo na raiz, sem markdown em subpasta | Alta | Feita | `DECISIONS.md` #1 |
| 2.2 | Revisão de texto: repetição e vícios de linguagem | Alta | Feita | verificador `conferir-texto.py` |
| 2.3 | Humanizer (`humanizer-pt` e `humanizer`) em todo o texto e nos enunciados | Alta | Feita | callouts quebrados unidos |
| 2.5 | Passada estrita de humanizer em cada `.md` (texto, enunciados, fichamentos) e dica repetida tirada pelo gerador | Alta | Feita | registro por arquivo conferido |
| 2.4 | Filosofia do `maiyu-pattern`: `AGENTS.md`, `docs/`, autor único | Alta | Feita | `DECISIONS.md` #3 e #4 |

## Fase 3 · Acertos apontados na revisão (3/3)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 3.1 | 0180: TIP do pigeonhole partido em dois callouts | Média | Feita | |
| 3.2 | 0185: conta das casas desperdiçadas em `m` e `s` | Média | Feita | eram 15 de 25, não 4 × 4 |
| 3.3 | 0110: "ali o grau é a distância" era ambíguo | Baixa | Feita | "prova do PPGI" e "prova do mestrado" ficam: nomeiam a mesma prova |

## Fase 4 · Provas reais (4/4)

Provas recebidas: 11 cadernos de 2016 a 2023 em `_fontes/provas-ppgi.md`; só a 071/2023 tem gabarito oficial.

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 4.1 | Ajustar as "Questões no estilo da prova" dos módulos ao formato e ao nível das provas reais | Alta | Feita | 10 a 18, 22 e 28 reescritos; os outros com afirmações e código |
| 4.2 | Registrar no `PPGI.md` o que cai e com que frequência, ligado a módulo e assunto | Alta | Feita | `PPGI.md`, "O que caiu de 2016 a 2023" |
| 4.3 | Simulados completos de 20 questões com gabarito comentado | Alta | Feita | `SIMULADOS.md`: 3 simulados, 4 alternativas |
| 4.4 | Resolver as 210 questões das 11 provas, com letra, justificativa e assunto do curso | Alta | Feita | `PROVAS.md`: 13 sem letra (figura ausente); 071/2023 com gabarito oficial |

## Fase 5 · Quiz das provas e guia de estudo (7/7)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 5.1 | Quiz das 11 provas no GitHub Pages, com o porquê de cada alternativa e as figuras no traço do curso | Alta | Feita | `index.html`, `quiz/`, fonte em `_gerador/provas/`, gerado por `_gerador/quiz.mjs` |
| 5.2 | Conferir as 11 provas com os PDFs da banca (Drive do PPGI): cadernos de 2022 e 2023, gabarito oficial, texto, figuras e observações | Alta | Feita | 020/2023 Q06 B→C e Q09 →A; 2016 a 2019 sem divergência de letra |
| 5.3 | Conceito e exemplo antes de responder, em cada questão | Alta | Feita | campo `dica` no JSON; `quiz.mjs --check` exige |
| 5.4 | Conceitos curtos com o assunto do curso e interface redesenhada (skill de taste, estilo editorial-greeting) | Alta | Feita | `[NNNN]` vira link para a seção do módulo; até 110 palavras |
| 5.5 | Trilha de conceitos: os 189 assuntos em escada de pré-requisitos, priorizando o que cai na prova | Alta | Feita | `#trilha`; fonte em `_gerador/trilha/*.json`; `quiz.mjs --check` confere a ordem |
| 5.6 | Guia de estudo em três partes (conceitos com fonte, exemplos, exercícios) nos 29 módulos e nos guias da raiz | Alta | Substituída por 5.7 | `DECISIONS.md` #12; `conferir-texto.py` exige a forma e a fonte; humanizer ainda não passou |
| 5.7 | Curso como livro: cada assunto é um capítulo (conceito, exemplos, exercícios juntos), conceito em texto corrido com fonte nos 189 assuntos, README como sumário gerado | Alta | Feita | `DECISIONS.md` #13; `conferir-texto.py` reprova glossário; humanizer-pt ainda não passou |
| 5.8 | Quiz: tópico 3 do edital separado em Lista, Fila, Pilha e Vetor e matriz, no painel e no filtro | Média | Feita | subtópicos 3.1 a 3.4 no `topico` de `_gerador/provas/*.json`; questão de mais de uma estrutura entra em todas; `PPGI.md` segue a mesma divisão |

## Fase 6 · Leitura no site (1/1)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 6.1 | Abrir os Markdown em sub-rotas do `index.html` | Alta | Feita | 304 arquivos em `#conteudo/arquivos`, com imagens e âncoras conferidas |

## Fase 7 · Livro digital (2/2)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 7.1 | Organizar o leitor como livro, com páginas por capítulo | Alta | Feita | Oito partes, 29 módulos e 189 capítulos |
| 7.2 | Restaurar Markdown como fonte do livro | Alta | Feita | 304 arquivos `.md` nos caminhos originais |

## Fase 8 · Painel do quiz que ensina (6/6)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 8.1 | Piloto: aula por assunto, contraponto por afirmação e o porquê em bloco único no painel da direita | Alta | Feita | aceito pelo dono em 2026-11-26 |
| 8.2 | Aula dos 67 assuntos citados nas questões, com passo a passo desenhado e fontes | Alta | Feita | `_gerador/aulas/NNNN.json`; figuras em `quiz/figuras/aula-NNNN-k.svg` |
| 8.3 | Contraponto nas questões de afirmações das 11 provas | Alta | Feita | campo `contrapontos` em `_gerador/provas/*.json` |
| 8.4 | Painel em abas (Aula, Resumo, Para pensar) com visual limpo | Alta | Feita | referência: `adacaibs` |
| 8.5 | Passada de texto nas 67 aulas e varredura das 210 questões (coerência, aula que abre, dica que entregava a resposta) | Alta | Feita | 124 questões ajustadas; nenhum gabarito ou enunciado mudou |
| 8.6 | Questões repetidas entre provas com conteúdo igual e link | Média | Feita | `_gerador/parecidas.json`, 13 grupos |

## Fase 9 · Provas de 2024 a 2026 (2/2)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 9.1 | Prova do edital 070/2026 (seleção 2027/1) no acervo, no `PROVAS.md` e no quiz, com aula, contraponto e figura | Alta | Feita | gabarito preliminar de 27/11/2026 bate com a resolução do curso nas 20; aulas novas 0065, 0087 e 0154 |
| 9.2 | As cinco provas que faltavam (031/2024, 092/2024, 048/2025, 098/2025, 014/2026), achadas no site do PPGI, com gabarito final | Alta | Feita | 100 questões, 17 anuladas; nas válidas a resolução bate com o gabarito; 014/2026 transcrita de caderno escaneado; aulas novas 0020, 0153 e 0155 |

## Fase 10 · Passada de texto (2/2)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 10.1 | Passada de texto em todos os `.md` e no `index.html`: vícios de linguagem, repetição, linguagem simples e termos uniformes | Alta | Feita | cada fonte lida inteira por agente, um relatório por grupo de módulos; `conferir-texto.py` contra `e123e13` e `quiz.mjs --check` com 0 problema; os erros técnicos vistos e não corrigidos estão em `MEMORY.md` |
| 10.2 | Corrigir os erros técnicos apontados na 10.1, mantendo o que é texto da banca | Alta | Feita | cerca de 90 itens em 29 módulos e no `PROVAS.md`; código alterado em 0115, 0122 e A216, compilado com as flags de estudo; pendências sem fonte em `MEMORY.md` |

## Fase 11 · Guia prático e site em Tailwind (3/3)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 11.1 | Site em Tailwind CSS (Play CDN) com componentes Flowbite e fonte Inter | Alta | Feita | `DECISIONS.md` #17; `quiz-navegador.mjs` com 0 problema nas 330 questões, servindo o CDN de uma cópia local (`LPEDC_CDN_LOCAL`) |
| 11.2 | Guia no lugar de livro: um exemplo por assunto, programas A por link, textos do site e do README | Alta | Feita | `DECISIONS.md` #16; mudança no `gerar.mjs` |
| 11.3 | Conceitos dos 189 assuntos em linguagem simples, com o detalhe técnico mantido | Alta | Feita | aplicado em tudo a pedido do dono, sem piloto; `conferir-texto.py` com 0 problema nos 29 módulos |

## Fase 12 · Skills do ganeko-skills e Confira (5/5)

| # | Tarefa | Prioridade | Status | Notas |
|---|---|---|---|---|
| 12.1 | Trazer as skills de ganeko-skills para `.claude/skills/` (aula, quiz, revisao-espacada, mapas, video-aula) e o `### Confira` no gerador; piloto no módulo 01 | Alta | Feita | `DECISIONS.md` #18; `conferir-texto.py 01-fundamentos` com 0 problema |
| 12.2 | Confira nos módulos 02 a 29 e escada conferida no conceito | Alta | Feita | 178 assuntos, 3 perguntas cada; nenhum conceito precisou de degrau novo; `conferir-texto.py` com 0 problema nos 29 módulos; 0051 passou a citar os três tipos `char` |
| 12.3 | `problema`, `termos` e `confira` nas 73 aulas do painel do quiz | Alta | Feita | o `index.html` mostra "O problema", "Termos" e "Confira"; `quiz.mjs --check` exige os três campos e deu 0 erros |
| 12.4 | `/lesson` (skill `lesson --html`) em todos os 189 assuntos: `material/NNNN-aula.html` com mapa, escada, desenhos, Termos, Confira e Fontes | Alta | Feita | CSS e JS compartilhados (`material/aula.css`, `aula.js`); o gerador põe o link na seção Conceito; HTML, `.check` e SVG validados por script em todas |
| 12.5 | `/arch-maps` (skill `mapas`) na arquitetura do curso | Média | Feita | `docs/architecture/` (LLD e 4 fluxos) e `docs/assets/hld-light.png` no README |

---

## Como escrever uma tarefa

Antes de começar, a tarefa tem um resultado claro, dependências listadas, arquivos identificados e
critério de aceite (o de `TEST-PLAN.md` §4). Ao terminar: resultado conferido e status atualizado.
