# Arquitetura do curso

**LPEDC** · como o material está montado e como o texto vira `.md`

<img src="architecture/v1.png" width="900" alt="Mapa da arquitetura do LPEDC">

## 1. Peças

```
LPEDC/
├── README.md                  a entrada do guia (o sumário é gerado; o resto, à mão)
├── PPGI.md  TRILHA.md  PROVAS.md  SIMULADOS.md   guias (escritos à mão)
├── 01-fundamentos.md ...      gerados: um por módulo; cada assunto tem conceito, exemplo e exercícios
├── material/                  a única pasta de conteúdo: tudo o que se roda ou se vê
│   ├── A003.c  A004.c ...     exemplos resolvidos
│   ├── E007.c ...             exercícios (esqueleto vazio; a resposta vai dentro do arquivo)
│   ├── P0101.c ...            lista prática (P + número do módulo + número na lista)
│   ├── 0002-ideia.svg  0002-fluxograma.svg   desenhos do assunto (gerados)
│   ├── 0076-lista.c  0076-lista.h ...        apoio (TAD) do assunto, com o número dele no nome
│   └── legenda.svg            formas e cores (gerado)
├── _respostas/<modulo>/       uma resolução de cada exercício (e os apoios das respostas)
├── _gerador/modulos/<modulo>/ FONTE dos .md: modulo.md, e por assunto texto.md e desenhos.mjs
├── _gerador/arquivos.json     quais A, E e apoios pertencem a cada assunto
├── _gerador/fases.json        a rota do jogo: ordem das etapas, mundo e missão de cada módulo
├── _fontes/                   sumário, fichamentos dos livros e provas do PPGI
├── docs/  AGENTS.md  rodar    documentação viva, instruções de agentes e auxiliar do conferir.sh
├── index.html  .nojekyll      quiz das provas e leitura do curso (GitHub Pages, raiz da main)
├── conteudo/                  leitor, sumário, índice do acervo e bibliotecas locais
├── quiz/                      gerado: questoes.js e figuras/*.svg do quiz
├── _gerador/trilha/           FONTE da trilha: requer, porquê e "saia sabendo" de cada assunto
├── _gerador/provas/           FONTE do quiz: <slug>.json (questões e porquês) e <slug>.figuras.json
├── provas-ppgi-ufam/          provas de 2016 a 2019 com os recortes das figuras
```

