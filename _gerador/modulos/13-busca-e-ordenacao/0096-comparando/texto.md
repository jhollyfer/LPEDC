## 0096 · Comparando: estabilidade, custo e qsort

A planilha de pedidos vem em ordem de horário, e a logística pede: "agrupa
por cidade, mas mantém a ordem de chegada dentro de cada cidade". Você já
conhece cinco métodos de ordenação, e nem todos servem para esse pedido. Aqui
você compara os métodos pelos critérios que decidem a escolha. Depois conhece
a ordenação que o C já traz pronta, que é a que você usa num programa de
verdade.

O pedido da logística depende de **estabilidade**, definida no assunto 0092.
Um método é estável quando elementos com chave **igual** saem na mesma ordem
em que entraram, um em relação ao outro (FEOFILOFF, 2009). Se três pedidos de
Recife chegaram como R1, R3 e R6, um método estável que ordena por cidade
devolve R1, R3, R6. Um instável pode devolver R3, R1, R6. Num vetor de `int`
isso não faz diferença, porque não dá para distinguir um 7 de outro 7. Num
vetor de `struct`, a chave é só um dos campos. Aí faz diferença, porque os
outros campos mostram que a ordem mudou.

Além da estabilidade, três critérios pesam (ZIVIANI, 2010, cap. 4). O
primeiro é o **custo** no melhor caso, no caso médio e no pior caso. O pior
caso importa porque é ele que trava um sistema no dia em que a entrada vem
ruim. O segundo é a **memória extra**. Um método **in-place** usa só O(1) além
do vetor, e o merge sort precisa de um rascunho O(n). O terceiro é ser
**adaptativo**, quer dizer, ficar mais rápido quando o vetor já está quase em
ordem. O insertion sort e o bubble sort com bandeira são adaptativos. A tabela
junta os métodos do módulo e o heapsort, que entra no assunto 0103:

| Algoritmo | Melhor | Médio | Pior | Memória extra | Estável |
| --- | --- | --- | --- | --- | --- |
| bubble (com bandeira) | O(n) | O(n²) | O(n²) | O(1) | sim |
| selection | O(n²) | O(n²) | O(n²) | O(1) | não |
| insertion | O(n) | O(n²) | O(n²) | O(1) | sim |
| merge | O(n log n) | O(n log n) | O(n log n) | O(n) | sim |
| quick | O(n log n) | O(n log n) | O(n²) | O(log n) a O(n) de pilha | não |
| heap (assunto 0103) | O(n log n) | O(n log n) | O(n log n) | O(1) | não |

Pela tabela, nenhum método é melhor que todos os outros. O insertion sort
ganha em vetores pequenos ou quase ordenados. O merge sort garante
O(n log n) e estabilidade, e paga com memória. O quick sort é o mais rápido
na média, mas tem pior caso O(n²) e não é estável. O selection sort faz o
mínimo de trocas, o que ajuda quando mover um elemento é caro (FEOFILOFF,
2009). Para a logística, servem o insertion e o merge, que são estáveis.

Num programa real, você não escreve a ordenação: usa o **`qsort`**, da
`stdlib.h`. Ele ordena um vetor de qualquer tipo. Para isso ele usa o
ponteiro para função do assunto 0050 (KERNIGHAN; RITCHIE, 1989):

```text
void qsort(void *base, size_t n, size_t tamanho,
           int (*compara)(const void *, const void *));
```

O `qsort` não sabe o tipo dos elementos. Por isso recebe o vetor como
`void *`, que é só o endereço do primeiro byte. Recebe também o número de
elementos e o `tamanho` de cada um em bytes. Com esses dados ele sabe onde
começa cada elemento e consegue copiar um por um. O que ele não sabe é qual
elemento vem antes. Isso você ensina com a **função de comparação**. Ela
recebe os endereços de dois elementos e devolve um número (CPPREFERENCE,
s.d.):

1. **negativo**, se o primeiro deve vir antes;
2. **zero**, se os dois empatam;
3. **positivo**, se o primeiro deve vir depois.

É a mesma convenção do `strcmp`.

