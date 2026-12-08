## 0128 · N-rainhas

Um quebra-cabeça antigo mostra bem o que o backtracking do assunto 0127 consegue fazer.
No xadrez, a rainha ataca qualquer peça na mesma linha, na mesma coluna ou na mesma
diagonal, a qualquer distância. O desafio é pôr `N` rainhas num tabuleiro `N × N` sem
que nenhuma ataque outra. Esse é o **problema das N-rainhas**, o exemplo clássico de
tentativa e erro (WIRTH, 1989).

Comece pelo tamanho do problema. Num tabuleiro 4 × 4, a força bruta, quer dizer, testar
tudo sem critério, escolheria 4 das 16 casas: são 1820 jeitos. Uma observação reduz
isso. Duas rainhas na mesma linha se atacam, e há `N` rainhas para `N` linhas. Então
cada linha tem **exatamente uma** rainha. A pergunta deixa de ser "quais casas" e vira
"em que coluna fica a rainha de cada linha". A resposta cabe num vetor `pos`, em que
`pos[l]` é a coluna da rainha da linha `l`
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 3).

A busca segue o esqueleto do assunto 0127, uma linha por chamada. A função `rainha(l)`
tenta cada coluna `c` da linha `l`. Se a casa `(l, c)` é atacada por alguma rainha já
posta nas linhas de cima, a busca **poda** e passa para a próxima coluna. Se a casa está
livre, a função faz três passos. Primeiro, marca a rainha ali. Depois, desce para
`rainha(l + 1)`. Por fim, na volta, desmarca, para a casa estar limpa quando a próxima
coluna for tentada (FEOFILOFF, 2009). Quando `l` chega a `N`, todas as linhas têm
rainha, e a função mostra a solução.

Falta testar o ataque. O jeito mais direto é um laço pelas rainhas anteriores,
conferindo a coluna e as diagonais de cada uma. Há um jeito mais rápido, que usa uma
propriedade das diagonais. Na diagonal que sobe para a direita, ↗, a soma `l + c` é a
mesma em todas as casas. Isso acontece porque andar uma casa nessa diagonal diminui a
linha em 1 e aumenta a coluna em 1. Essa soma vai de 0 a `2N - 2` e serve direto de
índice de vetor. Na diagonal que desce para a direita, ↘, o que não muda é a diferença
`l - c`, que vai de `-(N - 1)` a `N - 1`. Índice de vetor não pode ser negativo. Por
isso some `N - 1`, e a faixa vira 0 a `2N - 2` (WIRTH, 1989). Por exemplo, num 4 × 4, a
casa da linha 1, coluna 3, está na ↗ de número 4 e na ↘ de número `1 - 3 + 3 = 1`.

Com esses números, três vetores de `bool` guardam o que está ocupado: `coluna[N]`,
`diag1[2N - 1]` para as ↗ e `diag2[2N - 1]` para as ↘. A casa `(l, c)` está livre se
`coluna[c]`, `diag1[l + c]` e `diag2[l - c + N - 1]` estão todos falsos. O laço pelas
rainhas anteriores vira três leituras de vetor, e o teste custa O(1) (WIRTH, 1989). Com
isso, o 8-rainhas acha as 92 soluções com 2057 chamadas.

Para marcar a rainha, o código usa uma **atribuição em cadeia**:
`coluna[c] = diag1[l + c] = diag2[l - c + N - 1] = true`. Ela funciona por dois motivos.
Em C, a atribuição é uma expressão que devolve o valor atribuído. E o operador de
atribuição agrupa da direita para a esquerda. Então a atribuição mais à direita acontece
primeiro, e o valor dela passa para a seguinte (KERNIGHAN; RITCHIE, 1989). Na volta, a
mesma linha com `false` desmarca as três.

> [!WARNING]
> O índice da ↘ é `l - c + N - 1`, não `l - c`. Para (0, 3), `diag2[-3]` escreve
> **fora** do vetor. Outro erro é desmarcar só a coluna e esquecer as diagonais: aí o
> programa acha menos soluções.

{{exemplo}}

Quatro rainhas num tabuleiro 4 × 4. À esquerda do desenho está a primeira solução. No
meio, o valor de `l + c` de cada casa. À direita, o de `l - c + 3`. A rainha da linha 1,
coluna 3, ocupa a ↗ 4 e a ↘ 1:

