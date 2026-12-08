## 0116 · Análise amortizada

Mudar de apartamento custa um dia inteiro carregando **todos** os móveis. Mas mudança é rara.
Ninguém mede o custo de morar num lugar pela pior semana do ano. Com as operações de uma
estrutura de dados, a conta é a mesma.

O caso clássico é o vetor que cresce, do assunto 0075. Inserir no fim custa uma escrita, até o
vetor encher. Quando ele enche, você precisa alocar um vetor maior e **copiar tudo** para ele.
Uma inserção sozinha, no pior caso, custa O(n). Uma conta pessimista diria então que `n`
inserções custam O(n²). Essa conta está errada, porque as inserções caras não vêm em sequência.
Depois de uma cópia grande, vêm muitas inserções baratas até o vetor encher de novo (ROVAI,
2018).

A **análise amortizada** mede o custo de uma **sequência** de operações no pior caso e divide
pelo número de operações. O resultado é o **custo amortizado** de cada operação. Ele é uma
garantia sobre o total, e não depende de sorte (CORMEN et al., 2024, cap. 16). O Cormen ensina
três maneiras de fazer essa conta. Para o vetor que dobra, as três chegam ao mesmo número.

O **método agregado** soma tudo de uma vez. Comece com capacidade 1 e dobre sempre que o vetor
encher. As `n` inserções fazem `n` escritas. As cópias acontecem quando a capacidade passa de 1
para 2, de 2 para 4, de 4 para 8, e copiam `1 + 2 + 4 + ...` elementos. Essa soma de potências
de 2 fica abaixo de `2n`, porque cada termo é maior que todos os anteriores juntos. Somando
escritas e cópias, o total é menor que `3n`. Dividindo por `n`, cada inserção custa **O(1)
amortizado** (CORMEN et al., 2024, cap. 16).

O **método contábil**, também chamado de método do banqueiro, troca a soma por um cofrinho. Cada
inserção paga **3 moedas**: 1 pela própria escrita e 2 que vão para o cofrinho. Veja o que
acontece quando a capacidade `c` enche e vira `2c`. Os `c/2` elementos que entraram depois da
última cópia guardaram 2 moedas cada, `c` moedas no total. Isso paga exatamente as `c` cópias.
Se o cofrinho nunca fica negativo, nenhuma operação ficou sem pagamento, e o custo amortizado é
3 (SZWARCFITER; MARKENZON, 2010).

O **método do potencial** transforma o cofrinho numa fórmula. Em vez de contar moedas, você
define uma função Φ do estado da estrutura, o **potencial**, que mede a "energia guardada". Para
o vetor, Φ = 2 · n - capacidade, em que `n` é o número de elementos guardados. O custo
amortizado de uma operação é o custo real mais a variação do potencial: real + Φ(depois) -
Φ(antes). Uma inserção barata aumenta Φ em 2. Uma cópia grande gasta o potencial acumulado
(CORMEN et al., 2024, cap. 16).

Há duas confusões comuns aqui. A primeira é confundir amortizado com **caso médio**. O caso
médio supõe que as entradas são sorteadas e calcula uma média sobre elas. O amortizado não
sorteia nada: ele vale para a **pior** sequência possível. A segunda é achar que o amortizado
promete que cada operação é rápida. Ele promete o total. Um sistema que não pode travar nem por
um instante, como o controle de um freio, precisa de outra solução (SZWARCFITER; MARKENZON,
2010).

A técnica serve para outras estruturas. A primeira é o **contador binário** que soma 1 a cada
passo. Uma soma pode trocar muitos bits: de 0111 para 1000 trocam 4. Mas `n` somas a partir do
zero trocam menos de `2n` bits no total. Então o custo amortizado é menos de 2 trocas por soma
(exemplo A231). A segunda é a pilha com a operação `multipop(k)`, que tira `k` itens de uma vez.
Um `multipop` pode ser caro, mas cada item só sai uma vez, depois de ter entrado uma vez
(exemplo A232) (CORMEN et al., 2024, cap. 16).

