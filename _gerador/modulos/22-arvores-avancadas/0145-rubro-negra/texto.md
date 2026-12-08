## 0145 · Rubro-negra esquerdista (LLRB): inserção

O síndico cadastra as tags da cancela do condomínio a qualquer hora. Quando
um carro chega, o sistema precisa achar a tag rápido. Uma árvore binária de
busca (BST) não garante isso: se as tags chegarem em ordem crescente, ela
vira uma lista, e a busca passa a custar O(n). A AVL resolve, mas guarda a
altura em cada nó e tem quatro casos de rotação. A **rubro-negra** chega ao
mesmo equilíbrio com regras mais curtas. A versão esquerdista de Sedgewick é
a mais fácil de programar.

Para entender a rubro-negra, comece por outra árvore. Na **árvore 2-3**, cada
nó tem **uma chave** e 2 filhos, ou **duas chaves** e 3 filhos (SEDGEWICK;
WAYNE, 2011). Toda chave nova entra numa folha. O que acontece depois depende
de quantas chaves a folha tinha:

1. Se a folha tinha uma chave, passa a ter duas, e a inserção acabou.
2. Se já tinha duas, fica com três por um instante e **estoura**: a chave do
   meio sobe para o pai, e as outras duas viram nós separados.
3. Se o pai também estourar, o mesmo acontece com ele, e assim para cima.

A árvore só ganha altura quando a raiz estoura. Nesse momento todos os
caminhos crescem juntos. Por isso **todas as folhas ficam no mesmo nível**,
sempre.

A 2-3 é equilibrada, mas programar nós de tamanhos diferentes dá trabalho. A
**rubro-negra esquerdista** (*left-leaning red-black*, LLRB) guarda a mesma
árvore 2-3 usando só nós binários (SEDGEWICK, 2008). Um nó de duas chaves
`[a b]` vira dois nós binários: o `b`, com o `a` preso à esquerda por um
**link vermelho**. Os outros links ligam nós que já eram separados na 2-3, e
são **pretos**. Cada nó tem um único pai. Por isso ele mesmo guarda a cor do
link que chega nele, num `bool vermelho` (SEDGEWICK, 2008).

As regras da LLRB são a árvore 2-3 escrita em cores. São três, e cada uma tem
seu motivo. Link vermelho **só à esquerda**, porque foi assim que se escolheu
desenhar o nó de duas chaves. Nunca **dois vermelhos seguidos**, porque isso
seria um nó de três chaves, que na 2-3 não existe. E todo caminho da raiz até
um `NULL` passa pelo mesmo número de links pretos, porque na 2-3 todas as
folhas estão no mesmo nível. Esse número é a **altura preta**. Além disso, a
raiz é sempre preta (SEDGEWICK, 2008).

Essas regras garantem que a árvore fica baixa. O caminho mais curto possível
só tem links pretos. O mais longo alterna preto e vermelho, porque não pode
ter dois vermelhos juntos. Então o caminho mais longo tem no máximo o dobro do
mais curto, e a altura fica abaixo de 2 · log₂(n + 1). Por isso busca,
inserção e remoção custam O(log n) (CORMEN et al., 2024, cap. 13).

A inserção começa como na BST. Primeiro você desce comparando e põe um nó novo
no lugar vazio. O nó novo é sempre **vermelho**, porque a chave nova se junta
a um nó da 2-3 que já existe. Isso pode quebrar uma regra. Depois, na volta da
recursão, cada ancestral `h` confere três situações e aplica o conserto de
cada uma, **nesta ordem**. A tabela mostra cada conserto e o que ele faz na
árvore 2-3 por trás:

| Situação em `h` | Conserto | Na árvore 2-3 |
| --- | --- | --- |
| filho direito vermelho, esquerdo preto | rotação à esquerda | deita o nó de 2 chaves para a esquerda |
| filho esquerdo e neto esquerdo vermelhos | rotação à direita | arruma um nó de 3 chaves temporário |
| os dois filhos vermelhos | inverte as cores | o nó de 3 chaves estoura e a do meio sobe |

O último conserto é a **inversão de cores**. Ela pinta os dois filhos de `h`
de preto e o próprio `h` de vermelho. Na 2-3, isso é o estouro: as chaves dos
lados viram nós separados, e a do meio, `h`, passa a fazer parte do nó do
pai. Esse vermelho novo em `h` pode quebrar uma regra no nó de cima. Então os
consertos se repetem lá, como o estouro que sobe na 2-3.

A LLRB é a variante de Sedgewick. A prova do PPGI cobra outra, a
**rubro-negra clássica** do Cormen. Ela põe a cor no **nó** e aceita filho
vermelho dos dois lados, o que equivale a uma árvore 2-3-4. Usa folhas `NIL`
pretas. E conserta a inserção olhando a cor do **tio**, com no máximo duas
rotações. O assunto 0177 trata dela (CORMEN et al., 2024, cap. 13).

> [!WARNING]
> Na rotação, quem sobe herda a cor de quem desce (`x->vermelho = h->vermelho`);
> sem isso, a altura preta se desencontra. E a raiz pode ficar vermelha após
> uma inversão no topo: `rn_insere` a pinta de preto em **toda** inserção.

