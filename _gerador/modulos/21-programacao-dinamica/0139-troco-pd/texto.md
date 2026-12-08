## 0139 · Troco com programação dinâmica

Nos Correios, o balcão só tem selos de R$ 1, R$ 4 e R$ 5, e a sua carta custa R$ 8 de
porte. Você quer colar o **menor número de selos** que somam exatamente R$ 8. Esse é o
problema do **troco mínimo**: você recebe um conjunto de valores e quer o menor número
de peças que somam exatamente um total (CORMEN et al., 2024, cap. 14).

O atendente guloso do assunto 0133 pega o maior selo que cabe, R$ 5, e completa com três
de R$ 1: quatro selos. Mas dois selos de R$ 4 resolvem com dois. É o mesmo erro das
fichas `{1, 3, 4}` daquele assunto: o sistema não é canônico, e a escolha que parece
melhor agora estraga o resto. O guloso fica com uma escolha e não volta atrás. A PD
(assunto 0138) testa **todas** as escolhas, mas sem repetir trabalho.

O raciocínio é o mesmo dos degraus: olhe para o **último selo** colado. Ele foi de R$ 1,
de R$ 4 ou de R$ 5. Antes dele, havia um valor menor para pagar, e esse valor já foi
pago com o mínimo de selos. Chame de `dp[v]` o menor número de selos que somam
exatamente `v` reais. Então vale `dp[v] = 1 + mín(dp[v - s])`. O mínimo é tomado sobre
cada selo `s` que cabe em `v`, quer dizer, com `s ≤ v`. O caso base é `dp[0] = 0`: pagar
zero não pede selo nenhum (LINTZMAYER; MOTA, 2023).

Veja a conta para R$ 8. Se o último selo foi de R$ 1, antes sobraram 7, e `dp[7] = 3`:
total 4. Se foi de R$ 4, sobraram 4, e `dp[4] = 1`: total 2. Se foi de R$ 5, sobraram 3,
e `dp[3] = 3`: total 4. O menor é 2, pelo selo de R$ 4. Para essa conta funcionar,
`dp[7]`, `dp[4]` e `dp[3]` precisam estar prontos antes. Por isso você enche a tabela de
`v = 1` até o total.

Olhar só o último selo basta por causa da **subestrutura ótima**. Tire o último selo de
uma solução ótima para `v`. O que sobra é uma solução para `v - s`, e ela também é
ótima. Se não fosse, você poderia trocar essa parte por uma melhor e melhorar a solução
de `v` inteira. Isso não pode acontecer, porque a solução de `v` já era ótima
(CORMEN et al., 2024, cap. 14).

A tabela `dp` diz **quantos** selos, mas não **quais**. Para saber quais, guarde num
segundo vetor, `ultimo[v]`, o selo que deu o mínimo em cada `v`. Depois ande para trás:
comece em `v`, anote `ultimo[v]`, vá para `v - ultimo[v]` e repita até chegar a 0
(ZIVIANI, 2010, cap. 2). Para R$ 8, `ultimo[8] = 4` leva a `v = 4`, e `ultimo[4] = 4`
leva a 0: dois selos de R$ 4.

Alguns valores podem ser impossíveis. Só com selos de R$ 4 e R$ 5, não dá para pagar
R$ 3. A célula de um valor impossível guarda um "infinito", quer dizer, um número maior
que qualquer resposta real. Assim ele nunca ganha a comparação do mínimo.

O custo segue a regra da PD. São `total` subproblemas, e cada um testa `k` selos. Isso
dá **O(total × k)** de tempo e O(total) de memória (LINTZMAYER; MOTA, 2023). Para totais
altos, a tabela ocupa muita memória. Um milhão de `int` são 4 MB, e `dp` e `ultimo`
juntos já chegam aos 8 MB da pilha padrão do Linux. Nesse caso, aloque os vetores com
`malloc` (assunto 0054) (KERNIGHAN; RITCHIE, 1989).

> [!WARNING]
> O "infinito" precisa aguentar um `+ 1`. Com `INT_MAX`, a conta `dp[v - selo[s]] + 1`
> **estoura** o `int`. Use `1000000` ou `total + 1`, ou teste `dp[v - selo[s]] != INF`
> antes de somar.

