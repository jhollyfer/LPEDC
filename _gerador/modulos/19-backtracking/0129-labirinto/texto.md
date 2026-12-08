## 0129 · Labirinto

Para sair de um labirinto de milho sem mapa, você usa uma estratégia conhecida.
Primeiro, segue por um corredor. Se cair num beco, volta até a última bifurcação e tenta
outro corredor. E vai deixando pedrinhas pelo caminho para não andar em círculos. Isso é
backtracking, e o labirinto é o lugar mais concreto para ver como ele funciona.

No C, o labirinto vira uma **matriz** de caracteres, `char lab[L][C + 1]`. Cada linha da
matriz é uma string, e o `+ 1` guarda lugar para o `'\0'`. O caractere `'#'` é parede,
`'.'` é corredor livre, `'S'` é a entrada e `'F'` é a saída
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 3). Cada casa é um par `(l, c)`. Os vizinhos
dela são as quatro casas à direita, abaixo, à esquerda e acima.

A função recursiva `anda(l, c)` responde uma pergunta só: "dá para chegar à saída a
partir desta casa?". Primeiro, ela recusa três casos: casa fora do mapa, parede e casa
que já está marcada. Se a casa é a saída, responde sim. Senão, **marca** a casa com
`'*'`, como uma pedrinha, e tenta os quatro vizinhos. Se algum vizinho responder sim,
ela também responde sim, e as casas com `'*'` formam o caminho. Se nenhum servir, ela
**desfaz** a marca e responde não (DEITEL; DEITEL, 2011).

O desfazer tem um detalhe. A casa não volta a ser `'.'`: ela vira `'x'`, uma marca de
beco. O motivo: se de uma casa não dá para chegar à saída, isso continua valendo na
próxima vez que a busca passar por ela. Então não adianta entrar de novo. Com essa
marca, a busca visita cada casa no máximo uma vez. Por isso o custo fica em
**O(L · C)**, proporcional ao tamanho do mapa (ROVAI, 2018).

Você já viu esse algoritmo. É a busca em profundidade, a DFS do assunto 0111. A matriz
faz o papel do grafo: cada casa livre é um vértice, e os quatro vizinhos são as arestas.
A marca `'*'` ou `'x'` é o `visitado[]` (CORMEN et al., 2024, cap. 20).

O código tenta os quatro vizinhos numa expressão só, ligados por `||`. O operador `||`
do assunto 0013 tem **curto-circuito**: ele avalia da esquerda para a direita e para
assim que um termo dá verdadeiro, sem avaliar os seguintes. Então, quando um vizinho
devolve `true`, os outros nem são chamados (KERNIGHAN; RITCHIE, 1989). Por isso a ordem
das direções no código (direita, baixo, esquerda, cima) decide qual caminho sai.

Como é uma DFS, ela acha **um** caminho, que pode não ser o mais curto. O caminho
depende da ordem das direções e pode dar voltas enormes. Para achar o menor caminho, use
a busca em largura, a BFS do assunto 0110, que explora a matriz em ondas
(CORMEN et al., 2024, cap. 20).

A profundidade da recursão é o tamanho do caminho atual, que pode chegar a `L · C`
casas. Um mapa de 1000 × 1000 pede até um milhão de quadros na pilha. Isso é mais que os
8 MB de pilha que o Linux costuma dar. Para mapas grandes, troque a recursão por uma
pilha explícita de coordenadas, como no assunto 0082.

A mesma recursão tem outro uso conhecido. Tire a saída e tire o desfazer. A função passa
a marcar a casa e a se espalhar para os quatro vizinhos, até preencher toda a região
conectada. Isso é o **flood fill**, ou preenchimento por inundação. É a ferramenta do
balde de tinta dos editores de imagem (CASTILHO; SILVA; WEINGAERTNER, 2020).

> [!WARNING]
> Sem a marca de visitada, a busca anda em círculos: (0, 0) chama (0, 1), que volta para
> (0, 0), e assim segue até a pilha estourar (*stack overflow*). Marque a casa **antes**
> de chamar os vizinhos.

{{exemplo}}

Num labirinto de milho 6 × 7, os números do desenho mostram a ordem dos passos. A busca
tentou primeiro o bolsão da direita e achou só becos (vermelho). Depois voltou e desceu
pela coluna 1:

{{ideia}}

```c
#include <stdbool.h>
#include <stdio.h>

#define L 6
#define C 7

char lab[L][C + 1] = {   // + 1 para o '\0' de cada linha
    "S.....#",
    "#..#..#",
    "..#.##.",
    "...##.#",
    ".#.#.##",
    "......F",
};
int chamadas = 0;

// tenta chegar à saída a partir da casa (l, c)
bool anda(int l, int c) {
    chamadas++;
    if (l < 0 || l >= L || c < 0 || c >= C) {
        return false;                   // fora do mapa
    }
    if (lab[l][c] == 'F') {
        return true;                    // achou a saída
    }
    if (lab[l][c] != '.' && lab[l][c] != 'S') {
        return false;                   // parede, caminho atual ou beco
    }
    lab[l][c] = '*';                    // escolhe: estou passando por aqui
    if (anda(l, c + 1) || anda(l + 1, c) || anda(l, c - 1) || anda(l - 1, c)) {
        return true;                    // direita, baixo, esquerda, cima
    }
    lab[l][c] = 'x';                    // desfaz: beco sem saída
    return false;
}

int main(void) {
    if (anda(0, 0)) {
        int passos = 0;
        for (int l = 0; l < L; l++) {
            for (int c = 0; c < C; c++) {
                printf(c == 0 ? "%c" : " %c", lab[l][c]);
                passos += lab[l][c] == '*';
            }
            printf("\n");
        }
        printf("%d passos até a saída, %d chamadas\n", passos, chamadas);
    } else {
        printf("sem saída\n");
    }
    return 0;
}
// Saída:
// * * * x x x #
// # * * # x x #
// . * # . # # .
// . * * # # . #
// . # * # . # #
// . . * * * * F
// 13 passos até a saída, 41 chamadas
```

O caminho tem 13 passos, mas existe um de 11 (descer direto pela coluna 1). No
fluxograma, três perguntas descartam as casas que não servem, e só uma casa nova chega
ao `'*'`:

{{fluxograma}}

{{confira}}

1. O mapa é a linha `S.#.F`, e `anda` começa em `S`. A busca acha a saída?

<details><summary>Resposta</summary>

Não. A parede `#` bloqueia o corredor, e `anda(0, 0)` devolve `false`, sem caminho.

</details>

2. Se o desfazer devolvesse `'.'` em vez de `'x'`, o resultado continuaria certo? E o custo?

<details><summary>Resposta</summary>

O resultado continuaria certo, mas o custo explode. Os becos seriam revisitados por cada caminho que chega a eles, e o tempo deixa de ser O(L · C).

</details>

3. Você quer contar quantas casas tem uma mancha de `'.'` ligadas entre si numa imagem. O que muda na `anda`?

<details><summary>Resposta</summary>

Tire a saída e o desfazer, e conte uma casa a cada marca feita. Isso é o flood fill: a recursão se espalha pelos quatro vizinhos e para nas paredes e nas casas já marcadas.

</details>
