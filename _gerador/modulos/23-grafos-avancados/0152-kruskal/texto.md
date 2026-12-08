## 0152 · Kruskal: árvore geradora mínima

A prefeitura quer asfaltar estradas entre seis vilas: Sede, Ponte, Brejo,
Serra, Lagoa e Vale. A engenharia orçou nove trechos possíveis, de R$ 2 mil a
R$ 9 mil cada. Depois da obra, deve dar para ir de qualquer vila a qualquer
outra pelo asfalto, e a prefeitura quer gastar o mínimo. O que ela pede não é
o caminho mais curto entre duas vilas. É um conjunto de estradas que **ligue
todo mundo** com a **menor soma**.

Esse conjunto nunca tem ciclo. Imagine três estradas formando um triângulo.
Você pode tirar a mais cara, e as vilas continuam ligadas pelas outras duas,
com um gasto menor. Um grafo conexo e sem ciclo se chama **árvore**. Uma
árvore com V vértices tem sempre **V - 1 arestas**: com menos, alguma vila
fica de fora, e com mais, fecha um ciclo. Então as seis vilas ficam ligadas
com exatamente cinco estradas.

O problema tem nome. Uma **árvore geradora** de um grafo é uma árvore que usa
arestas do grafo e toca todos os vértices dele. A **árvore geradora mínima**
(MST, de *minimum spanning tree*) é a árvore geradora de menor soma de pesos.
Ela é definida num grafo **não dirigido** e ponderado, quer dizer, em que cada
aresta tem um peso (CORMEN et al., 2024, cap. 21). Redes elétricas, de água e
de cabos são planejadas assim.

O **algoritmo de Kruskal** é um guloso (assunto 0133) com uma regra só
(KRUSKAL, 1956):

1. Ordene as arestas da mais barata para a mais cara.
2. Passe pela lista. **Aceite** cada aresta que **não feche ciclo** com as já
   aceitas, e recuse as que fecham.
3. Pare quando tiver V - 1 arestas.

Nas vilas, a Serra-Lagoa (2) entra, a Ponte-Brejo (3) entra, e assim por
diante. Quando chega a vez da Sede-Ponte (6), Sede e Ponte já estão ligadas
pelo Brejo. Por isso ela é recusada.

A parte difícil é saber se uma aresta fecha ciclo. Ela fecha quando as duas
pontas já estão ligadas por arestas aceitas, quer dizer, já estão no mesmo
grupo. Grupos que se juntam e nunca se separam são o caso exato do
**union-find** (assunto 0148). Cada grupo de vilas já ligadas é um conjunto.
Para a aresta `a-b`, compare `acha(a)` com `acha(b)`. Se dão o mesmo
representante, a aresta fecharia um ciclo. Se não, ela entra, e `une` junta os
dois grupos (SEDGEWICK; WAYNE, 2011).

A parte mais cara do algoritmo é ordenar as arestas, O(E log E). Um grafo
simples tem E < V², então log E < 2 log V. Por isso o custo também se escreve
O(E log V). As operações do union-find, com as duas técnicas do assunto 0148,
custam quase O(1) cada (CORMEN et al., 2024, cap. 21).

O guloso acerta por causa da propriedade a seguir. Divida os vértices em dois
grupos quaisquer. Essa divisão se chama **corte**. Toda árvore que liga tudo
precisa de pelo menos uma aresta que cruza de um grupo ao outro. A aresta mais
barata que cruza o corte se chama **leve**. A **propriedade do corte** garante
que ela é **segura**: sempre existe uma MST que a contém, então aceitá-la
nunca leva a um resultado pior (CORMEN et al., 2024, cap. 21). Quando o
Kruskal aceita uma aresta, ela é a mais barata que liga o grupo de uma ponta
ao resto, porque todas as mais baratas já foram vistas antes.

Com pesos repetidos, pode haver mais de uma MST. Nas vilas, a Lagoa-Vale
também custa 7. Se ela viesse antes da Serra-Vale na lista ordenada, entraria
no lugar dela. A árvore muda, mas o custo mínimo, R$ 21 mil, é o mesmo.

> [!WARNING]
> Testar `pai[a] != pai[b]` no lugar de `acha(a) != acha(b)` é o erro clássico:
> `pai` não é o representante. E no `qsort`, `x->custo - y->custo` estoura perto
> de `INT_MAX`; use `(x->custo > y->custo) - (x->custo < y->custo)`.

{{exemplo}}

A prefeitura quer asfaltar estradas entre seis vilas com o menor custo, e tem
nove trechos orçados. No desenho, a aresta verde entrou e a vermelha fecharia
ciclo. As cinza nem foram olhadas, porque as 5 arestas já estavam escolhidas:

{{ideia}}

O programa ordena a lista de arestas com o `qsort` (assunto 0096). O
union-find usa compressão de caminho e união por tamanho:

```c
#include <stdio.h>
#include <stdlib.h>

#define V 6
#define E 9

typedef struct {
    int a, b, custo; // estrada entre a e b, em R$ mil
} Aresta;

const char *vilas[V] = {"Sede", "Ponte", "Brejo", "Serra", "Lagoa", "Vale"};
int pai[V], tamanho[V];

int acha(int x) { // representante do grupo de x, com compressão de caminho
    if (pai[x] != x) pai[x] = acha(pai[x]);
    return pai[x];
}

void une(int ra, int rb) { // junta dois grupos: o menor pendura no maior
    if (tamanho[ra] < tamanho[rb]) {
        int t = ra;
        ra = rb;
        rb = t;
    }
    pai[rb] = ra;
    tamanho[ra] += tamanho[rb];
}

int compara(const void *p, const void *q) {
    const Aresta *x = p, *y = q;
    if (x->custo != y->custo) return x->custo - y->custo;
    return x->a - y->a; // empate: decide pelo primeiro vértice
}

int main(void) {
    Aresta estradas[E] = {{0, 2, 4}, {1, 2, 3}, {0, 1, 6}, {2, 3, 8}, {1, 3, 5},
                          {1, 4, 9}, {3, 4, 2}, {3, 5, 7}, {4, 5, 7}};
    qsort(estradas, E, sizeof(Aresta), compara); // 1) da mais barata à mais cara

    for (int v = 0; v < V; v++) { // 2) cada vila começa sozinha
        pai[v] = v;
        tamanho[v] = 1;
    }

    int total = 0, aceitas = 0;
    for (int k = 0; k < E && aceitas < V - 1; k++) { // 3) uma árvore tem V - 1 arestas
        Aresta e = estradas[k];
        int ra = acha(e.a), rb = acha(e.b);
        printf("%s-%s (%d): ", vilas[e.a], vilas[e.b], e.custo);
        if (ra == rb) {
            printf("fecha ciclo\n"); // as duas pontas já estão ligadas
            continue;
        }
        une(ra, rb);
        total += e.custo;
        aceitas++;
        printf("aceita\n");
    }
    printf("Total: R$ %d mil em %d estradas\n", total, aceitas);
    return 0;
}
// Saída:
// Serra-Lagoa (2): aceita
// Ponte-Brejo (3): aceita
// Sede-Brejo (4): aceita
// Ponte-Serra (5): aceita
// Sede-Ponte (6): fecha ciclo
// Serra-Vale (7): aceita
// Total: R$ 21 mil em 5 estradas
```

O laço do fluxograma termina quando a lista acaba ou quando há V - 1 arestas
aceitas. O union-find decide cada aresta:

{{fluxograma}}

### Passo a passo

A Sede-Ponte chega quando as duas já estão no mesmo grupo, ligadas pelo
Brejo:

| Aresta | `acha` das pontas | Decisão | Grupos depois |
| --- | --- | --- | --- |
| (início) | | | {Sede} {Ponte} {Brejo} {Serra} {Lagoa} {Vale} |
| Serra-Lagoa 2 | diferentes | aceita | {Serra, Lagoa}, os outros sozinhos |
| Ponte-Brejo 3 | diferentes | aceita | {Ponte, Brejo} {Serra, Lagoa} {Sede} {Vale} |
| Sede-Brejo 4 | diferentes | aceita | {Sede, Ponte, Brejo} {Serra, Lagoa} {Vale} |
| Ponte-Serra 5 | diferentes | aceita | {Sede, Ponte, Brejo, Serra, Lagoa} {Vale} |
| Sede-Ponte 6 | **iguais** | ciclo | (igual) |
| Serra-Vale 7 | diferentes | aceita | todas juntas: 5 arestas, para |

A Lagoa-Vale também custa 7. Se viesse antes, entraria no lugar da Serra-Vale,
com o **mesmo total**.

{{confira}}

1. As arestas são A-B (1), B-C (2), A-C (3), C-D (4) e B-D (5). Quais o Kruskal aceita, e qual é o custo total?

<details><summary>Resposta</summary>

Aceita A-B, B-C e C-D, com custo 1 + 2 + 4 = 7. A-C é recusada, porque A e C já estão ligados por B. Com 3 arestas para 4 vértices, ele para.

</details>

2. Um grafo completo tem 10 vértices. Quantas arestas ele tem, e quantas tem a árvore geradora?

<details><summary>Resposta</summary>

O grafo tem 45 arestas, que é 10 · 9 / 2. A árvore tem V - 1 = 9.

</details>

3. Duas arestas custam 2.000.000.000 e -2.000.000.000. O que dá errado se a comparação do `qsort` devolve `x->custo - y->custo`?

<details><summary>Resposta</summary>

A diferença é 4.000.000.000, que estoura o `int`. O sinal sai trocado, e a ordem fica errada. Use `(x->custo > y->custo) - (x->custo < y->custo)`.

</details>
