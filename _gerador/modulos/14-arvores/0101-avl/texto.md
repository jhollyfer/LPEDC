## 0101 · AVL: balanceamento e rotações

A lanchonete numera os pedidos 10, 20, 30, 40 e assim por diante, sempre em
ordem crescente. Numa BST comum (assunto 0099), cada pedido vira filho direito
do anterior. A árvore se degenera, quer dizer, vira uma lista de altura n - 1.
Com mil pedidos, achar o último custa mil comparações, e a busca deixa de ser
O(log n). O problema não está na busca. Está na forma da árvore, que depende
da ordem de chegada. Você precisa de uma BST que não deixe a forma piorar.

A saída é uma BST que se **conserta sozinha** a cada inserção: a **árvore
AVL**. O nome vem das iniciais dos criadores, Adelson-Velsky e Landis. A
regra é que, em **todo** nó, as alturas das duas subárvores diferem de no
máximo 1 (ADELSON-VELSKY; LANDIS, 1962). Pense numa balança de dois pratos
em cada nó: um lado pode pesar um pouco mais que o outro, mas nunca dois
níveis a mais.

Para vigiar a regra, cada nó guarda a própria altura e calcula o **fator de
balanceamento**, `fb = altura(esq) - altura(dir)`. Numa AVL, todo nó tem
fator -1, 0 ou 1. Fator 2 quer dizer "pesado à esquerda", e -2 quer dizer
"pesado à direita". Há livros que fazem a conta ao contrário, direita menos
esquerda. O sinal troca, mas a regra é a mesma (TENENBAUM; LANGSAM;
AUGENSTEIN, 1995, cap. 7).

Em troca, a altura fica garantida. Uma AVL com n chaves nunca passa de
cerca de 1,44 · log₂ n de altura (TENENBAUM; LANGSAM; AUGENSTEIN, 1995,
cap. 7). Os mil pedidos da lanchonete cabem numa árvore de altura 9, e não
999. Com isso buscar, inserir e remover voltam a custar O(log n).

A inserção começa igual à da BST: desce e pendura uma folha. O que muda vem
na **volta** da recursão. Cada ancestral do nó novo, do pai até a raiz,
atualiza a própria altura e confere o fator (TENENBAUM; LANGSAM; AUGENSTEIN,
1995, cap. 7). Se algum deles achar 2 ou -2, ele se conserta ali mesmo, antes
de devolver o controle ao pai.

O conserto é a **rotação**: um filho sobe, o pai desce, e a ordem da BST
continua valendo. A rotação à esquerda no nó `r` faz isto:

1. O filho direito `d` sobe para o lugar de `r`.
2. `r` vira filho esquerdo de `d`.
3. A antiga subárvore esquerda de `d` precisa de um novo lugar e vira a
   subárvore direita de `r`. Ela cabe ali porque as chaves dela são maiores
   que `r` e menores que `d`.

O percurso em ordem não muda, só a forma. A rotação mexe em poucos ponteiros
e custa O(1) (CORMEN et al., 2024, cap. 13). A rotação à direita é o espelho.

Qual rotação usar depende de onde está o peso. Se o nó pesa à direita e o
filho direito também, o caso é **direita-direita**. Uma rotação à esquerda
no nó resolve. Se o nó pesa à direita mas o filho direito pesa à esquerda, o
caminho faz um "zigue-zague". Aí a rotação simples só passaria o problema
para o outro lado. Esse caso pede a **rotação dupla**. A primeira rotação, no
filho, endireita o caminho. A segunda, no nó, equilibra. Cada inserção faz no
máximo uma rotação, simples ou dupla (TENENBAUM; LANGSAM; AUGENSTEIN, 1995,
cap. 7). A tabela resume os quatro casos:

| Caso | Fator do nó | Fator do filho pesado | Conserto |
| --- | --- | --- | --- |
| esquerda-esquerda | +2 | +1 ou 0 (esquerdo) | rotação à direita no nó |
| direita-direita | -2 | -1 ou 0 (direito) | rotação à esquerda no nó |
| esquerda-direita | +2 | -1 (esquerdo) | à esquerda no filho, depois à direita no nó |
| direita-esquerda | -2 | +1 (direito) | à direita no filho, depois à esquerda no nó |

O 0 na coluna do filho pesado só aparece na remoção (assunto 0176). Na
inserção, o filho pesado tem sempre +1 ou -1.

A AVL não é a única árvore que se equilibra. A **árvore rubro-negra** (assunto
0177) e a **árvore B** (assunto 0146) também garantem O(log n), com regras
diferentes (CORMEN et al., 2024, caps. 13 e 18).

