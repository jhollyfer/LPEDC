## 0056 · Matriz dinâmica

Uma rede de lojas quer a planilha de vendas: uma linha por loja, uma coluna por semana. Este mês
são 3 lojas e 4 semanas. No mês que vem abre a quarta loja, e o relatório do trimestre tem 13
semanas. Uma matriz fixa como `int
vendas[3][4]` (assunto 0039) não serve, porque você só sabe as dimensões com o programa rodando.
Você precisa de uma matriz pedida ao heap.

O problema é que o `malloc` só entrega blocos de **uma dimensão**: uma fila de bytes, sem linhas
nem colunas. Por isso você monta a matriz dinâmica a partir de vetores. Há dois jeitos clássicos
de fazer isso (CELES; RANGEL, 2002).

O primeiro jeito é o **bloco único**. Você aloca `linhas * colunas` elementos de uma vez, numa
fila só. Depois calcula a posição de cada célula: o elemento da linha `i` e coluna `j` fica em
`v[i * colunas + j]`. É a mesma conta que o compilador faz por você numa matriz fixa, que também
fica guardada linha após linha. A vantagem é ser simples: um `malloc`, um `free` e todos os
elementos juntos na memória. A desvantagem está na escrita: `v[i][j]` não funciona, porque `v` é
um vetor simples (BACKES, 2013, cap. 11).

O segundo jeito é o **vetor de ponteiros**. Você monta em dois passos. Primeiro aloca um vetor
com `linhas` ponteiros e guarda o endereço dele num `int **m`. Depois faz um `malloc` por linha,
cada um com `colunas` inteiros, e guarda o endereço em `m[i]`. Agora `m[i][j]` funciona: `m[i]` é
o endereço da linha `i`, e o `[j]` anda dentro dela. São os dois saltos do assunto 0049. Pense
num fichário: a primeira folha é um índice que diz em que página começa cada loja, e cada página
é uma linha. Como cada linha é pedida em separado, as linhas podem ter **tamanhos diferentes**.
No triângulo de Pascal, por exemplo, a linha `i` tem `i + 1` elementos (FEOFILOFF, 2009, ap. F).

Na hora de pedir, é fácil errar o `sizeof`. A regra é: **o que você aloca tem um `*` a menos que
o ponteiro que recebe**. `int **m` recebe um vetor de `int *`, então o primeiro pedido usa o
tamanho de um `int *`. `m[i]`, que é um `int *`, recebe um vetor de `int`. Se você escrever
`sizeof *m` e `sizeof *m[i]`, o compilador faz essa conta por você (BACKES, 2013, cap. 11).

Liberar também tem ordem: **primeiro cada linha, depois o vetor de ponteiros**. Se você fizer
`free(m)` antes, perde os endereços das linhas, e elas ficam presas no heap. O mesmo cuidado vale
na criação. Se o `malloc` da terceira linha falhar, as duas primeiras já foram alocadas. A função
precisa liberar essas duas antes de devolver `NULL` (CELES; RANGEL, 2002).

O C99 tem um atalho, o **VLA** (*variable-length array*, vetor de tamanho variável):
`int vendas[lojas][semanas];`, com as dimensões vindas de variáveis. Ele mora na **pilha**, que é
pequena e não avisa quando estoura (BACKES, 2013). O assunto 0172 mostra quando usar o VLA.

Os dois jeitos têm custos diferentes. Com `int **`, cada `m[i][j]` faz **dois** acessos à
memória: um para pegar o ponteiro `m[i]` e outro para pegar o inteiro. No bloco único, ou numa
matriz fixa, é um acesso só (CELES; RANGEL, 2002). Em troca, o vetor de ponteiros deixa você
escrever `m[i][j]` e ter linhas de tamanhos diferentes.

> [!WARNING]
> `int **m = malloc(linhas * sizeof(int));` é bug: num PC de 64 bits, `int`
> tem 4 bytes e `int *` tem 8. Você aloca metade do necessário e as últimas
> linhas são gravadas fora do bloco. Escreva `sizeof *m`.

{{exemplo}}

A planilha de vendas tem 3 lojas e 4 semanas, com valores em R$ mil. Ela vira um vetor de 3
ponteiros. Cada ponteiro guarda o endereço de uma linha de 4 inteiros, que pode estar em qualquer
lugar do heap:

{{ideia}}

```c
#include <stdio.h>
#include <stdlib.h>

void liberar_matriz(int **m, int linhas) {
    if (m == NULL) {
        return;
    }
    for (int i = 0; i < linhas; i++) {
        free(m[i]); // primeiro cada linha...
    }
    free(m);        // ...depois o vetor de ponteiros
}

int **criar_matriz(int linhas, int colunas) {
    int **m = malloc(linhas * sizeof *m); // vetor de int *: uma por linha
    if (m == NULL) {
        return NULL;
    }
    for (int i = 0; i < linhas; i++) {
        m[i] = malloc(colunas * sizeof *m[i]); // cada linha: colunas ints
        if (m[i] == NULL) {
            liberar_matriz(m, i); // desfaz as linhas que já deram certo
            return NULL;
        }
    }
    return m;
}

int main(void) {
    int lojas = 3;
    int semanas = 4;
    int vendas[3][4] = {{12, 15, 11, 18}, {9, 10, 14, 13}, {20, 17, 19, 22}}; // R$ mil

    int **m = criar_matriz(lojas, semanas);
    if (m == NULL) {
        printf("Sem memória\n");
        return 1;
    }
    for (int i = 0; i < lojas; i++) {
        for (int j = 0; j < semanas; j++) {
            m[i][j] = vendas[i][j]; // a notação de sempre
        }
    }

    for (int i = 0; i < lojas; i++) {
        int total = 0;
        for (int j = 0; j < semanas; j++) {
            total += m[i][j];
        }
        printf("Loja %d: R$ %d mil\n", i + 1, total);
    }

    liberar_matriz(m, lojas);
    return 0;
}
// Saída:
// Loja 1: R$ 56 mil
// Loja 2: R$ 46 mil
// Loja 3: R$ 78 mil
```

A criação é um laço com uma saída de erro. Se o `malloc` de uma linha falhar, o caminho de erro
libera as linhas que já existem:

{{fluxograma}}

{{confira}}

1. Matriz de 2 linhas e 3 colunas em bloco único. Em que posição do vetor fica a linha 1, coluna 2?

<details><summary>Resposta</summary>

Na posição 5, pois `i * colunas + j` vale `1 * 3 + 2`. É o último dos 6 elementos.

</details>

2. Uma matriz `int **m` de 4 linhas e 5 colunas, pelo vetor de ponteiros. Quantos `malloc` e quantos `free` são feitos?

<details><summary>Resposta</summary>

Cinco de cada: um para o vetor de 4 ponteiros e um por linha. O `free` vai primeiro em cada linha e por último no vetor de ponteiros.

</details>

3. Por que `free(m)` antes de liberar cada `m[i]` é um erro?

<details><summary>Resposta</summary>

Depois do `free(m)`, os endereços das linhas se perdem, e os 4 blocos das linhas ficam no heap sem ninguém para liberá-los. Além disso, ler `m[i]` depois do `free(m)` é uso depois do free.

</details>
