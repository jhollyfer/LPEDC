## 0095 · Quick sort

O merge sort do assunto 0094 garante O(n log n), mas gasta um rascunho do
tamanho do vetor. O quick sort tem a mesma rapidez, na média, e ordena dentro
do próprio vetor. Para isso ele troca o lado em que fica o trabalho. No merge
sort, dividir é fácil e juntar dá trabalho. No quick sort, dividir dá trabalho
e juntar sai de graça.

Black Friday: sete fones custam R$ 35, 12, 48, 7, 29, 51 e 20. Você escolhe o
de R$ 20 e faz dois montes: os que custam até 20 de um lado, os mais caros do
outro. Sem ordenar nenhum monte, você já sabe que o fone de 20 está no lugar
certo. Todo mundo à esquerda dele é mais barato e todo mundo à direita é mais
caro. Agora você só precisa ordenar cada monte da mesma forma.

Esse é o **quick sort**, criado por Tony Hoare em 1960. O elemento escolhido é
o **pivô**. O método separa o pedaço em `menores ou iguais | pivô | maiores` e
ordena cada lado com o próprio quick sort, por recursão (CORMEN et al., 2024,
cap. 7). Quando os dois lados voltam ordenados, o pedaço inteiro está
ordenado, sem nenhuma intercalação. É por isso que juntar sai de graça.

O passo de fazer os montes se chama **separação**, também chamado de
**partição**. Ele rearranja o pedaço `v[p..r]` e devolve a posição `j` em que
o pivô ficou. Essa já é a posição **final** do pivô no vetor ordenado. As
chamadas seguintes trabalham em `v[p..j-1]` e `v[j+1..r]`, e o pivô fica de
fora das duas (FEOFILOFF, 2009). Como os dois montes ficam dentro do próprio
vetor, o quick sort não precisa de rascunho.

Há duas separações clássicas. A de **Lomuto**, que o Cormen chama de
`PARTITION`, escolhe o último elemento, `v[r]`, como pivô. Um índice `k` anda
pelo pedaço, e um índice `j` marca a fronteira: tudo em `v[p..j-1]` é menor ou
igual ao pivô. Ela funciona assim (CORMEN et al., 2024, cap. 7):

1. Quando `k` acha um elemento `<=` pivô, troca esse elemento com `v[j]` e
   avança `j`.
2. No fim, troca o pivô com `v[j]`. Com isso o pivô cai entre os dois montes.

A separação de **Hoare** usa dois índices. Eles partem das pontas e andam um
na direção do outro, trocando os pares que estão do lado errado (ZIVIANI,
2010, cap. 4).

O custo depende do pivô. Se ele cai perto do meio, cada separação corta o
pedaço em duas metades. Aí a conta de níveis do merge sort se repete:
**O(n log n)**. Se ele é sempre o menor ou o maior do pedaço, um monte fica
vazio e o outro fica com `n - 1` elementos. A soma vira
`n + (n - 1) + ... + 1`: **O(n²)**. Com o pivô no fim, esse pior caso acontece
no vetor **já ordenado**, que parece o caso mais fácil. Em dados embaralhados,
o custo médio é O(n log n) (CORMEN et al., 2024, cap. 7). O quick sort não é
estável: as trocas de longa distância da separação podem inverter a ordem de
elementos iguais.

O pior caso traz mais um risco, agora de memória. A recursão desce um nível
por chamada, e no pior caso desce `n` níveis. Cada nível é um quadro na pilha
de chamadas do assunto 0031. Um milhão de quadros estoura a pilha de 8 MB que
o Linux dá a um programa. Há duas defesas (FEOFILOFF, 2009). A primeira é a
**mediana de três**: o pivô é o valor do meio entre o primeiro, o do meio e o
último elemento do pedaço. Isso afasta o pior caso dos vetores quase
ordenados. A segunda é fazer a chamada recursiva só no lado **menor** e tratar
o lado maior com um laço. Isso limita a profundidade a `log₂ n` níveis.

> [!WARNING]
> Com `quick_sort(v, p, j)`, o pivô entra de novo no pedaço da esquerda. Se é
> o maior (`j == r`), a chamada recebe o mesmo pedaço e nunca para: estouro de
> pilha. As chamadas precisam bater com o que a separação promete sobre `j`.

{{exemplo}}

Black Friday: 7 fones de R$ 35, 12, 48, 7, 29, 51 e 20. O 20 (em roxo) é o
pivô. Ele separa o vetor e fica verde, já no lugar. Depois cada lado escolhe
o seu pivô:

