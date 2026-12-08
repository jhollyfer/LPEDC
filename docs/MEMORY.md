# Memória do curso

**LPEDC** · onde a gente está, para a próxima conversa

> O agente lê no início de toda sessão e atualiza no fim. Histórico vai para `CHANGELOG.md` e
> `DECISIONS.md`.

| Atualizado | Fase atual | Progresso | Status |
|---|---|---|---|
| 2026-12-08 | 12 · Skills do ganeko-skills e Confira (concluída) | 45/45 tarefas | 17 provas e 330 questões no quiz |

## Parou em

As cinco skills de ganeko-skills (MIT) estão em `.claude/skills/`, adaptadas ao curso: `aula`
(escada do conceito, Confira e aula em HTML), `quiz` (socrático, sobre assunto, módulo ou questão de
prova), `revisao-espacada` (FSRS, cartões em `~/.spaced-repetition/`), `mapas` (mapas da
arquitetura do curso) e `video-aula` (vídeo narrado; saída fora do commit). O gerador aceita
`{{confira}}` e o módulo 01 já tem o `### Confira` nos 11 assuntos (`DECISIONS.md` #18). Depois o
Confira entrou nos 189 assuntos, e as 73 aulas do painel ganharam "O problema", "Termos" e
"Confira" (campos `problema`, `termos`, `confira`, exigidos pelo `quiz.mjs --check`). As respostas
foram escritas por agentes e conferidas à mão, quase nenhuma compilada: o dono ainda não leu.
Cada assunto tem também a aula visual `material/NNNN-aula.html` (skill `aula --html`, o `/lesson`
do ganeko), com link no Conceito, e a arquitetura tem mapas gerados por script em
`docs/architecture/` (skill `mapas`). Os agentes apontaram erros no texto que ficaram sem
correção: 0015 contradiz 0014 sobre o aviso do `;` depois do `if`; 0070 diz que o `memset`
garante preenchimento zerado no `fwrite` (o C17 não garante); 0040 chama o `0` de `'\0'`; 0047
lê `int` desalinhado; 0132 cita CORMEN 2012; 0135 diz que o açafrão "pode custar menos por saco".

O curso passou a ser um guia prático (fase 11, `DECISIONS.md` #16). Cada assunto sai com
`### Conceito`, `### Exemplo` e `### Exercícios`; os programas A não aparecem mais com código na
página, só como links para `material/`. Os 189 conceitos foram reescritos em linguagem simples,
com o detalhe técnico mantido: frases curtas, palavras do dia a dia, passos em lista numerada. O
dono pediu para aplicar em tudo e ir ajustando; ele ainda não leu o resultado.

O site usa Tailwind CSS pelo Play CDN, com a marcação dos componentes do Flowbite e Inter em tudo
(`DECISIONS.md` #17). O CSS próprio saiu (`conteudo/curso.css` foi apagado); o tema fica num
`@theme` dentro do `index.html`. O `flowbite.min.js` 4.0.2 é carregado pelo CDN e
`ligarFlowbite()` reinicia os componentes depois de cada tela (accordion, tabs, drawer, modal,
dropdown, tooltip, popover, toast, clipboard). Sem rede a página abre sem estilo e sem esses
componentes, mas sem erro de script. Falta acertar: o botão de copiar cobre o fim de linha longa de
código no painel estreito, e no celular o speed dial cobre um canto do texto do guia. Para testar sem acesso ao jsdelivr:
`LPEDC_CDN_LOCAL=<pasta com node_modules de @tailwindcss/browser e flowbite> node quiz-navegador.mjs`.
O dono autorizou enviar direto para a `main`; a branch `claude/tender-meitner-191q2q` anda junto.

Todo o texto passou por uma revisão de linguagem (fase 10): as 218 fontes dos módulos, os guias da
raiz, `PROVAS.md`, `SIMULADOS.md` e os textos de interface do `index.html`. A revisão tirou vício,
repetição e enchimento e uniformizou termos; não mexeu em código, número, citação, gabarito nem
enunciado de prova. `_fontes/`, `provas-ppgi-ufam/`, `PRD.md`, `DECISIONS.md` e o histórico de
`CHANGELOG.md` ficaram de fora. Convenções fixadas: "assunto NNNN" no texto corrido e "Veja NNNN."
no fim do gabarito; "o `qsort`"; "quadro" (não "frame"); "ABB" nos guias de prova e "BST" no curso.
O trabalho está na branch `claude/tender-meitner-191q2q` (a sessão não podia enviar para a `main`).

O acervo tem as 17 provas de mestrado com prova escrita de 2016 a 2026 (330 questões, 47 anuladas).
As cinco de 031/2024 a 014/2026 vieram das páginas de seleções encerradas do site do PPGI
(`ppgi.ufam.edu.br/encerrados.html`), com gabarito final. De 2020/2 a 2022 a seleção foi só por
projeto e títulos; o doutorado de 2026 não publicou prova. O caderno da 014/2026 é escaneado e foi
transcrito à mão. São 73 aulas e 18 grupos de questões parecidas.

Cada prova tem o campo `selecao` (semestre, ex.: `2026/1`), exigido pelo `quiz.mjs --check` e
mostrado na lista do quiz. De 2019/2 em diante o semestre está no caderno, no gabarito ou na página
do PPGI; de 2016/2 a 2019/1 foi deduzido pela regra que vale para todos os outros (edital do
1º semestre do ano N é a seleção N/2; do 2º semestre, a seleção N+1/1).

A prova de 27/11/2026 (edital 070/2026, seleção 2027/1; o caderno vale também para o 071/2026, do
doutorado) entrou no acervo, no `PROVAS.md` e no quiz: 12 provas, 230 questões. O gabarito é o
preliminar da banca e bateu com a resolução do curso nas 20 questões. Os assuntos 0065, 0087 e
0154 ganharam aula (agora são 70).

O link **Curso** abre o prefácio. O livro tem oito partes, 29 módulos e 189 capítulos. Os 304 arquivos
Markdown abastecem o leitor e o acervo no mesmo `index.html`. O quiz abre na página inicial.

O curso lê como livro (`DECISIONS.md` #13). Cada assunto é um capítulo no `.md` do módulo, com
Conceito, Exemplos de uso e Exercícios juntos. Os 189 conceitos estão em texto corrido, com a fonte
dentro do texto; o modelo é o 0005 printf. O README é o sumário, gerado pelo `gerar.mjs` a partir
de `fases.json`, com link para cada assunto. O `conferir-texto.py` dá 0 problema nos 29 módulos.

No quiz, o tópico 3 virou quatro subtópicos (3.1 Lista, 3.2 Fila, 3.3 Pilha, 3.4 Vetor e matriz),
marcados à mão nas 54 questões; `quiz-navegador.mjs` passou nas 210.

O painel da direita do quiz ensina o assunto (fase 8). Tem três abas: **Aula**, **Resumo** e
**Para pensar**. Cada um dos 67 assuntos citados nas questões tem uma aula em
`_gerador/aulas/NNNN.json` (o que é, como funciona, características, vantagens, desvantagens,
exemplo, `passos` com figura, custos, como a prova cobra, fontes). As figuras dos passos usam os
ícones do curso (`arvore`, `vetor`, `lista`, `pilha`, `hash`, `arvoreB`, `texto`) e saem em
`quiz/figuras/aula-NNNN-k.svg`. Questão de afirmações tem `contrapontos`, um por afirmação, que
provocam sem dizer se é verdadeira ou falsa (o `quiz.mjs --check` barra as palavras que entregam).
Depois de responder, o porquê aparece num bloco só no topo do painel. As questões repetidas entre
provas estão em `_gerador/parecidas.json` (13 grupos): o Resumo mostra o link e o conteúdo comum
é igual nas duas. Convenções das aulas e das questões: altura em arestas (ou "níveis" dito na
frase), "BST" como nome, uma comparação de chave por volta na busca binária.

## Próximos passos

- Ler por amostra o Confira dos módulos e das aulas; corrigir o que estiver errado com `/aula`.
- Quando sair o gabarito definitivo da 070/2026, conferir as letras e anuladas em `PROVAS.md`,
  `provas-ppgi-ufam/2026-070-prova-conhecimento.md` e `_gerador/provas/2026-070.json`.
- O plano de estudo do `PPGI.md` ("Comece aqui") ainda é o de 09/11 a 27/11; decidir com o dono se
  vira plano para a próxima seleção.

Ao mudar a lista de arquivos Markdown ou seus títulos, atualize o índice com
`node _gerador/conteudo.mjs`.

Os erros técnicos que a passada de texto apontou foram corrigidos (fase 10.2), cada um conferido
antes: conta refeita, código compilado com as flags de estudo ou fichamento lido. Texto da banca
ficou como no caderno ("setorne" na 023/2018 Q11, a alternativa truncada da 053/2016 Q08). Sobrou:

- Citações sem fichamento para conferir no livro (`_fontes/` não tem Cormen, Kleinberg e Tardos nem
  K&R): 0139 (troco no Cormen cap. 14), 0180 (Cormen sem capítulo), 0164 ("Cap. 27" em "Para ler
  mais"), 0188 (bin packing passou de Kleinberg cap. 11 para Cormen cap. 35; os fatores 1,7 e 11/9
  saíram por falta de fonte), 0031 (o valor 8 MB da pilha).
- K&R citado como 1988 (edição em inglês) nos módulos 01, 02, 03, 08 e 27 e como 1989 (Campus) nos
  demais. LINTZMAYER; MOTA descrito de jeitos diferentes nos módulos 17, 18, 21 e 26.
- Gabarito do POSCOMP "a conferir no gabarito oficial" em dez módulos: o repositório não tem o
  caderno e o proxy da sessão bloqueia o PDF.
- Módulo 14: onze gabaritos de prova só com a letra (l. 435, 467, 597, 617, 681, 718, 779, 853, 980,
  1120 e 060/2019 Q02).
- 0023: o fluxograma mostra só o `break` do preço zero; o código tem também o da leitura que falha.
- Forma: letra do gabarito ora `**B.**`, ora `**(B).**`; `RULES.md` §5 pede "peça para modificar o
  programa" e também "todo exercício do zero", e §6 fala em "completar, consertar"; `PRD.md` §5
  ainda diz que o curso não tem site.

0. As aulas, os contrapontos e a varredura das 210 questões foram feitos por agentes e conferidos
   por `quiz.mjs --check` e `quiz-navegador.mjs`; o dono ainda não leu tudo. A skill `humanizer-pt`
   não estava instalada: a passada de texto foi feita à mão pela regra de `RULES.md` §3. Rodar a
   skill quando houver.
1. A passada de texto da fase 10 usou a skill `humanizer` (em inglês) com a regra de `RULES.md` §3;
   a `humanizer-pt` e o `auditoria_pos_edicao.py` continuam não instalados.
2. Conferir à mão citações sem capítulo ou sem fonte apontadas na reescrita: 0018 (tabela de
   saltos), 0019 (Deitel cap. 4), 0058 (centavos), 0095 (Hoare 1960 no Cormen cap. 7), 0146
   (Knuth fora do "Para ler mais"), 0168, 0180 (custo do pigeonhole), 0182 (Euler 1736), 0188
   (11/9 do FFD).
3. Decidir com o dono se os guias da raiz (PPGI, TRILHA, PROVAS, SIMULADOS) também viram texto de
   livro; hoje seguem as três partes de #12.
4. 0074: o 1º e o 2º bloco de código são iguais; trocar o 2º pelo `contador.h` (mexe em código).
5. As questões dos módulos ainda usam 5 alternativas (A a E); as provas desde 2022 usam 4.
6. Altura da árvore B com t = 100 e 1 milhão de chaves: a dica da 2017-055 Q10 diz "no máximo 2" e
   a da 2019-033 Q13 diz "uns 3" (arestas contra níveis). Uniformizar.
7. As figuras das aulas somam cerca de 20 MB porque cada SVG embute a fonte; dá para trocar por
   uma fonte compartilhada.

## Contexto importante

- Sobre as provas (gabarito, formato, data): `PROVAS.md` e `PPGI.md`.
- A branch `claude/inspiring-einstein-y1aulj` no GitHub é antiga e já está toda na `main`; o proxy
  da sessão na nuvem recusa apagá-la. O dono apaga pela página de branches.

## Lições

> Uma linha por correção do dono. Lida no início de toda sessão.

| Data | Erro | Regra que evita | Vale para |
|---|---|---|---|
| 2026-11-09 | Conteúdo em `README.md` dentro de cada pasta de módulo | Todo markdown de conteúdo fica na raiz, um `.md` por módulo | gerador e qualquer `.md` novo |
| 2026-11-26 | Os `.md` foram removidos na mudança de apresentação do livro | Manter Markdown como fonte dos capítulos para reaproveitar o material em um futuro app React | conteúdo e leitor do livro |
| 2026-11-09 | Trabalho deixado em outra branch | Só existe a `main`; commit e push direto nela | todo commit |
| 2026-11-10 | Revisão por busca de padrão (sed/grep) apresentada como leitura | Cada arquivo é lido inteiro; o agente entrega um registro por arquivo e a cobertura é conferida | revisão de texto em lote |
| 2026-11-12 | Dica do quiz encurtada até virar tautologia, e bloco de código colado no texto quebrou o exemplo no celular; testei uma questão só | Cada conceito tem definição de 10+ palavras e `Ex.:`, conferido pelo `quiz.mjs --check`; toda mudança no quiz roda `quiz-navegador.mjs` nas 210 questões | quiz das provas |
| 2026-11-13 | Conceito virou glossário em tópicos e o módulo foi partido em três blocos; o dono não conseguia estudar | Conceito é texto de livro (problema, intuição, definição com fonte, peça por peça) e o assunto fica inteiro; mudança de formato em lote começa por um piloto mostrado ao dono | todo texto de estudo |
| 2026-11-26 | Painel do quiz só com definições curtas e o porquê embaixo de cada alternativa | No quiz o dono quer aprender na própria questão: aula com conceito da literatura, passo a passo desenhado, contraponto que não entrega a resposta e o porquê num bloco só à direita; tela limpa, sem caixa dentro de caixa | quiz das provas |
| 2026-11-28 | Contagem do "O que caiu" (`PPGI.md`) atualizada somando a prova nova aos números antigos, que já estavam errados | Toda contagem por tópico, formato e assunto sai de recontagem em `_gerador/provas/*.json`, nunca de soma sobre o número anterior | `PPGI.md` e qualquer estatística das provas |
| 2026-11-09 | Commits com agente como autor e coautor | Autor único Jhollyfer, sem linha de coautoria | todo commit |

## Problemas conhecidos

- A auditoria do `humanizer-pt` acusa BLOQUEIO em "vestígios de ferramenta": falso positivo, explicado em `TEST-PLAN.md` §3.

## Links úteis

- Quiz: https://jhollyfer.github.io/LPEDC/ (Pages: `main`, raiz)
- Repositório: https://github.com/jhollyfer/LPEDC · Padrão: https://github.com/jhollyfer/maiyu-pattern
