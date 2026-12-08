## 0120 · Counting sort

Todas as ordenações vistas até o módulo 17 são **ordenações por comparação**: elas decidem a
ordem só perguntando qual de duas chaves é menor. O assunto 0117 provou que elas fazem cerca de
n log₂ n comparações no pior caso, e nenhum truque muda isso (CORMEN et al., 2024, cap. 8). Para
ordenar mais rápido, você precisa usar alguma coisa além da comparação.

Pense na dona de uma lanchonete com uma pilha de avaliações, cada uma com nota de 0 a 4
estrelas. Ela não compara avaliação com avaliação. Ela faz cinco montes, um por nota, e põe cada
avaliação no monte da sua nota. No fim, junta os montes do 0 ao 4. A nota diz direto onde a
avaliação vai. Esse é o **counting sort**, ou ordenação por contagem: ele usa o **valor** da
chave como **índice** de um vetor de contadores (CORMEN et al., 2024, cap. 8). Para isso
funcionar, as chaves precisam ser inteiros num intervalo pequeno, de `0` a `k - 1`.

O algoritmo tem três laços, e cada um faz uma coisa simples. O primeiro **conta**. Ele passa
pela entrada e, para cada chave `x`, soma 1 em `c[x]`. No fim, `c[x]` diz quantos elementos têm
a chave `x`. Com 8 avaliações de notas 3, 1, 3, 2, 1, 4, 0 e 3, o vetor fica
`c = {1, 2, 1, 3, 1}`.

O segundo laço **acumula**. Cada `c[x]` passa a valer a soma dele com todos os anteriores. Quer
dizer, `c[x]` passa a dizer quantos elementos têm chave **menor ou igual** a `x`. O vetor do
exemplo vira `{1, 3, 4, 7, 8}`. Esse número diz onde termina o bloco de cada chave na saída.
Como 7 avaliações têm até 3 estrelas, as três de 3 estrelas ocupam as posições 4, 5 e 6 (CORMEN
et al., 2024, cap. 8).

O terceiro laço **distribui**. Ele passa pela entrada **de trás para a frente**. Para cada
elemento de chave `x`, ele faz `c[x]--` e grava o elemento em `saida[c[x]]`, que é a última vaga
livre do bloco de `x`. Por causa do decremento, o próximo elemento com a mesma chave ocupa a
vaga logo antes.

Andar de trás para a frente tem um motivo. O último elemento de chave `x` na entrada pega a
última vaga do bloco, o penúltimo pega a anterior, e assim por diante. Entre chaves iguais, a
ordem da entrada se mantém. Por isso o counting sort é **estável** (SEDGEWICK; WAYNE, 2011).
Isso importa quando a chave vem junto com outros dados, como o código da avaliação. Importa
ainda mais para o radix sort do assunto 0121, que depende dessa propriedade.

O custo é Θ(n + k). Os laços que passam pela entrada fazem `n` passos, e o que acumula faz `k`.
Quando `k` é da ordem de `n` ou menor, o total é Θ(n), linear (CORMEN et al., 2024, cap. 8). O
preço é memória. O counting sort não ordena no lugar: ele precisa de `k` contadores e de um
vetor de saída com `n` elementos (LINTZMAYER; MOTA, 2023). Com chaves de 0 a 1 bilhão, o vetor
`c` teria 4 GB, e o `k` pesaria mais que o `n` no custo. Por isso ele só serve para chaves num
intervalo curto.

> [!WARNING]
> Com o terceiro laço da frente para trás, os empates saem **invertidos**, e nenhum erro
> aparece. E a chave tem que caber em `c`: a nota 5 ou -1 vira `c[5]` ou `c[-1]`, que é escrita
> fora do vetor.

{{exemplo}}

Oito avaliações de uma lanchonete (A a H, de 0 a 4 estrelas) vão para a ordem
de nota. Os pedidos de 3 estrelas (A, C e H, em verde) chegam à saída na ordem
original:

{{ideia}}