A norma do C não diz qual algoritmo o `qsort` usa. Por isso ele não promete
estabilidade. Se a ordem dos empatados importa, ponha o desempate dentro da
própria função de comparação: compare a cidade e, se empatar, compare o
horário. Essa é uma **chave composta** (assunto 0180) (LINUX MAN-PAGES PROJECT, s.d.). Para
buscar num vetor ordenado, a `stdlib.h` traz a **`bsearch`**. Ela é uma busca
binária genérica e recebe a mesma função de comparação que ordenou o vetor
(CELES; RANGEL, 2002).

> [!WARNING]
> `return *(const int *) a - *(const int *) b;` passa nos testes pequenos,
> mas com sinais opostos e valores grandes (`INT_MAX` e `-5`) a subtração dá
> **overflow**. Escreva `return (x > y) - (x < y);`.

{{exemplo}}

A planilha de pedidos vem em ordem de horário, e a logística quer agrupar por
cidade mantendo a ordem de chegada. Um algoritmo estável mantém R1, R3, R6. O
selection, com as trocas de longa distância, entrega R3 antes de R1:

{{ideia}}

O desempate pelo horário vai na `compara`, e o `qsort` resolve:

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    int numero;
    int hora;          // hhmm
    char cidade[16];
} Pedido;

// contrato do qsort: negativo se a vem antes, 0 se empata, positivo se depois
int compara(const void *a, const void *b) {
    const Pedido *p = a;
    const Pedido *q = b;
    int c = strcmp(p->cidade, q->cidade);   // 1º critério: cidade
    if (c != 0) {
        return c;
    }
    return (p->hora > q->hora) - (p->hora < q->hora); // desempate: horário
}

int main(void) {
    Pedido pedidos[] = {           // chegaram nesta ordem (por horário)
        {101, 910, "Recife"},
        {102, 925, "Manaus"},
        {103, 1005, "Recife"},
        {104, 1040, "Natal"},
        {105, 1115, "Manaus"},
        {106, 1150, "Recife"},
    };
    size_t n = sizeof pedidos / sizeof pedidos[0];

    qsort(pedidos, n, sizeof pedidos[0], compara);

    for (size_t i = 0; i < n; i++) {
        printf("%-7s %02d:%02d  #%d\n", pedidos[i].cidade,
               pedidos[i].hora / 100, pedidos[i].hora % 100, pedidos[i].numero);
    }
    return 0;
}
// Saída:
// Manaus  09:25  #102
// Manaus  11:15  #105
// Natal   10:40  #104
// Recife  09:10  #101
// Recife  10:05  #103
// Recife  11:50  #106
```

### Passo a passo

O exemplo A192 roda os cinco algoritmos com 1000 números:

| n = 1000 | aleatório | ordenado | invertido |
| --- | --- | --- | --- |
| bubble | 499.122 | 999 | 499.500 |
| selection | 499.500 | 499.500 | 499.500 |
| insertion | 241.308 | 999 | 499.500 |
| merge | 8.696 | 4.932 | 5.044 |
| quick (pivô no fim) | 10.972 | 499.500 | 499.500 |

No aleatório, os O(n log n) fazem umas 50 vezes menos trabalho. No ordenado,
bubble e insertion fazem uma passada só. Já o quick com pivô no fim cai no
pior caso.

A ordem de chegada entra como desempate na `compara`. Por isso o caminho
termina no `qsort`:

{{fluxograma}}

{{confira}}

1. Por que `return *(const double *) a - *(const double *) b;` não serve como comparação do `qsort` para `double`?

<details><summary>Resposta</summary>

Porque o `int` devolvido trunca a diferença: 0,5 - 0,2 = 0,3 vira 0, e a função diz que os dois empatam. Escreva `return (x > y) - (x < y);`.

</details>

2. Como é a chamada do `qsort` para `char nomes[20][30]`, com a função `cmp` que usa `strcmp`?

<details><summary>Resposta</summary>

É `qsort(nomes, 20, sizeof nomes[0], cmp);`, com `sizeof nomes[0]` valendo 30. A `cmp` converte os dois ponteiros para `const char *` e devolve `strcmp(a, b)`.

</details>

3. São 20 pedidos quase em ordem de horário, e a ordem de chegada deve ser mantida entre os iguais. Qual método da tabela serve melhor?

<details><summary>Resposta</summary>

O insertion sort. Ele é estável, faz perto de `n - 1` comparações em vetor quase ordenado e usa O(1) de memória extra.

</details>
