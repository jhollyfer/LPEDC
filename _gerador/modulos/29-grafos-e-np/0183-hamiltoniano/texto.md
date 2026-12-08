## 0183 · Hamiltoniano

O carro-forte abastece cinco agências e volta à base. Repetir rua não importa. Parar duas vezes
na mesma agência importa, porque cada parada custa tempo e escolta. O problema é saber se existe
uma rota que passa por cada agência exatamente uma vez e volta. Parece o problema do caminhão de
lixo do assunto 0182, com "vértice" no lugar de "aresta". Mas essa troca muda muito: para
arestas existe um teste rápido, e para vértices ninguém conhece um.

Um **ciclo hamiltoniano** é um ciclo que passa por todos os vértices do grafo, cada um uma única
vez, e volta ao primeiro. Nos nomes do Cormen, é um ciclo simples que contém todos os vértices.
Um **caminho hamiltoniano** é a mesma coisa sem a volta ao começo: passa por todos os vértices
uma vez e termina em outro lugar (CORMEN et al., 2024, cap. 34).

Para Euler bastava olhar os graus. Para Hamilton não se conhece nenhuma condição simples que
seja ao mesmo tempo necessária e suficiente. Também não se conhece algoritmo polinomial, quer
dizer, com custo limitado por uma potência de V. Decidir se um grafo tem ciclo hamiltoniano está
na lista clássica de problemas NP-completos (KARP, 1972). O assunto 0186 explica essa classe.

O que existe são condições **suficientes**: se valem, o ciclo existe; se não valem, você não
pode concluir nada. A mais conhecida é a de **Dirac**: se o grafo tem V ≥ 3 vértices e todo
vértice tem grau ≥ V/2, então ele tem ciclo hamiltoniano (SZWARCFITER, 2018). A intuição: com
tantos vizinhos, sempre sobra uma saída. O contrário não vale. Um ciclo puro de 100 vértices tem
grau 2 em todos, muito abaixo de 50, e é hamiltoniano, porque ele mesmo é o ciclo.

A tabela compara os dois problemas, para você não trocar um pelo outro na prova:

| | Euler (0182) | Hamilton |
| --- | --- | --- |
| passa uma vez por cada | aresta | vértice |
| teste | graus pares + conexo | nenhum teste rápido conhecido |
| custo para achar | O(V + E) | exponencial no pior caso |
| classe (0186) | P | NP-completo |

Sem teste rápido, o jeito é testar as possibilidades. A forma organizada de fazer isso é o
**backtracking** do módulo 19. A rota é montada posição por posição, num vetor `rota[]`:

1. Na posição `pos`, o algoritmo escolhe um vizinho do vértice da posição `pos - 1` que ainda
   não esteja na rota.
2. Ele põe esse vizinho na posição `pos` e desce para `pos + 1`.
3. Se lá embaixo nenhuma escolha der certo, ele volta, **desfaz** a escolha feita em `pos` e
   tenta o próximo vizinho.

Quando as V posições estão preenchidas, só falta conferir se o último vértice se liga ao
primeiro (ZIVIANI, 2010).

Duas economias são fáceis de fazer. A primeira: todo ciclo pode começar em qualquer um dos seus
vértices. Então fixar `rota[0] = 0` não perde nenhuma resposta e divide o trabalho por V. A
segunda: um vetor `usada[]` de booleanos marca quem já está na rota. Com ele, saber se um
vértice já entrou custa O(1), em vez de olhar a rota inteira. Mesmo assim, no pior caso sobram
(V - 1)! ordens a testar. Com 15 vértices, são 14! ≈ 87 bilhões.

> [!WARNING]
> Se você esquecer o `usada[v] = false` depois da chamada recursiva, todo vértice de uma
> tentativa que falhou fica marcado como usado para sempre. Aí o programa diz "não existe" para
> grafos que têm ciclo.

{{exemplo}}

Um carro-forte abastece cinco agências e volta à base, parando uma vez em cada. A primeira
tentativa para no Shopping, que não tem via para a Base. O backtracking volta ao Mercado, troca
Porto por Shopping e fecha o ciclo pelo Porto:

{{ideia}}

O código conta as chamadas da recursão:

```c
#include <stdbool.h>
#include <stdio.h>

#define V 6

const char *agencias[V] = {"Base", "Centro", "Orla", "Mercado", "Porto", "Shopping"};
int via[V][V];
int rota[V];   // rota[i] = i-ésima agência visitada
bool usada[V];
long chamadas = 0;

// tenta pôr uma agência na posição pos da rota
bool hamilton(int pos) {
    chamadas++;
    if (pos == V) return via[rota[V - 1]][rota[0]]; // fecha o ciclo na Base?
    for (int v = 1; v < V; v++) {
        if (!via[rota[pos - 1]][v] || usada[v]) continue;
        rota[pos] = v;
        usada[v] = true;
        if (hamilton(pos + 1)) return true;
        usada[v] = false; // desfaz: volta atrás e tenta outra
    }
    return false;
}

int main(void) {
    int vias[][2] = {{0, 1}, {0, 2}, {0, 4}, {1, 2}, {1, 3}, {2, 3}, {3, 4}, {3, 5}, {4, 5}};
    for (int k = 0; k < 9; k++) via[vias[k][0]][vias[k][1]] = via[vias[k][1]][vias[k][0]] = 1;

    rota[0] = 0;
    usada[0] = true;
    if (hamilton(1)) {
        printf("Ciclo hamiltoniano:");
        for (int i = 0; i < V; i++) printf(" %s", agencias[rota[i]]);
        printf(" %s\n", agencias[rota[0]]);
    } else {
        printf("Não existe ciclo hamiltoniano\n");
    }
    printf("Chamadas da recursão: %ld\n", chamadas);
    return 0;
}
// Saída:
// Ciclo hamiltoniano: Base Centro Orla Mercado Shopping Porto Base
// Chamadas da recursão: 8
```

Este grafo não tem circuito euleriano (quatro agências têm grau ímpar) e tem ciclo hamiltoniano.
O fluxograma mostra uma chamada de `hamilton(pos)`. O trabalho está no laço que escolhe o
vizinho e na linha que desfaz a escolha:

{{fluxograma}}

{{confira}}

1. Um grafo tem 8 vértices e todo vértice tem grau pelo menos 4. Ele tem ciclo hamiltoniano?

<details><summary>Resposta</summary>

Tem. Pela condição de Dirac, `V = 8 ≥ 3` e todo grau é maior ou igual a `V/2 = 4`. A condição é só suficiente: sem ela, nada se conclui.

</details>

2. Um vértice central ligado a 3 folhas tem ciclo hamiltoniano?

<details><summary>Resposta</summary>

Não. Cada folha tem grau 1, e num ciclo todo vértice precisa de duas arestas, uma para entrar e outra para sair.

</details>

3. Com 10 vértices e `rota[0]` fixa, quantas ordens o backtracking testa no pior caso?

<details><summary>Resposta</summary>

São 362 880, que é 9! (`(V - 1)!`). Fixar o primeiro vértice divide o trabalho por `V`, e o backtracking poda ordens que não têm vias.

</details>
