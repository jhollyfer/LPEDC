## 0077 · Busca e remoção

Com o assunto 0076 você já cria, percorre e libera uma lista encadeada. Falta
achar um item e tirar esse item do meio sem desmontar o resto. No vetor,
remover do meio obrigava a deslocar os seguintes. Na lista, ninguém se move:
basta trocar uma seta. O trabalho está em descobrir **qual** seta trocar.

Na barbearia, as senhas esperam numa lista: 31, 17, 42, 8. O cliente da senha
42 desiste e vai embora. Os outros não mudam de cadeira. Só o 17 passa a ter
o 8 como próximo a ser chamado. É isso que a remoção numa lista encadeada
faz.

**Buscar** é passar pela lista comparando nó por nó, até achar o valor. Custa
O(n) no pior caso, porque o valor pode estar no último nó ou nem estar na
lista. A função de busca devolve o **endereço do nó** que tem o valor, ou
`NULL` se a lista acabou sem achar. Com o endereço na mão, você lê o valor ou
muda o valor direto no nó (FEOFILOFF, 2009, cap. 4):

```c
No *p = inicio;
while (p != NULL && p->valor != valor) { // o teste do NULL vem primeiro
    p = p->prox;
}
// aqui p é o nó com o valor, ou NULL se não achou
```

Para **remover** o nó `p`, o nó **anterior** precisa passar a apontar para o
nó seguinte, pulando o `p`. O problema é que a lista simples só tem setas
para a frente. Parado no `p`, você não tem como voltar ao anterior. A saída é
andar com **dois ponteiros**, `ant` e `p`, com `ant` sempre um passo atrás.
Antes de avançar `p`, você faz `ant = p`. Assim, quando `p` para no nó
procurado, `ant` está no nó de antes (CELES; RANGEL, 2002).

Depois de achar o nó, há dois casos, e o que decide é o valor de `ant`
(CELES; RANGEL, 2002). Se `ant` ainda vale `NULL`, o laço nem andou. O nó é o
**primeiro** da lista, e quem precisa mudar é o próprio início, que passa a
ser `p->prox`. Se `ant` não é `NULL`, o nó está no meio ou no fim, e
`ant->prox = p->prox` faz o anterior pular o `p`. Nos dois casos, o `free(p)`
vem **depois** de religar, porque você precisa ler `p->prox` antes de devolver
o nó.

O primeiro caso traz uma complicação. Remover o primeiro nó muda a variável
`inicio` de quem chamou, e a função recebe só uma cópia dela. A inserção do
assunto 0076 resolvia isso devolvendo o início novo. A remoção usa o outro
estilo comum: recebe o **endereço** do início, `No **inicio`, como no
assunto 0049, e escreve `*inicio = p->prox` para mudar a variável do `main`
(FEOFILOFF, 2009, cap. 4). Quem chama passa `&fila`.

O caso especial do primeiro nó existe porque ele é o único que não tem
anterior. Um truque acaba com esse caso: pôr no começo um **nó-cabeça**, um
nó de mentira que não guarda dado nenhum e nunca sai da lista. Com ele, todo
nó de verdade tem um anterior, e a remoção vira um caso só. O Cormen usa a
mesma ideia com o nome de **sentinela**, `L.nil` (CORMEN et al., 2024,
cap. 10). O exemplo A154 mostra o nó-cabeça, e o assunto 0174 volta à
sentinela.

Há ainda um terceiro jeito, sem `ant`. Você usa um ponteiro `No **pp` que
aponta para "quem aponta para o nó atual". Ele começa em `inicio` e anda com
`pp = &(*pp)->prox`. Quando acha o nó, `No *p = *pp; *pp = p->prox; free(p);`
resolve o primeiro nó e os do meio com o mesmo código, sem `if`.

Sobre o custo: religar as setas é O(1), com qualquer tamanho de lista. O que
custa é achar o nó, O(n) no pior caso (FEOFILOFF, 2009, cap. 4). Se você já
tem o anterior na mão, remover custa O(1).

> [!WARNING]
> A ordem do `&&` importa. Em `while (p->valor != valor && p != NULL)`, o
> `p->valor` é lido antes de testar `p` e quebra quando o valor não está na
> lista. Com `p != NULL` primeiro, o curto-circuito (assunto 0013) evita a
> leitura.

{{exemplo}}

Na barbearia, as senhas 31, 17, 42 e 8 esperam numa lista. O 42 desiste. O
laço para com `p` no 42 e `ant` no 17. A seta do 17 passa a apontar para o 8
e o nó do 42 volta para o heap:

{{ideia}}

A busca e a remoção do `lista.c`:

```c
No *lista_busca(No *inicio, int valor) {
    No *p = inicio;
    while (p != NULL && p->valor != valor) { // o teste do NULL vem primeiro
        p = p->prox;
    }
    return p; // o nó, ou NULL se a lista acabou
}
```

```c
bool lista_remove(No **inicio, int valor) {
    No *ant = NULL;    // sempre um passo atrás de p
    No *p = *inicio;
    while (p != NULL && p->valor != valor) {
        ant = p;
        p = p->prox;
    }
    if (p == NULL) return false; // não achou
    if (ant == NULL) {
        *inicio = p->prox;       // era o primeiro: o início anda
    } else {
        ant->prox = p->prox;     // o anterior pula o p
    }
    free(p);
    return true;
}
```

E a fila da barbearia:

```c
#include <stdio.h>
#include "lista.h"

int main(void) {
    No *fila = NULL;
    fila = lista_insere_inicio(fila, 8);
    fila = lista_insere_inicio(fila, 42);
    fila = lista_insere_inicio(fila, 17);
    fila = lista_insere_inicio(fila, 31);
    lista_imprime(fila);

    // a senha 42 ainda está esperando?
    No *achou = lista_busca(fila, 42);
    if (achou != NULL) printf("senha %d: na fila\n", achou->valor);

    // o 42 desistiu: sai do meio
    lista_remove(&fila, 42);
    lista_imprime(fila);

    // o 31 foi atendido: sai do começo (o início muda)
    lista_remove(&fila, 31);
    lista_imprime(fila);

    // o 99 nunca esteve na fila
    if (!lista_remove(&fila, 99)) printf("senha 99: não está na fila\n");

    lista_libera(fila);
    return 0;
}
// Saída:
// 31 -> 17 -> 42 -> 8 -> NULL
// senha 42: na fila
// 31 -> 17 -> 8 -> NULL
// 17 -> 8 -> NULL
// senha 99: não está na fila
```

Na saída do 42, `ant` é o 17 (não `NULL`) e o caminho vai por `ant->prox =
p->prox`. Na saída do 31, iria por `início = p->prox`:

{{fluxograma}}

{{confira}}

1. A lista é `31 -> 17 -> 42 -> 8` e você remove o 42. Qual seta muda, e o que vem depois?

<details><summary>Resposta</summary>

O `prox` do nó 17 passa a apontar para o nó 8 (`ant->prox = p->prox`). Só depois disso vem o `free` do nó 42.

</details>

2. Ao remover o 31, o primeiro nó, `ant` ainda vale `NULL`. O que muda no lugar da seta do anterior?

<details><summary>Resposta</summary>

Muda o próprio início da lista: `*inicio = p->prox`. Por isso a função recebe `No **inicio` e quem chama passa `&inicio`.

</details>

3. O que está errado em `while (p->valor != valor && p != NULL)`, e como corrigir?

<details><summary>Resposta</summary>

Quando o valor não está na lista, `p` vira `NULL` e `p->valor` é lido antes do teste, derrubando o programa. Troque a ordem: `p != NULL && p->valor != valor`.

</details>
