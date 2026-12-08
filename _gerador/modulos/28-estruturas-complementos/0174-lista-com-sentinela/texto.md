## 0174 · Lista com sentinela

A lista duplamente encadeada do assunto 0079 funciona, mas a remoção dela é cheia de `if`. Antes
de mexer nos ponteiros, o código precisa saber três coisas: se o nó é o primeiro, se é o último
e se é o único. O motivo é um só: o primeiro nó tem `NULL` à esquerda e o último tem `NULL` à
direita. Se você escreve `x->ant->prox` num nó sem vizinho à esquerda, o programa tenta ler um
campo de `NULL` e cai. É nesses casos especiais que mais aparecem bugs em listas (TENENBAUM;
LANGSAM; AUGENSTEIN, 1995).

Pense numa mesa redonda com uma cadeira vazia reservada. Ninguém senta nela, mas ela fica entre
o último e o primeiro convidado. Assim todo convidado tem vizinho dos dois lados, nem que seja a
cadeira vazia. Na lista, essa cadeira é o **nó sentinela**: um nó falso, sem dado, que fica
entre o último e o primeiro. Com ele a lista vira **duplamente encadeada e circular**, quer
dizer, depois do último nó você volta ao começo. O Cormen chama a sentinela de `L.nil` (CORMEN
et al., 2024, cap. 10).

A sentinela guarda os dois extremos da lista: `nil.prox` é o primeiro nó real e `nil.ant` é o
último. A lista vazia é a sentinela sozinha, apontando para si mesma dos dois lados
(`nil.prox == &nil` e `nil.ant == &nil`). Nenhum ponteiro dentro da lista vale `NULL`. Por isso
os casos especiais somem (CORMEN et al., 2024, cap. 10).

```c
typedef struct NoS {
    int chave;
    struct NoS *ant, *prox;
} NoS;

typedef struct {
    NoS nil; // a sentinela mora dentro da lista, não vem do malloc
    int n;   // conta só os nós reais
} ListaS;
```

Para inserir um nó `x` logo depois de um nó `y`, você mexe sempre nos mesmos quatro ponteiros.
Primeiro, `x` aponta para `y` e para o antigo vizinho da direita de `y`. Depois, esses dois
passam a apontar para `x`. Se `y` for a sentinela, o nó novo entra no começo. Se `y` for o
último, entra no fim. O código é o mesmo nos dois casos, porque `y` sempre tem vizinho à
direita.

Para remover `x` bastam duas linhas, sem nenhum `if`. Primeiro, o vizinho da esquerda passa a
apontar para o da direita (`x->ant->prox = x->prox`). Depois, o da direita passa a apontar para
o da esquerda (`x->prox->ant = x->ant`). Isso funciona para o primeiro nó, para o último e para
o único, porque os dois vizinhos sempre existem (CELES; CERQUEIRA; RANGEL, 2016).

A busca começa em `nil.prox` e anda de nó em nó até achar a chave. Numa lista comum, o laço faz
dois testes a cada volta: se a lista acabou e se achou a chave. O Cormen tira um desses testes
assim: antes do laço, ele **guarda a chave procurada dentro da sentinela**. Com isso o laço
sempre para, porque no pior caso ele dá a volta e acha a chave na própria sentinela. Então basta
um teste por volta, `x->chave != chave`. Quando o laço termina, você olha onde ele parou: se foi
em `&L->nil`, a chave não estava na lista (CORMEN et al., 2024, cap. 10).

O custo é um nó a mais por lista. Numa máquina de 64 bits são 24 bytes: um `int`, o alinhamento
e dois ponteiros. A sentinela fica dentro da struct `ListaS`, então o endereço `&L->nil` nunca
muda. Por isso todo laço sabe onde parar: começa em `L->nil.prox` e segue enquanto
`x != &L->nil`.

> [!WARNING]
> A sentinela **não é um dado**. O laço começa em `L->nil.prox` e para quando volta a ela. Nunca
> passe `&L->nil` para `sent_remove`: a sentinela não veio do `malloc`, e o `free` derruba o
> programa.

{{exemplo}}

Uma barbearia guarda as fichas de espera. Chegam 12, 25 e 7. Depois a 25 desiste e sai. A busca
pela 40, que não existe, para na sentinela (o nó cinza):

{{ideia}}

As três funções principais do `sentinela.c`. O `n` conta só os nós reais:

```c
NoS *sent_insere_apos(ListaS *L, NoS *y, int chave) {
    NoS *x = malloc(sizeof(NoS));
    if (x == NULL) {
        return NULL;
    }
    x->chave = chave;
    x->prox = y->prox; // y sempre tem vizinho: no mínimo, a sentinela
    x->ant = y;
    y->prox->ant = x;
    y->prox = x;
    L->n++;
    return x;
}

NoS *sent_busca(ListaS *L, int chave) {
    L->nil.chave = chave; // a sentinela guarda a chave: o laço sempre para
    NoS *x = L->nil.prox;
    while (x->chave != chave) {
        x = x->prox;
    }
    return x; // se for &L->nil, a chave não estava na lista
}

void sent_remove(ListaS *L, NoS *x) {
    x->ant->prox = x->prox;
    x->prox->ant = x->ant;
    free(x);
    L->n--;
}
```

O programa da barbearia:

```c
#include <stdio.h>
#include "sentinela.h"

int main(void) {
    ListaS *fila = sent_cria();
    if (fila == NULL) {
        return 1;
    }
    sent_insere_fim(fila, 12); // fichas na ordem de chegada
    sent_insere_fim(fila, 25);
    sent_insere_fim(fila, 7);
    printf("Fila: ");
    sent_mostra(fila);

    NoS *x = sent_busca(fila, 25); // a ficha 25 desistiu
    if (x != &fila->nil) {
        sent_remove(fila, x);
    }
    printf("Sem a 25: ");
    sent_mostra(fila);
    printf("De trás para a frente: ");
    sent_mostra_inverso(fila);

    x = sent_busca(fila, 40);
    printf("Ficha 40: %s\n", x == &fila->nil ? "não está na fila" : "na fila");
    printf("Na fila: %d\n", fila->n);

    sent_libera(fila);
    return 0;
}
// Saída:
// Fila: [ 12 25 7 ]
// Sem a 25: [ 12 7 ]
// De trás para a frente: [ 7 12 ]
// Ficha 40: não está na fila
// Na fila: 2
```

A busca da ficha 40 passa pelo 12 e pelo 7 e para na sentinela, que guarda 40. Se o laço parou
na sentinela, a ficha não está na fila. Se parou antes, achou:

{{fluxograma}}

{{confira}}

1. Como se testa se uma `ListaS *L` está vazia, e qual ponteiro você usa para inserir no fim?

<details><summary>Resposta</summary>

Está vazia quando `L->nil.prox == &L->nil`. Para inserir no fim, chame a inserção com `y = L->nil.ant`, o último nó. Se a lista estiver vazia, o último é a própria sentinela, e o código é o mesmo.

</details>

2. Por que o laço `while (x->chave != chave)` de `sent_busca` sempre termina?

<details><summary>Resposta</summary>

Porque a chave procurada foi guardada na sentinela antes do laço. Se nenhum nó real a tem, o laço dá a volta e para na sentinela, que sempre bate.

</details>

3. A lista é `[ 12 7 ]` e você chama `sent_busca(L, 3)`. O que a função devolve e como interpretar?

<details><summary>Resposta</summary>

Devolve `&L->nil`. O laço passou pelo 12 e pelo 7 e parou na sentinela, então a chave 3 não está na lista.

</details>
