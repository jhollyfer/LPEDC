## 0027 · Juntando tudo

Cada assunto do módulo resolveu um pedaço: repetir enquanto algo vale,
repetir pelo menos uma vez, contar, sair no meio, sortear. Um programa de
verdade quase nunca usa uma peça só. Aqui você monta um jogo inteiro com
todas elas. Assim você vê as peças juntas e treina a pergunta mais
importante sobre um laço: como ele termina.

O jogo é o **craps**, o jogo de dados da mesa de cassino (DEITEL; DEITEL,
2011, cap. 5). Você lança dois dados e olha a soma. No **primeiro**
lançamento, 7 ou 11 **ganha** na hora, e 2, 3 ou 12 **perde** na hora.
Qualquer outra soma (4, 5, 6, 8, 9 ou 10) vira o **ponto**, que é o número
que você precisa repetir. Daí em diante, você lança de novo até acontecer uma
de duas coisas: sair o ponto, e você **ganha**, ou sair um 7, e você
**perde**. As outras somas não fazem nada.

Cada regra vira uma peça que você já conhece. O lançamento é o sorteio com
`1 + rand() % 6` para cada dado (assunto 0026). O primeiro lançamento tem
três resultados possíveis, decididos por valores exatos da soma. O `switch`
com casos agrupados resolve isso: `case 7: case 11:` ganha,
`case 2: case 3: case 12:` perde, e o `default` guarda o ponto (assunto
0018). Os relançamentos são um `while` (assunto 0020). Um contador de
lançamentos (assunto 0025) diz em que jogada a partida acabou.

O `while` dos relançamentos é do tipo "não sei quantas voltas": a partida
pode acabar no segundo lançamento ou no trigésimo. Por isso a condição não
conta voltas. Ela testa uma **variável de situação**, que guarda como está a
partida: `0` continua, `1` ganhou, `-1` perdeu (DEITEL; DEITEL, 2011, cap. 5).
Ela funciona como a flag do assunto 0025, com um valor a mais. Só o corpo do
laço sabe o que saiu no dado, então só ele muda a situação.

Os valores `1`, `-1` e `0` são **números mágicos**, quer dizer, códigos que
só fazem sentido para quem lembra o que cada um significa. Quem lê
`situacao == -1` precisa voltar ao começo do programa para entender. O módulo
08 resolve isso com o `enum`, que dá nomes a esses valores (`GANHOU`,
`PERDEU`, `CONTINUA`). Na memória, eles continuam sendo `int`.

O programa também mostra uma coisa que ainda falta. O sorteio
`1 + rand() % 6` aparece quatro vezes no código: dois dados no primeiro
lançamento e dois nos relançamentos. Quando a mesma conta está em vários
lugares, você precisa corrigir todos quando algo muda. No módulo 04 o sorteio
vira uma **função** chamada `lancar()`, escrita uma vez e usada em todos os
lugares, e o programa fica menor.

Por fim, como este laço termina. Na prática ele termina, porque a cada lançamento
há chance de sair o ponto ou o 7, e a chance de nunca sair é zero. Mas isso só vale se as duas saídas
estiverem no código. É isso que o alerta manda conferir.

> [!WARNING]
> Confira se o laço **termina**. Com `while (soma != ponto)` e sem o 7, o jogo
> nunca perde, e o programa está errado sem dar erro nenhum. Antes de escrever
> um `while`, diga **todas** as formas de sair dele. Depois confira se cada
> uma está na condição ou num `break`.

{{exemplo}}

Com a semente 21, o primeiro lançamento dá 3 + 6 = 9, que vira o ponto. O
jogo lança de novo: sai 8, depois 5 (nada acontece), depois 9. O ponto saiu
antes do 7, e você ganhou no quarto lançamento:

{{ideia}}

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    srand(21); // semente fixa: a rodada abaixo se repete (glibc)

    int d1 = 1 + rand() % 6;
    int d2 = 1 + rand() % 6;
    int soma = d1 + d2;
    int lancamentos = 1;
    int ponto = 0;
    int situacao; // 1 = ganhou, -1 = perdeu, 0 = continua

    printf("Lançamento %d: %d + %d = %d\n", lancamentos, d1, d2, soma);
    switch (soma) {
    case 7:
    case 11:
        situacao = 1;          // natural: ganha de cara
        break;
    case 2:
    case 3:
    case 12:
        situacao = -1;         // craps: perde de cara
        break;
    default:
        situacao = 0;          // virou o ponto
        ponto = soma;
        printf("Ponto: %d. Agora precisa repetir o %d antes de um 7.\n", ponto, ponto);
    }

    while (situacao == 0) {
        d1 = 1 + rand() % 6;
        d2 = 1 + rand() % 6;
        soma = d1 + d2;
        lancamentos++;
        printf("Lançamento %d: %d + %d = %d\n", lancamentos, d1, d2, soma);
        if (soma == ponto) {
            situacao = 1;
        } else if (soma == 7) {
            situacao = -1;
        }
    }

    printf("%s em %d lançamentos.\n", situacao == 1 ? "Ganhou" : "Perdeu", lancamentos);
    return 0;
}
// Saída (glibc, Linux):
// Lançamento 1: 3 + 6 = 9
// Ponto: 9. Agora precisa repetir o 9 antes de um 7.
// Lançamento 2: 3 + 5 = 8
// Lançamento 3: 1 + 4 = 5
// Lançamento 4: 4 + 5 = 9
// Ganhou em 4 lançamentos.
```

O A054 faz mais: tem menu com `do...while`, aposta validada e uma banca de
R$ 100. No fluxograma, as perguntas do primeiro lançamento acontecem **uma
vez**. O laço começa em "soma = novo lançamento" e volta pelo Não de
"soma == 7?":

{{fluxograma}}

{{confira}}

1. No craps, a soma do primeiro lançamento é 9, e os próximos são 4 e 7. Qual é o resultado?

<details><summary>Resposta</summary>

Perde, no terceiro lançamento. O 9 vira o ponto, o 4 não faz nada e o 7 faz perder.

</details>

2. Primeiro lançamento com soma 12. O jogo continua?

<details><summary>Resposta</summary>

Não. O 12 perde na hora, e o laço dos relançamentos nem roda.

</details>

3. Com `situacao` valendo 0 (continua), 1 (ganhou) e -1 (perdeu), qual é a condição do `while` dos relançamentos?

<details><summary>Resposta</summary>

`while (situacao == 0)`. O laço continua enquanto ninguém ganhou nem perdeu.

</details>