```c
#include <stdio.h>

#define K 5 // estrelas vão de 0 a 4

typedef struct {
    char codigo; // pedido 'A', 'B', ...
    int estrelas;
} Avaliacao;

void mostra(const char *rotulo, const int c[]) {
    printf("%-10s", rotulo);
    for (int x = 0; x < K; x++) {
        printf(" %d", c[x]);
    }
    printf("\n");
}

// ordena v pelas estrelas, de forma estável, e grava o resultado em saida
void counting_sort(const Avaliacao v[], Avaliacao saida[], int n) {
    int c[K] = {0};
    for (int i = 0; i < n; i++) {
        c[v[i].estrelas]++;              // 1) conta cada valor
    }
    mostra("contagem:", c);
    for (int x = 1; x < K; x++) {
        c[x] += c[x - 1];                // 2) c[x] = quantos têm <= x
    }
    mostra("acumulado:", c);
    for (int i = n - 1; i >= 0; i--) {   // 3) de trás para a frente
        int x = v[i].estrelas;
        c[x]--;
        saida[c[x]] = v[i];              // última vaga livre do bloco x
    }
}

int main(void) {
    Avaliacao v[] = {{'A', 3}, {'B', 1}, {'C', 3}, {'D', 2},
                     {'E', 1}, {'F', 4}, {'G', 0}, {'H', 3}};
    Avaliacao saida[8];
    int n = 8;

    counting_sort(v, saida, n);
    printf("ordenado: ");
    for (int i = 0; i < n; i++) {
        printf(" %c%d", saida[i].codigo, saida[i].estrelas);
    }
    printf("\n");
    return 0;
}
// Saída:
// contagem:  1 2 1 3 1
// acumulado: 1 3 4 7 8
// ordenado:  G0 B1 E1 D2 A3 C3 H3 F4
```

Os três laços rodam um depois do outro. Dois passam pelos n elementos e um pelas k chaves, então
o custo é **Θ(n + k)**:

{{fluxograma}}

### Passo a passo

Este é o terceiro laço, com o acumulado `1 3 4 7 8` no começo. Cada linha usa uma vaga e diminui
o contador da nota:

| i | pedido | c[x] antes | vai para | c depois |
| --- | --- | --- | --- | --- |
| 7 | H3 | c[3] = 7 | saida[6] | 1 3 4 6 8 |
| 6 | G0 | c[0] = 1 | saida[0] | 0 3 4 6 8 |
| 5 | F4 | c[4] = 8 | saida[7] | 0 3 4 6 7 |
| 4 | E1 | c[1] = 3 | saida[2] | 0 2 4 6 7 |
| 3 | D2 | c[2] = 4 | saida[3] | 0 2 3 6 7 |
| 2 | C3 | c[3] = 6 | saida[5] | 0 2 3 5 7 |
| 1 | B1 | c[1] = 2 | saida[1] | 0 1 3 5 7 |
| 0 | A3 | c[3] = 5 | saida[4] | 0 1 3 4 7 |

No fim, cada `c[x]` aponta para o **começo** do bloco de `x`.

{{confira}}

1. O counting sort recebe as notas `{2, 0, 2, 1}`, com `k = 3`. Quanto vale `c` depois da contagem e depois da acumulação?

<details><summary>Resposta</summary>

Depois da contagem, `c = {1, 1, 2}`. Depois da acumulação, `c = {1, 2, 4}`.

</details>

2. Por que o counting sort é ruim para 1000 chaves inteiras entre 0 e 1 bilhão?

<details><summary>Resposta</summary>

O vetor `c` teria 1 bilhão de contadores (4 GB), e o custo Θ(n + k) seria dominado pelo `k`. Ele só serve para chaves num intervalo curto.

</details>

3. O terceiro laço passa pela entrada da frente para trás. Para `{A2, B2}`, em que ordem saem os dois?

<details><summary>Resposta</summary>

Saem `B2, A2`, invertidos. Com `c[2] = 2`, o `A` pega a vaga 1 e o `B` pega a vaga 0. Por isso o laço vai de trás para a frente.

</details>