{{ideia}}

```c
#include <stdbool.h>
#include <stdio.h>

#define N 4

int pos[N];               // pos[l] = coluna da rainha da linha l
bool coluna[N];           // coluna[c]: já tem rainha na coluna c?
bool diag1[2 * N - 1];    // diagonal ↗, índice l + c
bool diag2[2 * N - 1];    // diagonal ↘, índice l - c + N - 1
int solucoes = 0, chamadas = 0;

void mostra(void) {
    printf("Solução %d:\n", solucoes);
    for (int l = 0; l < N; l++) {
        for (int c = 0; c < N; c++) {
            printf(c == 0 ? "%c" : " %c", pos[l] == c ? 'R' : '.');
        }
        printf("\n");
    }
}

// as linhas 0..l-1 já têm rainha; põe a da linha l
void rainha(int l) {
    chamadas++;
    if (l == N) {
        solucoes++;
        mostra();
        return;
    }
    for (int c = 0; c < N; c++) {
        if (coluna[c] || diag1[l + c] || diag2[l - c + N - 1]) {
            continue;                   // poda: a casa (l, c) está atacada
        }
        pos[l] = c;                     // escolhe
        coluna[c] = diag1[l + c] = diag2[l - c + N - 1] = true;
        rainha(l + 1);                  // desce
        coluna[c] = diag1[l + c] = diag2[l - c + N - 1] = false; // desfaz
    }
}

int main(void) {
    rainha(0);
    printf("%d soluções, %d chamadas\n", solucoes, chamadas);
    return 0;
}
// Saída:
// Solução 1:
// . R . .
// . . . R
// R . . .
// . . R .
// Solução 2:
// . . R .
// R . . .
// . . . R
// . R . .
// 2 soluções, 17 chamadas
```

A rainha em (0, 0) nunca dá certo. A busca gasta 4 chamadas para descobrir isso e
abandona o galho. O fluxograma é o do assunto anterior, com um laço pelas colunas:

{{fluxograma}}

### Passo a passo

O começo da busca, até a primeira solução. "Atacada" quer dizer que a poda
cortou a casa antes de qualquer chamada:

| linha | tenta | o que acontece |
| --- | --- | --- |
| 0 | coluna 0 | livre: marca e desce |
| 1 | colunas 0 e 1 | atacadas (coluna 0; diagonal ↘ da rainha (0, 0)) |
| 1 | coluna 2 | livre: marca e desce |
| 2 | colunas 0 a 3 | todas atacadas: volta, desmarca (1, 2) |
| 1 | coluna 3 | livre: marca e desce |
| 2 | coluna 1 | livre: marca e desce |
| 3 | colunas 0 a 3 | todas atacadas: volta; na linha 2, as colunas 2 e 3 também estão atacadas, e a linha 1 já tentou tudo: volta à linha 0 |
| 0 | coluna 1 | livre: desce, e o caminho 3, 0, 2 fecha a solução 1 |

{{confira}}

1. Num tabuleiro 5 × 5, em que posições dos vetores `diag1` e `diag2` fica marcada a rainha da casa (2, 4)?

<details><summary>Resposta</summary>

Fica em `diag1[6]` e em `diag2[2]`. A conta é `l + c = 6` e `l - c + N - 1 = 2 - 4 + 4 = 2`. Os dois vetores têm `2N - 1 = 9` posições.

</details>

2. Num tabuleiro 5 × 5, a força bruta escolhe 5 casas entre 25, e a busca por linha escolhe uma coluna em cada linha. Quantas combinações cada uma examina, antes de qualquer poda?

<details><summary>Resposta</summary>

A força bruta examina 53.130 combinações. A busca por linha examina 5⁵ = 3125. A regra "uma rainha por linha" já descarta quase tudo, e a poda corta mais.

</details>

3. Num tabuleiro 3 × 3, a busca acha alguma solução? O que a função mostra no fim?

<details><summary>Resposta</summary>

Não acha. Em 3 × 3 não cabem 3 rainhas sem ataque. A busca esgota todas as tentativas e termina sem mostrar nenhuma solução.

</details>