{{exemplo}}

Nos Correios só há selos de R$ 1, R$ 4 e R$ 5, e a carta custa R$ 8. O guloso cola 5 + 1
+ 1 + 1, quatro selos. Dois de R$ 4 bastam. No desenho, `dp[8]` olha três vizinhos e
escolhe o menor, o `dp[4]`:

{{ideia}}

```c
#include <stdio.h>

#define MAX 100
#define INF 1000000 // "impossível": maior que qualquer resposta de verdade

// dp[v] = menor número de selos que somam exatamente v reais
// ultimo[v] = o selo usado por último nessa solução
void minimo_selos(const int selo[], int k, int total, int dp[], int ultimo[]) {
    dp[0] = 0;                                  // R$ 0: nenhum selo
    for (int v = 1; v <= total; v++) {
        dp[v] = INF;
        for (int s = 0; s < k; s++) {
            // se o último selo for selo[s], antes dele faltavam v - selo[s]
            if (selo[s] <= v && dp[v - selo[s]] + 1 < dp[v]) {
                dp[v] = dp[v - selo[s]] + 1;
                ultimo[v] = selo[s];
            }
        }
    }
}

int main(void) {
    int selo[] = {1, 4, 5};                     // valores, em reais
    int porte = 8;
    int dp[MAX + 1], ultimo[MAX + 1];

    minimo_selos(selo, 3, porte, dp, ultimo);

    printf("v: ");
    for (int v = 0; v <= porte; v++) {
        printf(" %2d", v);
    }
    printf("\ndp:");
    for (int v = 0; v <= porte; v++) {
        printf(" %2d", dp[v]);
    }
    printf("\n%d selos para R$ %d:", dp[porte], porte);
    for (int v = porte; v > 0; v -= ultimo[v]) { // volta pelo último selo
        printf(" %d", ultimo[v]);
    }
    printf("\n");
    return 0;
}
// Saída:
// v:   0  1  2  3  4  5  6  7  8
// dp:  0  1  2  3  1  1  2  3  2
// 2 selos para R$ 8: 4 4
```

O laço de fora anda pelos valores e o de dentro testa cada selo como "o
último":

{{fluxograma}}

### Passo a passo

As três últimas células. Cada coluna é um selo testado como último. O mínimo da linha
vira `dp[v]`:

| v | selo 1: dp[v - 1] + 1 | selo 4: dp[v - 4] + 1 | selo 5: dp[v - 5] + 1 | dp[v] | ultimo[v] |
| --- | --- | --- | --- | --- | --- |
| 6 | dp[5] + 1 = 2 | dp[2] + 1 = 3 | dp[1] + 1 = 2 | 2 | 1 |
| 7 | dp[6] + 1 = 3 | dp[3] + 1 = 4 | dp[2] + 1 = 3 | 3 | 1 |
| 8 | dp[7] + 1 = 4 | dp[4] + 1 = **2** | dp[3] + 1 = 4 | 2 | 4 |

Em `v = 6` os selos 1 e 5 empatam. Como o teste é `<`, fica o primeiro que
achou o mínimo.

{{confira}}

1. Os selos são R$ 1, R$ 3 e R$ 4, e a carta custa R$ 6. Quanto vale `dp[6]`, e quais selos saem?

<details><summary>Resposta</summary>

Vale 2, com dois selos de R$ 3. O último selo de R$ 3 leva a `dp[3] = 1`, que dá 2. O de R$ 4 leva a `dp[2] = 2`, e o de R$ 1 leva a `dp[5] = 2`, os dois com total 3.

</details>

2. Só há selos de R$ 4 e R$ 5. É possível pagar R$ 11?

<details><summary>Resposta</summary>

Não. Nenhuma soma de 4 e 5 dá 11. Na tabela, `dp[11]` fica com o valor "infinito", porque tirar um selo leva a `dp[7]` ou `dp[6]`, que também são impossíveis.

</details>

3. São 2000 reais de total e 4 tipos de selo. Quantas comparações do mínimo o laço faz, e como isso se escreve?

<details><summary>Resposta</summary>

Faz cerca de 8000, e se escreve O(total × k). São 2000 valores, cada um testando 4 selos.

</details>