Gerar: `cd _gerador && npm run gerar -- 01-` (só o módulo 01). Nunca edite o
`01-fundamentos.md` (ou outro `.md` de módulo na raiz) à mão: ele é
sobrescrito. **Todo arquivo do curso fica numa só pasta, `material/`** (`DECISIONS.md` #9): exemplos,
exercícios, lista, desenhos e apoios. Escreva os links do texto a partir da raiz (`material/0002-ideia.svg`).
Ao criar assunto ou exercício novo, acrescente os nomes em `_gerador/arquivos.json`.

Ferramentas: `gcc` (C17) com as flags de estudo (AddressSanitizer e UBSan), Node para o gerador
(`_gerador/gerar.mjs`, com `roughjs` e `dagre` para os desenhos) e Python 3 para
`_gerador/conferir-texto.py`. O quiz sai de `cd _gerador && node quiz.mjs` (`--check` confere letra contra o `PROVAS.md`, porquê de toda alternativa e figura citada). O GitHub Pages publica a raiz da `main`, sem build, servidor de aplicação ou banco.

O início do guia abre em `#conteudo`. A ordem das oito partes e dos módulos vem de `_gerador/fases.json`.
O leitor carrega o Markdown do módulo enquanto você passa por assuntos como
`#conteudo/01-fundamentos#0005--printf`. O acervo fica em `#conteudo/arquivos`.
Os Markdown são a fonte do guia e poderão ser usados como base em um aplicativo React.
Ao mudar arquivos ou títulos, rode `node _gerador/conteudo.mjs` e inclua `conteudo/arquivos.json` no commit.

O leitor usa Marked 18.3.0 para converter o Markdown, DOMPurify 3.5.0 para sanitizar o HTML e
github-slugger 2.0.0 para montar as âncoras. As bibliotecas e licenças ficam em `conteudo/vendor/`.

O visual é Tailwind CSS v4 pelo Play CDN (`@tailwindcss/browser@4`, do jsdelivr), com os componentes
no padrão do Flowbite 4. As classes utilitárias ficam no HTML do `index.html` e nos templates em JS
(`index.html` e `conteudo/curso.js`); não há arquivo `.css`. O `<style type="text/tailwindcss">` do
`index.html` guarda o tema (os tokens do Flowbite apontando para as cores do curso, claro e escuro)
e a tipografia do texto que sai do Markdown, em `.curso-leitura`.

O `flowbite.min.js` (4.0.2, do jsdelivr) entra no fim do `<body>`, antes dos scripts do site, sem o
`flowbite.min.css`. Os componentes são ligados pelos atributos `data-*` dele: Accordion (degraus da
trilha, partes do sumário, "outras alternativas"), Tabs (Aula, Resumo, Para pensar), Drawer (sumário
do guia no celular), Modal (zerar progresso e atalhos de teclado), Dropdown (tema), Tooltip, Popover
(assunto citado na questão), Dismiss (banner do dia e toasts), Clipboard (blocos de código) e Speed
dial (guia). Como as telas trocam por `innerHTML`, toda função de tela termina em `ligarFlowbite()`
(no `index.html`), que fecha modal e drawer abertos, tira do registro as instâncias de elementos que
saíram da página e chama `initFlowbite()`. O leitor do guia usa a mesma função por `window.LPEDC`
(`ligar`, `toast`, `botaoCopiar`). Três cuidados para quem mexer:

- o estado de um Accordion ou de uma aba fica no DOM (`aria-expanded`, `aria-selected`, classe
  `hidden`), e o Flowbite lê esse estado a cada `initFlowbite()`; elemento que fica na página entre
  uma tela e outra precisa de `id`, senão ganha um segundo ouvinte de clique;
- Tooltip e Popover fechados ficam com `display: none` (regra no `<style>`), porque invisíveis e
  posicionados pelo Popper eles esticavam a página;
- os `<details>` que vêm do Markdown e o painel "Antes de responder" (a tecla H mexe nele) continuam
  nativos.

Sem rede o CDN não responde: a página abre sem estilo e sem os componentes, mas sem erro de script.
Para o `quiz-navegador.mjs` rodar assim, aponte `LPEDC_CDN_LOCAL` para um `node_modules` com
`@tailwindcss/browser` e `flowbite`.

## 2. Numeração

Assunto `N` (ex.: 0002 → N = 2):

- exemplos: `A(2N-1)` e `A(2N)` → 0002 tem `A003.c` e `A004.c`
- exercícios: 4 por assunto, escolhidos do bloco original `E(6N-5)` a `E(6N)` → 0002 manteve 4 dos 6 (`E007.c` a `E012.c`)

Sempre 3 dígitos (4 a partir de 1000: `E1000.c`). Sempre 2 exemplos e 4 exercícios por assunto; a numeração dos exercícios tem buracos.

## 3. Do texto ao `.md`

1. A fonte de cada módulo é `_gerador/modulos/<modulo>/modulo.md` mais um `texto.md` e um
   `desenhos.mjs` por assunto.
2. Os enunciados dos exercícios e da lista saem do bloco de comentários do topo dos `.c`
   (`RULES.md` §5 e §6).
3. O gerador (§1) monta o `.md` na raiz e os SVGs `NNNN-ideia.svg` e `NNNN-fluxograma.svg` em
   `material/`. Cada assunto vira `## NNNN · Título` com `### Conceito` (o que vem antes de
   `{{exemplo}}` no `texto.md`), `### Exemplo` (o que vem depois, mais a lista com os links dos exemplos A) e
   `### Exercícios` (os E). Depois do último assunto vêm a lista, os desafios e as questões.
4. O gerador também reescreve o sumário do `README.md`, entre `<!-- sumario:inicio -->` e
   `<!-- sumario:fim -->`: a rota de `fases.json`, com link para cada assunto.

## 4. Linguagem do domínio

| Termo | Significa |
|---|---|
| módulo | o `.md` numerado da raiz (`01-fundamentos.md`) |
| assunto | `## NNNN · Título`: conceito, exemplo (ideia, código e fluxograma, mais os links dos exemplos A) e exercícios |
| conceito | a explicação do assunto em texto corrido e linguagem simples, com a obra citada `(AUTOR, ano)` em cada definição; a referência completa fica em "Para ler mais" |
| exemplo (A) | programa resolvido que mostra outra faceta do assunto |
| exercício (E) | esqueleto vazio para a pessoa codificar, com enunciado e saída esperada |
| lista prática (P) | 30 exercícios por módulo no estilo da prova |
| prova | Prova de Conhecimentos do Mestrado do PPGI/UFAM (`PRD.md`) |

## Fluxos

Gerados por `docs/architecture/draw_flows.py` (`docs/architecture/render.sh` redesenha tudo).

<img src="architecture/flows/1-gerar-modulo.png" width="760" alt="Fluxo 1: gerar um módulo">

<img src="architecture/flows/2-gerar-quiz.png" width="760" alt="Fluxo 2: gerar o quiz">

<img src="architecture/flows/3-ler-navegador.png" width="760" alt="Fluxo 3: ler o guia no navegador">

<img src="architecture/flows/4-publicar.png" width="760" alt="Fluxo 4: publicar no GitHub Pages">