{{ideia}}

Em C:

```c
#include <stdio.h>

static int comparacoes = 0;

void troca(int *a, int *b) {
    int aux = *a;
    *a = *b;
    *b = aux;
}

// separa v[p..r] em torno do pivô v[r]: menores ou iguais à esquerda,
// maiores à direita. Devolve a posição final do pivô.
int separa(int v[], int p, int r) {
    int pivo = v[r];
    int j = p;                          // v[p..j-1] são os <= pivô
    for (int k = p; k < r; k++) {
        comparacoes++;
        if (v[k] <= pivo) {
            troca(&v[j], &v[k]);
            j++;
        }
    }
    troca(&v[j], &v[r]);                // o pivô vai para o meio deles
    return j;
}

// ordena v[p..r] (intervalo fechado)
void quick_sort(int v[], int p, int r) {
    if (p >= r) {
        return;                         // 0 ou 1 elemento
    }
    int j = separa(v, p, r);
    printf("pivô %d foi para a posição %d:", v[j], j);
    for (int i = p; i <= r; i++) printf(" %d", v[i]);
    printf("\n");
    quick_sort(v, p, j - 1);            // o pivô já está no lugar:
    quick_sort(v, j + 1, r);            // fica fora das duas chamadas
}

int main(void) {
    int precos[] = {35, 12, 48, 7, 29, 51, 20};
    int n = 7;

    quick_sort(precos, 0, n - 1);
    printf("resultado:");
    for (int i = 0; i < n; i++) printf(" %d", precos[i]);
    printf("\n%d comparações\n", comparacoes);
    return 0;
}
// Saída:
// pivô 20 foi para a posição 2: 12 7 20 35 29 51 48
// pivô 7 foi para a posição 0: 7 12
// pivô 48 foi para a posição 5: 35 29 48 51
// pivô 29 foi para a posição 3: 29 35
// resultado: 7 12 20 29 35 48 51
// 11 comparações
```

### Passo a passo

A primeira separação, com pivô 20. O `k` anda pelo pedaço. O `j` marca onde
entra o próximo "pequeno":

| k | v[k] | `v[k] <= 20`? | ação | vetor | j |
| --- | --- | --- | --- | --- | --- |
| | | | | 35 12 48 7 29 51 **20** | 0 |
| 0 | 35 | não | nada | 35 12 48 7 29 51 20 | 0 |
| 1 | 12 | sim | troca v[0] e v[1] | 12 35 48 7 29 51 20 | 1 |
| 2 | 48 | não | nada | 12 35 48 7 29 51 20 | 1 |
| 3 | 7 | sim | troca v[1] e v[3] | 12 7 48 35 29 51 20 | 2 |
| 4 | 29 | não | nada | 12 7 48 35 29 51 20 | 2 |
| 5 | 51 | não | nada | 12 7 48 35 29 51 20 | 2 |
| fim | | | troca v[2] e o pivô | 12 7 **20** 35 29 51 48 | 2 |

São seis comparações. Depois vêm `[12 7]` (1), `[35 29 51 48]` (3) e `[35 29]`
(1): **11 comparações**.

O pivô fica fora das duas chamadas, e por isso o problema sempre diminui:

{{fluxograma}}

{{confira}}

1. Com pivô no último elemento, a separação de Lomuto rearranja `{9, 3, 7, 5}`. Como fica o vetor e que posição `j` ela devolve?

<details><summary>Resposta</summary>

Fica `{3, 5, 7, 9}` e devolve `j = 1`. Só o 3 é menor ou igual ao pivô 5. Ele vai para a frente, e o pivô troca com o 9 e cai na posição 1.

</details>

2. O quick sort com pivô no fim recebe `{1, 2, 3, 4, 5}`. Que caso é esse e quantas comparações as separações fazem?

<details><summary>Resposta</summary>

É o pior caso, O(n²). Cada pivô é o maior do pedaço, um lado fica vazio, e as comparações são 4 + 3 + 2 + 1 = 10.

</details>

3. O quick sort ordena `{2a, 2b, 1}` com pivô no fim. Em que ordem ficam os dois 2?

<details><summary>Resposta</summary>

Ficam `2b` antes de `2a`. O 1 é o pivô e, na troca final, vai para a posição 0, e o `2a` vai parar no fim. O quick sort é instável.

</details>
