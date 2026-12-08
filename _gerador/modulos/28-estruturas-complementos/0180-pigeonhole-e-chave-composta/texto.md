## 0180 · Pigeonhole e chave composta

Uma ordenação que só compara pares de elementos faz da ordem de n log n comparações no pior caso
(módulo 17). O módulo 18 mostrou outra saída: quando a chave é um inteiro num intervalo curto,
como uma nota de 0 a 10, dá para ordenar sem comparar nenhum par. Aqui entra mais um método
desse tipo. Com ele você aprende também a ordenar por mais de um critério, como "pela nota e,
quem empatar, pelo nome", que é o que todo sistema real precisa fazer.

Imagine o pombal de um correio antigo: uma parede de escaninhos numerados, um para cada rua. O
carteiro pega cada carta e a põe no escaninho da rua dela, sem comparar uma carta com outra.
Depois esvazia os escaninhos da esquerda para a direita, e as cartas saem agrupadas por rua.
Esse é o **pigeonhole sort** (ordenação por casas de pombo). Ele serve para chaves inteiras num
intervalo `[min, max]`. Ele cria uma **casa** para cada valor possível, o que dá
`r = max - min + 1` casas ao todo.

O método tem duas passadas. Na primeira, cada registro entra **no fim da fila** da casa da sua
chave, que é a casa de índice `chave - min`. Na segunda, você passa pelas casas em ordem e tira
os registros de cada fila, na ordem em que entraram. A primeira passada custa O(n), porque olha
cada registro uma vez. A segunda passa pelas `r` casas e pelos `n` registros. Então o total é
**O(n + r)**. Se `r` for pequeno perto de `n`, o custo é linear. Com notas de 0 a 10, `r` é 11,
seja qual for o tamanho da turma.

O pigeonhole é parecido com o **counting sort** do assunto 0120. O counting só **conta** quantas
chaves há de cada valor e calcula a posição final de cada uma. Ele nem precisa guardar os
registros em casas. Já o pigeonhole **guarda os registros**, e cada casa é uma fila. É essa fila
que torna o pigeonhole estável, como você vê a seguir.

Uma ordenação é **estável** quando registros com chaves iguais saem na mesma ordem em que
entraram, um em relação ao outro (ZIVIANI, 2010). Exemplo: Ana e Elisa tiraram 7, e Ana vinha
antes na lista. Numa ordenação estável, Ana continua antes de Elisa. O pigeonhole é estável
porque cada casa é uma fila: quem entra primeiro sai primeiro. A tabela separa os métodos
clássicos:

| Estáveis | Não estáveis |
| --- | --- |
| bubble, inserção, merge sort, counting, radix (LSD), bucket (com filas), pigeonhole | seleção, shell sort, quick sort, heapsort |

Dois métodos da coluna da esquerda dependem de um detalhe de código. O merge sort é estável se,
no empate, pegar primeiro o elemento da metade esquerda. A inserção é estável se deslocar só
quem é **estritamente** maior que o elemento que está sendo inserido. Os da coluna da direita
perdem a estabilidade porque trocam elementos distantes. A seleção, por exemplo, troca o menor
com o primeiro da parte não ordenada. Essa troca pode jogar um registro para depois de outro de
chave igual (ZIVIANI, 2010).

A **chave composta** junta vários campos em ordem de prioridade, como "nota e, no empate, nome".
O primeiro jeito de ordenar por ela é um **comparador composto**: uma função que compara o campo
principal e, só quando ele empata, compara o secundário. É assim que se usa o `qsort` da
biblioteca padrão. Ele recebe o comparador por ponteiro para função e não garante estabilidade.
Por isso o desempate tem de estar escrito no comparador (CPPREFERENCE, s.d.).

O segundo jeito usa várias passadas de um método estável, **da chave menos importante para a
mais importante**. Para "nota e, no empate, nome", ordene primeiro pelo nome. Depois ordene pela
nota, com um método estável. A última passada decide a ordem principal. Como ela é estável, quem
empata na nota mantém a ordem que a passada anterior deixou, que é a do nome. O radix LSD usa o
mesmo raciocínio: ordena dígito a dígito, começando pelo menos significativo (CORMEN et al.,
2024).

