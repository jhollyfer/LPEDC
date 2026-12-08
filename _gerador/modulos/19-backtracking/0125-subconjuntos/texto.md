## 0125 · Subconjuntos

Muitos problemas se resolvem testando todas as possibilidades: todas as combinações de
itens que cabem num orçamento, todas as escalas de plantão, todas as jogadas. Para isso,
você precisa de um jeito de gerar cada possibilidade uma vez, sem esquecer nenhuma e sem
repetir. O caso mais simples é escolher quais itens de uma lista entram.

Pense num copo de açaí com três complementos à escolha: granola, banana e paçoca. Para
cada complemento a resposta é sim ou não, e uma resposta não depende da outra. São dois
jeitos para a granola, vezes dois para a banana, vezes dois para a paçoca: 2 × 2 × 2 = 8
copos. Cada copo é um **subconjunto** do conjunto {granola, banana, paçoca}, quer dizer,
um grupo formado por alguns dos itens, em que a ordem não importa. Com `n` itens há
**2ⁿ** subconjuntos. Essa conta inclui o vazio (o copo puro) e o conjunto inteiro (o
copo com tudo). A coleção de todos os subconjuntos se chama **conjunto das partes**
(FEOFILOFF, 2009).

Gerar todos os casos de um problema, um por um, se chama **enumerar** (FEOFILOFF, 2009).
Para enxergar a enumeração, desenhe uma **árvore de decisões**. Cada nível da árvore
decide um item. De cada nó saem dois ramos: um deixa o item de fora, o outro põe o item
dentro. Depois de `n` níveis, todas as decisões foram tomadas. Cada caminho da raiz até
uma folha é uma sequência completa de decisões. Por isso as folhas são exatamente os 2ⁿ
subconjuntos (ZIVIANI, 2010, cap. 2).

A recursão do assunto 0032 passa por essa árvore inteira. A função `gera(i, k)` cuida do
item `i` e abre os dois ramos. Primeiro, ela chama `gera(i + 1, ...)` sem o item.
Depois, põe o item na cesta e chama de novo, agora com o item dentro. Quando `i` chega a
`n`, todas as decisões foram tomadas, e a função mostra o subconjunto.

Os itens escolhidos ficam num vetor `cesta`, e `k` conta quantas posições dele estão
ocupadas. Como `k` é **parâmetro**, cada chamada recebe a sua própria cópia. Quando uma
chamada termina, a anterior continua com o `k` dela. Por isso a escolha feita lá embaixo
se desfaz sozinha, sem você escrever nada (KERNIGHAN; RITCHIE, 1989).

Há um segundo jeito, sem recursão, que usa os bits de um número inteiro (assunto 0065).
Um número de `n` bits tem exatamente 2ⁿ valores, de 0 a 2ⁿ - 1. Cada bit vale 0 ou 1, do
mesmo jeito que cada item está fora ou dentro. Então conte `m` de 0 a 2ⁿ - 1 e leia o
bit `i` de `m` como "o item `i` entra". Por exemplo, o 5 em binário é `101`. Os bits 0 e
2 estão ligados, então os itens 0 e 2 estão dentro: granola e paçoca (KNUTH, 2011). Para
testar o bit, use `1 << i`, que é um 1 deslocado `i` casas para a esquerda:

```c
for (int m = 0; m < (1 << N); m++)      // 1 << 3 vale 8
    for (int i = 0; i < N; i++)
        if (m & (1 << i)) { /* o item i está no subconjunto m */ }
```

Escreva o teste como `if (m & (1 << i))`, sem comparar com nada. Se você escrever
`m & 1 << i == 1`, o C calcula o `==` antes do `&`, e a conta sai outra.

O custo de enumerar tudo sai da árvore. Ela tem 2ⁿ folhas e 2ⁿ⁺¹ - 1 nós ao todo. A
versão recursiva faz uma chamada por nó, então são 2ⁿ⁺¹ - 1 chamadas: 15 para três
itens. Mostrar cada subconjunto custa até `n` passos, e por isso o total é
**O(n · 2ⁿ)**. O número de subconjuntos dobra a cada item novo. Com 20 itens já passa de
um milhão, e por isso o método só serve para `n` pequeno (FEOFILOFF, 2009). A memória é
bem menor. A pilha guarda só os quadros de um caminho da raiz até a folha. São no máximo
`n + 1` quadros ao mesmo tempo, 4 para três itens.

> [!WARNING]
> Com o bit ligado, `m & (1 << i)` não dá 1: dá o próprio `1 << i`. Se você comparar com
> `== 1`, só o item 0 é reconhecido. Com `int`, `1 << i` vale até `i = 30`. Acima disso,
> use `1ULL << i`.

{{exemplo}}

Na fila do açaí há três complementos: granola (R$ 2), banana (R$ 3) e paçoca
(R$ 4). São 8 copos possíveis, as 8 folhas da árvore, na ordem em que o
programa os mostra:

{{ideia}}

```c
#include <stdio.h>

#define N 3

const char *nomes[N] = {"granola", "banana", "paçoca"};
const int precos[N] = {2, 3, 4}; // reais

int cesta[N];       // índices dos itens escolhidos até agora
int chamadas = 0;

// decide o item i; os k primeiros lugares da cesta já estão ocupados
void gera(int i, int k) {
    chamadas++;
    if (i == N) {                       // decidiu todos: mostra a cesta
        int total = 0;
        printf("{");
        for (int j = 0; j < k; j++) {
            printf(j == 0 ? "%s" : ", %s", nomes[cesta[j]]);
            total += precos[cesta[j]];
        }
        printf("} R$ %d\n", total);
        return;
    }
    gera(i + 1, k);                     // caminho 1: sem o item i
    cesta[k] = i;                       // caminho 2: com o item i
    gera(i + 1, k + 1);
}

int main(void) {
    gera(0, 0);
    printf("%d chamadas\n", chamadas);
    return 0;
}
// Saída:
// {} R$ 0
// {paçoca} R$ 4
// {banana} R$ 3
// {banana, paçoca} R$ 7
// {granola} R$ 2
// {granola, paçoca} R$ 6
// {granola, banana} R$ 5
// {granola, banana, paçoca} R$ 9
// 15 chamadas
```

A árvore tem 1 + 2 + 4 + 8 = 15 nós, um por chamada, e a pilha nunca passa de 4 quadros.
O fluxograma não tem laço, porque quem repete é a recursão:

{{fluxograma}}

{{confira}}

1. Uma pizzaria oferece 5 coberturas, e cada uma entra ou não. Quantas pizzas diferentes existem, e quantas chamadas a versão recursiva faz?

<details><summary>Resposta</summary>

Existem 32 pizzas, que é 2⁵, contando a sem cobertura. A árvore tem 2⁶ - 1 = 63 nós, e a recursão faz uma chamada por nó, então são 63 chamadas.

</details>

2. Com os itens 0 a 3 sendo A, B, C e D, que subconjunto o contador `m = 13` representa?

<details><summary>Resposta</summary>

É {A, C, D}. O 13 em binário é `1101`: os bits 0, 2 e 3 estão ligados, e o bit 1 não.

</details>

3. Um programa tenta enumerar os subconjuntos de 40 itens com `for (int m = 0; m < (1 << 40); m++)`. O que está errado, e a correção resolve o problema?

<details><summary>Resposta</summary>

Um `int` de 32 bits não comporta `1 << 40`, e o resultado é indefinido. Use `1ULL << 40`. Mesmo assim, são mais de um trilhão de subconjuntos, e o método não serve para esse `n`.

</details>
