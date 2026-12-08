---
name: lesson
description: Melhora um assunto do LPEDC pela escada da aula (cenário, o que quebra, por quê, nome, solução) e escreve o Confira; com --html, gera também uma aula visual em HTML do assunto.
disable-model-invocation: true
argument-hint: "<NNNN | módulo, ex.: 0005 ou 02-> [--html] [--dark]"
---

Adaptada da skill `lesson` de ganeko-skills (MIT, `../LICENSE-ganeko-skills`). Uma **aula** ensina um
conceito a partir do problema que obriga o conceito a existir. Quem lê termina numa sentada e sabe
explicar depois.

## Passos

1. **Escopo.** Um assunto `NNNN` por vez. Com um módulo (`02-`), faça os assuntos dele em ordem. Leia
   antes `docs/RULES.md` §3 e `docs/MEMORY.md`. Pronto quando o assunto e o `texto.md` estiverem abertos.

2. **Fontes.** Só o que está no repositório: os fichamentos de `_fontes/` e as obras do "Para ler
   mais" do `modulo.md`. Nomes e definições do Cormen. Nada de memória sem fonte. Pronto quando cada
   afirmação nova tiver a fonte `(AUTOR, ano)`.

3. **Escada no conceito.** Confira se o conceito sobe os degraus, um por parágrafo:
   1. um cenário real e simples (feira, ônibus, Pix);
   2. o que quebra, mostrado com nomes e valores;
   3. por que quebra;
   4. só então o nome técnico, em **negrito**;
   5. como se resolve, dizendo que parte do problema cada peça remove.

   Reescreva só o degrau que falta. Não mexa em código, gabarito, título nem numeração (`RULES.md` §2).

4. **Confira.** No fim do `texto.md`, depois do `{{fluxograma}}`, o marcador `{{confira}}` e de 3 a
   5 perguntas numeradas que fazem aplicar o conceito num caso **novo**. Cada uma é seguida de
   `<details><summary>Resposta</summary>` com 1 a 3 frases, a conclusão primeiro. A resposta não
   começa com número seguido de ponto. Modelo: `_gerador/modulos/01-fundamentos/0005-printf/texto.md`.

5. **Conferir.** `cd _gerador && npm run gerar -- <módulo>` e `python3 conferir-texto.py <módulo>`
   com `0 problema(s)`. Código citado numa resposta compila com as flags de estudo.

6. **Com `--html`:** escreva `material/NNNN-aula.html` no estilo de [`STYLE.md`](STYLE.md): abre
   com o **mapa** (um desenho de 4 a 7 peças com o conceito em destaque), sobe a escada com um
   desenho por degrau quando o desenho explica melhor, e fecha com **Termos** (uma linha por termo,
   com `Evite:` para sinônimos fracos), **Confira** (as perguntas do passo 4, resposta num clique) e
   **Fontes** (uma marcada como próxima leitura). Sem comparar com outra linguagem.
