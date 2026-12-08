---
name: quiz
description: Quiz socrático sobre um assunto do LPEDC, um módulo, uma questão de prova do PPGI ou um arquivo, uma pergunta com nota por vez. Use para "/quiz", "me testa sobre…". Ensinar do zero é a skill lesson.
argument-hint: "<NNNN | módulo | prova, ex.: 2026-070 q12 | caminho>"
---

Adaptada da skill `quiz` de ganeko-skills (MIT, `../LICENSE-ganeko-skills`). O quiz confere se a
pessoa **entendeu**: decisões, alternativas e custos. A fonte não está em revisão.

## Passos

1. **Ler a fonte** em silêncio: o assunto no `.md` do módulo (conceito, exemplo, Confira); o módulo
   inteiro; a questão em `_gerador/provas/<slug>.json` com o porquê e a aula `_gerador/aulas/NNNN.json`;
   ou o arquivo `.c` em `material/`. Pronto quando cada pergunta aponta para um trecho.

2. **Montar 5 a 8 perguntas**, a mais importante primeiro, sobre **escolhas e custos**, **falhas**
   (comportamento indefinido, estouro, vazamento), **números e limites** (complexidade, tamanho de
   tipo), **como a prova cobra**. Pelo menos uma sobre falha ou custo. Diga quantas são e faça a primeira.

3. **Uma pergunta por mensagem**, curta e concreta. Em "não sei", dê uma pista antes; explique só
   se continuar travado.

4. **Corrigir** em quatro partes: **o quê**, **por quê**, **alternativa**, **custo** (num conceito:
   quando *não* usar). Em até 8 linhas: ✅ completa · 🟡 parcial · ❌ errada; o que acertou e a parte
   que faltou; erro de fato corrigido citando a fonte; **resposta modelo** em 2 a 3 frases; a
   próxima pergunta na mesma mensagem.

5. **Fechar** com o placar (✅/🟡/❌ por pergunta), os 2 ou 3 pontos fracos com o assunto `NNNN` para
   reler e os problemas achados no material. O quiz só lê: nenhum arquivo muda.

Fale como um colega mais experiente: elogie só o que estiver certo de fato. Tudo em C, sem comparar
com outra linguagem.
