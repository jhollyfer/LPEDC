## 0093 · Insertion sort

Numa rodada de buraco, você recebe as cartas uma a uma: 7, 4, 9, 2, 5. Você
não espera a mão inteira para arrumar. Cada carta nova é **encaixada** no
lugar certo entre as que você já segura, que já estão em ordem. O 4 vai antes
do 7. O 9 fica no fim. O 2 atravessa a mão até a ponta esquerda.

Esse é o **insertion sort** (ordenação por inserção): cada elemento novo é
inserido no lugar certo de uma parte que já está ordenada (CORMEN et al.,
2024, cap. 2). Como no selection sort do assunto 0092, o vetor tem uma parte
pronta à esquerda, `v[0..j-1]`. A diferença está no que "pronta" quer dizer. No
selection, a parte pronta já tem os menores do vetor inteiro, no lugar final.
Aqui ela está só **em ordem entre si**. Um valor que ainda não chegou pode
precisar entrar no meio dela (FEOFILOFF, 2009).

Cada passo encaixa `v[j]` na parte pronta, assim (FEOFILOFF, 2009):

1. Você guarda o valor em `x`.
2. Você anda para a esquerda a partir de `j - 1`. Enquanto o elemento olhado
   for **maior** que `x`, você empurra esse elemento uma casa para a direita.
3. Você para quando acha um elemento menor ou igual a `x`, ou quando chega ao
   começo do vetor. A gaveta logo à direita desse ponto, `v[i + 1]`, ficou
   livre, e `x` entra ali.

O movimento de empurrar é um **deslocamento**. Ele é uma única escrita, e não
uma troca de dois valores.

```c
int x = v[j];
int i = j - 1;
while (i >= 0 && v[i] > x) {
    v[i + 1] = v[i]; // desloca uma casa para a direita
    i--;
}
v[i + 1] = x;
```

Você precisa guardar `x` antes do laço. O primeiro deslocamento escreve em
`v[j]`, a gaveta em que `x` estava. Sem a cópia, o valor se perderia.

O custo depende de quanto o vetor está bagunçado. Cada deslocamento desfaz uma
**inversão** (o par fora de ordem do assunto 0091), como a troca do bubble
sort. Mas o deslocamento faz uma escrita, e a troca faz três. No pior caso, o
vetor está ao contrário. Aí cada elemento atravessa toda a parte pronta, e o
total é `n(n - 1)/2` comparações: **O(n²)**. No melhor caso, o vetor já está
ordenado. Aí cada elemento compara uma vez e fica onde está: `n - 1`
comparações, **O(n)** (CORMEN et al., 2024, cap. 2). Por isso o insertion sort
é o melhor dos três métodos simples. As bibliotecas de ordenação usam o
insertion sort para pedaços pequenos, de 16 a 32 posições, dentro de métodos
mais rápidos.

O insertion sort tem mais duas propriedades. Ele é **estável** (a definição
está no assunto 0092). O laço para no primeiro elemento que **não** é maior
que `x`, o que inclui um elemento igual. Então `x` entra depois do igual, e a
ordem de chegada se mantém. Ele também é **online**: consegue ordenar à medida
que os dados chegam, sem conhecer a entrada inteira. É a mão de cartas que
você arruma a cada compra (FEOFILOFF, 2009).

> [!WARNING]
> Escreva `while (i >= 0 && v[i] > x)`. Na ordem inversa, com `i = -1` o
> programa lê `v[-1]`. O curto-circuito do `&&` (assunto 0013) protege o vetor.

{{exemplo}}

Numa rodada de buraco, as cartas chegam uma a uma: 7, 4, 9, 2, 5. Cada linha é
uma carta nova. Verde é a mão arrumada e amarela é a carta que entrou. O 9 não
anda. O 2 atravessa a mão inteira:

{{ideia}}

A função `maior` só conta as comparações:

```c
#include <stdio.h>
#include <stdbool.h>

static int comparacoes = 0;

// a > b, contando a comparação
bool maior(int a, int b) {
    comparacoes++;
    return a > b;
}

void mostra(const int v[], int n) {
    for (int i = 0; i < n; i++) {
        printf("%3d", v[i]);
    }
    printf("\n");
}

void insertion_sort(int v[], int n) {
    int deslocamentos = 0;
    for (int j = 1; j < n; j++) {
        int x = v[j];                   // a carta que vai ser encaixada
        int i = j - 1;
        while (i >= 0 && maior(v[i], x)) {
            v[i + 1] = v[i];            // abre espaço: empurra para a direita
            deslocamentos++;
            i--;
        }
        v[i + 1] = x;                   // encaixa no buraco
        printf("j = %d (x = %d):", j, x);
        mostra(v, n);
    }
    printf("%d comparações, %d deslocamentos\n", comparacoes, deslocamentos);
}

int main(void) {
    int mao[] = {7, 4, 9, 2, 5};
    int n = 5;

    printf("início:       ");
    mostra(mao, n);
    insertion_sort(mao, n);
    return 0;
}
// Saída:
// início:         7  4  9  2  5
// j = 1 (x = 4):  4  7  9  2  5
// j = 2 (x = 9):  4  7  9  2  5
// j = 3 (x = 2):  2  4  7  9  5
// j = 4 (x = 5):  2  4  5  7  9
// 8 comparações, 6 deslocamentos
```

### Passo a passo

O encaixe do 2 (`j = 3`), o mais caro. A mão antes é `4 7 9 | 2 5`:

| i | v[i] | `v[i] > 2`? | o que acontece | vetor |
| --- | --- | --- | --- | --- |
| 2 | 9 | sim | `v[3] = 9` | 4 7 9 9 5 |
| 1 | 7 | sim | `v[2] = 7` | 4 7 7 9 5 |
| 0 | 4 | sim | `v[1] = 4` | 4 4 7 9 5 |
| -1 | | (`i >= 0` falso: nem compara) | `v[0] = 2` | 2 4 7 9 5 |

Somando todos os encaixes: 1 + 1 + 3 + 3 = **8 comparações** e
1 + 0 + 3 + 2 = **6 deslocamentos**.

O laço de dentro para por um de dois motivos: o vetor acabou ou ele achou
alguém que não é maior:

{{fluxograma}}

{{confira}}

1. No insertion sort, a mão `{3, 5, 8}` recebe o 4. Quantos deslocamentos e quantas comparações o encaixe faz?

<details><summary>Resposta</summary>

Faz 2 deslocamentos (8 e 5) e 3 comparações, com 8, 5 e 3. O 3 não é maior que 4, o laço para e o 4 entra na posição 1.

</details>

2. Quantas comparações o insertion sort faz em 1000 elementos já ordenados?

<details><summary>Resposta</summary>

Faz 999, uma por elemento a partir do segundo, e nenhum deslocamento. É o melhor caso, O(n).

</details>

3. No laço de encaixe, trocar `v[i] > x` por `v[i] >= x` muda alguma coisa para dois elementos de chave 4?

<details><summary>Resposta</summary>

Muda: o método deixa de ser estável. O elemento novo empurra o 4 que já estava na mão e entra antes dele, e a ordem de chegada se inverte.

</details>