No C, o vetor que cresce usa `realloc` (assunto 0055). Às vezes o `realloc` consegue esticar o
bloco no lugar e nem copia. A análise conta o pior caso, que é copiar tudo. O preço que sobra é
memória: logo depois de dobrar, metade do vetor está vazia (CORTÉS, 2015). Use o `realloc` do
jeito seguro: guarde o resultado num ponteiro separado e confira `NULL` antes de trocar.

> [!WARNING]
> Crescer por **tamanho fixo** acaba com o O(1) amortizado. Com `nova = cap + 10`, as cópias são
> 10, 20, 30... Isso dá quase **500 milhões** de cópias para 100.000 inserções, contra 131.071
> dobrando. Qualquer fator maior que 1 (1,5 ou 2) dá O(1) amortizado. Somar uma constante não
> dá.

{{exemplo}}

O app do banco guarda o histórico de Pix num vetor de 1 posição que dobra ao encher. Chegam 16
Pix. As inserções 2, 3, 5 e 9 são as mudanças, em vermelho. O cofrinho cai nelas e depois se
recupera:

{{ideia}}

O `insere` devolve o custo real. O vetor cresce com `malloc`, cópia e `free` feitos à mão, para
o programa contar cada cópia:

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *dados;
    int n;   // quantos tem
    int cap; // quantos cabem
} Vetor;

// insere no fim e devolve o custo: 1 escrita + as cópias, se precisou crescer
int insere(Vetor *v, int valor) {
    int custo = 1;
    if (v->n == v->cap) {
        int nova = v->cap * 2;                       // dobra
        int *maior = malloc(nova * sizeof *maior);
        if (maior == NULL) {
            exit(1);
        }
        for (int i = 0; i < v->n; i++) {
            maior[i] = v->dados[i];                  // a mudança: copia tudo
            custo++;
        }
        free(v->dados);
        v->dados = maior;
        v->cap = nova;
    }
    v->dados[v->n++] = valor;
    return custo;
}

int main(void) {
    Vetor v = {malloc(sizeof(int)), 0, 1};
    if (v.dados == NULL) {
        return 1;
    }
    int total = 0, cofrinho = 0;
    printf("Pix  custo  cofrinho\n");
    for (int i = 1; i <= 16; i++) {
        int custo = insere(&v, 100 * i);             // valor do Pix, tanto faz
        total += custo;
        cofrinho += 3 - custo;                       // cada inserção paga 3
        printf("%3d  %5d  %8d\n", i, custo, cofrinho);
    }
    printf("total: %d para 16 inserções (%.2f por inserção)\n", total, total / 16.0);
    free(v.dados);
    return 0;
}
// Saída:
// Pix  custo  cofrinho
//   1      1         2
//   2      2         3
//   3      3         3
//   4      1         5
//   5      5         3
//   6      1         5
//   7      1         7
//   8      1         9
//   9      9         3
//  10      1         5
//  11      1         7
//  12      1         9
//  13      1        11
//  14      1        13
//  15      1        15
//  16      1        17
// total: 31 para 16 inserções (1.94 por inserção)
```

As cópias somam `1 + 2 + 4 + 8 = 15`. Com as 16 escritas, o total é 31, menos de `2 · 16`. O
fluxograma segue a 9ª inserção, a mais cara. Nela o vetor tem 8 de 8 posições ocupadas, e o
caminho passa pela mudança inteira:

{{fluxograma}}

{{confira}}

1. Um vetor começa com capacidade 1 e dobra ao encher. Para 20 inserções, quantas cópias de elemento acontecem, e o total passa de `3n`?

<details><summary>Resposta</summary>

Acontecem 31 cópias (1 + 2 + 4 + 8 + 16, nas inserções 2, 3, 5, 9 e 17). Com as 20 escritas o total é 51, abaixo de `3 · 20 = 60`.

</details>

2. Um contador binário de 3 bits parte de 000 e soma 1 sete vezes. Quantos bits trocam no total?

<details><summary>Resposta</summary>

Trocam 11: o bit 0 troca 7 vezes, o bit 1 troca 3 e o bit 2 troca 1. É menos que `2 · 7 = 14`.

</details>

3. Alguém diz: "a inserção é O(1) amortizado, então cada inserção leva tempo constante". Está certo?

<details><summary>Resposta</summary>

Não. A inserção que enche o vetor copia tudo e custa O(n). O O(1) amortizado vale para o total, na pior sequência.

</details>
