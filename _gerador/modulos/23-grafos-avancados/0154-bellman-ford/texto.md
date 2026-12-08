## 0154 · Bellman-Ford: pesos negativos

O motoboy sai da Base e quer chegar em Casa gastando o mínimo. Em alguns
trechos ele aproveita uma corrida que paga mais do que a gasolina custa. Do
Shopping ao Centro, por exemplo, ele gasta R$ 2 e recebe R$ 6 de uma entrega.
O **custo líquido** desse trecho é **R$ -4**. O mapa vira um grafo dirigido
com **pesos negativos**, e nesse tipo de grafo o Dijkstra passa a errar.

O Dijkstra (assunto 0112) fixa a cada passo o vértice mais perto da origem e
nunca mais mexe nele. Isso só é seguro se somar pesos nunca diminui um custo.
Nesse caso, nenhum caminho que passa por um vértice mais distante pode chegar
mais barato (CORMEN et al., 2024, cap. 22). Com peso negativo, isso deixa de
valer. No mapa do motoboy, o Dijkstra fixa o Centro com R$ 4, direto da Base,
antes de olhar o Shopping. Mas o caminho Base, Shopping, Centro custa
6 - 4 = **R$ 2**. O erro passa para os vértices seguintes, e o Dijkstra diz
que Casa custa R$ 12, quando custa R$ 10.

A correção usa uma operação que o Dijkstra já fazia, e que tem nome.
**Relaxar** a aresta `u -> v` de custo `c` é perguntar: chegar a `v` passando
por `u` é melhor do que o que eu já sei? A resposta é sim quando
`dist[u] + c < dist[v]`. Nesse caso, você atualiza `dist[v]` com o valor novo
e anota em `anterior[v]` que o melhor caminho chega por `u`. No Cormen, esse
teste se chama `RELAX`, e os dois vetores são os atributos `v.d` e `v.π`
(CORMEN et al., 2024, cap. 22).

O **algoritmo de Bellman-Ford** não fixa nenhum vértice cedo. Primeiro ele põe
`dist[origem] = 0` e INFINITO para todos os outros. Depois faz **V - 1
rodadas**. Em cada rodada, ele relaxa **todas** as arestas do grafo, uma por
uma, sem escolher a menor e sem ordem especial (BELLMAN, 1958). Um valor
errado pode aparecer numa rodada e ser corrigido na seguinte. No mapa, a Casa
aparece com 12 na rodada 3 e cai para 10 na rodada 4.

V - 1 rodadas bastam pelo seguinte motivo. Um caminho mínimo nunca repete
vértice, então tem no máximo V vértices e V - 1 arestas. Depois da primeira
rodada, a primeira aresta desse caminho já foi relaxada na ordem certa. Depois
da segunda rodada, a segunda aresta. E assim por diante. Na rodada V - 1, o
caminho inteiro está certo. Se uma rodada passa sem mudar nada, as seguintes
também não mudariam nada, e você pode parar antes.

Há um caso sem resposta. Um **ciclo negativo** é um ciclo cuja soma de pesos é
menor que zero. Se dá para chegar nele a partir da origem, dar uma volta nele
diminui o custo, dar duas diminui mais, e o caminho mínimo deixa de existir
(CORMEN et al., 2024, cap. 22). O Bellman-Ford detecta isso com uma **rodada
extra**. Depois das V - 1 rodadas, todos os caminhos mínimos já deveriam estar
certos. Se alguma aresta ainda melhora um valor, é porque há um ciclo negativo
no caminho.

Aceitar peso negativo custa tempo. São V - 1 rodadas, e cada uma olha as E
arestas. Isso dá **O(V · E)**, contra O((V + E) log V) do Dijkstra com heap.
Na prática, a regra é: com peso negativo, use Bellman-Ford; sem peso negativo,
use Dijkstra. Há um caso especial mais barato. Num DAG (assunto 0151), você só
precisa relaxar cada aresta uma vez, na ordem topológica. Isso funciona porque,
quando um vértice é processado, tudo o que chega nele já foi processado. Assim
os caminhos mínimos saem em O(V + E), mesmo com pesos negativos (CORMEN et
al., 2024, cap. 22).

> [!WARNING]
> O teste `dist[u] != INFINITO` é obrigatório: `INT_MAX + (-4)` **não** estoura,
> e um vértice inalcançável "melhora" outro com distância falsa. Em grafo **não
> dirigido**, uma aresta negativa já é um ciclo negativo (ir e voltar).

{{exemplo}}

Um motoboy vai da Base para Casa, e alguns trechos pagam mais que a gasolina.
Do Shopping ao Centro, o **custo líquido** é R$ -4. O Dijkstra diria R$ 12 até
Casa, mas o certo é R$ 10. No desenho, as setas mostram o custo e cada lugar
mostra a `dist` final. Embaixo está o vetor `dist` a cada rodada:

{{ideia}}

A lista de arestas começa de propósito pelas que chegam em Casa. Nessa ordem,
o programa precisa de várias rodadas, e dá para ver cada uma.

