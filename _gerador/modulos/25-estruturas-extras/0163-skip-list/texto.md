## 0163 · Skip list

Uma rodovia tem paradas de ônibus nos km 5, 12, 18, 23, 31, 40, 47 e 56. O
ônibus **parador** para em todas. O **semidireto** para em algumas. O
**direto** para só nas principais. Para chegar ao km 47, você não pega o
parador desde o começo. Primeiro vai de direto até onde der sem passar do 47.
Depois troca para o semidireto. Só no fim pega o parador.

Uma lista ordenada (assunto 0078) é o ônibus parador. Achar uma chave custa
O(n), porque você precisa passar por todos os nós que vêm antes dela. A
busca binária não serve, porque a lista não tem índice para pular direto ao
meio. A BST (módulo 14) resolve isso trocando a lista por uma árvore. A AVL
mantém essa árvore equilibrada com rotações.

A **skip list** resolve de outro jeito. Ela fica com a lista ordenada e
acrescenta as linhas expressas, que são os **andares** (PUGH, 1990). O andar
0 é a lista completa, com todos os nós. O andar 1 liga só parte deles, o
andar 2 liga menos ainda, e assim por diante. Cada nó, em vez de um único
ponteiro `prox`, tem um vetor de ponteiros: `prox[k]` é o próximo nó no
andar `k`. A **cabeça** é um nó sem chave que está em todos os andares. Toda
busca começa nela (MORIN, 2013, cap. 4).

**Buscar** é a viagem de ônibus:

1. Comece na cabeça, no andar mais alto.
2. Olhe o próximo nó do andar. Se a chave dele é menor que a procurada,
   avance para ele.
3. Se a chave dele já passou da procurada, ou se não há próximo, desça um
   andar e repita o passo 2.
4. No andar 0, quando não der mais para avançar, olhe o próximo nó: ou ele é
   a chave procurada, ou ela não existe.

Com as paradas acima, a busca do 47 anda no andar 2 até o 23 e para, porque
o próximo, 56, já passou. Desce, anda até o 40 no andar 1 e desce de novo.
No andar 0, o próximo é o 47.

Quem decide em quantos andares cada nó aparece é uma **moeda** (PUGH,
1990). Todo nó novo entra no andar 0. Enquanto a moeda der cara, ele sobe
mais um andar. Em média, metade dos nós chega ao andar 1, um quarto ao andar
2, um oitavo ao andar 3. Isso imita uma lista "perfeita", em que cada andar
tem metade dos nós do andar de baixo. A vantagem é que a skip list nunca
precisa reorganizar nada.

**Inserir** começa por uma busca, com um cuidado: em cada andar, guarde o
último nó visitado antes de descer. Esses nós ficam num vetor `antes`, e
`antes[k]` é o nó depois do qual o novo entra no andar `k`. Depois, sorteie
os andares do nó novo. Por fim, ligue o nó novo depois de `antes[k]` em cada
andar dele, como numa inserção em lista comum. A remoção usa o mesmo vetor
para desligar o nó de cada andar (SEDGEWICK, 1998, cap. 13).

O custo é **O(log n) esperado**. "Esperado" quer dizer na média dos
sorteios da moeda. Uma sequência de azar pode deixar a lista ruim, mas isso
é muito improvável. Com 1 milhão de chaves, a busca olha uns 40 nós, contra
meio milhão na lista simples. A AVL garante o custo no pior caso. A skip
list troca essa garantia por um código sem rotações.

A memória também conta. Se o nó declara `prox[SKIP_MAX]` com `SKIP_MAX` 12,
todo nó ocupa 104 bytes, mesmo usando em média 2 ponteiros. Para não gastar
esse espaço, use um **membro vetor flexível**: o último campo da struct é
declarado sem tamanho, `struct NoSkip *prox[];`. Assim o `malloc` pede só o
que o nó precisa, `sizeof(NoSkip) + andares * sizeof(NoSkip *)`
(CPPREFERENCE, s.d.).

> [!WARNING]
> Na remoção, o nó sai de **todos** os andares em que aparece. Se o 23 sair
> só do andar 0 e for liberado, a cabeça continua apontando para ele no andar
> 2. Isso é um ponteiro solto (assunto 0057). O E976 pede essa remoção.

