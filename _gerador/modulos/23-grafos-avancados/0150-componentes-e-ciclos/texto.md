## 0150 · Componentes e ciclos

Na planilha da reforma, a célula Total soma Obra e Frete. A Obra soma Tinta e
Piso, e o Piso inclui o Frete. Em outra aba, os Juros usam o Saldo, o Saldo
usa a Parcela, e alguém fez a Parcela usar os Juros. A planilha reclama:
**referência circular**. Para chegar a essa mensagem, ela precisou responder
duas perguntas sobre as fórmulas. As duas se resolvem com a busca em
profundidade (DFS) do assunto 0111.

Primeiro, veja a planilha como um **grafo dirigido**. Cada célula é um
vértice, e a seta `a -> b` diz "a fórmula de `a` usa o valor de `b`". A
primeira pergunta é quais pedaços da planilha são independentes, sem nenhuma
ligação entre si. A segunda é se existe uma sequência de fórmulas que volta ao
ponto de partida.

Os pedaços independentes são os **componentes conexos**. Um componente conexo
é um grupo em que todo vértice se liga a todo outro por algum caminho, sem
olhar a direção das setas (ZIVIANI, 2010, cap. 7). Na planilha, Total, Obra,
Tinta, Piso e Frete formam um componente. Juros, Saldo e Parcela formam
outro. Mudar uma célula de um grupo nunca afeta o outro.

Para achar os componentes, use este fato: uma DFS que parte de um vértice
marca tudo o que ele alcança, e isso é exatamente o componente dele. Então
você só precisa de um **laço externo** que passa pelos vértices em ordem.
Cada vez que o laço encontra um vértice ainda sem grupo, ele começa uma DFS
nova, com um número de grupo novo. Com lista de adjacência, o custo é
O(V + E), em que V é o número de vértices e E o de arestas, porque cada
vértice e cada aresta são tratados uma vez só (CORMEN et al., 2024, cap. 20).

A segunda pergunta é sobre **ciclos**. Num grafo dirigido, um ciclo é um
caminho que, seguindo as setas, volta ao vértice de onde saiu. A primeira
ideia é marcar os vértices visitados e avisar que há ciclo quando a DFS chega
a um vértice já visitado. Essa ideia erra. O Total chega ao Frete direto e
também por Obra e Piso. Na segunda vez, o Frete já foi visitado. Mas isso são
dois caminhos que se encontram, não um ciclo.

Existe ciclo quando a DFS volta a um vértice cuja chamada **ainda não
terminou**, quer dizer, que ainda está na pilha da recursão. Para saber
isso, a DFS usa **três cores**. **Branco** é o vértice que ela nunca viu.
**Cinza** é o vértice cuja chamada começou e não terminou: ele está na pilha,
e a DFS está explorando o que vem abaixo dele. **Preto** é o vértice
terminado, com tudo abaixo dele já explorado (CORMEN et al., 2024, cap. 20).

Com as cores, a regra fica exata. Uma seta para um vértice **cinza** fecha um
ciclo: você saiu dele, andou pelas setas e voltou antes de ele terminar. Uma
seta para um **preto** leva a algo já resolvido, sem ciclo. Para mostrar o
ciclo, a DFS guarda em `pai[]` de onde veio cada vértice e sobe por esse vetor
até o cinza. O Cormen chama a seta para um cinza de **aresta de retorno**
(*back edge*). Ele prova que um grafo dirigido é acíclico, quer dizer, não tem
ciclo, se e só se a DFS não encontra nenhuma aresta de retorno (CORMEN et al.,
2024, cap. 20).

Cada jeito de ser conexo tem um nome. Um grupo é **fracamente conexo** quando
está ligado se você ignora a direção das setas. Num **componente fortemente
conexo**, cada vértice alcança cada outro **seguindo** as setas. Juros, Saldo
e Parcela formam um, porque o ciclo leva de qualquer um a qualquer outro. Para
achar os componentes fortemente conexos, você roda duas DFS, a segunda no
grafo com as setas invertidas. O custo também é O(V + E) (SEDGEWICK; WAYNE,
2011). Pontes e vértices de articulação ficam para o assunto 0184.

> [!WARNING]
> Só com `visitado[]`, o ciclo dá **alarme falso**: dois caminhos que se
> encontram não são ciclo. Pergunte "ainda está na pilha?", não "já vi?". No
> grafo **não dirigido**, o pai sempre parece ciclo: ignore-o.

{{exemplo}}

Uma planilha de reforma vira um grafo. A seta `a -> b` diz "a fórmula de `a`
usa `b`". Os números mostram a ordem em que a DFS descobre as células. As
células da obra terminam pretas (em verde no desenho). As do financiamento
ficam cinza (em amarelo). A seta de Parcela para Juros aponta para um cinza:

{{ideia}}

A função dos grupos ignora a direção das setas. A do ciclo segue a direção e
usa as cores:

```c
#include <stdbool.h>
#include <stdio.h>

#define V 8
enum { BRANCO, CINZA, PRETO }; // nunca visto, na pilha, terminado

const char *nomes[V] = {"Total", "Obra", "Tinta", "Piso", "Frete", "Juros", "Parcela", "Saldo"};
int usa[V][V]; // usa[a][b] = 1: a fórmula de a usa o valor de b
int grupo[V];  // número do componente de cada célula (0 = sem grupo ainda)
int cor[V], pai[V];

// componentes: a direção não importa, só se as células estão ligadas
void marca_grupo(int u, int g) {
    grupo[u] = g;
    for (int v = 0; v < V; v++)
        if ((usa[u][v] || usa[v][u]) && grupo[v] == 0) marca_grupo(v, g);
}

// ciclo: DFS com três cores; devolve true se achar uma aresta para um CINZA
bool acha_ciclo(int u) {
    cor[u] = CINZA;
    for (int v = 0; v < V; v++) {
        if (!usa[u][v]) continue;
        if (cor[v] == CINZA) { // v ainda está na pilha: voltamos a ele
            int volta[V], n = 0; // sobe pelos pais de u até v
            for (int w = u; w != v; w = pai[w]) volta[n++] = w;
            printf("Referência circular: %s", nomes[v]);
            for (int i = n - 1; i >= 0; i--) printf(" -> %s", nomes[volta[i]]);
            printf(" -> %s\n", nomes[v]);
            return true;
        }
        if (cor[v] == BRANCO) {
            pai[v] = u;
            if (acha_ciclo(v)) return true;
        }
    }
    cor[u] = PRETO; // tudo abaixo de u já foi explorado
    return false;
}

int main(void) {
    int formulas[][2] = {{0, 1}, {0, 4}, {1, 2}, {1, 3}, {3, 4},  // orçamento da obra
                         {5, 7}, {7, 6}, {6, 5}};                 // financiamento
    for (int k = 0; k < 8; k++) usa[formulas[k][0]][formulas[k][1]] = 1;

    int grupos = 0;
    for (int u = 0; u < V; u++)
        if (grupo[u] == 0) marca_grupo(u, ++grupos); // cada recomeço é um grupo novo
    printf("Grupos independentes: %d\n", grupos);
    for (int g = 1; g <= grupos; g++) {
        printf("  grupo %d:", g);
        for (int v = 0; v < V; v++)
            if (grupo[v] == g) printf(" %s", nomes[v]);
        printf("\n");
    }

    bool ciclo = false;
    for (int u = 0; u < V && !ciclo; u++) {
        pai[u] = -1;
        if (cor[u] == BRANCO) ciclo = acha_ciclo(u);
    }
    if (!ciclo) printf("Nenhuma referência circular\n");
    return 0;
}
// Saída:
// Grupos independentes: 2
//   grupo 1: Total Obra Tinta Piso Frete
//   grupo 2: Juros Parcela Saldo
// Referência circular: Juros -> Saldo -> Parcela -> Juros
```

No fluxograma, cada vizinho de `u` cai em um de três casos. Se é cinza, há
ciclo. Se é branco, a DFS desce nele. Se é preto, ela ignora. Quando acabam os
vizinhos, `u` fica preto:

{{fluxograma}}

### Passo a passo

Quando o Total olha o Frete, ele já está preto. Por isso não há alarme.

| Evento | Cinza (na pilha) | Preto |
| --- | --- | --- |
| entra em Total, Obra, Tinta | Total, Obra, Tinta | |
| Tinta não usa ninguém | Total, Obra | Tinta |
| entra em Piso, Frete | Total, Obra, Piso, Frete | Tinta |
| Frete, Piso e Obra terminam | Total | Tinta, Frete, Piso, Obra |
| Total olha Frete: **preto**, segue | Total | (igual) |
| Total termina | | os 5 da obra |
| entra em Juros, Saldo, Parcela | Juros, Saldo, Parcela | os 5 da obra |
| Parcela olha Juros: **cinza**, ciclo | | |

O A299 faz o mesmo num grafo não dirigido. O A300 conta os grupos com o
union-find (assunto 0148).

{{confira}}

1. O grafo dirigido tem as setas `a -> b`, `b -> c` e `a -> c`. A DFS a partir de `a` acusa ciclo?

<details><summary>Resposta</summary>

Não. Quando `a` olha `c` pela segunda vez, `c` já está preto, e uma seta para um preto leva a algo resolvido. Dois caminhos que se encontram não são ciclo.

</details>

2. As setas são `1 -> 2`, `2 -> 3` e `3 -> 1`. Em que momento a DFS a partir do 1 acusa o ciclo?

<details><summary>Resposta</summary>

Quando o 3 olha a seta para o 1. Nesse momento o 1 está cinza, ainda na pilha, e uma seta para um cinza é uma aresta de retorno.

</details>

3. Um grafo não dirigido tem 6 vértices (0 a 5) e as arestas 0-1, 1-2 e 3-4. Quantos componentes conexos ele tem?

<details><summary>Resposta</summary>

Tem 3: `{0, 1, 2}`, `{3, 4}` e `{5}`. O laço externo começa uma DFS nova em 0, em 3 e em 5.

</details>