```c
#include <stdbool.h>
#include <stdio.h>

#define V 6
#define E 9
#define INFINITO 1000000000 // folgado: INFINITO + peso ainda cabe num int

typedef struct {
    int de, para, custo; // custo líquido em R$: gasolina menos o que a corrida paga
} Trecho;

const char *lugares[V] = {"Base", "Shopping", "Centro", "Faculdade", "Hospital", "Casa"};

int main(void) {
    Trecho t[E] = {{4, 5, 3}, {3, 5, 6}, {3, 4, -2}, {2, 3, 9}, {2, 4, 5},
                   {1, 3, 7}, {1, 2, -4}, {0, 2, 4}, {0, 1, 6}};
    int dist[V], anterior[V];
    for (int v = 0; v < V; v++) {
        dist[v] = INFINITO;
        anterior[v] = -1;
    }
    dist[0] = 0;

    for (int rodada = 1; rodada <= V - 1; rodada++) { // no máximo V - 1 rodadas
        bool mudou = false;
        for (int k = 0; k < E; k++) { // relaxa TODAS as arestas, em qualquer ordem
            int u = t[k].de, v = t[k].para;
            if (dist[u] != INFINITO && dist[u] + t[k].custo < dist[v]) {
                dist[v] = dist[u] + t[k].custo;
                anterior[v] = u;
                mudou = true;
            }
        }
        printf("rodada %d:", rodada);
        for (int v = 0; v < V; v++) {
            if (dist[v] == INFINITO) printf(" ∞");
            else printf(" %d", dist[v]);
        }
        printf("\n");
        if (!mudou) break; // nada mudou: as próximas rodadas também não mudariam
    }

    for (int k = 0; k < E; k++) // rodada extra: se ainda melhora, há ciclo negativo
        if (dist[t[k].de] != INFINITO && dist[t[k].de] + t[k].custo < dist[t[k].para]) {
            printf("Ciclo negativo: dá para lucrar sem fim\n");
            return 0;
        }

    int rota[V], n = 0;
    for (int v = 5; v != -1; v = anterior[v]) rota[n++] = v;
    printf("Até Casa (R$ %d):", dist[5]);
    for (int i = n - 1; i >= 0; i--) printf(" %s%s", lugares[rota[i]], i > 0 ? " ->" : "");
    printf("\n");
    return 0;
}
// Saída:
// rodada 1: 0 6 4 ∞ ∞ ∞
// rodada 2: 0 6 2 13 9 ∞
// rodada 3: 0 6 2 11 7 12
// rodada 4: 0 6 2 11 7 10
// rodada 5: 0 6 2 11 7 10
// Até Casa (R$ 10): Base -> Shopping -> Centro -> Hospital -> Casa
```

O fluxograma não escolhe o menor. O laço de fora conta as rodadas e o de
dentro passa pelas arestas. Ele termina quando uma rodada não muda nada ou
depois de V - 1 rodadas. Depois vem a rodada extra:

{{fluxograma}}

### Passo a passo

A Casa aparece com 12 na rodada 3, que é o valor errado do Dijkstra. Na rodada
4 ela cai para 10, quando a melhora do Centro chega até ela:

| Rodada | O que muda | Base | Shopping | Centro | Faculdade | Hospital | Casa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| início | | 0 | ∞ | ∞ | ∞ | ∞ | ∞ |
| 1 | só as arestas que saem da Base | 0 | 6 | 4 | ∞ | ∞ | ∞ |
| 2 | Centro cai para 6 - 4 = 2 | 0 | 6 | 2 | 13 | 9 | ∞ |
| 3 | o 2 do Centro chega em Faculdade e Hospital | 0 | 6 | 2 | 11 | 7 | 12 |
| 4 | Casa via Hospital: 7 + 3 | 0 | 6 | 2 | 11 | 7 | 10 |
| 5 | nada muda: para | 0 | 6 | 2 | 11 | 7 | 10 |

Se as arestas da Base viessem primeiro na lista, uma rodada já bastaria (A308).

{{confira}}

1. Ao relaxar `u -> v` de custo -3, com `dist[u] = 5` e `dist[v] = 4`, o que acontece?

<details><summary>Resposta</summary>

O `dist[v]` passa a 2, porque 5 + (-3) = 2 é menor que 4. O `anterior[v]` passa a ser `u`.

</details>

2. As arestas são `a -> b` (1), `b -> c` (-2) e `c -> a` (0), com origem em `a`. O que o Bellman-Ford informa?

<details><summary>Resposta</summary>

Informa um ciclo negativo. A volta custa 1 - 2 + 0 = -1, e cada volta nova baixa as distâncias. A rodada extra ainda encontra uma aresta que melhora um valor.

</details>

3. Um grafo tem 100 vértices e 300 arestas. Quantos relaxamentos o Bellman-Ford faz, no máximo, antes da rodada extra?

<details><summary>Resposta</summary>

Faz no máximo 29.700. São V - 1 = 99 rodadas de 300 arestas. A rodada extra soma mais 300.

</details>
