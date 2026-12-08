## 0102 · Heap e fila de prioridade

No pronto-socorro, o próximo atendido é o **mais grave** de quem espera, e não
o primeiro a chegar. A fila do assunto 0085 não serve, porque atende por
ordem de chegada. O pronto-socorro precisa de uma estrutura em que cada item
entra com uma prioridade e sai sempre o de **maior** prioridade. Essa
estrutura é a **fila de prioridade** (CORMEN et al., 2024, cap. 6).

As estruturas que você já conhece fazem metade do serviço. Num vetor solto,
inserir é O(1), porque basta pôr no fim. Mas achar o máximo é O(n), porque
você precisa olhar todos. Num vetor ordenado, tirar o máximo é O(1). Mas
inserir é O(n), porque você precisa abrir espaço no lugar certo. Uma BST faz
as duas em O(log n) só se estiver equilibrada. Para isso ela precisa da AVL
do assunto 0101, com ponteiros e rotações.

| Onde guardar | Inserir | Tirar o máximo |
| --- | --- | --- |
| vetor solto | O(1) | O(n) |
| vetor ordenado | O(n) | O(1) |
| heap | O(log n) | O(log n) |

O **heap de máximo** faz as duas em O(log n), sempre, e sem nenhum ponteiro.
Ele é uma árvore binária com duas regras (CORMEN et al., 2024, cap. 6). A
regra de **forma** diz que a árvore é **completa**: todos os níveis estão
cheios, menos talvez o último. O último nível se enche da esquerda para a
direita, sem pular vaga. A regra de **ordem** diz que todo pai é **maior ou
igual** aos seus filhos. Como a regra vale de pai em pai até o topo, o máximo
de todos fica na raiz.

Compare com a regra da BST. Na BST, a esquerda é menor e a direita é maior.
No heap, esquerda e direita não se comparam: o 30 pode estar à esquerda do 70
ou à direita dele. A regra do heap é mais fraca, e por isso é mais barata de
manter. Em troca, o heap só responde uma pergunta: "quem é o maior?"
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 6). Ele não serve para buscar uma
chave qualquer.

É a regra de forma que deixa o heap sem ponteiros. A árvore completa não tem
buracos. Então você pode guardar a árvore num **vetor**, nível por nível, da
esquerda para a direita (FEOFILOFF, 2009). A raiz fica em `v[0]`, os dois nós
do nível 1 em `v[1]` e `v[2]`, os quatro do nível 2 de `v[3]` a `v[6]`, e
assim por diante. Para achar o pai ou os filhos de um nó, você faz uma conta
com o índice. O Cormen numera o vetor a partir de 1, e as contas mudam:

| Quem | Índice com `v[0]` na raiz | No Cormen (`A[1..n]`) |
| --- | --- | --- |
| pai de `i` | `(i - 1) / 2` (divisão inteira) | `⌊i/2⌋` |
| filho esquerdo | `2 * i + 1` | `2i` |
| filho direito | `2 * i + 2` | `2i + 1` |

As duas operações quebram uma regra por um instante e consertam andando por
um único caminho. Para **inserir**, o item novo entra no fim do vetor, o que
mantém a forma. Depois ele **sobe**: troca de lugar com o pai enquanto for
maior que ele. Para **remover o máximo**, a raiz sai e o último elemento do
vetor vai para o lugar dela. Depois ele **desce**: troca com o **maior** dos
dois filhos enquanto for menor que algum deles. Cada operação anda no máximo
a altura da árvore, ⌊log₂ n⌋ trocas. Por isso o custo é O(log n). No Cormen,
a descida se chama `MAX-HEAPIFY` (CORMEN et al., 2024, cap. 6).

Se você inverter as comparações, tem o **heap de mínimo**, com o menor na
raiz. Ele serve quando a prioridade é "quem tem o menor valor", como o pedido
com o menor prazo (FEOFILOFF, 2009). Cuidado com o nome: este heap, a
estrutura de dados, não tem nada a ver com o heap do `malloc`, a região de
memória do assunto 0053.

> [!WARNING]
> Na descida, troque com o **maior** dos filhos; trocar com o menor quebra o
> heap. Confira `f + 1 < h->n` antes de ler `v[f + 1]`, e numa questão veja em
> que índice o vetor começa.