{{exemplo}}

As paradas de uma rodovia, nos km 5 a 56, entram com andares prontos: o 23 e o
56 em 3, o 12 e o 40 em 2, os outros só no 0. A busca pelo 47 faz o caminho
descrito no conceito, descendo no 23 e no 40:

{{ideia}}

O TAD fica em `skip.h` e `skip.c`. O nó e a busca:

```c
#define SKIP_MAX 12 // andares no máximo: dá para uns 4 mil nós (2 elevado a 12)

typedef struct NoSkip {
    int chave;
    int andares;                   // em quantos andares o nó aparece
    struct NoSkip *prox[SKIP_MAX]; // prox[k]: o próximo no andar k
} NoSkip;

bool skip_busca(const Skip *s, int chave, int *passos) {
    int olhados = 0;
    const NoSkip *x = &s->cabeca;
    for (int k = s->andares - 1; k >= 0; k--) { // do andar mais alto ao 0
        while (x->prox[k] != NULL) {
            olhados++;
            if (x->prox[k]->chave >= chave) {
                break; // o próximo já passou (ou é a chave): desce
            }
            x = x->prox[k]; // o próximo ainda é menor: avança
        }
    }
    if (passos != NULL) {
        *passos = olhados;
    }
    x = x->prox[0]; // no andar 0, o próximo é a chave ou ela não existe
    return x != NULL && x->chave == chave;
}
```

Para o desenho sair igual em toda execução, o exemplo usa
`skip_insere_andares`, que recebe os andares prontos. No uso normal,
`skip_insere` joga a moeda. O `skip_mostra` imprime cada chave sempre na
mesma coluna:

```c
#include <stdio.h>
#include "skip.h"

void procura(const Skip *s, int km) {
    int passos;
    bool achou = skip_busca(s, km, &passos);
    printf("km %d: %s, %d nós olhados\n", km, achou ? "tem parada" : "não tem parada", passos);
}

int main(void) {
    int km[] = {5, 12, 18, 23, 31, 40, 47, 56};
    int andares[] = {1, 2, 1, 3, 1, 2, 1, 3}; // o que a moeda "deu"
    Skip *linha = skip_cria(0);
    for (int i = 0; i < 8; i++) {
        skip_insere_andares(linha, km[i], andares[i]);
    }

    skip_mostra(linha);
    procura(linha, 47);
    procura(linha, 20);

    skip_libera(linha);
    return 0;
}
// Saída:
// andar 2:              23              56
// andar 1:      12      23      40      56
// andar 0:   5  12  18  23  31  40  47  56
// km 47: tem parada, 5 nós olhados
// km 20: não tem parada, 5 nós olhados
```

O laço de dentro avança no andar e o de fora desce. O caminho verde é a busca
do 47: avança uma vez no andar 2, uma no andar 1 e nenhuma no andar 0:

{{fluxograma}}

{{confira}}

1. Na skip list do exemplo (andares: 5 e 18 em 1, 12 e 40 em 2, 23 e 56 em 3, 31 e 47 em 1), por onde passa a busca do km 31?

<details><summary>Resposta</summary>

Ela olha 4 nós. No andar 2, avança até o 23 e vê o 56, que passou. No andar 1, vê o 40, que passou. No andar 0, vê o 31 e para, e o próximo do 23 é a chave procurada.

</details>

2. Com `SKIP_MAX` igual a 12, o nó ocupa 104 bytes. Quanto ocupa, com o vetor flexível, um nó de 2 andares (em 64 bits)?

<details><summary>Resposta</summary>

Ocupa 24 bytes: 8 dos dois `int` (`chave` e `andares`) mais 2 ponteiros de 8 bytes. O `malloc` pede só `sizeof(NoSkip) + 2 * sizeof(NoSkip *)`.

</details>

3. Por que o custo da skip list é O(log n) esperado, e não garantido no pior caso?

<details><summary>Resposta</summary>

Porque os andares vêm da moeda. Numa sequência de azar, todos os nós podem ficar só no andar 0, e a busca vira O(n). Isso é muito improvável, e na média dos sorteios o custo é O(log n).

</details>
