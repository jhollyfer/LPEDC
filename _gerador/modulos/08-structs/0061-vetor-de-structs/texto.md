## 0061 · Vetor de structs

Uma struct guarda um time. Um campeonato tem vinte. Declarar `Time t1, t2,
t3...` traz de volta o problema das variáveis soltas. Você não consegue passar pelos times com
um laço, nem achar o líder sem escrever vinte comparações. A solução é juntar o vetor e a struct,
que você já conhece.

Olhe a tabela do campeonato no jornal. Cada linha é um time, e todas as linhas têm as mesmas
colunas: nome, vitórias, empates, derrotas. Uma linha é uma struct. A tabela inteira é um
**vetor de structs**, quer dizer, um vetor em que cada posição guarda uma struct completa.
`Time tabela[4];` declara quatro `Time` seguidos na memória. Os bytes de cada struct ficam dentro
do próprio vetor, um time logo depois do outro (BACKES, 2013, cap. 8).

Para chegar a um dado, você escolhe primeiro a linha e depois a coluna: `tabela[2].nome`. O
índice vem **antes** do ponto, e o motivo está nos tipos. `tabela` é um vetor. `tabela[2]` é um
`Time`. E um `Time` tem o campo `nome`. Já `tabela.nome[2]` não faz sentido, porque o vetor não
tem campos, só posições (BACKES, 2013, cap. 8). Leia da esquerda para a direita: cada operador
entrega o tipo que o próximo espera.

A inicialização junta as duas formas que você já viu: as chaves do vetor por fora e as chaves de
cada struct por dentro (DEITEL; DEITEL, 2011, cap. 10):

```c
Time tabela[] = {
    {"Bahia", 8, 5, 3},
    {"Flamengo", 9, 6, 1},
};
```

Os colchetes ficaram vazios. Quando você não diz o tamanho, o compilador conta os elementos da
lista. Para o programa saber quantos são, use a conta `sizeof tabela / sizeof tabela[0]`, que é
o tamanho total do vetor dividido pelo tamanho de um time. Com dois times de 32 bytes, dá 64 / 32
= 2 (DEITEL; DEITEL, 2011, cap. 10). Essa conta só funciona no mesmo bloco em que o vetor foi
declarado. Dentro de uma função que recebeu o vetor, ele já virou ponteiro, e o `sizeof` mede o
ponteiro.

Uma posição do vetor é uma struct inteira. Por isso `tabela[i] = tabela[j]` copia o time todo de
uma vez: nome, vitórias, empates e derrotas. É disso que você precisa na hora de ordenar a
tabela. Para trocar dois times de lugar, troque as structs com uma variável auxiliar do tipo
`Time`, e não campo a campo (BACKES, 2013, cap. 8). Se trocar só o nome, o Bahia fica com os
pontos do Flamengo.

Quando você procura um elemento, como o time com mais pontos, guarde o **índice** dele, não uma
cópia. O índice diz em que posição o líder está. Com ele você mexe no time que está no vetor:
`tabela[lider].vitorias++` muda a tabela. Uma cópia (`Time melhor = tabela[i];`) é outro time,
separado do vetor. Aumentar `melhor.vitorias` não muda nada na tabela.

Para passar por todos os times, use o mesmo laço de qualquer vetor: um `for` de 0 até `n - 1`. Em
cada volta você lê os campos de `tabela[i]`. A diferença é que cada elemento traz vários dados
juntos, e o laço pode calcular algo com eles, como os pontos (3 por vitória, 1 por empate).

> [!WARNING]
> O C não confere limites: `tabela[4]` num vetor de 4 times (índices 0 a 3)
> lê lixo ou derruba o programa, como num vetor de `int`. E ao ordenar,
> troque o time **inteiro** (`tabela[i] = tabela[j]`): trocar só o nome
> embaralha nomes e pontos.

{{exemplo}}

A tabela do campeonato tem quatro times. O programa calcula os pontos de cada um (3 por vitória,
1 por empate) e guarda o **índice** do melhor até agora. O Palmeiras, no índice 2, termina na
frente:

{{ideia}}

```c
#include <stdio.h>

typedef struct {
    char nome[20];
    int vitorias;
    int empates;
    int derrotas;
} Time;

int pontos(Time t) {
    return 3 * t.vitorias + t.empates;
}

int main(void) {
    Time tabela[] = {
        {"Bahia", 8, 5, 3},
        {"Flamengo", 9, 6, 1},
        {"Palmeiras", 10, 4, 2},
        {"Vasco", 7, 7, 2},
    };
    int n = sizeof tabela / sizeof tabela[0]; // 4 times

    int lider = 0; // índice do melhor até agora
    for (int i = 0; i < n; i++) {
        printf("%d. %-10s %2d pts\n", i, tabela[i].nome, pontos(tabela[i]));
        if (pontos(tabela[i]) > pontos(tabela[lider])) {
            lider = i;
        }
    }
    printf("Líder: %s, com %d pontos\n", tabela[lider].nome, pontos(tabela[lider]));
    printf("A tabela ocupa %zu bytes (%d x %zu)\n", sizeof tabela, n, sizeof(Time));
    return 0;
}
// Saída:
// 0. Bahia      29 pts
// 1. Flamengo   33 pts
// 2. Palmeiras  34 pts
// 3. Vasco      28 pts
// Líder: Palmeiras, com 34 pontos
// A tabela ocupa 128 bytes (4 x 32)
```

É o padrão "maior até agora" do módulo 03. A diferença é que o valor comparado é calculado a
partir dos campos de cada struct:

{{fluxograma}}

{{confira}}

1. Um `Time` ocupa 32 bytes e `Time tabela[3];` está no mesmo bloco da conta `sizeof tabela / sizeof tabela[0]`. Quanto dá?

<details><summary>Resposta</summary>

Dá 3, porque 96 bytes divididos por 32 bytes são 3 times. Essa conta mede o número de elementos do vetor.

</details>

2. O que faz `tabela[0] = tabela[2];`?

<details><summary>Resposta</summary>

Copia o time inteiro (nome e números) da posição 2 para a posição 0, e o time que estava na posição 0 se perde. Para trocar os dois de lugar, guarde um deles antes numa variável auxiliar `Time`.

</details>

3. Dentro de `void f(Time t[])`, a conta `sizeof t / sizeof t[0]` conta os times?

<details><summary>Resposta</summary>

Não. Dentro da função, `t` é um ponteiro de 8 bytes num PC de 64 bits, e a conta dá `8 / 32`, que é 0. Passe o número de elementos como parâmetro.

</details>
