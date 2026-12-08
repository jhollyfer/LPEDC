## 0151 · Ordenação topológica

O mestre de obras tem oito serviços para encaixar no cronograma. Não dá para
levantar parede sem fundação, nem pintar com o reboco molhado, nem pôr o piso
antes da hidráulica. Ele precisa de uma lista em que **todo serviço apareça
depois dos que ele espera**. O mesmo problema aparece na ordem das disciplinas
de um curso com pré-requisitos. Aparece também na ordem em que um compilador
processa arquivos que dependem uns dos outros.

Cada regra "a vem antes de b" vira uma seta `a -> b` num grafo dirigido. A
lista que o mestre de obras quer é uma **ordenação topológica**: uma ordem dos
vértices em que toda seta aponta para a frente, de um vértice para outro que
aparece depois dele (CORMEN et al., 2024, cap. 20). Ela só existe se o grafo
não tem ciclo. Se a Parede espera o Reboco e o Reboco espera a Parede, nenhum
dos dois pode vir primeiro. Um grafo dirigido sem ciclos se chama **DAG**
(*directed acyclic graph*).

O jeito mais natural de montar a lista é o que o mestre de obras faria no
papel: começar pelo que não espera ninguém. Para isso, conte, para cada
serviço, quantas setas chegam nele. Esse número é o **grau de entrada**, e diz
quantos serviços ele ainda espera. A Fundação tem grau de entrada 0. A
Pintura, que espera Piso e Reboco, tem 2.

O **algoritmo de Kahn** usa uma fila (assunto 0085) e segue estes passos
(KAHN, 1962):

1. Ponha na fila todos os serviços com grau de entrada 0. São os que podem
   começar já.
2. Tire um serviço da fila e escreva na lista.
3. Esse serviço está feito. Então cada serviço que esperava por ele passa a
   esperar **um a menos**: diminua o grau dele (`grau[v]--`).
4. Quem chegar a grau 0 ficou livre e entra na fila.
5. Repita os passos 2 a 4. Quando a fila esvaziar, a lista está pronta.

O Kahn também detecta ciclo, sem código a mais. Num ciclo, cada vértice espera
outro do mesmo ciclo. Então nenhum deles chega a grau 0, e nenhum entra na
fila. Se a lista terminar com menos de V vértices, os que sobraram estão num
ciclo ou dependem de algum. Cada vértice entra na fila uma vez, e cada seta
diminui um grau uma vez. Por isso o custo é O(V + E) com lista de adjacência.
Com matriz, o custo é O(V²), porque achar os vizinhos de um vértice custa uma
linha inteira (SZWARCFITER; MARKENZON, 2010).

A ordenação topológica **não é única**. Depois das Paredes, Elétrica,
Hidráulica e Telhado ficam livres juntos, e qualquer ordem entre os três
respeita as regras. O que decide é a ordem em que eles entram na fila. No
programa, essa ordem segue o índice dos vértices.

Dá para fazer a mesma coisa com a DFS do assunto 0111. Quando `dfs(u)`
termina, tudo o que `u` alcança já terminou antes. E o que `u` alcança é tudo
o que depende de `u`. A ordem em que os vértices terminam se chama
**pós-ordem**. Lida de trás para a frente, ela põe cada vértice antes de tudo
o que depende dele. Então você empilha `u` no fim de `dfs(u)` e, no final,
desempilha tudo. Essa é a versão do Cormen, que ordena pelo tempo de término
decrescente. O exemplo A301 mostra essa versão em C (CORMEN et al., 2024, cap.
20).

> [!WARNING]
> O grau que importa é o de **entrada**: `grau[b] += antes[a][b]`, somando pela
> coluna. Pela linha dá o de saída e acusa ciclo que não existe. Sem
> `feitas < V`, um ciclo gera uma lista incompleta que parece certa.

{{exemplo}}

Uma obra tem oito serviços. Não dá para levantar parede sem fundação nem
pintar com o reboco molhado. O número em cada serviço é a posição dele na
lista:

{{ideia}}