{{exemplo}}

As tags da cancela de um condomínio chegam nesta ordem: 30, 10, 20, 50 e 40.
As três primeiras formam um zigue-zague e disparam os três consertos. Com 50 e
40, o 20 vermelho fica colado no 40 e os dois formam o nó 2-3 `[20 40]`:

{{ideia}}

Esta é a inserção de `rubronegra.c`. A rotação é a mesma da AVL, e a cor do
link sobe junto:

```c
static NoRN *gira_esquerda(NoRN *h) {
    NoRN *x = h->dir;
    h->dir = x->esq;
    x->esq = h;
    x->vermelho = h->vermelho; // x herda a cor do link que chegava em h
    h->vermelho = true;
    rotacoes++;
    return x;
}

static NoRN *insere(NoRN *h, int chave) {
    if (h == NULL) {
        return novo_no(chave); // todo nó novo chega vermelho
    }
    if (chave < h->chave) {
        h->esq = insere(h->esq, chave);
    } else if (chave > h->chave) {
        h->dir = insere(h->dir, chave);
    }
    // na volta, os três consertos, nesta ordem
    if (eh_vermelho(h->dir) && !eh_vermelho(h->esq)) {
        h = gira_esquerda(h);      // 1. vermelho à direita
    }
    if (eh_vermelho(h->esq) && eh_vermelho(h->esq->esq)) {
        h = gira_direita(h);       // 2. dois vermelhos seguidos
    }
    if (eh_vermelho(h->esq) && eh_vermelho(h->dir)) {
        inverte_cores(h);          // 3. dois filhos vermelhos
    }
    return h;
}

NoRN *rn_insere(NoRN *raiz, int chave) {
    raiz = insere(raiz, chave);
    raiz->vermelho = false; // a raiz é sempre preta
    return raiz;
}
```

`eh_vermelho(NULL)` devolve `false`, porque `NULL` conta como preto. O cliente
cadastra as tags e mostra a árvore em pré-ordem, com `*` nos vermelhos:

```c
#include <stdio.h>
#include "rubronegra.h"

int main(void) {
    int tags[] = {30, 10, 20, 50, 40};
    NoRN *raiz = NULL;

    for (int i = 0; i < 5; i++) {
        raiz = rn_insere(raiz, tags[i]);
        printf("Insere %d: pré", tags[i]);
        rn_pre_ordem(raiz);
        printf(" | rotações %d | inversões %d\n", rn_rotacoes(), rn_inversoes());
    }
    printf("Altura %d, altura preta %d\n", rn_altura(raiz), rn_altura_preta(raiz));

    raiz = rn_libera(raiz);
    return 0;
}
// Saída:
// Insere 30: pré 30 | rotações 0 | inversões 0
// Insere 10: pré 30 10* | rotações 0 | inversões 0
// Insere 20: pré 20 10 30 | rotações 2 | inversões 1
// Insere 50: pré 20 10 50 30* | rotações 3 | inversões 1
// Insere 40: pré 40 20* 10 30 50 | rotações 6 | inversões 2
// Altura 2, altura preta 2
```

O fluxograma mostra os três `if` da volta. O caminho verde é o do nó 30 quando
a tag 20 chega. Nele, o nó faz o segundo e o terceiro conserto:

{{fluxograma}}

### Passo a passo

A tag 40 desce pelo 20, pelo 50 e pelo 30. Ela vira filha direita vermelha do
30, que também é vermelho:

| Nó na volta | O que encontra | Conserto | Como fica a subárvore |
| --- | --- | --- | --- |
| 30 | filho direito 40 vermelho | rotação à esquerda | 40* com 30* à esquerda |
| 50 | 40* e 30* seguidos à esquerda | rotação à direita | 40 com 30* e 50* |
| 40 | dois filhos vermelhos | inverte as cores | 40* com 30 e 50 pretos |
| 20 | filho direito 40 vermelho | rotação à esquerda | 40 com 20* (10, 30) e 50 |

Essa inserção fez três rotações e uma inversão.

{{confira}}

1. Numa LLRB vazia, entram 10, 20 e 30, nessa ordem. Como fica a árvore no fim?

<details><summary>Resposta</summary>

Fica o 20 na raiz, com 10 e 30 como filhos, todos pretos. O 20 entra à direita do 10 e gira para a esquerda. Com o 30, os dois filhos do 20 ficam vermelhos, a inversão de cores os pinta de preto, e a raiz volta a preto.

</details>

2. Uma LLRB tem 1023 nós. Qual é o limite de altura que a regra garante?

<details><summary>Resposta</summary>

A altura não passa de `2 · log₂(1024) = 20`. Por isso a busca olha no máximo uns 20 nós, e não até 1023.

</details>

3. Se o nó novo entrasse preto em vez de vermelho, qual regra quebraria?

<details><summary>Resposta</summary>

A da altura preta. O caminho que chega ao nó novo passaria a ter um link preto a mais que os outros. Entrando vermelho, ele só pode quebrar a regra dos dois vermelhos seguidos, e os consertos cuidam disso.

</details>