O pigeonhole tem um limite: a memória cresce com `r`, não com `n`. Ordenar por CPF, que tem 11
dígitos, pediria 100 bilhões de casas, mesmo para poucos registros. Para chaves grandes, use o
radix do assunto 0121, que quebra a chave em dígitos e usa poucas casas por passada.

> [!WARNING]
> Nas passadas em sequência, a ordem é **da menos importante para a mais importante**. Para "por
> cidade e, dentro dela, por nota", ordene pela nota e por último pela cidade. E a última
> passada **tem** que ser estável.

{{exemplo}}

Uma professora ordena a turma pela nota do simulado (0 a 10), e quem empata fica na ordem da
chamada. A chamada já está em ordem de nome. Então uma passada estável pela nota já dá a ordem
da chave composta (nota, nome):

{{ideia}}

No `pombal.c`, a casa é uma fila de índices guardada em três vetores (`primeiro`, `ultimo` e
`prox`), sem `malloc` por aluno. As duas passadas:

```c
    for (int i = 0; i < n; i++) { // 1. cada aluno entra no fim da fila da sua casa
        int c = v[i].nota - min;
        prox[i] = -1;
        if (primeiro[c] == -1) {
            primeiro[c] = i;
        } else {
            prox[ultimo[c]] = i;
        }
        ultimo[c] = i;
    }
    int k = 0;
    for (int c = 0; c < casas; c++) { // 2. esvazia as casas em ordem
        for (int i = primeiro[c]; i != -1; i = prox[i]) {
            saida[k++] = v[i];
        }
    }
```

O programa compara o pigeonhole com a seleção:

```c
#include <stdio.h>
#include "pombal.h"

int main(void) {
    Aluno chamada[] = { // em ordem alfabética, como na lista de chamada
        {"Ana", 7, 1},   {"Bruno", 5, 2}, {"Carla", 9, 1}, {"Diego", 5, 1},
        {"Elisa", 7, 2}, {"Fabio", 3, 2}, {"Gabi", 9, 2},  {"Hugo", 5, 1},
    };
    int n = 8;
    Aluno a[8], b[8];
    for (int i = 0; i < n; i++) {
        a[i] = chamada[i];
        b[i] = chamada[i];
    }
    if (pb_pigeonhole(a, n, 0, 10) != 0) { // notas de 0 a 10: 11 casas
        return 1;
    }
    printf("Pigeonhole: ");
    pb_mostra(a, n);
    pb_selecao(b, n);
    printf("Seleção:    ");
    pb_mostra(b, n);
    return 0;
}
// Saída:
// Pigeonhole: Fabio(3) Bruno(5) Diego(5) Hugo(5) Ana(7) Elisa(7) Carla(9) Gabi(9)
// Seleção:    Fabio(3) Bruno(5) Diego(5) Hugo(5) Elisa(7) Ana(7) Gabi(9) Carla(9)
```

Na seleção, a Elisa passou na frente da Ana. Na primeira volta, o Fabio trocou de lugar com a
Ana, que foi parar depois da Elisa. O fluxograma mostra as duas passadas, sem comparação entre
alunos:

{{fluxograma}}

{{confira}}

1. Você ordena 5000 registros com chaves inteiras de 100 a 199 pelo pigeonhole. Quantas casas são criadas, em que casa entra a chave 137 e qual o custo?

<details><summary>Resposta</summary>

São 100 casas (`199 - 100 + 1`), a chave 137 entra na casa de índice 37 e o custo é O(n + r), ou seja, O(5000 + 100).

</details>

2. Para ordenar pessoas por sobrenome e, no empate, por nome, usando duas passadas estáveis, qual campo se ordena primeiro?

<details><summary>Resposta</summary>

Primeiro o nome, depois o sobrenome. A última passada decide a ordem principal, e como ela é estável, quem empata no sobrenome mantém a ordem do nome.

</details>

3. A ordenação por seleção, rodando em `[3a, 3b, 1]`, mantém a ordem dos dois 3?

<details><summary>Resposta</summary>

Não. Na primeira volta, o menor (1) troca com o primeiro elemento (`3a`) e o vetor fica `[1, 3b, 3a]`. A troca entre posições distantes pôs o `3a` depois do `3b`.

</details>