{{exemplo}}

No pronto-socorro, chegam pacientes com gravidade 40, 70, 20, 90, 50 e 30. O
heap fica `[90 70 30 40 50 20]`. O 70 está no índice 1, e os filhos dele, nos
índices 3 e 4:

{{ideia}}

O TAD guarda o vetor, quantos elementos ele tem e quantos cabem. As duas
funções principais do `heap.c`:

```c
// o elemento em i sobe enquanto for maior que o pai
static void sobe(Heap *h, int i) {
    while (i > 0 && h->v[(i - 1) / 2] < h->v[i]) {
        troca(&h->v[(i - 1) / 2], &h->v[i]);
        i = (i - 1) / 2;
    }
}

// o elemento em i desce, trocando com o MAIOR dos filhos
static void desce(Heap *h, int i) {
    while (2 * i + 1 < h->n) {
        int f = 2 * i + 1;                       // filho esquerdo
        if (f + 1 < h->n && h->v[f + 1] > h->v[f]) {
            f++;                                 // o direito é maior
        }
        if (h->v[i] >= h->v[f]) {
            break;                               // já está no lugar
        }
        troca(&h->v[i], &h->v[f]);
        i = f;
    }
}
```

O cliente só vê `heap_insere` e `heap_remove`:

```c
#include <stdio.h>
#include "heap.h"

int main(void) {
    // gravidade de cada paciente, na ordem em que chegaram (maior = mais urgente)
    int chegada[] = {40, 70, 20, 90, 50, 30};
    Heap *fila = heap_cria(10);

    for (int i = 0; i < 6; i++) {
        heap_insere(fila, chegada[i]);
        printf("Chega %d: ", chegada[i]);
        heap_mostra(fila);
        printf("\n");
    }
    for (int i = 0; i < 2; i++) {
        int atendido = heap_remove(fila);
        printf("Atende %d: ", atendido);
        heap_mostra(fila);
        printf("\n");
    }

    heap_libera(fila);
    return 0;
}
// Saída:
// Chega 40: [40]
// Chega 70: [70 40]
// Chega 20: [70 40 20]
// Chega 90: [90 70 20 40]
// Chega 50: [90 70 20 40 50]
// Chega 30: [90 70 30 40 50 20]
// Atende 90: [70 50 30 40 20]
// Atende 70: [50 40 30 20]
```

O fluxograma segue a subida do 30. Ele entra no índice 5. O pai (índice 2) é o
20, que é menor, e os dois trocam. O novo pai é o 90, e a subida para:

{{fluxograma}}

### Passo a passo

A remoção do 90. O último elemento (20) vai para a raiz e desce pelo filho
maior:

| Passo | Vetor | `i` | Filhos de `i` | Maior filho | Troca? |
| --- | --- | --- | --- | --- | --- |
| tira o 90, o 20 vai para `v[0]` | `[20 70 30 40 50]` | 0 | 70, 30 | 70 (índice 1) | sim |
| | `[70 20 30 40 50]` | 1 | 40, 50 | 50 (índice 4) | sim |
| | `[70 50 30 40 20]` | 4 | (nenhum) | | para |

{{confira}}

1. No heap de máximo `[50 30 40 10 20]` (raiz em `v[0]`), insira o 45. Como fica o vetor?

<details><summary>Resposta</summary>

Fica `[50 30 45 10 20 40]`. O 45 entra no índice 5, o pai (índice 2) é o 40 e eles trocam. O novo pai é o 50, que é maior, e a subida para.

</details>

2. No heap `[50 30 45 10 20 40]`, remova o máximo. Como fica o vetor?

<details><summary>Resposta</summary>

Fica `[45 30 40 10 20]`. O 40, o último, vai para a raiz e desce pelo maior filho, o 45 (filhos 30 e 45), e para no índice 2, que já não tem filhos.

</details>

3. Quantas trocas, no máximo, uma inserção faz num heap de 1000 elementos?

<details><summary>Resposta</summary>

No máximo 9, a altura da árvore, ⌊log₂ 1000⌋. O elemento novo só sobe pelo caminho até a raiz.

</details>