> [!WARNING]
> No zigue-zague, a rotação simples **não conserta**.
> Por isso o código olha o fator do **filho**. E ligue a nova raiz de volta no
> pai (`return rot_esquerda(r)`); senão o pai aponta para o nó que desceu.

{{exemplo}}

A lanchonete numera os pedidos em ordem crescente, e a BST comum viraria uma
lista. Na AVL, inserir 10, 20 e 30 gira o 10 à esquerda, e o 20 sobe. Depois,
com a árvore em 20 (10, 40 (30, 50)), o 25 pede rotação dupla, e o 30 vai para
a raiz:

{{ideia}}

Rotações e rebalanceamento, no `avl.c`:

```c
static No *rot_esquerda(No *r) {
    No *d = r->dir;
    r->dir = d->esq; // a subárvore do meio muda de pai
    d->esq = r;
    atualiza(r);     // r agora está embaixo: primeiro ele
    atualiza(d);
    return d;        // d é a nova raiz desta subárvore
}

static No *rebalanceia(No *r) {
    atualiza(r);
    int fb = avl_fator(r);
    if (fb > 1) {                    // pesado à esquerda
        if (avl_fator(r->esq) < 0) { // zigue-zague: dupla
            r->esq = rot_esquerda(r->esq);
        }
        return rot_direita(r);
    }
    if (fb < -1) {                   // pesado à direita
        if (avl_fator(r->dir) > 0) { // zigue-zague: dupla
            r->dir = rot_direita(r->dir);
        }
        return rot_esquerda(r);
    }
    return r;
}
```

A `avl_insere` é a `bst_insere` com o final trocado por `return rebalanceia(r)`. O
cliente insere os pedidos e mostra a pré-ordem:

```c
#include <stdio.h>
#include "avl.h"

int main(void) {
    int pedidos[] = {10, 20, 30, 40, 50, 25};
    No *raiz = NULL;

    for (int i = 0; i < 6; i++) {
        raiz = avl_insere(raiz, pedidos[i]);
        printf("Insere %d: pré", pedidos[i]);
        avl_pre_ordem(raiz);
        printf(" | altura %d | rotações %d\n", avl_altura(raiz), avl_rotacoes());
    }

    raiz = avl_libera(raiz);
    return 0;
}
// Saída:
// Insere 10: pré 10 | altura 0 | rotações 0
// Insere 20: pré 10 20 | altura 1 | rotações 0
// Insere 30: pré 20 10 30 | altura 1 | rotações 1
// Insere 40: pré 20 10 30 40 | altura 2 | rotações 1
// Insere 50: pré 20 10 40 30 50 | altura 2 | rotações 2
// Insere 25: pré 30 20 10 25 40 50 | altura 2 | rotações 4
```

O caminho verde é o do nó 20 quando o 25 chega. O fator é -2 e o filho direito
tem fator +1. Por isso são duas rotações:

{{fluxograma}}

### Passo a passo

| Insere | Quem fica desequilibrado | Caso | Rotação | Raiz depois |
| --- | --- | --- | --- | --- |
| 10, 20 | ninguém | | | 10 |
| 30 | 10 (fb -2; filho 20 com -1) | direita-direita | esquerda no 10 | 20 |
| 40 | ninguém (20 fica com -1) | | | 20 |
| 50 | 30 (fb -2; filho 40 com -1) | direita-direita | esquerda no 30 | 20 |
| 25 | 20 (fb -2; filho 40 com +1) | direita-esquerda | direita no 40, esquerda no 20 | 30 |

Sem a AVL, a sequência daria uma BST de altura 4.

{{confira}}

1. Numa AVL vazia, insira 5, 10 e 15. Qual rotação acontece e quem fica na raiz?

<details><summary>Resposta</summary>

Rotação à esquerda no 5, caso direita-direita (fator -2, filho com -1). O 10 sobe para a raiz, com o 5 à esquerda e o 15 à direita.

</details>

2. Numa AVL vazia, insira 30, 10 e 20. Que caso é esse e como fica a árvore?

<details><summary>Resposta</summary>

É o caso esquerda-direita (o 30 tem fator +2 e o filho 10 tem -1). Gira-se à esquerda no 10 e depois à direita no 30, e o 20 vira a raiz, com 10 e 30 de filhos.

</details>

3. Mil pedidos chegam em ordem crescente. Qual a altura da BST comum e qual o limite da AVL?

<details><summary>Resposta</summary>

A BST comum tem altura 999. A AVL não passa de cerca de 1,44 · log₂ 1000, uns 14, e por isso a busca continua O(log n).

</details>
