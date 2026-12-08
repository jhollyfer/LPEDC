## 0148 · Union-find: conjuntos disjuntos

Numa turma, quem se conhece cai no mesmo sorteio de amigo secreto, mesmo que
seja só "amigo de amigo". As amizades chegam aos poucos, uma por vez. A
qualquer momento alguém pergunta: "Ana e Duda caem no mesmo sorteio?". Você
precisa responder rápido e continuar aceitando amizades novas.

Os grupos da turma são **conjuntos disjuntos**: grupos de elementos que não se
misturam, em que cada elemento pertence a exatamente um grupo (CORMEN et al.,
2024, cap. 19). A estrutura que cuida deles tem duas operações. A operação
**acha(x)** devolve o **representante** do grupo de x, quer dizer, um elemento
escolhido para responder pelo grupo inteiro. A operação **une(a, b)** junta o
grupo de a com o grupo de b num só. Com isso, a pergunta do sorteio vira uma
comparação: dois elementos estão no mesmo grupo se `acha` devolve o mesmo
representante para os dois.

O **union-find** guarda cada grupo como uma árvore. O conjunto de todas as
árvores se chama floresta, e ela cabe inteira num vetor só. A posição `pai[x]`
diz quem é o pai de x. A raiz é quem aponta para si mesma (`pai[x] == x`), e
ela é o representante do grupo. Então `acha(x)` sobe de pai em pai até a raiz.
Já `une(a, b)` acha as duas raízes e faz uma virar filha da outra (SEDGEWICK;
WAYNE, 2011). No começo, cada pessoa é um grupo sozinho: `pai[x] = x` para
todo x.

Se você sempre põe a primeira raiz embaixo da segunda, a árvore pode virar uma
fila comprida. Aí `acha` passa a custar O(n), porque pode ter de subir por
todos os elementos. Duas técnicas resolvem isso.

A primeira é a **união por tamanho**. Guarde, em `tam[raiz]`, quantos
elementos tem cada grupo. Na união, ponha a raiz do grupo **menor** embaixo da
raiz do maior. Isso mantém a árvore baixa pelo seguinte motivo. Um elemento só
desce um nível quando o grupo dele é o menor da união. Nesse caso, o grupo que
resulta tem pelo menos o dobro do tamanho do grupo dele. Um grupo só pode
dobrar log₂ n vezes antes de passar de n. Então nenhum elemento desce mais que
log₂ n níveis (LINTZMAYER; MOTA, 2023).

A segunda é a **compressão de caminho**. Quando `acha(x)` sobe até a raiz, ele
já sabe a resposta para todos os nós do caminho. Então, antes de devolver, faz
cada um desses nós apontar **direto** para a raiz. A próxima consulta a
qualquer um deles dá um passo só. Isso afeta o código: consultar **modifica**
o vetor `pai`. Por isso `acha` não pode receber a estrutura como `const`.

Com as duas técnicas juntas, uma sequência de m operações custa O(m · α(n)).
O α é o inverso da função de Ackermann. Essa função cresce tão devagar que não
passa de 4 para nenhum n que caiba num computador (TARJAN, 1975). Na prática,
cada operação custa O(1) amortizado (assunto 0116).

O Cormen chama as operações de `MAKE-SET` (criar um grupo de um elemento só),
`FIND-SET` (o acha) e `UNION` (o une). No lugar do tamanho, ele usa a **união
por posto** (*rank*). Nela, cada raiz guarda um limite superior da altura da
sua árvore, quer dizer, um número que a altura nunca passa. Esse número só
cresce 1 quando duas raízes de mesmo posto se juntam. A garantia é a mesma. O
algoritmo de Kruskal (assunto 0152) usa o union-find para saber se uma aresta
fecha um ciclo (CORMEN et al., 2024, cap. 19).

> [!WARNING]
> O representante é a **raiz**. `pai[a] = b` arranca o `a` do grupo; o certo é
> `pai[acha(a)] = acha(b)`. Testar `pai[a] == pai[b]` falha com mais de um nível:
> o teste é `acha(a) == acha(b)`. E `tam[x]` só vale na raiz.

{{exemplo}}

Uma turma tem oito colegas, de 0 (Ana) a 7 (Hugo), e sete amizades. Quem se
conhece cai no mesmo sorteio de amigo secreto. No fim sobram dois grupos. Duda
e Hugo ficam a dois passos da raiz, até as perguntas comprimirem o caminho:

{{ideia}}

`uf_acha` e `uf_une`, em `uniao.c`:

