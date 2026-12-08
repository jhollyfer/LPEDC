## 0079 · Lista dupla

A lista simples dos assuntos anteriores só anda para a frente. Isso traz dois
problemas (CELES; RANGEL, 2002). O primeiro: não há caminho de volta para
mostrar os itens de trás para a frente. O segundo: para remover um nó que
você já tem na mão, você ainda precisa achar o anterior dele, porque é a seta
do anterior que muda. E achar o anterior é passar pela lista desde o início,
O(n).

No pátio da ferrovia, o terceiro vagão de um trem de minério está com o
freio travado. O manobrista solta os dois engates dele e liga o segundo vagão
direto ao quarto. Ele não volta à locomotiva para descobrir quem vem antes.
Cada vagão está preso ao da frente e ao de trás, e ele vê os dois. A **lista
duplamente encadeada** (no Cormen, **duplamente ligada**, com os campos
`next` e `prev`) faz o mesmo: cada nó guarda o próximo, `prox`, e também o
anterior, `ant` (CORMEN et al., 2024, cap. 10).

Com a seta a mais, você ganha três coisas (TENENBAUM; LANGSAM; AUGENSTEIN,
1995, cap. 4). Você anda nos **dois sentidos**: para ir de trás para a
frente, use o "for de lista" de sempre, começando no último nó e andando com
`p = p->ant`. Você remove um nó conhecendo **só ele**, em O(1), porque o
anterior está em `p->ant`. E, se guardar um ponteiro para o **último** nó,
inserir no fim também vira O(1), sem passar por nó nenhum.

A lista desta pasta junta essas peças numa struct com as duas pontas e o
tamanho:

```c
typedef struct no {
    int valor;
    struct no *ant;  // o anterior, ou NULL no primeiro
    struct no *prox; // o próximo, ou NULL no último
} No;

typedef struct {
    No *inicio;
    No *fim;
    int tamanho;
} Lista;
```

Agora a lista não é mais só um ponteiro para o primeiro nó. A struct `Lista`
guarda o `inicio`, o `fim` e quantos nós existem. As funções recebem
`Lista *` para poder atualizar os três.

As setas de ida e as de volta precisam concordar. Para todo nó `p` que não é
o último, vale `p->prox->ant == p`: o anterior do meu próximo sou eu. Essa
regra é o invariante da lista dupla. Na prática, ela quer dizer que as setas
mudam sempre **aos pares**. Toda operação que mexe na seta de ida de um nó
precisa mexer também na seta de volta que faz par com ela (FEOFILOFF, 2009,
cap. 4).

Remover um nó `p` mostra isso. Duas setas chegam em `p`: a do anterior, que
aponta para ele pela frente, e a do seguinte, que aponta para ele por trás.
Você precisa desviar as duas, e cada uma tem o seu caso de borda (CELES;
RANGEL, 2002):

```c
if (p->ant == NULL) l->inicio = p->prox;  // era o primeiro
else p->ant->prox = p->prox;              // o anterior pula o p
if (p->prox == NULL) l->fim = p->ant;     // era o último
else p->prox->ant = p->ant;               // o seguinte pula o p para trás
free(p);
```

Se `p` é o primeiro, não há anterior para religar, e quem muda é o `inicio`.
Se `p` é o último, não há seguinte, e quem muda é o `fim`. Um nó do meio
passa pelos dois `else`. Um nó sozinho na lista passa pelos dois `if`, e a
lista fica vazia, com `inicio` e `fim` em `NULL`.

A seta a mais gasta memória. Em 64 bits, `sizeof(No)` passa de 16 para 24
bytes: 4 do `int`, 4 de preenchimento e dois ponteiros de 8. São 50% a mais
por nó. É o preço de poder voltar e de remover em O(1).

> [!WARNING]
> Com uma seta faltando, a lista dupla **parece certa**: se a inserção
> esquecer o `ant`, só a volta sai errada. Imprima **nos dois sentidos**. Na
> remoção, `p->ant->prox` no primeiro nó acessa `NULL`. E se você esquecer de
> atualizar o `fim`, ele fica apontando para memória liberada.

{{exemplo}}

Um trem de minério tem vagões de 98, 105, 87 e 110 toneladas, e o de 87 está
com o freio travado. Com `p` nele, o 105 passa a apontar para o 110, e o 110
aponta de volta para o 105:

{{ideia}}

A remoção, sem procurar o anterior:

```c
void lista_remove_no(Lista *l, No *p) {
    if (p->ant == NULL) l->inicio = p->prox;  // era o primeiro
    else p->ant->prox = p->prox;              // o anterior pula o p
    if (p->prox == NULL) l->fim = p->ant;     // era o último
    else p->prox->ant = p->ant;               // o seguinte pula o p para trás
    free(p);
    l->tamanho--;
}
```

```c
#include <stdio.h>
#include "lista.h"

int main(void) {
    Lista trem;
    lista_inicia(&trem);
    int cargas[] = {98, 105, 87, 110}; // toneladas, da locomotiva para o fim
    for (int i = 0; i < 4; i++) lista_insere_fim(&trem, cargas[i]);

    printf("da locomotiva: ");
    lista_imprime(&trem);
    printf("do fim:        ");
    lista_imprime_reverso(&trem);

    No *vagao = lista_busca(&trem, 87);
    if (vagao != NULL) {
        lista_remove_no(&trem, vagao); // sem procurar o anterior: p->ant
        printf("desengatou o vagão de 87 t (%d vagões)\n", trem.tamanho);
    }

    printf("da locomotiva: ");
    lista_imprime(&trem);
    printf("do fim:        ");
    lista_imprime_reverso(&trem);

    lista_libera(&trem);
    return 0;
}
// Saída:
// da locomotiva: 98 <-> 105 <-> 87 <-> 110
// do fim:        110 <-> 87 <-> 105 <-> 98
// desengatou o vagão de 87 t (3 vagões)
// da locomotiva: 98 <-> 105 <-> 110
// do fim:        110 <-> 105 <-> 98
```

São duas perguntas, uma por ponta. O vagão de 87 passa pelos dois Não. O
primeiro vagão daria Sim na primeira, e o último daria Sim na segunda:

{{fluxograma}}

{{confira}}

1. Quanto dá `sizeof(No)` de um nó com `int valor` e dois ponteiros, num PC de 64 bits?

<details><summary>Resposta</summary>

Dá 24: 4 do `int`, 4 de preenchimento e 8 de cada ponteiro. O nó da lista simples tem 16.

</details>

2. Na lista `1 <-> 2 <-> 3`, você remove o 2. Quais duas setas mudam?

<details><summary>Resposta</summary>

O `prox` do 1 passa a apontar para o 3, e o `ant` do 3 passa a apontar para o 1. Depois vem o `free` do nó 2.

</details>

3. A lista tem um único nó e você o remove. Como ficam `inicio`, `fim` e `tamanho`?

<details><summary>Resposta</summary>

`inicio` e `fim` ficam `NULL`, e `tamanho` fica 0. O nó sozinho é primeiro e último ao mesmo tempo, então passa pelos dois `if`.

</details>
