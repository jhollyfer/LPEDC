## 0076 · Lista encadeada

No extrato do Pix, cada transferência nova aparece no topo, e as antigas
descem. No vetor dinâmico do assunto 0075, pôr um item na posição 0 obriga
todos os outros a andarem uma casa, O(n) a cada Pix. E quando o vetor enche,
o `realloc` copia tudo. A lista encadeada troca o vetor por peças soltas. Com
ela, inserir na frente custa sempre o mesmo, com 4 itens ou com 4 milhões.

Pense numa caça ao tesouro. Cada pista está num lugar diferente da cidade e
traz o endereço da próxima. A última diz "fim". As pistas não precisam ficar
lado a lado. Basta cada uma saber onde está a seguinte. Uma **lista
encadeada**, que o Cormen chama de **lista ligada**, guarda cada item num
pedaço separado de memória, o **nó**. Cada nó traz o valor e o endereço do
próximo nó, e o último aponta para `NULL` (FEOFILOFF, 2009, cap. 4).

Para representar a lista inteira, basta o endereço do primeiro nó, o
**início** (no Cormen, `L.head`). Com ele você chega a todos os outros,
seguindo as setas. A lista vazia é `inicio == NULL`: não há primeiro nó
(CORMEN et al., 2024, cap. 10).

O nó é uma struct com um detalhe novo: um dos campos aponta para outro nó do
mesmo tipo. Uma struct assim se chama **struct autorreferenciada**:

```c
typedef struct no {
    int valor;
    struct no *prox; // o próximo nó, ou NULL no último
} No;
```

Uma struct não pode conter a si mesma, porque teria tamanho infinito: o nó
teria um nó dentro, que teria outro, e assim por diante. Mas ela pode conter
um **ponteiro** para a própria struct. Um ponteiro tem tamanho fixo, 8 bytes
em 64 bits, não importa para o que aponte (KERNIGHAN; RITCHIE, 1989). Por
isso o campo é `struct no *prox`, com o nome completo da struct. Dentro das
chaves, o apelido `No` ainda não existe.

Cada nó é criado por um `malloc` próprio. Por isso os nós ficam espalhados
pela memória, em qualquer ordem. O que diz quem vem depois de quem são só as
setas. Então não dá para escrever `lista[2]`: para chegar ao terceiro nó,
você começa no primeiro e segue duas setas (CELES; RANGEL, 2002). No vetor,
ler a posição `i` custa O(1), porque é uma conta de endereço. Na lista custa
O(i), porque você precisa passar por todos os nós que vêm antes.

Três operações formam a base. A primeira é **inserir no início**:

1. Crie o nó com `malloc`.
2. Ponha o valor nele.
3. Aponte o `prox` dele para o antigo início.
4. Devolva o novo nó, que passa a ser o início.

São sempre os mesmos passos, sem andar pela lista, então o custo é O(1)
(CELES; RANGEL, 2002). Quem chama precisa guardar o retorno, com
`inicio = lista_insere_inicio(inicio, 20);`.

A segunda é **percorrer**, quer dizer, passar por todos os nós. Você usa um
ponteiro auxiliar `p` que começa no início e anda de nó em nó:
`for (p = inicio; p != NULL; p = p->prox)`. Esse é o "for de lista", que você
vai escrever em quase toda função do módulo. A cada volta, `p->valor` é o
valor do nó atual. Quando `p` vira `NULL`, a lista acabou (FEOFILOFF, 2009,
cap. 4).

A terceira é **liberar**. Cada nó veio de um `malloc`, então você precisa de
um `free` por nó. O cuidado está na ordem: guarde `p->prox` numa variável
**antes** de chamar `free(p)`. Depois do `free` o nó não existe mais, e ler
o campo dele é ler memória que já foi devolvida (CELES; RANGEL, 2002).

Inserir no **fim** custa mais. Se você guarda só o início, precisa andar até
o último nó, O(n). Se guarda também um ponteiro para o último, inserir no fim
vira O(1). Os assuntos 0079 e 0086 fazem isso. O nó ocupa 16 bytes em 64
bits: 4 do `int`, 4 de preenchimento para alinhar o ponteiro e 8 do ponteiro.

> [!WARNING]
> `lista_insere_inicio(inicio, 20);` sem o `inicio =` na frente compila sem
> aviso e está errado: o novo início se perde e o nó vira vazamento. No
> `libera`, o erro comum é ler `p->prox` depois de `free(p)`.

{{exemplo}}

Chegam quatro Pix: R$ 20, 45, 10 e 80, e o 80 aparece primeiro no extrato.
Embaixo, a lista no heap, com endereços fora de ordem:

{{ideia}}

A inserção no início, do `lista.c` desta pasta:

```c
No *lista_insere_inicio(No *inicio, int valor) {
    No *novo = malloc(sizeof(No));
    if (novo == NULL) { // num programa pequeno, desistir é o mais honesto
        fprintf(stderr, "sem memória\n");
        exit(1);
    }
    novo->valor = valor;
    novo->prox = inicio; // o antigo primeiro vira o segundo
    return novo;         // o novo nó é o novo início
}
```

E o extrato montado no `main`:

```c
#include <stdio.h>
#include "lista.h"

int main(void) {
    No *extrato = NULL; // lista vazia

    // os Pix chegam nesta ordem: 20, 45, 10, 80
    extrato = lista_insere_inicio(extrato, 20);
    extrato = lista_insere_inicio(extrato, 45);
    extrato = lista_insere_inicio(extrato, 10);
    extrato = lista_insere_inicio(extrato, 80);

    lista_imprime(extrato); // o último a chegar aparece primeiro

    int total = 0;
    for (No *p = extrato; p != NULL; p = p->prox) { // percorrer: siga os prox
        total += p->valor;
    }
    printf("%d Pix, total R$ %d\n", lista_tamanho(extrato), total);

    lista_libera(extrato);
    return 0;
}
// Saída:
// 80 -> 10 -> 45 -> 20 -> NULL
// 4 Pix, total R$ 155
```

O laço pergunta "ainda tem nó?" antes de cada passo. O `p` vai do 80 ao 20,
vira `NULL` e o laço para com total R$ 155:

{{fluxograma}}

{{confira}}

1. A lista é `20 -> 10` e o programa executa `inicio = lista_insere_inicio(inicio, 30);`. Para quem aponta o `prox` do nó novo, e quem é o início?

<details><summary>Resposta</summary>

O `prox` do nó novo aponta para o nó 20, e o início passa a ser o nó 30. A lista fica `30 -> 20 -> 10`.

</details>

2. Quantas setas você segue para chegar ao 4º nó de uma lista, partindo do início?

<details><summary>Resposta</summary>

Três. Cada seta leva ao nó seguinte, então chegar ao nó de índice `i` custa `i` passos, O(i).

</details>

3. Dentro de `typedef struct no { int valor; No *prox; } No;`, o que o compilador diz sobre `No *prox`?

<details><summary>Resposta</summary>

Diz `unknown type name 'No'`, porque o apelido só passa a existir depois do `;`. Dentro das chaves, escreva `struct no *prox;`.

</details>
