## 0135 · Mochila fracionária

Um feirante leva **60 kg** na caminhonete. Ele tem café, castanha, feijão, açafrão e
arroz a granel, cada um num saco com peso e preço. Ele pode levar **parte** de um saco,
porque grão se divide. O problema é escolher o que pôr na caçamba para voltar da feira
com o máximo de dinheiro.

Na **mochila fracionária**, você tem uma mochila de capacidade `W` e `n` itens, cada um
com peso e valor. Você pode levar qualquer **fração** de cada item e recebe o valor
proporcional a essa fração. O objetivo é o maior valor total sem passar de `W`
(CORMEN et al., 2024, cap. 15). Por exemplo, metade de um saco de 30 kg que vale R$ 270
pesa 15 kg e vale R$ 135.

Para entender, pense no espaço, não no item. A caçamba tem poucos quilos, e cada quilo
deve ir para o produto que paga mais por quilo. Essa medida é a **razão**
`valor / peso`, o valor por unidade de espaço (CORMEN et al., 2024, cap. 15). O preço do
saco sozinho não decide nada: um saco caro pode render pouco por quilo, e um barato, muito.

Daí sai o guloso (assunto 0133), em três passos (ZIVIANI, 2010, cap. 2):

1. Calcule a razão de cada item e ordene da maior para a menor.
2. Passe pelos itens nessa ordem e leve cada um **inteiro** enquanto ele couber.
3. No primeiro que não couber, leve **só a fração** que completa o espaço que sobrou, e
   pare.

No feirante, as razões são açafrão R$ 80/kg, castanha R$ 50, café R$ 30, feijão R$ 9 e
arroz R$ 5. Açafrão, castanha e café cabem inteiros (5 + 15 + 20 = 40 kg). Sobram 20 kg,
e o saco de feijão tem 30. Então vão dois terços dele. O arroz nem entra.

**No máximo um item fica partido**, o último. Todos antes dele entraram inteiros, e
todos depois ficaram de fora. A parte mais cara é a ordenação, O(n log n), e é ela que
define o custo. A passada que enche a caçamba é O(n) (CORMEN et al., 2024, cap. 15).

Essa ordem é a ótima, e a prova é por troca. Suponha uma carga que leva 1 kg de feijão
(R$ 9/kg) e deixa de fora 1 kg de castanha (R$ 50/kg). Trocar um pelo outro mantém o
peso e ganha R$ 41. Então uma carga ótima nunca leva um quilo que paga menos enquanto
deixa de fora um que paga mais. É isso que a ordem pela razão garante
(KLEINBERG; TARDOS, 2006, cap. 4).

Tudo isso depende de poder partir o item. Na **mochila 0/1**, cada item vai inteiro ou
não vai, como um notebook ou uma televisão. Nela não dá para trocar um quilo por outro,
e o guloso pela razão pode errar. A mochila 0/1 se resolve com programação dinâmica
(módulo 21), com um custo maior (CORMEN et al., 2024, cap. 15).

> [!WARNING]
> Esse guloso só vale na versão **fracionária**. Veja com capacidade 10 e três itens
> indivisíveis: (6, R$ 30), (5, R$ 20) e (5, R$ 20). Ele leva o primeiro e faz R$ 30,
> mas os dois de 5 dão R$ 40.

{{exemplo}}

Um feirante leva 60 kg na caminhonete. Por razão: açafrão R$ 80/kg, castanha R$ 50, café
R$ 30, feijão R$ 9, arroz R$ 5. Os três primeiros cabem inteiros (40 kg). Do feijão vão
dois terços do saco. O arroz nem entra:

{{ideia}}

A função de comparação calcula a razão de cada lado e ordena da maior para a menor.
Nunca devolva `(int)(ry - rx)`: com as razões 4,7 e 4,2, a diferença viraria 0.

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    const char *nome;
    double peso;  // kg disponíveis
    double valor; // R$ pelo estoque inteiro
} Produto;

// ordem decrescente de valor por kg
int por_razao(const void *a, const void *b) {
    const Produto *x = a;
    const Produto *y = b;
    double rx = x->valor / x->peso;
    double ry = y->valor / y->peso;
    return (rx < ry) - (rx > ry);
}

int main(void) {
    Produto p[] = {
        {"café", 20, 600},    {"castanha", 15, 750}, {"feijão", 30, 270},
        {"açafrão", 5, 400},  {"arroz", 40, 200},
    };
    int n = 5;
    double livre = 60; // kg que cabem na caminhonete
    double total = 0;

    qsort(p, n, sizeof p[0], por_razao);
    for (int i = 0; i < n && livre > 0; i++) {
        double leva = p[i].peso <= livre ? p[i].peso : livre; // tudo ou o que cabe
        double ganho = p[i].valor * (leva / p[i].peso);       // valor proporcional
        printf("%4.1f de %4.1f kg  R$ %6.2f  (R$ %.0f/kg) %s\n",
               leva, p[i].peso, ganho, p[i].valor / p[i].peso, p[i].nome);
        livre -= leva;
        total += ganho;
    }
    printf("Total: R$ %.2f\n", total);
    return 0;
}
// Saída:
//  5.0 de  5.0 kg  R$ 400.00  (R$ 80/kg) açafrão
// 15.0 de 15.0 kg  R$ 750.00  (R$ 50/kg) castanha
// 20.0 de 20.0 kg  R$ 600.00  (R$ 30/kg) café
// 20.0 de 30.0 kg  R$ 180.00  (R$ 9/kg) feijão
// Total: R$ 1930.00
```

O nome vai no fim da linha de propósito. O `%-10s` conta **bytes**, e em UTF-8 o "ç" e o
"ã" ocupam dois bytes cada. No fluxograma, o caminho marcado leva o item inteiro três
vezes e a fração uma vez, que zera o espaço:

{{fluxograma}}

{{confira}}

1. A caçamba leva 50 kg. Os sacos são A (10 kg, R$ 100), B (20 kg, R$ 160) e C (30 kg, R$ 150). Quanto o guloso carrega, e o que fica partido?

<details><summary>Resposta</summary>

Carrega R$ 360, e o saco C fica partido. As razões são 10, 8 e 5 por quilo. A e B vão inteiros (30 kg, R$ 260), e sobram 20 kg de C, que valem R$ 100.

</details>

2. A capacidade é 50 e os itens são indivisíveis: (10 kg, R$ 60), (20 kg, R$ 100) e (30 kg, R$ 120). O guloso pela razão acha o melhor valor?

<details><summary>Resposta</summary>

Não. Ele leva os dois primeiros e faz R$ 160, e o terceiro não cabe nos 20 kg que sobram. O melhor é levar os dois últimos, R$ 220. Na mochila 0/1 é preciso programação dinâmica.

</details>

3. Os sacos pesam 50 kg no total, e a caçamba aguenta 60. O que o guloso leva?

<details><summary>Resposta</summary>

Leva tudo inteiro, e nenhum item fica partido. Como todos cabem, a ordem da razão não muda o valor total.

</details>