```c
int uf_acha(UF *u, int x) {
    int raiz = x;
    while (u->pai[raiz] != raiz) { // sobe até a raiz
        raiz = u->pai[raiz];
    }
    while (u->pai[x] != raiz) {    // compressão: todo mundo do caminho
        int prox = u->pai[x];      // passa a apontar direto para a raiz
        u->pai[x] = raiz;
        x = prox;
    }
    return raiz;
}

bool uf_une(UF *u, int a, int b) {
    int ra = uf_acha(u, a);
    int rb = uf_acha(u, b);
    if (ra == rb) {
        return false; // já estavam juntos
    }
    if (u->tam[ra] < u->tam[rb]) { // ra fica sendo a raiz do grupo maior
        int t = ra;
        ra = rb;
        rb = t;
    }
    u->pai[rb] = ra; // a raiz do menor vira filha da raiz do maior
    u->tam[ra] += u->tam[rb];
    u->grupos--;
    return true;
}
```

O cliente registra as amizades e mostra `pai` depois de cada uma:

```c
#include <stdio.h>
#include "uniao.h"

int main(void) {
    const char *nome[] = {"Ana", "Beto", "Caio", "Duda", "Edu", "Fia", "Gui", "Hugo"};
    int amizades[][2] = {{0, 1}, {2, 3}, {4, 5}, {1, 3}, {6, 7}, {5, 7}, {0, 2}};
    UF *turma = uf_cria(8);

    for (int i = 0; i < 7; i++) {
        int a = amizades[i][0], b = amizades[i][1];
        bool novo = uf_une(turma, a, b);
        printf("%s e %s: %s | grupos: %d | ", nome[a], nome[b],
               novo ? "juntou" : "já estavam", uf_grupos(turma));
        uf_mostra(turma);
    }
    printf("Ana e Duda se conhecem? %s\n", uf_juntos(turma, 0, 3) ? "sim" : "não");
    printf("Caio e Hugo se conhecem? %s\n", uf_juntos(turma, 2, 7) ? "sim" : "não");
    printf("Grupo do Edu: %d pessoas\n", uf_tamanho(turma, 4));
    printf("Depois das buscas, ");
    uf_mostra(turma);

    uf_libera(turma);
    return 0;
}
// Saída:
// Ana e Beto: juntou | grupos: 7 | pai: 0 0 2 3 4 5 6 7
// Caio e Duda: juntou | grupos: 6 | pai: 0 0 2 2 4 5 6 7
// Edu e Fia: juntou | grupos: 5 | pai: 0 0 2 2 4 4 6 7
// Beto e Duda: juntou | grupos: 4 | pai: 0 0 0 2 4 4 6 7
// Gui e Hugo: juntou | grupos: 3 | pai: 0 0 0 2 4 4 6 6
// Fia e Hugo: juntou | grupos: 2 | pai: 0 0 0 2 4 4 4 6
// Ana e Caio: já estavam | grupos: 2 | pai: 0 0 0 2 4 4 4 6
// Ana e Duda se conhecem? sim
// Caio e Hugo se conhecem? não
// Grupo do Edu: 4 pessoas
// Depois das buscas, pai: 0 0 0 0 4 4 4 4
```

No empate de tamanhos, a raiz de `a` continua raiz. O fluxograma segue `uf_une`
em "Fia e Hugo". As raízes 4 (Edu) e 6 (Gui) têm grupos de 2. Então o Gui, com
o Hugo embaixo dele, vira filho do Edu:

{{fluxograma}}

{{confira}}

1. Cinco elementos, 0 a 4. Chamam-se `une(0, 1)`, `une(2, 3)` e `une(1, 3)`, e no empate a raiz de `a` continua raiz. Quais são `pai[1]`, `pai[3]` e `pai[2]` no fim?

<details><summary>Resposta</summary>

São `pai[1] = 0`, `pai[3] = 2` e `pai[2] = 0`. As duas primeiras uniões penduram o 1 no 0 e o 3 no 2. A terceira junta as raízes 0 e 2, com grupos de 2 cada, e a raiz 0 fica.

</details>

2. No mesmo caso, o teste `pai[1] == pai[3]` acusa grupos diferentes. Está certo?

<details><summary>Resposta</summary>

Não. O 1 e o 3 estão no mesmo grupo, mas `pai[1]` é 0 e `pai[3]` é 2. O teste certo é `acha(1) == acha(3)`, que devolve 0 nos dois.

</details>

3. Um grupo de 5 elementos se une a um de 3. Quem fica como raiz, e quanto vale `tam` nela?

<details><summary>Resposta</summary>

Fica a raiz do grupo de 5, e `tam` dela passa a 8. A raiz do grupo menor vai para baixo, e só o `tam` da raiz vale.

</details>
