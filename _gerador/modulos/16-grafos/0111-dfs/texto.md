## 0111 · DFS: busca em profundidade

A BFS do assunto 0110 explora o grafo em ondas, camada por camada. Há outro jeito de visitar
todos os vértices alcançáveis. É o jeito de quem explora uma trilha a pé: você escolhe um
caminho e segue por ele até não dar mais.

Imagine um parque com várias trilhas que saem da Sede. Você pega a do Lago, segue para a Gruta,
sobe ao Topo e desce à Bica. Na Bica a trilha acaba. Você volta até a última bifurcação que
ainda tem trilha nova e segue por ela. Só quando tudo daquele lado já foi visto você volta à
Sede e pega a trilha da Ponte. Essa é a **busca em profundidade**, ou DFS (do inglês
*depth-first search*). Ela vai o mais fundo que dá. Quando não há nada novo à frente, ela
**volta** à última escolha que ficou pendente. Esse movimento de voltar se chama
**backtracking**, ou retrocesso (CORMEN et al., 2024, cap. 20).

A BFS precisava de uma fila para lembrar a ordem das ondas. A DFS precisa de uma **pilha**,
porque o último vértice visitado é o primeiro a ser retomado. O C já tem uma pronta: a pilha de
chamadas do assunto 0031. A função recursiva marca o vértice como visitado. Depois ela chama a
si mesma para cada vizinho ainda não visitado. Quando `dfs(Bica)` termina, a execução volta para
`dfs(Topo)`. Ela continua o laço de onde parou, porque o quadro dela guardou o vizinho da vez
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 8). Cada quadro guarda o endereço de retorno, o
vértice `u` e a variável do laço. O vetor `visitado[]` fica fora das chamadas, global ou passado
por ponteiro. Assim todas as chamadas enxergam o mesmo vetor. Uma cópia local em cada chamada
não marcaria nada para as outras.

Esse vetor é obrigatório, como era o `dist[]` com `-1` na BFS. Suponha que Lago, Gruta e Topo
formam um **ciclo**. Sem a marca, `dfs(Topo)` chamaria `dfs(Lago)`, que chamaria `dfs(Gruta)`,
que chamaria `dfs(Topo)` de novo. A recursão nunca acabaria (ZIVIANI, 2010, cap. 7).

As arestas por onde a DFS desce formam a **árvore da DFS**. As outras arestas também dão
informação. Uma **aresta de retorno** é uma aresta que leva a um vértice que ainda está na pilha
de chamadas, como Topo–Lago. Ela aponta para um ancestral na árvore. Num grafo não dirigido,
achar uma aresta de retorno é achar um ciclo (CORMEN et al., 2024, cap. 20).

O Cormen acrescenta um **relógio** à busca. É um contador global que sobe a cada evento. Cada
vértice ganha dois carimbos. O tempo de **descoberta** `v.d` é quando a busca chega nele. O
tempo de **término** `v.f` é quando todos os vizinhos dele foram resolvidos. As cores
acompanham: **branco** é o não descoberto, **cinza** é o que está na pilha e **preto** é o
terminado. Contando de 1 a partir da Sede, a Sede fica com 1/12 e a Bica com 5/6. O procedimento
`DFS(G)` do Cormen não para numa origem só. Ele recomeça de **todo** vértice ainda branco. O
resultado é uma floresta, quer dizer, várias árvores (CORMEN et al., 2024, cap. 20).

Num grafo **dirigido**, as arestas fora da árvore se dividem em três tipos. A de **retorno**
aponta para um ancestral cinza, e se ela existe, o grafo tem ciclo. A de **avanço** aponta para
um descendente que já ficou preto. A de **cruzamento** aponta para um vértice preto de outro
ramo. Os tempos de término têm um uso conhecido. Num grafo dirigido sem ciclos, liste os
vértices em ordem decrescente de `v.f`. O resultado é a **ordenação topológica**: uma ordem em
que toda seta vai da esquerda para a direita. É como as tarefas de uma obra, em que cada uma só
começa depois das tarefas de que ela depende (CORMEN et al., 2024, cap. 20).

Com lista de adjacência, a DFS custa O(V + E), como a BFS. Ela diz quem é alcançável e encontra
ciclos, mas **não** dá o caminho mais curto. A trilha que ela segue até um vértice pode ser
longa só porque foi a primeira que ela tentou. Para distância, use a BFS (FEOFILOFF, 2009, cap.
5).

> [!WARNING]
> Recursão funda estoura a pilha (8 MB é o comum no Linux). Um labirinto de 1000 × 1000 casas
> pode empilhar um milhão de chamadas. Em grafos grandes, use pilha explícita com `malloc`, como
> no A222.

{{exemplo}}

Da Sede do parque saem trilhas para o Lago e a Ponte. A DFS desce por Lago, Gruta, Topo e Bica.
Depois volta e só no fim pega a Ponte. Os números são a ordem da visita. As arestas verdes são a
árvore. À direita fica a pilha no momento em que a busca está na Bica:

{{ideia}}

O código imprime cada vértice com um recuo proporcional à profundidade. `visitado[]` e `adj[]`
são globais, então todas as chamadas veem o mesmo vetor:

```c
#include <stdbool.h>
#include <stdio.h>

#define V 6

const char *nomes[V] = {"Sede", "Lago", "Gruta", "Ponte", "Topo", "Bica"};
int adj[V][V];
bool visitado[V];

void dfs(int u, int nivel) {
    visitado[u] = true;
    printf("%*s%s\n", 2 * nivel, "", nomes[u]); // recuo = profundidade
    for (int v = 0; v < V; v++)
        if (adj[u][v] && !visitado[v]) dfs(v, nivel + 1); // desce antes de olhar o próximo
}

int main(void) {
    int trilhas[][2] = {{0, 1}, {0, 3}, {1, 2}, {1, 4}, {2, 4}, {4, 5}};
    for (int k = 0; k < 6; k++) {
        adj[trilhas[k][0]][trilhas[k][1]] = 1;
        adj[trilhas[k][1]][trilhas[k][0]] = 1;
    }

    dfs(0, 0); // começa na Sede
    return 0;
}
// Saída:
// Sede
//   Lago
//     Gruta
//       Topo
//         Bica
//   Ponte
```

Cada chamada só verifica se tem vizinho novo. Se tem, desce. Se não tem, volta. A BFS daria
Sede, Lago, Ponte, Gruta, Topo, Bica. O A221 conta ciclos e o A222 usa pilha explícita:

{{fluxograma}}

{{confira}}

1. No grafo 0-1, 0-2, 1-3 e 2-3, a DFS a partir do 0 visita os vizinhos em ordem crescente. Qual a ordem da visita, e qual a da BFS?

<details><summary>Resposta</summary>

A DFS visita `0, 1, 3, 2` e a BFS visita `0, 1, 2, 3`. A DFS desce de 1 até 3 e só depois volta para o 2.

</details>

2. Num triângulo A-B-C, a DFS recursiva roda sem o vetor `visitado[]`. O que acontece?

<details><summary>Resposta</summary>

A recursão nunca para: A chama B, B chama C, C chama A de novo. A pilha de chamadas estoura.

</details>

3. As tarefas são A→B, A→C, B→D e C→D. Dê uma ordenação topológica.

<details><summary>Resposta</summary>

`A, B, C, D` serve, e `A, C, B, D` também. Toda seta vai da esquerda para a direita, e o D só vem depois de B e de C.

</details>