A fila é um vetor. Cada vértice entra uma vez, então V posições bastam.

```c
#include <stdio.h>

#define V 8

int main(void) {
    const char *tarefas[V] = {"Elétrica", "Fundação", "Hidráulica", "Paredes",
                              "Piso", "Pintura", "Reboco", "Telhado"};
    int antes[V][V] = {0}; // antes[a][b] = 1: a precisa terminar antes de b
    int regras[][2] = {{1, 3}, {3, 7}, {3, 0}, {3, 2}, {7, 6},
                       {0, 6}, {2, 6}, {2, 4}, {6, 5}, {4, 5}};
    for (int k = 0; k < 10; k++) antes[regras[k][0]][regras[k][1]] = 1;

    int grau[V] = {0}; // quantas tarefas cada uma ainda espera
    for (int a = 0; a < V; a++)
        for (int b = 0; b < V; b++) grau[b] += antes[a][b];

    int fila[V], inicio = 0, fim = 0;
    for (int v = 0; v < V; v++)
        if (grau[v] == 0) fila[fim++] = v; // quem não espera ninguém começa

    int feitas = 0;
    while (inicio < fim) {
        int u = fila[inicio++];
        printf("%d. %s\n", ++feitas, tarefas[u]);
        for (int v = 0; v < V; v++) {
            if (!antes[u][v]) continue;
            grau[v]--;                          // u terminou: v espera uma a menos
            if (grau[v] == 0) fila[fim++] = v;  // v ficou livre
        }
    }
    if (feitas < V) printf("Ciclo: %d tarefas nunca ficaram livres\n", V - feitas);
    return 0;
}
// Saída:
// 1. Fundação
// 2. Paredes
// 3. Elétrica
// 4. Hidráulica
// 5. Telhado
// 6. Piso
// 7. Reboco
// 8. Pintura
```

O laço do fluxograma só pergunta "a fila tem alguém?". O teste de ciclo vem no
fim: ele compara quantos serviços saíram da fila com V.

{{fluxograma}}

### Passo a passo

| Sai | Graus que caem | Entram na fila | Fila depois |
| --- | --- | --- | --- |
| (início) | | Fundação | Fundação |
| Fundação | Paredes 1 → 0 | Paredes | Paredes |
| Paredes | Elétrica, Hidráulica e Telhado 1 → 0 | os três | Elétrica, Hidráulica, Telhado |
| Elétrica | Reboco 3 → 2 | | Hidráulica, Telhado |
| Hidráulica | Piso 1 → 0, Reboco 2 → 1 | Piso | Telhado, Piso |
| Telhado | Reboco 1 → 0 | Reboco | Piso, Reboco |
| Piso | Pintura 2 → 1 | | Reboco |
| Reboco | Pintura 1 → 0 | Pintura | Pintura |
| Pintura | | | (vazia) |

O A302 usa o Kahn para contar o mínimo de semestres de um curso.

{{confira}}

1. As regras são `a -> b`, `a -> c`, `b -> d` e `c -> d`. Qual ordem o Kahn produz, se quem tem grau 0 entra na fila pelo índice?

<details><summary>Resposta</summary>

Produz `a, b, c, d`. Só o `a` tem grau 0. Quando ele sai, `b` e `c` ficam livres, e o `d` só fica livre depois dos dois. A ordem `a, c, b, d` também seria correta.

</details>

2. As regras são `x -> y`, `y -> z` e `z -> y`. O que o Kahn faz, e como ele avisa o problema?

<details><summary>Resposta</summary>

Ele escreve só o `x`. O `y` espera o `z` e o `z` espera o `y`, então nenhum chega a grau 0. A lista fica com 1 vértice, menos que V = 3, e isso indica ciclo.

</details>

3. Com as regras `a -> b` e `a -> c`, a DFS termina os vértices na ordem `b`, `c`, `a`. Qual é a ordenação topológica?

<details><summary>Resposta</summary>

É `a, c, b`. Basta ler a ordem de término de trás para a frente, e o `a` vem antes de tudo o que depende dele.

</details>
