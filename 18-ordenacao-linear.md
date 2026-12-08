<!-- Gerado por _gerador. Para mudar este arquivo, edite _gerador/modulos/18-ordenacao-linear/ e rode: cd _gerador && npm run gerar -->

# Módulo 18 · Ordenação além da comparação e seleção

> [!IMPORTANT]
> **Mundo 4 · Buscar e ordenar · Rota do jogo: etapa 16 de 29**
>
> **Missão:** ordenar sem comparar: counting, radix e bucket sort.
>
> **Vem de:** [Módulo 13 · Busca e ordenação](13-busca-e-ordenacao.md). **Segue para:** [Módulo 14 · Árvores](14-arvores.md).
>
> **Checkpoints desta fase:**
> - [ ] Ler os assuntos 0119 a 0124 e refazer os exemplos
> - [ ] Resolver os 4 exercícios de cada assunto, escrevendo o código sozinho
> - [ ] Fechar a lista prática (P1801 a P1830)
> - [ ] Enfrentar os desafios do módulo
> - [ ] Chefão: resolver as questões de prova do módulo sem consultar

Quem só compara faz uns n log₂ n comparações no pior caso (módulo 17). Este módulo passa desse
limite usando o que se sabe sobre os **dados**. O counting sort, o radix sort e o bucket sort
são lineares, mas gastam memória e supõem algo sobre as chaves. O módulo também traz o **shell
sort** e o **quickselect**. Ele depende do módulo 13 (insertion sort e separação do quick sort).

## O que você vai aprender

- **shell sort**: insertion sort com saltos e a sequência de Knuth
- **counting sort**: contar, acumular e distribuir, e a **estabilidade**
- **radix sort**: dígito a dígito (LSD), em base 10 e em base 256
- **bucket sort**: baldes com listas encadeadas, O(n) médio e O(n²) no pior caso
- **quickselect**: o k-ésimo menor em O(n) médio, com pivô sorteado
- ordenar por **duas chaves** e medir 1 milhão de registros contra o `qsort`

## Antes de começar

Revise o insertion sort (0093), a separação do quick sort (0095), listas encadeadas (0076 a
0078), filas (0085), operadores de bits (0065), `malloc` e `calloc` e o `qsort` (0096).

Nos diagramas, as cores têm sempre o mesmo sentido. **Roxo** marca o pivô ou a posição da vez.
**Amarelo** marca o que você deve acompanhar. **Verde** marca o que já está no lugar. **Cinza**
marca o que foi descartado.

O último assunto usa o TAD `pix.h`/`pix.c`, compilado junto com o exemplo. Os tempos medidos com
`clock()` variam de máquina para máquina. Por isso compare as proporções, não os valores.

| # | Assunto |
| --- | --- |
| [0119](#0119--shell-sort) | Shell sort |
| [0120](#0120--counting-sort) | Counting sort |
| [0121](#0121--radix-sort) | Radix sort |
| [0122](#0122--bucket-sort) | Bucket sort |
| [0123](#0123--quickselect) | Quickselect |
| [0124](#0124--juntando-tudo) | Juntando tudo |

---

> [!NOTE]
> Cada assunto tem estas partes: **Conceito** (a explicação), **Exemplo** (um programa que compila sozinho: rode e compare com a saída no fim do código), **Confira** (perguntas para aplicar a ideia num caso novo, com a resposta escondida) e **Exercícios** (cada um é um arquivo em `material/` com o esqueleto e o espaço para a resposta; resoluções em `_respostas/18-ordenacao-linear/`).

## 0119 · Shell sort

### Conceito

O insertion sort do assunto 0093 tem um ponto fraco: cada elemento anda **uma casa por
movimento**. Um elemento pequeno que está no fim do vetor precisa de um movimento para cada casa
até chegar à frente. Num vetor invertido, a conta chega a n²/2 movimentos. Pense no motorista de
uma van que recebe 10 pacotes fora da ordem da rota. Se o pacote que deve sair primeiro está na
quinta posição, ele precisa de quatro movimentos para chegar ao lugar.

Em 1959, Donald Shell propôs deixar os elementos andarem **de h em h** casas. O **shell sort**
repete o insertion sort várias vezes, com **saltos** `h` cada vez menores. Com um salto grande,
um elemento atravessa o vetor em poucos movimentos e já fica perto do lugar certo (SHELL, 1959).

O resultado de cada rodada tem nome. Depois da rodada com salto `h`, o vetor está
**h-ordenado**. Quer dizer: se você pegar um elemento a cada `h` casas, começando de qualquer
posição, a fileira que sai está em ordem. Com `n = 10` e `h = 4`, as fileiras são as posições 0,
4, 8; depois 1, 5, 9; depois 2, 6; e 3, 7. Então a rodada com `h = 4` são quatro insertion sorts
pequenos no mesmo vetor, um por fileira, com os elementos intercalados (KNUTH, 1998).

A rodada final usa sempre `h = 1`, que é o insertion sort comum. A diferença é que ela recebe um
vetor **quase ordenado**, em que cada elemento está a poucas casas do seu lugar. Nesse caso o
insertion sort faz poucos movimentos e fica rápido (ZIVIANI, 2010, cap. 4). As rodadas
anteriores servem para preparar esse vetor.

Falta decidir quais saltos usar. A escolha mais ensinada é a sequência de **Knuth**, em que cada
salto sai do anterior por `h = 3h + 1`: 1, 4, 13, 40, 121, 364, e assim por diante. O código faz
assim (SEDGEWICK, 1998, cap. 6):

1. Gera a sequência enquanto `h` fica abaixo de `n / 3`.
2. Usa o último valor gerado como primeiro salto.
3. Divide `h` por 3 a cada rodada, até chegar em 1.

Com `n = 10`, `n / 3` é 3 na divisão inteira. O 1 vira 4, e o 4 já não é menor que 3. Então os
saltos são 4 e 1.

A sequência muda o custo. Com os saltos de Knuth, o pior caso é O(n^1,5), bem abaixo do n² do
insertion sort. Com os saltos que o próprio Shell propôs, `n/2, n/4, ..., 1`, o pior caso
continua O(n²). O motivo aparece quando `n` é potência de 2. Nesse caso todos esses saltos são
pares, menos o último. Então os elementos das posições pares e os das ímpares nunca se comparam
antes da rodada final, e ela pode ter de fazer quase todo o trabalho (TENENBAUM; LANGSAM;
AUGENSTEIN, 1995, cap. 6).

Na memória, o shell sort ordena **no lugar**: ele troca elementos dentro do próprio vetor e não
precisa de vetor extra. Mas ele não é **estável**. Uma ordenação estável mantém, entre elementos
de chave igual, a ordem em que eles vieram na entrada. No shell sort, dois elementos iguais
podem cair em fileiras diferentes numa rodada com salto grande. Aí um pode passar por cima do
outro (ZIVIANI, 2010, cap. 4).

> [!WARNING]
> A última rodada **tem** que ser com `h = 1`. Sem ela o vetor termina fora de ordem, e nenhum
> erro aparece. No laço de dentro, use `j >= h`, não `j > 0`. Com `j > 0`, `v[j - h]` lê antes
> do começo do vetor.

Aula visual, com mapa, desenhos e perguntas: [0119-aula.html](material/0119-aula.html).

### Exemplo

O motorista da van recebe 10 pacotes fora da ordem de rota. Com `n = 10`, os saltos são 4 e 1.
Cada cor do desenho é uma fileira de salto 4:

<p align="center"><img src="material/0119-ideia.svg" alt="Diagrama da ideia: Shell sort" width="858"></p>

```c
#include <stdio.h>

void mostra(const int v[], int n) {
    for (int i = 0; i < n; i++) {
        printf(" %d", v[i]);
    }
}

// insertion sort com saltos: os saltos seguem a sequência de Knuth
void shell_sort(int v[], int n) {
    int h = 1;
    while (h < n / 3) {
        h = 3 * h + 1;                  // 1, 4, 13, 40, 121...
    }
    for (; h >= 1; h /= 3) {            // ..., 121, 40, 13, 4, 1
        int movimentos = 0;
        // insertion sort entre elementos que estão a h casas de distância
        for (int i = h; i < n; i++) {
            int x = v[i];
            int j = i;
            while (j >= h && v[j - h] > x) {
                v[j] = v[j - h];        // empurra h casas para a direita
                j -= h;
                movimentos++;
            }
            v[j] = x;
        }
        printf("h = %d:", h);
        mostra(v, n);
        printf("  (%d movimentos)\n", movimentos);
    }
}

int main(void) {
    int rotas[] = {62, 17, 85, 40, 9, 73, 28, 51, 94, 33};
    int n = 10;

    printf("início:");
    mostra(rotas, n);
    printf("\n");
    shell_sort(rotas, n);
    return 0;
}
// Saída:
// início: 62 17 85 40 9 73 28 51 94 33
// h = 4: 9 17 28 40 62 33 85 51 94 73  (3 movimentos)
// h = 1: 9 17 28 33 40 51 62 73 85 94  (6 movimentos)
```

São 9 movimentos. O insertion sort comum faria 21. O `h /= 3` desfaz o `3 * h + 1`, e o laço
para quando `h` vira 0:

<p align="center"><img src="material/0119-fluxograma.svg" alt="Fluxograma: Shell sort" width="437"></p>

#### Passo a passo

Esta é a rodada com `h = 4`. Cada `v[i]` se compara só com quem está 4, 8, ... casas para trás:

| i | x | compara com | ação | vetor depois |
| --- | --- | --- | --- | --- |
| 4 | 9 | v[0] = 62 | 62 pula para v[4]; 9 vai para v[0] | 9 17 85 40 62 73 28 51 94 33 |
| 5 | 73 | v[1] = 17 | nada | 9 17 85 40 62 73 28 51 94 33 |
| 6 | 28 | v[2] = 85 | 85 pula para v[6]; 28 vai para v[2] | 9 17 28 40 62 73 85 51 94 33 |
| 7 | 51 | v[3] = 40 | nada | 9 17 28 40 62 73 85 51 94 33 |
| 8 | 94 | v[4] = 62 | nada | 9 17 28 40 62 73 85 51 94 33 |
| 9 | 33 | v[5] = 73, depois v[1] = 17 | 73 pula para v[9]; 33 vai para v[5] | 9 17 28 40 62 33 85 51 94 73 |

Mais exemplos para rodar:

- [`A237.c`](material/A237.c): A escolha dos saltos muda tudo
- [`A238.c`](material/A238.c): O shell sort embaralha os empates

### Confira

1. Com `n = 40`, quais saltos a sequência de Knuth usa, na ordem?

<details><summary>Resposta</summary>

Usa 13, 4 e 1. Como `n / 3 = 13`, o laço gera 1, 4, 13 e para, porque 13 não é menor que 13.

</details>

2. Faça uma rodada com `h = 2` em `{5, 4, 3, 2, 1}`. Como fica o vetor?

<details><summary>Resposta</summary>

Fica `{1, 2, 3, 4, 5}`. A fileira das posições 0, 2 e 4 (5, 3, 1) vira 1, 3, 5, e a das posições 1 e 3 (4, 2) vira 2, 4.

</details>

3. O shell sort com `{4, 3, 2, 1}` faz só a rodada `h = 2` e não faz a de `h = 1`. Como termina o vetor?

<details><summary>Resposta</summary>

Termina `{2, 1, 4, 3}`, fora de ordem. Sem a rodada final com `h = 1`, os vizinhos nunca se comparam.

</details>

### Exercícios

**Exercício E709** · ★☆☆

Antes de ordenar, o shell sort escolhe os saltos. Escreva a função
void mostra_saltos(int n), que mostra os saltos de Knuth (h = 3h + 1) que
o shell sort do texto usa para um vetor de n elementos, na ordem em que
eles são usados (do maior para o 1). Chame para n = 10, 100, 1000 e
1000000.

```text
Saída esperada:
n = 10: 4 1
n = 100: 40 13 4 1
n = 1000: 364 121 40 13 4 1
n = 1000000: 797161 265720 88573 29524 9841 3280 1093 364 121 40 13 4 1
```

**Exercício E711** · ★★☆

A lista de convidados da festa precisa ir para a portaria em ordem
alfabética. Escreva void shell_nomes(const char *v[], int n), um shell
sort com os saltos de Knuth para um vetor de strings, que troca só os
ponteiros (as letras não saem do lugar). Conte as comparações (cada strcmp
conta uma) numa variável static. No main, ordene os convidados e mostre
o resultado e a contagem.

```text
Convidados: Rafael Bianca Tiago Larissa Diego Amanda Paulo Helena Caio
            Sofia Murilo Elisa
```

```text
Saída esperada:
Amanda, Bianca, Caio, Diego, Elisa, Helena, Larissa, Murilo, Paulo, Rafael, Sofia, Tiago
36 comparações
```

**Exercício E712** · ★★☆

Um vetor está h-ORDENADO quando toda fileira de passo h (v[i], v[i + h],
v[i + 2h], ...) está em ordem. Escreva bool esta_h_ordenado(const int v[],
int n, int h). No main, gere 40 números com v[i] = (i * 17 + 5) % 40 e rode
o shell sort com os saltos de Knuth (13, 4, 1). Antes da primeira rodada e
depois de cada uma, mostre se o vetor está 13-, 4- e 1-ordenado.

```text
Saída esperada:
início: 13-ordenado? não, 4-ordenado? não, 1-ordenado? não
h = 13: 13-ordenado? sim, 4-ordenado? não, 1-ordenado? não
h =  4: 13-ordenado? sim, 4-ordenado? sim, 1-ordenado? não
h =  1: 13-ordenado? sim, 4-ordenado? sim, 1-ordenado? sim
```

**Exercício E714** · ★★★

Uma INVERSÃO é um par de posições i < j com v[i] > v[j]: um par fora de
ordem. Vetor ordenado tem 0 inversões. Escreva long inversoes(const int
v[], int n) (dois laços, O(n²)). No main, gere 200 números com
v[i] = (i * 73 + 11) % 200 e rode o shell sort com os saltos de Knuth,
contando os movimentos (v[j] = v[j - h]) de cada rodada. Depois de cada
rodada, mostre as inversões que sobraram e os movimentos dela. No fim,
mostre o total de movimentos e as inversões do início.

```text
Saída esperada:
início:  9775 inversões
h = 121:  7359 inversões,   12 movimentos
h =  40:  2602 inversões,  131 movimentos
h =  13:  1004 inversões,  172 movimentos
h =   4:   288 inversões,  234 movimentos
h =   1:     0 inversões,  288 movimentos
total: 837 movimentos (o insertion sort faria 9775)
```

---

## 0120 · Counting sort

### Conceito

Todas as ordenações vistas até o módulo 17 são **ordenações por comparação**: elas decidem a
ordem só perguntando qual de duas chaves é menor. O assunto 0117 provou que elas fazem cerca de
n log₂ n comparações no pior caso, e nenhum truque muda isso (CORMEN et al., 2024, cap. 8). Para
ordenar mais rápido, você precisa usar alguma coisa além da comparação.

Pense na dona de uma lanchonete com uma pilha de avaliações, cada uma com nota de 0 a 4
estrelas. Ela não compara avaliação com avaliação. Ela faz cinco montes, um por nota, e põe cada
avaliação no monte da sua nota. No fim, junta os montes do 0 ao 4. A nota diz direto onde a
avaliação vai. Esse é o **counting sort**, ou ordenação por contagem: ele usa o **valor** da
chave como **índice** de um vetor de contadores (CORMEN et al., 2024, cap. 8). Para isso
funcionar, as chaves precisam ser inteiros num intervalo pequeno, de `0` a `k - 1`.

O algoritmo tem três laços, e cada um faz uma coisa simples. O primeiro **conta**. Ele passa
pela entrada e, para cada chave `x`, soma 1 em `c[x]`. No fim, `c[x]` diz quantos elementos têm
a chave `x`. Com 8 avaliações de notas 3, 1, 3, 2, 1, 4, 0 e 3, o vetor fica
`c = {1, 2, 1, 3, 1}`.

O segundo laço **acumula**. Cada `c[x]` passa a valer a soma dele com todos os anteriores. Quer
dizer, `c[x]` passa a dizer quantos elementos têm chave **menor ou igual** a `x`. O vetor do
exemplo vira `{1, 3, 4, 7, 8}`. Esse número diz onde termina o bloco de cada chave na saída.
Como 7 avaliações têm até 3 estrelas, as três de 3 estrelas ocupam as posições 4, 5 e 6 (CORMEN
et al., 2024, cap. 8).

O terceiro laço **distribui**. Ele passa pela entrada **de trás para a frente**. Para cada
elemento de chave `x`, ele faz `c[x]--` e grava o elemento em `saida[c[x]]`, que é a última vaga
livre do bloco de `x`. Por causa do decremento, o próximo elemento com a mesma chave ocupa a
vaga logo antes.

Andar de trás para a frente tem um motivo. O último elemento de chave `x` na entrada pega a
última vaga do bloco, o penúltimo pega a anterior, e assim por diante. Entre chaves iguais, a
ordem da entrada se mantém. Por isso o counting sort é **estável** (SEDGEWICK; WAYNE, 2011).
Isso importa quando a chave vem junto com outros dados, como o código da avaliação. Importa
ainda mais para o radix sort do assunto 0121, que depende dessa propriedade.

O custo é Θ(n + k). Os laços que passam pela entrada fazem `n` passos, e o que acumula faz `k`.
Quando `k` é da ordem de `n` ou menor, o total é Θ(n), linear (CORMEN et al., 2024, cap. 8). O
preço é memória. O counting sort não ordena no lugar: ele precisa de `k` contadores e de um
vetor de saída com `n` elementos (LINTZMAYER; MOTA, 2023). Com chaves de 0 a 1 bilhão, o vetor
`c` teria 4 GB, e o `k` pesaria mais que o `n` no custo. Por isso ele só serve para chaves num
intervalo curto.

> [!WARNING]
> Com o terceiro laço da frente para trás, os empates saem **invertidos**, e nenhum erro
> aparece. E a chave tem que caber em `c`: a nota 5 ou -1 vira `c[5]` ou `c[-1]`, que é escrita
> fora do vetor.

Aula visual, com mapa, desenhos e perguntas: [0120-aula.html](material/0120-aula.html).

### Exemplo

Oito avaliações de uma lanchonete (A a H, de 0 a 4 estrelas) vão para a ordem
de nota. Os pedidos de 3 estrelas (A, C e H, em verde) chegam à saída na ordem
original:

<p align="center"><img src="material/0120-ideia.svg" alt="Diagrama da ideia: Counting sort" width="858"></p>

```c
#include <stdio.h>

#define K 5 // estrelas vão de 0 a 4

typedef struct {
    char codigo; // pedido 'A', 'B', ...
    int estrelas;
} Avaliacao;

void mostra(const char *rotulo, const int c[]) {
    printf("%-10s", rotulo);
    for (int x = 0; x < K; x++) {
        printf(" %d", c[x]);
    }
    printf("\n");
}

// ordena v pelas estrelas, de forma estável, e grava o resultado em saida
void counting_sort(const Avaliacao v[], Avaliacao saida[], int n) {
    int c[K] = {0};
    for (int i = 0; i < n; i++) {
        c[v[i].estrelas]++;              // 1) conta cada valor
    }
    mostra("contagem:", c);
    for (int x = 1; x < K; x++) {
        c[x] += c[x - 1];                // 2) c[x] = quantos têm <= x
    }
    mostra("acumulado:", c);
    for (int i = n - 1; i >= 0; i--) {   // 3) de trás para a frente
        int x = v[i].estrelas;
        c[x]--;
        saida[c[x]] = v[i];              // última vaga livre do bloco x
    }
}

int main(void) {
    Avaliacao v[] = {{'A', 3}, {'B', 1}, {'C', 3}, {'D', 2},
                     {'E', 1}, {'F', 4}, {'G', 0}, {'H', 3}};
    Avaliacao saida[8];
    int n = 8;

    counting_sort(v, saida, n);
    printf("ordenado: ");
    for (int i = 0; i < n; i++) {
        printf(" %c%d", saida[i].codigo, saida[i].estrelas);
    }
    printf("\n");
    return 0;
}
// Saída:
// contagem:  1 2 1 3 1
// acumulado: 1 3 4 7 8
// ordenado:  G0 B1 E1 D2 A3 C3 H3 F4
```

Os três laços rodam um depois do outro. Dois passam pelos n elementos e um pelas k chaves, então
o custo é **Θ(n + k)**:

<p align="center"><img src="material/0120-fluxograma.svg" alt="Fluxograma: Counting sort" width="459"></p>

#### Passo a passo

Este é o terceiro laço, com o acumulado `1 3 4 7 8` no começo. Cada linha usa uma vaga e diminui
o contador da nota:

| i | pedido | c[x] antes | vai para | c depois |
| --- | --- | --- | --- | --- |
| 7 | H3 | c[3] = 7 | saida[6] | 1 3 4 6 8 |
| 6 | G0 | c[0] = 1 | saida[0] | 0 3 4 6 8 |
| 5 | F4 | c[4] = 8 | saida[7] | 0 3 4 6 7 |
| 4 | E1 | c[1] = 3 | saida[2] | 0 2 4 6 7 |
| 3 | D2 | c[2] = 4 | saida[3] | 0 2 3 6 7 |
| 2 | C3 | c[3] = 6 | saida[5] | 0 2 3 5 7 |
| 1 | B1 | c[1] = 2 | saida[1] | 0 1 3 5 7 |
| 0 | A3 | c[3] = 5 | saida[4] | 0 1 3 4 7 |

No fim, cada `c[x]` aponta para o **começo** do bloco de `x`.

Mais exemplos para rodar:

- [`A239.c`](material/A239.c): Temperaturas abaixo de zero
- [`A240.c`](material/A240.c): A chamada pela inicial

### Confira

1. O counting sort recebe as notas `{2, 0, 2, 1}`, com `k = 3`. Quanto vale `c` depois da contagem e depois da acumulação?

<details><summary>Resposta</summary>

Depois da contagem, `c = {1, 1, 2}`. Depois da acumulação, `c = {1, 2, 4}`.

</details>

2. Por que o counting sort é ruim para 1000 chaves inteiras entre 0 e 1 bilhão?

<details><summary>Resposta</summary>

O vetor `c` teria 1 bilhão de contadores (4 GB), e o custo Θ(n + k) seria dominado pelo `k`. Ele só serve para chaves num intervalo curto.

</details>

3. O terceiro laço passa pela entrada da frente para trás. Para `{A2, B2}`, em que ordem saem os dois?

<details><summary>Resposta</summary>

Saem `B2, A2`, invertidos. Com `c[2] = 2`, o `A` pega a vaga 1 e o `B` pega a vaga 0. Por isso o laço vai de trás para a frente.

</details>

### Exercícios

**Exercício E715** · ★☆☆

As notas da prova de 20 alunos vão de 0 a 10:

```text
7 5 10 3 7 8 5 7 9 6 4 7 8 2 5 10 6 7 8 5
```

Ordene o vetor com a versão curta do counting sort (conte cada nota e
reescreva cada uma c[x] vezes, sem vetor de saída) e mostre também a nota
mais comum, usando os mesmos contadores.

```text
Saída esperada:
ordenadas: 2 3 4 5 5 5 5 6 6 7 7 7 7 7 8 8 8 9 10 10
mais comum: 7 (5 alunos)
```

**Exercício E717** · ★★☆

Na triagem do pronto-socorro, cada paciente recebe uma cor de risco:
vermelho, laranja, amarelo, verde ou azul, do mais grave para o menos
grave. A fila de atendimento é por cor e, dentro da mesma cor, por ordem
de chegada. Escreva ordena_triagem, um counting sort ESTÁVEL que usa como
chave a posição da cor no vetor ordem_cores, e mostre a fila.

```text
Chegada (nome, cor): Joana amarelo, Pedro verde, Rita vermelho, Caio
amarelo, Lia azul, Davi laranja, Nina verde, Otto vermelho, Sara
amarelo, Ivo laranja
```

```text
Saída esperada:
 1. Rita  (vermelho)
 2. Otto  (vermelho)
 3. Davi  (laranja)
 4. Ivo   (laranja)
 5. Joana (amarelo)
 6. Caio  (amarelo)
 7. Sara  (amarelo)
 8. Pedro (verde)
 9. Nina  (verde)
10. Lia   (azul)
```

**Exercício E718** · ★★☆

Duas palavras são ANAGRAMAS quando usam as mesmas letras, nas mesmas
quantidades: "porta" e "tropa". Um jeito de conferir: ordene as letras de
cada uma e compare. Escreva void ordena_letras(char s[]), um counting sort
das letras da própria string, com um contador para cada valor possível de
char (256). No main, teste os pares alegria/regalia, porta/tropa,
mesa/seta e carro/corra, copiando cada palavra para um vetor local antes
de ordenar.

```text
Saída esperada:
alegria -> aaegilr | regalia -> aaegilr: anagramas
porta -> aoprt | tropa -> aoprt: anagramas
mesa -> aems | seta -> aest: não são anagramas
carro -> acorr | corra -> acorr: anagramas
```

**Exercício E720** · ★★★

Quem quebra códigos secretos começa contando letras. Escreva um programa
que mostre as letras da frase abaixo da MAIS frequente para a menos
frequente (só as que aparecem), com empates em ordem alfabética:

```text
o rato roeu a roupa do rei de roma e a rainha ficou brava
```

A regra: nada de comparar letra com letra. Conte as frequências (um
contador por letra) e depois ordene as 26 letras com um counting sort
estável cuja chave é a frequência.

```text
Saída esperada:
a:9 o:7 r:7 e:4 i:3 u:3 d:2 b:1 c:1 f:1 h:1 m:1 n:1 p:1 t:1 v:1
```

---

## 0121 · Radix sort

### Conceito

O counting sort do assunto 0120 é linear, mas só para chaves num intervalo curto. Números de
pedido de 0 a 999 já pedem 1000 contadores. CPFs pediriam 100 bilhões. O radix sort resolve isso
quebrando cada número em dígitos, porque cada dígito tem só 10 valores possíveis.

A ideia vem de antes dos computadores. Nos censos antigos, cada pessoa virava um cartão
perfurado. Uma máquina **classificadora** jogava cada cartão num de 10 escaninhos, do 0 ao 9,
conforme o furo de uma coluna. O operador juntava os escaninhos na ordem, sem misturar, e
passava o maço de novo pela coluna seguinte. Ele começava pela coluna **menos** significativa
(KNUTH, 1998).

O **radix sort**, ou ordenação digital, faz o mesmo com números. Primeiro ele ordena todos pelo
dígito das unidades. Depois pelo das dezenas, depois pelo das centenas, até o dígito mais alto
do maior número. Cada passada olha um dígito só (CORMEN et al., 2024, cap. 8). Começar pelo
dígito menos significativo se chama **LSD**, do inglês *least significant digit*.

Cada passada é um counting sort com chaves de 0 a 9. Falta só pegar o dígito. A casa é indicada
por `exp`, que vale 1, 10, 100 e assim por diante. O dígito de `x` na casa `exp` é
`(x / exp) % 10`. A divisão inteira joga fora as casas da direita, e o resto por 10 fica só com
a última casa que sobrou. Para `x = 251` e `exp = 10`, `251 / 10` dá 25, e `25 % 10` dá 5, o
dígito das dezenas (SEDGEWICK, 1998, cap. 10).

O radix sort só funciona por causa da estabilidade. Cada passada **precisa ser estável**:
números com o mesmo dígito na passada atual têm de ficar na ordem que a passada anterior deu a
eles (CORMEN et al., 2024, cap. 8). Veja o 807 e o 830. Na passada das dezenas, o 807 (dezena 0)
fica antes do 830 (dezena 3). Na passada das centenas, os dois têm 8. A estabilidade mantém o
807 na frente, e o resultado sai certo. Se a passada não fosse estável, ela poderia desfazer o
trabalho das anteriores. O counting sort com o laço de distribuição de trás para a frente
garante a estabilidade.

O custo é contado por passada. Com `d` dígitos e base `b` (10, no caso decimal), cada passada é
um counting sort de custo O(n + b). O total é **O(d · (n + b))**. Para números de tamanho fixo,
`d` é uma constante, e o radix sort é linear (CORMEN et al., 2024, cap. 8). O Cormen mostra
também o caso de chaves de `b` bits quebradas em dígitos de `r` bits (aqui `b` conta bits, não é
a base). Nesse caso o custo é Θ((b/r)(n + 2^r)), e a melhor escolha de `r` fica perto de log₂ n.

A base não precisa ser 10. Em C, a escolha natural é a **base 256**, em que cada "dígito" é um
byte. Você pega o byte número `b` de `x` com os operadores bit a bit do assunto 0065:
`(x >> 8 * b) & 0xFF`. Essa conta desloca o byte desejado para a direita e apaga o resto. Um
`int` de 32 bits tem 4 bytes, então o radix sort faz só 4 passadas, cada uma com `c[256]`
(KERNIGHAN; RITCHIE, 1989).

O radix sort nunca pergunta se um número é menor que outro. Ele só lê dígitos e os usa como
índice. Por isso ele escapa do limite de n log n da ordenação por comparação (SZWARCFITER;
MARKENZON, 2010).

> [!WARNING]
> Se a passada distribuir da frente para trás, os empates se invertem e o resultado sai fora de
> ordem, sem nenhum erro. O número de passadas vem do **maior** elemento, não do primeiro.

Aula visual, com mapa, desenhos e perguntas: [0121-aula.html](material/0121-aula.html).

### Exemplo

Oito números de pedido, de 047 a 830, são ordenados em três passadas. Em amarelo estão o 807 e
o 830. A passada das dezenas põe o 807 na frente, e a das centenas respeita essa ordem:

<p align="center"><img src="material/0121-ideia.svg" alt="Diagrama da ideia: Radix sort" width="858"></p>

```c
#include <stdio.h>
#include <stdlib.h>

void mostra(const int v[], int n) {
    for (int i = 0; i < n; i++) {
        printf(" %03d", v[i]);
    }
    printf("\n");
}

// counting sort estável de v pelo dígito (v[i] / exp) % 10
void passada(int v[], int aux[], int n, int exp) {
    int c[10] = {0};
    for (int i = 0; i < n; i++) {
        c[(v[i] / exp) % 10]++;
    }
    for (int d = 1; d < 10; d++) {
        c[d] += c[d - 1];
    }
    for (int i = n - 1; i >= 0; i--) {      // de trás para a frente
        int d = (v[i] / exp) % 10;
        c[d]--;
        aux[c[d]] = v[i];
    }
    for (int i = 0; i < n; i++) {
        v[i] = aux[i];
    }
}

void radix_sort(int v[], int n) {
    int maior = v[0];
    for (int i = 1; i < n; i++) {
        if (v[i] > maior) {
            maior = v[i];
        }
    }
    int *aux = malloc(n * sizeof(int));
    if (aux == NULL) {
        return;
    }
    for (int exp = 1; maior / exp > 0; exp *= 10) {  // um dígito por passada
        passada(v, aux, n, exp);
        printf("exp = %3d:", exp);
        mostra(v, n);
    }
    free(aux);
}

int main(void) {
    int pedidos[] = {251, 47, 830, 509, 74, 216, 553, 807};
    int n = 8;

    printf("início:   ");
    mostra(pedidos, n);
    radix_sort(pedidos, n);
    return 0;
}
// Saída:
// início:    251 047 830 509 074 216 553 807
// exp =   1: 830 251 553 074 216 047 807 509
// exp =  10: 807 509 216 830 047 251 553 074
// exp = 100: 047 074 216 251 509 553 807 830
```

O laço para quando `exp` passa do maior número. Com 830, são três passadas (`exp` = 1, 10, 100),
e `830 / 1000` dá 0:

<p align="center"><img src="material/0121-fluxograma.svg" alt="Fluxograma: Radix sort" width="601"></p>

#### Passo a passo

A passada das dezenas (`exp = 10`) recebe o vetor da passada anterior. O
dígito de cada número é `(x / 10) % 10`:

| número | 830 | 251 | 553 | 074 | 216 | 047 | 807 | 509 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dígito | 3 | 5 | 5 | 7 | 1 | 4 | 0 | 0 |

Contagem por dígito: 0 → 2, 1 → 1, 3 → 1, 4 → 1, 5 → 2, 7 → 1. Os blocos
na saída ficam `807 509 | 216 | 830 | 047 | 251 553 | 074`. No bloco do 0, o
807 vem antes do 509 porque já vinha antes.

Mais exemplos para rodar:

- [`A241.c`](material/A241.c): Placas de carro, letra por letra
- [`A242.c`](material/A242.c): Um byte por passada

### Confira

1. Qual o dígito das centenas de 7384, pela fórmula `(x / exp) % 10`?

<details><summary>Resposta</summary>

É o 3. Com `exp = 100`, `7384 / 100` dá 73, e `73 % 10` dá 3.

</details>

2. Faça o radix sort de `{52, 31, 51, 12}`. Como fica o vetor depois de cada passada?

<details><summary>Resposta</summary>

Depois das unidades fica `{31, 51, 52, 12}`, e depois das dezenas fica `{12, 31, 51, 52}`. O 51 continua antes do 52 por causa da estabilidade.

</details>

3. O maior número do vetor é 90210. Quantas passadas faz o radix sort em base 10?

<details><summary>Resposta</summary>

Faz 5, uma por dígito do maior número. O laço para quando `exp` passa de 90210.

</details>

### Exercícios

**Exercício E721** · ★☆☆

As duas perguntas que o radix sort faz o tempo todo são "quantos dígitos
tem o maior número?" (quantas passadas) e "qual é o dígito desta casa?".
Escreva as duas funções, só com divisão e resto por 10 (sem pow):

- int quantos_digitos(int x): 5082 tem 4, 7 tem 1;

- int digito(int x, int pos): pos 0 é a unidade, 1 a dezena, e assim por
diante. digito(5082, 1) é 8.

No main, mostre a tabela para 5082, 7, 340 e 19000, com o nome de cada
casa (unidade, dezena, centena, milhar, dezena de milhar).

```text
Saída esperada:
5082: 4 dígitos; unidade 2, dezena 8, centena 0, milhar 5
7: 1 dígito; unidade 7
340: 3 dígitos; unidade 0, dezena 4, centena 3
19000: 5 dígitos; unidade 0, dezena 0, centena 0, milhar 9, dezena de milhar 1
```

**Exercício E723** · ★★☆

A classificadora de cartões tinha 10 escaninhos, e cada escaninho é uma
FILA: o primeiro cartão que entra é o primeiro que sai (assunto 0085).
Escreva uma fila de inteiros sobre vetor (struct Fila, enfileira,
desenfileira, vazia) e faça o radix sort assim, sem contagem nem
acumulado: em cada passada, distribua os números em 10 filas pelo dígito
da vez e depois recolha as filas em ordem, da 0 à 9, de volta no vetor.
Os números são os cubos de 0 a 9, embaralhados:

```text
64 8 216 512 27 729 0 1 343 125
```

Mostre o vetor (com 3 dígitos por número) depois de cada passada.

```text
Saída esperada:
exp =   1: 000 001 512 343 064 125 216 027 008 729
exp =  10: 000 001 008 512 216 125 027 729 343 064
exp = 100: 000 001 008 027 064 125 216 343 512 729
```

**Exercício E724** · ★★☆

O radix sort não precisa de dígitos: qualquer chave formada por "casas"
serve. Uma data tem três casas: dia, mês e ano, do menos para o mais
importante. Ordene os vencimentos dos boletos em ordem cronológica com
três passadas de counting sort estável: primeiro pelo dia, depois pelo
mês, por fim pelo ano. Mostre o vetor depois de cada passada.

```text
Vencimentos (dia/mês/ano): 15/03/2025 05/11/2024 15/01/2025 28/02/2024
05/03/2025 10/11/2024 28/01/2025
```

```text
Saída esperada:
início: 15/03/2025 05/11/2024 15/01/2025 28/02/2024 05/03/2025 10/11/2024 28/01/2025
dia:    05/11/2024 05/03/2025 10/11/2024 15/03/2025 15/01/2025 28/02/2024 28/01/2025
mês:    15/01/2025 28/01/2025 28/02/2024 05/03/2025 15/03/2025 05/11/2024 10/11/2024
ano:    28/02/2024 05/11/2024 10/11/2024 15/01/2025 28/01/2025 05/03/2025 15/03/2025
```

**Exercício E726** · ★★★

O extrato tem saques (negativos) e depósitos, em centavos. No complemento
de dois, -7 é FFFFFFF9: como número sem sinal ele é enorme, e o radix sort
em base 256 ingênuo põe os negativos depois dos positivos. Escreva
radix(v, aux, n, com_chave) para int32_t: sem a chave, ordena por
(uint32_t) x; com a chave, por (uint32_t) x ^ 0x80000000u (inverte o bit
de sinal). Use -150000, 3200, -7, 0, INT_MAX, INT_MIN, 98000, -98000 e 7;
mostre o -7 em hexadecimal e o resultado dos dois casos.

```text
Saída esperada:
-7 como uint32_t: FFFFFFF9
sem a chave: 0 7 3200 98000 2147483647 -2147483648 -150000 -98000 -7
com a chave: -2147483648 -150000 -98000 -7 0 7 3200 98000 2147483647
```

---

## 0122 · Bucket sort

### Conceito

O counting sort e o radix sort ordenam inteiros. Notas de prova como 6,4 e 7,85, preços em reais
e medidas de sensor são números reais, e não servem de índice de vetor. O bucket sort usa a
mesma ideia, "o valor diz onde o elemento vai", com esses números. A condição é você conhecer o
intervalo em que eles caem.

Pense na secretária de uma escola com uma pilha de provas corrigidas, de nota 0 a 10. Ela separa
10 envelopes, um para cada nota inteira. Ela põe cada prova no envelope da parte inteira da
nota: a de 6,4 vai para o envelope 6. Depois arruma cada envelope, que tem poucas provas, e
empilha os envelopes em ordem. Esse é o **bucket sort**, ou ordenação por baldes. Ele divide o
intervalo dos valores em **faixas** de mesmo tamanho e dá a cada faixa um **balde** (CORMEN et
al., 2024, cap. 8).

O algoritmo tem três passos (CORMEN et al., 2024, cap. 8):

1. Põe cada elemento no balde da sua faixa. Para notas de 0 a 10 com 10 baldes, o balde de `x` é
   `(int) x`, a parte inteira. Como o intervalo [0, 10] é fechado, a nota 10,0 pediria um décimo
   primeiro balde. Use 11 baldes ou trate o máximo em separado.
2. Ordena cada balde, que tem poucos elementos.
3. **Concatena** os baldes, quer dizer, junta do primeiro ao último. O resultado sai em ordem.

O passo 3 só funciona porque a função que escolhe o balde **preserva a ordem**: se `x < y`, o
balde de `x` vem antes do balde de `y` ou é o mesmo. Tudo o que está no balde 2 é menor que tudo
o que está no balde 4. Então juntar os baldes em sequência não tira nada do lugar. Na
literatura, essa escolha se chama **cálculo de endereço**: o valor calcula a posição aproximada
em que o elemento vai ficar (TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 6). Uma função que não
preserva a ordem, como o resto da divisão das tabelas hash do módulo 15, espalharia os valores,
e o resultado sairia fora de ordem.

Cada balde é uma **lista encadeada** (assunto 0076), porque você não sabe antes quantos
elementos cada um vai receber. O segundo passo pode até sumir. Se cada elemento entra na lista
do balde já na posição certa, como na lista ordenada do assunto 0078, o balde já fica em ordem
(ROVAI, 2018). Para a ordenação ser estável, o elemento novo entra depois dos iguais que já
estão lá. Cada nó custa um `malloc`, e cada `malloc` pede o seu `free`. O código do exemplo
libera cada nó logo depois de copiar o valor para a saída. Com 1 milhão de valores, fica mais
rápido contar antes quantos vão para cada balde e usar um vetor só, como no counting sort do
assunto 0120.

O custo depende de como os valores se espalham. Se eles estão bem distribuídos pelo intervalo e
há uns `n` baldes, cada balde recebe em média um elemento. Ordenar baldes quase vazios é barato.
O Cormen faz essa conta com duas suposições. A primeira: são `n` valores **uniformes** em [0,
1), quer dizer, trechos de mesmo tamanho têm a mesma chance de receber um valor. A segunda:
há `n` baldes, e `x` vai para o balde ⌊n · x⌋. Nessas condições, o custo esperado é Θ(n) (CORMEN
et al., 2024, cap. 8).

O pior caso aparece quando a suposição falha. Se todos os valores caem no mesmo balde, sobra um
único balde com `n` elementos. Ordenar esse balde por inserção custa O(n²) (CORMEN et al., 2024,
cap. 8). Uma turma em que todo mundo tirou entre 5 e 6 enche o envelope 5 e deixa os outros
vazios.

> [!WARNING]
> O índice do balde tem que caber no vetor. A nota 10,0 dá `baldes[10]`, que não existe, e por
> isso o exemplo a põe no último balde. O bucket sort precisa **conhecer o intervalo**: um valor
> fora da faixa escreve fora do vetor.

Aula visual, com mapa, desenhos e perguntas: [0122-aula.html](material/0122-aula.html).

### Exemplo

A secretária da escola põe cada prova no envelope da sua nota inteira (a de 6,4 vai para o 6).
Três notas caem no balde 2, e quatro baldes ficam vazios:

<p align="center"><img src="material/0122-ideia.svg" alt="Diagrama da ideia: Bucket sort" width="858"></p>

```c
#include <stdio.h>
#include <stdlib.h>

#define NB 10 // um balde para cada nota inteira: 0, 1, ..., 9 (o 9 recebe o 10.0)

typedef struct No {
    double valor;
    struct No *prox;
} No;

// insere x na lista sem perder a ordem: é o insertion sort, na lista
No *insere_ordenado(No *lista, double x) {
    No *novo = malloc(sizeof(No));
    if (novo == NULL) {
        exit(1);
    }
    novo->valor = x;
    if (lista == NULL || x < lista->valor) {
        novo->prox = lista;               // entra na frente
        return novo;
    }
    No *p = lista;
    while (p->prox != NULL && p->prox->valor <= x) {
        p = p->prox;                      // <= : iguais ficam na ordem de chegada
    }
    novo->prox = p->prox;
    p->prox = novo;
    return lista;
}

void bucket_sort(double v[], int n) {
    No *baldes[NB] = {NULL};
    for (int i = 0; i < n; i++) {
        int b = (int) v[i];               // 6.4 vai para o balde 6
        if (b == NB) {
            b = NB - 1;                   // a nota 10.0 fica no último balde
        }
        baldes[b] = insere_ordenado(baldes[b], v[i]);
    }
    int k = 0;
    for (int b = 0; b < NB; b++) {        // junta os baldes, em ordem
        if (baldes[b] == NULL) {
            continue;                     // balde vazio
        }
        printf("balde %d:", b);
        No *p = baldes[b];
        while (p != NULL) {
            printf(" %.1f", p->valor);
            v[k++] = p->valor;
            No *prox = p->prox;
            free(p);                      // devolve o nó assim que copia
            p = prox;
        }
        printf("\n");
    }
}

int main(void) {
    double notas[] = {6.4, 2.7, 8.1, 4.5, 2.2, 9.6, 6.9, 0.8, 4.1, 2.9};
    int n = 10;

    bucket_sort(notas, n);
    printf("ordenadas:");
    for (int i = 0; i < n; i++) {
        printf(" %.1f", notas[i]);
    }
    printf("\n");
    return 0;
}
// Saída:
// balde 0: 0.8
// balde 2: 2.2 2.7 2.9
// balde 4: 4.1 4.5
// balde 6: 6.4 6.9
// balde 8: 8.1
// balde 9: 9.6
// ordenadas: 0.8 2.2 2.7 2.9 4.1 4.5 6.4 6.9 8.1 9.6
```

O custo escondido está no `insere_ordenado`, que anda pela lista do balde:

<p align="center"><img src="material/0122-fluxograma.svg" alt="Fluxograma: Bucket sort" width="529"></p>

Mais exemplos para rodar:

- [`A243.c`](material/A243.c): Quando todo mundo cai no mesmo balde
- [`A244.c`](material/A244.c): Baldes sem lista encadeada

### Confira

1. As notas `{7,2; 3,9; 7,8; 0,5}` vão para baldes pela parte inteira. Quem cai junto e qual a saída?

<details><summary>Resposta</summary>

O 7,2 e o 7,8 caem juntos no balde 7. A saída é `0,5; 3,9; 7,2; 7,8`.

</details>

2. Preços de 0 a 100 usam 10 baldes com `(int)(x / 10)`. O que acontece com o preço 100,0?

<details><summary>Resposta</summary>

O balde calculado é 10, que não existe, e o programa escreve fora do vetor. Use 11 baldes ou ponha o máximo no último balde.

</details>

3. Os 1000 valores a ordenar estão todos entre 5,0 e 5,9, e os baldes são pela parte inteira. Qual o custo?

<details><summary>Resposta</summary>

O pior caso, O(n²). Tudo cai no balde 5, e ordenar esse balde por inserção custa O(n²).

</details>

### Exercícios

**Exercício E727** · ★☆☆

A loja de R$ 1,99 virou "loja até R$ 50" e quer separar os produtos em 5
prateleiras de preço: de 0 a 10, de 10 a 20, ..., de 40 a 50. Escreva
int balde_de(double x, double max, int nb), que devolve o balde (de 0 a
nb - 1) de um valor x entre 0 e max, com nb baldes de mesma largura. O
preço máximo, R$ 50,00, vai para o último balde. Mostre o balde de cada
preço: 12.50, 49.99, 50.00, 0.00, 10.00, 37.20 e 9.99.

```text
Saída esperada:
R$ 12.50 -> balde 1
R$ 49.99 -> balde 4
R$ 50.00 -> balde 4
R$  0.00 -> balde 0
R$ 10.00 -> balde 1
R$ 37.20 -> balde 3
R$  9.99 -> balde 0
```

**Exercício E729** · ★★☆

A agenda do celular agrupa os contatos pela letra inicial. Faça um bucket
sort de strings com 26 baldes, um por letra: o balde de um nome é
nome[0] - 'A', e cada balde é uma lista encadeada que guarda os nomes já
em ordem alfabética (compare com strcmp). Mostre cada balde que não está
vazio, devolva os nomes ao vetor em ordem e libere todos os nós.

```text
Contatos: Marcos Ana Bruno Mariana Carla Alberto Beatriz Marta Caio
Amanda Mauro
```

```text
Saída esperada:
A: Alberto Amanda Ana
B: Beatriz Bruno
C: Caio Carla
M: Marcos Mariana Marta Mauro
agenda: Alberto Amanda Ana Beatriz Bruno Caio Carla Marcos Mariana Marta Mauro
```

**Exercício E730** · ★★☆

Escreva dois bucket sorts de double, com baldes que são listas encadeadas
mantidas em ordem: bucket_sort_01(double v[], int n), para valores em
[0, 1), com n baldes e balde (int) (x * n); e bucket_sort_faixa(double
v[], int n), para valores quaisquer, que mostra a faixa (menor e maior) e
usa n baldes de mesma largura (se todos são iguais, vão para o balde 0).
Teste a primeira com 0.35 0.80 0.05 0.62 0.41 0.97 e a segunda com 22.4
-3.5 38.2 15.0 9.7 30.1 -1.2 27.8 18.6 4.3 33.0 12.9 e com 7.0 7.0 7.0,
mostrando cada vetor ordenado com 2 casas decimais.

```text
Saída esperada:
0.05 0.35 0.41 0.62 0.80 0.97
faixa: -3.5 a 38.2, 12 baldes de 3.48
-3.50 -1.20 4.30 9.70 12.90 15.00 18.60 22.40 27.80 30.10 33.00 38.20
faixa: 7.0 a 7.0, 3 baldes de 0.00
7.00 7.00 7.00
```

**Exercício E731** · ★★★

A padaria ordena os pedidos do dia pelo valor e quer que pedidos de mesmo
valor fiquem na ordem de chegada. Escreva um bucket sort ESTÁVEL de
struct Pedido { char cliente; int valor; }, para valores de R$ 0 a R$ 99:
10 baldes, um para cada R$ 10 (balde = valor / 10), cada um uma lista
encadeada ordenada. Devolva os pedidos ao vetor, balde por balde, e libere
os nós. Pedidos (cliente:valor), na ordem de chegada:

```text
A:35 B:12 C:35 D:87 E:12 F:50 G:38 H:35 I:9
```

```text
Saída esperada:
I:9 B:12 E:12 A:35 C:35 H:35 G:38 F:50 D:87
```

---

## 0123 · Quickselect

### Conceito

Às vezes você não quer o vetor inteiro em ordem: quer um valor só. Ao procurar apartamento, você
anota nove aluguéis e quer saber o "típico". A média engana, porque um aluguel de luxo puxa o
número para cima. O valor típico é a **mediana**, quer dizer, o valor que fica no meio da lista
quando ela está em ordem. Ordenar tudo para achar a mediana funciona. Mas arruma posições que
ninguém pediu e custa O(n log n).

O problema geral se chama **seleção**: dado um vetor e um número `k`, achar o **k-ésimo menor**
elemento. É o elemento que ficaria na posição `k` se o vetor estivesse ordenado (CORMEN et al.,
2024, cap. 9). As posições são contadas a partir de 0, como em C. Então o mínimo é `k = 0`, o
máximo é `k = n - 1` e a mediana é `k = n / 2`. Com 9 aluguéis, a mediana é o elemento de
posição 4.

O **quickselect**, proposto por Hoare em 1961, usa a separação do quick sort, a função `separa`
do assunto 0095 (HOARE, 1961). Depois de uma separação, o pivô fica na sua posição **final**
`j`. Todos os menores estão à esquerda dele e todos os maiores, à direita. Com isso você já sabe
de que lado está o `k` procurado.

A regra para escolher o lado tem três casos. Se `j == k`, o pivô é o k-ésimo menor, e a busca
acaba. Se `k < j`, a resposta está entre os menores, à **esquerda**, e você pode esquecer tudo o
que está à direita. Se `k > j`, a resposta está à **direita**, e a esquerda sai da conta
(FEOFILOFF, 2009). Com os aluguéis, se o pivô cai na posição 2, a mediana (posição 4) está à
direita. Os três primeiros nunca mais são lidos.

Essa é a diferença para o quick sort, que depois de separar ordena os **dois**
lados. O quickselect segue **um lado só**. Como não há dois ramos para
acompanhar, a recursão vira um laço: um `while` que encolhe o intervalo
`[p, r]` até sobrar a resposta (FEOFILOFF, 2009). É a ideia do exercício E569,
do módulo 13.

O custo depende do pivô. Se ele cai perto do meio, cada separação descarta metade do que sobrou.
O trabalho total é `n + n/2 + n/4 + ...`, uma soma que fica abaixo de `2n`. Então o quickselect
é **O(n) em média**, contra O(n log n) de ordenar tudo. O caso ruim é o pivô cair sempre num
extremo, como num vetor já ordenado com o pivô no fim. Aí cada separação descarta um elemento
só, e o custo sobe para **O(n²)** (CORMEN et al., 2024, cap. 9).

Para não depender da ordem da entrada, sorteie o pivô. O Cormen chama essa versão de
`RANDOMIZED-SELECT`. O tempo esperado dela é O(n) para qualquer entrada, porque nenhuma ordem
dos dados força pivôs ruins sempre (CORMEN et al., 2024, cap. 9). Existe uma garantia ainda mais
forte. O algoritmo `SELECT`, conhecido como **mediana das medianas**, escolhe o pivô em três
passos: divide o vetor em grupos de 5, acha a mediana de cada grupo e usa a mediana dessas
medianas como pivô. Esse pivô é bom o bastante para garantir O(n) no **pior** caso (BLUM et al.,
1973).

A memória também é pouca. A versão com `while` usa só algumas variáveis, O(1) extra. A versão
recursiva faz a chamada como último passo da função. Isso se chama **recursão de cauda**, e o
gcc com `-O2` costuma transformá-la em laço. Sem a otimização, cada chamada empilha um quadro
novo, e no pior caso são `n` quadros (SEDGEWICK, 1998, cap. 7).

> [!WARNING]
> As posições começam em 0: "o 3º menor" é `k = 2`, e `quickselect(v, n, 3)` devolve o 4º. O
> quickselect também **muda a ordem do vetor**. Para manter a ordem original, passe uma cópia.

Aula visual, com mapa, desenhos e perguntas: [0123-aula.html](material/0123-aula.html).

### Exemplo

São nove aluguéis anotados, de R$ 980 a R$ 3100, e o típico é a mediana. O pivô 1300 cai na
posição 2, e a busca segue só pela direita.

<p align="center"><img src="material/0123-ideia.svg" alt="Diagrama da ideia: Quickselect" width="858"></p>

```c
#include <stdio.h>

void troca(int *a, int *b) {
    int aux = *a;
    *a = *b;
    *b = aux;
}

// separação de Lomuto (assunto 0095): pivô v[r]; devolve a posição final dele
int separa(int v[], int p, int r) {
    int pivo = v[r], j = p;
    for (int k = p; k < r; k++) {
        if (v[k] <= pivo) {
            troca(&v[j], &v[k]);
            j++;
        }
    }
    troca(&v[j], &v[r]);
    return j;
}

// devolve o elemento que ficaria na posição k (0, 1, ...) se v fosse ordenado
int quickselect(int v[], int n, int k) {
    int p = 0, r = n - 1;
    while (p < r) {
        int j = separa(v, p, r);
        printf("pivô %d na posição %d:", v[j], j);
        for (int i = p; i <= r; i++) {
            printf(" %d", v[i]);
        }
        if (j == k) {
            printf("  -> achou\n");
            return v[j];
        }
        if (k < j) {
            printf("  -> segue à esquerda\n");
            r = j - 1;                  // a resposta está em v[p..j-1]
        } else {
            printf("  -> segue à direita\n");
            p = j + 1;                  // a resposta está em v[j+1..r]
        }
    }
    return v[p];                        // sobrou um só
}

int main(void) {
    int alugueis[] = {1850, 1200, 2400, 980, 1450, 2050, 3100, 1600, 1300};
    int n = 9;

    int mediana = quickselect(alugueis, n, n / 2);
    printf("aluguel mediano: R$ %d\n", mediana);
    return 0;
}
// Saída:
// pivô 1300 na posição 2: 1200 980 1300 1850 1450 2050 3100 1600 2400  -> segue à direita
// pivô 2400 na posição 7: 1850 1450 2050 1600 2400 3100  -> segue à esquerda
// pivô 1600 na posição 4: 1450 1600 2050 1850  -> achou
// aluguel mediano: R$ 1600
```

Foram 8 + 5 + 3 = 16 comparações (o quick sort completo faz 18). Cada volta do
laço escolhe um lado e descarta o outro:

<p align="center"><img src="material/0123-fluxograma.svg" alt="Fluxograma: Quickselect" width="778"></p>

Mais exemplos para rodar:

- [`A245.c`](material/A245.c): O pódio sem ordenar a tabela
- [`A246.c`](material/A246.c): Pivô sorteado contra o vetor já ordenado

### Confira

1. Qual o 3º menor elemento de `{9, 2, 7, 4, 5}` e qual `k` o quickselect usa?

<details><summary>Resposta</summary>

É o 5, com `k = 2`. Ordenado, o vetor é `2 4 5 7 9`, e o 5 está na posição 2 (contando a partir de 0).

</details>

2. Qual `k` dá a mediana de um vetor de 1001 elementos?

<details><summary>Resposta</summary>

É `k = 500`, ou seja, `n / 2`. Na posição 500 há 500 elementos antes e 500 depois.

</details>

3. O quickselect com pivô no fim busca o mínimo (`k = 0`) num vetor de 1000 elementos já ordenado. Quantas comparações, aproximadamente?

<details><summary>Resposta</summary>

Cerca de 500 mil (`999 + 998 + ... + 1 = 499.500`). O pivô é sempre o maior, e cada separação descarta só um elemento. É o pior caso O(n²).

</details>

### Exercícios

**Exercício E733** · ★☆☆

A escola quer um resumo das notas de redação do simulado: a menor, a
segunda menor, a mediana, a segunda maior e a maior. Escreva o quickselect
(int quickselect(int v[], int n, int k), com a separação de Lomuto de
pivô v[r]) e int seleciona_copia(const int v[], int n, int k), que copia v
para um vetor local e roda o quickselect na cópia, para a lista ficar na
ordem original. Use para mostrar o resumo e, no fim, notas[0], para provar
que o vetor não mudou.

```text
Notas de 11 alunos: 720 480 860 640 920 560 700 380 800 600 680
```

```text
Saída esperada:
menor:       380
2ª menor:    480
mediana:     680
2ª maior:    860
maior:       920
primeira do vetor continua: 720
```

**Exercício E735** · ★★☆

Com um número PAR de valores, a mediana é a média dos dois do meio. O app
de entregas quer a mediana dos tempos de 10 entregas, sem ordenar o vetor.
Escreva o quickselect (Lomuto, pivô v[r]) e double mediana(int v[], int n),
que funciona para n par e ímpar, usando UM quickselect só. Confira no fim
com o qsort.

```text
Tempos (min), 10 entregas: 42 28 55 31 47 35 61 41 26 38
Com 9 entregas: os mesmos, sem o 38
```

```text
Saída esperada:
10 entregas: mediana 39.5 min
9 entregas:  mediana 41.0 min
conferindo: 38 e 41 no meio
```

**Exercício E736** · ★★☆

Quem cuida de servidores olha os PERCENTIS: o p90 é o tempo que 90% das
requisições não ultrapassam. Gere 50 tempos de resposta, em ms, com

```text
t[i] = 30 + (i * 37) % 50 * 4 + (i % 9 == 0 ? 600 : 0)
```

Escreva o quickselect (Lomuto, pivô v[r]) e int percentil(int v[], int n,
int pct), que devolve o valor da posição teto(pct * n / 100) - 1 da ordem
crescente. Mostre p50, p90 e p99. Depois ordene com qsort e confira as
posições 24, 44 e 49.

```text
Saída esperada:
p50: 138 ms
p90: 630 ms
p99: 826 ms
conferindo: 138, 630 e 826
```

**Exercício E737** · ★★★

A secretaria da faculdade tem 10001 matrículas, numeradas de 1 a 10001 e
já em ordem, e quer a matrícula mediana (a da posição 5000 do vetor).
Para fugir do pior caso do vetor ordenado, escreva um quickselect com
pivô sorteado. A cada passada do laço, sorteie a posição do pivô entre p
e r, troque-a com v[r] e só então faça a separação de Lomuto (pivô v[r],
comparação <=), contando as separações numa variável static. O sorteio
usa uma semente unsigned, que começa em 2025:

```text
semente = semente * 1103515245u + 12345u;
posição = p + (int) ((semente >> 16) % (unsigned) (r - p + 1));
```

```text
Saída esperada:
mediana: 5001 (19 separações)
```

---

## 0124 · Juntando tudo

### Conceito

Este módulo mostrou ordenações que fazem menos que n log n comparações. O assunto 0117 provou
que isso é impossível para quem só compara. As duas coisas são verdade porque essas ordenações
não dependem só de comparar. Elas trocam a comparação por **suposições sobre os dados**: a chave
é um inteiro numa faixa conhecida, os dígitos têm tamanho fixo, os reais se espalham por um
intervalo conhecido (CORMEN et al., 2024, cap. 8). Quando a suposição vale, o ganho é grande.
Quando falha, o resultado pode sair errado ou o programa pode escrever fora do vetor.

Pense num banco que registrou 1 milhão de Pix. Cada Pix tem um número, a hora em segundos desde
a meia-noite e o valor em centavos. O time de fraudes quer as transações em ordem de valor e a
linha do tempo do dia em ordem de horário. O `qsort` resolveria com uns 20 milhões de
comparações. Mas as chaves são inteiros: o horário vai de 0 a 86399 e o valor cabe em 4 bytes. É
o caso em que as ordenações lineares servem.

O `qsort` da biblioteca (assunto 0096) ordena qualquer tipo, e isso tem um preço. Ele recebe o
vetor como `void *` e move blocos de bytes do tamanho que você informar. Para decidir a ordem,
ele chama a sua função de comparação por um ponteiro para função. Ele não conhece o tipo do
registro nem a faixa da chave (KERNIGHAN; RITCHIE, 1989). As ordenações lineares usam justamente
essas informações que o `qsort` não tem.

Um dos relatórios tem **duas chaves**: horário e, no empate, valor. Os Pix do mesmo segundo
devem sair do menor para o maior valor. A solução vem do radix sort LSD do assunto 0121.
Primeiro ordene pela chave **menos** importante, o valor. Depois ordene pela mais importante, o
horário, com um método **estável**. A estabilidade mantém, dentro de cada segundo, a ordem de
valor que a primeira passada deixou (CORMEN et al., 2024, cap. 8). O counting sort com
`k = 86400` contadores faz essa segunda passada.

Para comparar os métodos, o exemplo mede o tempo com `clock()`, de `<time.h>`. Essa função
devolve o tempo de processador que o programa já gastou. A diferença entre duas chamadas,
dividida por `CLOCKS_PER_SEC`, dá o tempo em segundos (CPPREFERENCE, s.d.). O assunto 0118
mostra o cuidado com a divisão inteira.

Uma ordenação escrita à mão precisa de teste, e há um jeito simples de testar. Ordene uma cópia
dos dados com o `qsort`, que você sabe que está certo. Ordene outra cópia com o seu método.
Depois confira se as duas saem na mesma ordem. Se uma posição for diferente, o erro está no seu
código.

A tabela reúne os métodos do módulo e o `qsort`, para você escolher conforme o que sabe sobre os
dados. O shell sort e o quickselect funcionam com qualquer chave comparável. O counting, o radix
e o bucket dependem de uma suposição sobre as chaves. O `qsort` aceita qualquer tipo e qualquer
critério:

| Algoritmo | Custo | Memória extra | Estável | Quando usar |
| --- | --- | --- | --- | --- |
| shell sort | ~n^1,25 (Knuth: pior n^1,5) | O(1) | não | vetores médios, pouca memória, código curto |
| counting sort | O(n + k) | O(n + k) | sim | chaves inteiras num intervalo pequeno |
| radix sort | O(d · (n + b)) | O(n + b) | sim | inteiros ou strings de tamanho fixo |
| bucket sort | O(n) médio, O(n²) pior | O(n) | sim (inserindo depois dos iguais) | valores reais bem espalhados num intervalo conhecido |
| quickselect | O(n) médio, O(n²) pior | O(1) | não | o k-ésimo, a mediana, os k maiores, sem ordenar |
| qsort | O(n log n) na prática (o padrão C não garante) | depende da biblioteca | não garantido | qualquer tipo, qualquer critério |

As suposições aparecem também no código do exemplo. O radix sort do TAD supõe `centavos`
positivo. Um estorno com valor negativo tem o byte mais alto cheio de bits 1. Ele sairia no fim
do relatório, depois dos maiores valores. O exercício E726 mostra o conserto.

> [!WARNING]
> Chave fora da faixa escreve fora do vetor: um registro com
> `segundo = 86400` faz `c[86400]` estourar. Confira a faixa antes de usar o
> valor como índice.

Aula visual, com mapa, desenhos e perguntas: [0124-aula.html](material/0124-aula.html).

### Exemplo

Um banco registrou 1 milhão de Pix. O time de fraudes pede dois relatórios:
por **valor** e por **horário**, com os Pix do mesmo segundo do menor para o
maior valor. O TAD `pix.h` tem um registro de 12 bytes:

```c
typedef struct {
    uint32_t id;       // número da transação, na ordem em que chegou
    int32_t segundo;   // hora do dia, em segundos desde a meia-noite
    int32_t centavos;  // valor, em centavos (sempre positivo)
} Pix;
```

- `pix_por_valor`: **radix sort** em base 256 (assunto 0121) sobre
  `centavos`, quatro passadas com um vetor auxiliar;
- `pix_por_horario`: **counting sort** (assunto 0120) com `k = 86400`
  contadores (337 KB), menor que `n`;
- `pix_compara_valor`: a comparação para o `qsort`, usada no teste de tempo.

O `qsort` ordena uma cópia e o radix ordena outra. Os valores têm que sair na mesma ordem.
Depois, o counting sort reorganiza o vetor do radix pelo horário:

<p align="center"><img src="material/0124-ideia.svg" alt="Diagrama da ideia: Juntando tudo" width="858"></p>

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "pix.h"

#define N 1000000

// tempo de processador gasto desde inicio, em segundos
double desde(clock_t inicio) {
    return (double) (clock() - inicio) / CLOCKS_PER_SEC;
}

int main(void) {
    Pix *a = malloc(N * sizeof(Pix));
    Pix *b = malloc(N * sizeof(Pix));
    Pix *aux = malloc(N * sizeof(Pix));
    if (a == NULL || b == NULL || aux == NULL) {
        free(a);
        free(b);
        free(aux);
        return 1;
    }
    pix_gera(a, N, 2024);
    memcpy(b, a, N * sizeof(Pix));     // os mesmos dados nos dois vetores

    clock_t t = clock();
    qsort(a, N, sizeof(Pix), pix_compara_valor);
    printf("qsort pelo valor:      %.2f s\n", desde(t));

    t = clock();
    pix_por_valor(b, aux, N);
    printf("radix pelo valor:      %.2f s\n", desde(t));

    int iguais = 1;
    for (int i = 0; i < N; i++) {
        if (a[i].centavos != b[i].centavos) {
            iguais = 0;
        }
    }
    printf("mesma ordem de valores? %s\n", iguais ? "sim" : "não");

    // segunda chave: pelo horário. O counting sort é estável, então dentro
    // do mesmo segundo os Pix continuam em ordem de valor
    t = clock();
    bool ok = pix_por_horario(b, aux, N);
    printf("counting pelo horário: %.2f s\n", desde(t));
    if (ok) {
        printf("os 4 primeiros do dia:\n");
        for (int i = 0; i < 4; i++) {
            pix_mostra(&b[i]);
        }
    }
    free(a);
    free(b);
    free(aux);
    return 0;
}
// Saída (os tempos mudam a cada execução e de máquina para máquina):
// qsort pelo valor:      0.28 s
// radix pelo valor:      0.08 s
// mesma ordem de valores? sim
// counting pelo horário: 0.04 s
// os 4 primeiros do dia:
// #0024846 00:00:00 R$       1,98
// #0293406 00:00:00 R$       7,46
// #0871952 00:00:00 R$      14,86
// #0653423 00:00:00 R$      21,63
```

O radix levou menos de um terço do tempo do `qsort`. Os quatro primeiros do dia estão em ordem
de valor. Isso mostra que a segunda ordenação manteve a ordem deixada pela primeira.

<p align="center"><img src="material/0124-fluxograma.svg" alt="Fluxograma: Juntando tudo" width="374"></p>

Mais exemplos para rodar:

- [`A247.c`](material/A247.c): Os maiores Pix do dia, sem ordenar o dia
- [`A248.c`](material/A248.c): Três ordenações, o mesmo resultado

### Confira

1. O sistema ordena 1 milhão de alunos pela nota, inteira de 0 a 10. Qual método serve melhor e qual o custo?

<details><summary>Resposta</summary>

O counting sort, com `k = 11` contadores e custo Θ(n + 11), linear. A chave é um inteiro num intervalo pequeno.

</details>

2. Você precisa ordenar por turma e, dentro de cada turma, por nome, com um método estável por passada. Em que ordem faz as passadas?

<details><summary>Resposta</summary>

Primeiro por nome, depois por turma. A estabilidade da passada por turma mantém a ordem de nomes dentro de cada turma.

</details>

3. Como testar uma ordenação nova, escrita à mão, sem confiar só em olhar a saída?

<details><summary>Resposta</summary>

Ordene uma cópia dos dados com o `qsort` e a outra com o seu método, e compare posição por posição. Se alguma for diferente, o erro está no seu código.

</details>

### Exercícios

**Exercício E739** · ★☆☆

Use o TAD pix.h (está na pasta) para um teste pequeno antes de rodar com
um milhão. Gere 8 Pix com pix_gera e a semente 5, ordene pelo horário com
pix_por_horario e mostre a linha do tempo com pix_mostra. Depois ordene
pelo valor com pix_por_valor e mostre o Pix de menor e o de maior valor.

```text
Saída esperada:
linha do tempo:
#0000001 06:37:44 R$      46,82
#0000003 07:00:16 R$      71,08
#0000008 07:23:43 R$      88,39
#0000002 10:58:31 R$      14,80
#0000007 12:02:53 R$      50,89
#0000006 14:11:55 R$      87,07
#0000005 14:28:08 R$    3960,62
#0000004 15:23:46 R$      88,47
menor: #0000002 10:58:31 R$      14,80
maior: #0000005 14:28:08 R$    3960,62
```

```bash
gcc ~/LPEDC/material/E739.c ~/LPEDC/material/0124-pix.c -o ~/LPEDC/material/E739 && ~/LPEDC/material/E739
```

**Exercício E741** · ★★☆

O texto ordenou pelo valor e DEPOIS pelo horário para ter a linha do
tempo com os empates de segundo em ordem de valor. E se fizer na ordem
contrária? Escreva bool em_ordem(const Pix v[], int n, bool
horario_primeiro), que confere se v está em ordem de (horário, valor) ou,
com horario_primeiro = false, de (valor, horário). Depois, com 200 mil Pix
(semente 77) em dois vetores iguais, faça as duas ordens de passadas e
confira.

```text
Saída esperada:
valor, depois horário: (horário, valor)? sim
horário, depois valor: (horário, valor)? não
horário, depois valor: (valor, horário)? sim
```

```bash
gcc ~/LPEDC/material/E741.c ~/LPEDC/material/0124-pix.c -o ~/LPEDC/material/E741 && ~/LPEDC/material/E741
```

**Exercício E742** · ★★☆

O time de fraudes quer duas estatísticas dos valores do dia: a mediana
(posição N / 2) e o p99 (posição 989999 de 1 milhão, pela regra do posto
mais próximo). Para economizar, copie só os valores (os centavos) para um
vetor de int, 4 MB em vez dos 12 MB dos registros, e use o quickselect
nele, com pivô do meio. Depois confira: ordene os registros com
pix_por_valor e compare as duas posições.

```text
Saída esperada:
mediana: R$ 56,98
p99:     R$ 9160,98
conferindo com o radix: iguais
```

```bash
gcc ~/LPEDC/material/E742.c ~/LPEDC/material/0124-pix.c -o ~/LPEDC/material/E742 && ~/LPEDC/material/E742
```

**Exercício E744** · ★★★

Nenhum Pix passa de R$ 9999,99: o byte 3 do valor é sempre zero e a
quarta passada do radix copia 12 MB à toa. Escreva int radix_esperto(Pix
v[], Pix aux[], int n), radix em base 256 pelo valor que pula a passada
quando TODOS os bytes caem no mesmo balde (algum c[x] == n) e devolve
quantas passadas fez, com o resultado em v. No main (pix.h), com N =
1000000 e pix_gera com a semente 2024, rode radix_esperto numa cópia e
pix_por_valor em outra e compare os ids (os dois são estáveis), para os
valores do dia e para valores até R$ 2,55 (centavos %= 256).

```text
Saída esperada:
valores do dia:      3 passadas de 4, igual ao pix_por_valor? sim
valores até R$ 2,55: 1 passada de 4, igual ao pix_por_valor? sim
```

```bash
gcc ~/LPEDC/material/E744.c ~/LPEDC/material/0124-pix.c -o ~/LPEDC/material/E744 && ~/LPEDC/material/E744
```

---

## Lista do módulo

30 exercícios que misturam os assuntos do módulo, no ritmo da prova. Arquivos P1801.c a P1830.c, em `material/`; resoluções em `_respostas/18-ordenacao-linear/lista/`.

### ★☆☆ Aquecimento

**Exercício P1801** · ★☆☆ · Counting sort passo a passo: o vetor C e a saída

No posto de vacinação, as idades das 10 crianças da fila (0 a 4 anos) vão
para o relatório em ordem. Escreva do zero o counting sort do Cormen e
mostre o estado dos vetores como a prova pede:

1. C depois da contagem (C[x] = quantas crianças têm x anos);
2. C depois das somas acumuladas (C[x] = quantas têm idade <= x);
3. cada passo da colocação, de trás para frente: o valor, a posição em que
ele entra na saída B e o vetor C logo depois;
4. o vetor B no fim.

Use posições de 0 a n - 1 (em C, decremente antes de usar).

```text
Saída esperada:
Contagem: C = 1 3 1 2 3
Acumulado: C = 1 4 5 7 10
A[9] = 1 vai para B[3] | C = 1 3 5 7 10
A[8] = 3 vai para B[6] | C = 1 3 5 6 10
A[7] = 4 vai para B[9] | C = 1 3 5 6 9
A[6] = 1 vai para B[2] | C = 1 2 5 6 9
A[5] = 2 vai para B[4] | C = 1 2 4 6 9
A[4] = 0 vai para B[0] | C = 0 2 4 6 9
A[3] = 4 vai para B[8] | C = 0 2 4 6 8
A[2] = 3 vai para B[5] | C = 0 2 4 5 8
A[1] = 1 vai para B[1] | C = 0 1 4 5 8
A[0] = 4 vai para B[7] | C = 0 1 4 5 7
B = 0 1 1 1 2 3 3 4 4 4
```

**Resposta esperada:** C = 1 3 1 2 3 depois da contagem, 1 4 5 7 10 depois das somas, e B = 0 1 1 1 2 3 3 4 4 4.

---

**Exercício P1802** · ★☆☆ · Shell sort com os saltos de Shell: n/2, n/4, ..., 1

Os saltos originais de Donald Shell (1959) são n/2, n/4, ..., 1 (divisão
inteira). Ordene as alturas, em cm, dos 10 atletas do time de basquete da
escola com essa sequência e mostre o vetor depois de cada passada, junto
com o salto e as comparações feitas naquela passada.

Cada passada com salto h é um insertion sort que compara v[j] com
v[j - h] em vez de v[j - 1].

```text
Saída esperada:
início: 190 175 201 168 183 178 194 172 186 181
h = 5:  178 175 172 168 181 190 194 201 186 183  (5 comparações)
h = 2:  172 168 178 175 181 183 186 190 194 201  (11 comparações)
h = 1:  168 172 175 178 181 183 186 190 194 201  (10 comparações)
```

**Resposta esperada:** o vetor final 168 172 175 178 181 183 186 190 194 201, com 5, 11 e 10 comparações nas três passadas.

---

**Exercício P1803** · ★☆☆ · Radix com base 100: dois dígitos por passada

As matrículas dos calouros têm 6 dígitos. Em base 10, o radix sort LSD faz
6 passadas. Em base 100, cada "dígito" é um par de dígitos decimais (de 00
a 99), e bastam 3 passadas: (m / 1) % 100, (m / 100) % 100 e
(m / 10000) % 100.

Escreva o radix sort LSD em base 100, com um counting sort estável de 100
posições em cada passada, e mostre o vetor depois de cada passada, com o
divisor usado.

```text
Saída esperada:
div     1: 230105 190305 241012 241077 210477 230388 180399
div   100: 230105 190305 230388 180399 210477 241012 241077
div 10000: 180399 190305 210477 230105 230388 241012 241077
```

**Resposta esperada:** na primeira passada, 230105 e 190305 (final 05) vêm antes de 241012; no fim, 180399 190305 210477 230105 230388 241012 241077.

---

**Exercício P1804** · ★☆☆ · Bucket sort da ocupação dos voos

A companhia aérea guarda a taxa de ocupação de cada voo do dia como um
número em [0, 1): 0.87 é 87% dos assentos. Ordene as 10 taxas do esqueleto
com o bucket sort do Cormen: n = 10 baldes, o valor x vai para o balde
⌊10 x⌋, cada balde é uma lista encadeada (malloc) mantida em ordem por
inserção, e no fim os baldes são concatenados em ordem.

Mostre o conteúdo de cada balde não vazio e o vetor ordenado. Libere todos
os nós.

```text
Saída esperada:
balde 0: 0.05
balde 1: 0.12
balde 3: 0.31 0.36
balde 5: 0.52
balde 7: 0.79
balde 8: 0.84 0.87 0.88
balde 9: 0.99
ordenado: 0.05 0.12 0.31 0.36 0.52 0.79 0.84 0.87 0.88 0.99
```

**Resposta esperada:** baldes 0, 1, 3, 5, 7, 8 e 9 ocupados; o vetor ordenado começa em 0.05 e termina em 0.99.

---

**Exercício P1805** · ★☆☆ · O 3º posto mais barato, partição por partição

O app de combustível tem o preço do litro (em centavos) em 9 postos de
Manaus e quer o 3º MENOR preço sem ordenar tudo. Escreva o quickselect com
a partição de Lomuto (pivô = último elemento do pedaço) e mostre cada
partição: o pedaço [ini, fim], o pivô, a posição final dele e para que lado
a busca continua. Use k a partir de 1 (k = 1 é o menor).

```text
Saída esperada:
[0, 8] pivô 594 foi para 3 -> esquerda
[0, 2] pivô 579 foi para 1 -> direita
[2, 2] pivô 589 foi para 2 -> achou
3º menor preço: 589 centavos (R$ 5,89)
```

**Resposta esperada:** três partições, e o 3º menor preço é 589 centavos (R$ 5,89).

---

**Exercício P1806** · ★☆☆ · De trás para frente ou da frente para trás?

As inscrições da corrida de rua chegam em ordem de inscrição, cada uma com
o nome e a categoria (0 = 5 km, 1 = 10 km, 2 = meia, 3 = maratona). A
organização quer a lista por categoria e, dentro dela, na ORDEM DE
INSCRIÇÃO: é preciso uma ordenação ESTÁVEL.

Complete o counting sort por categoria com um parâmetro bool de_tras: com
true, a colocação anda de n - 1 até 0 (a versão do Cormen); com false,
anda de 0 até n - 1, mas continua usando --c[x]. Mostre as duas saídas e
diga, para cada uma, se ficou estável (compare a ordem dos nomes dentro de
cada categoria com a ordem de inscrição, guardada no campo ordem).

```text
Saída esperada:
de trás: Bruno(0) Elis(0) Ana(1) Davi(1) Gil(1) Fabio(2) Carla(3) Hana(3) -> estável
da frente: Elis(0) Bruno(0) Gil(1) Davi(1) Ana(1) Fabio(2) Hana(3) Carla(3) -> NÃO estável
```

**Resposta esperada:** de trás para frente é estável (Ana antes de Davi nos 10 km); da frente para trás, não.

---

**Exercício P1807** · ★☆☆ · Quantas corridas entre R$ 10 e R$ 20? Em O(1)

O app de transporte registrou o valor (em reais inteiros, de 0 a 50) das
20 corridas da manhã. O gerente vai fazer várias perguntas do tipo
"quantas corridas custaram entre a e b reais?".

O vetor acumulado do counting sort responde cada pergunta em O(1): depois
de um pré-processamento Θ(n + k), C[x] = quantas corridas custaram <= x, e
a resposta para [a, b] é C[b] - C[a - 1] (com C[-1] = 0). Escreva o
pré-processamento e a função int entre(const int c[], int a, int b), e
responda às perguntas do esqueleto.

```text
Saída esperada:
Entre R$ 10 e R$ 20:  9 corridas
Entre R$  0 e R$ 50: 20 corridas
Entre R$  0 e R$  9:  4 corridas
Entre R$ 15 e R$ 15:  2 corridas
Entre R$ 30 e R$ 50:  4 corridas
```

**Resposta esperada:** 9 corridas entre R$ 10 e R$ 20, 20 no total, 4 até R$ 9 e 2 de exatamente R$ 15.

---

**Exercício P1808** · ★☆☆ · Radix sort bit a bit: zeros na frente, uns atrás

O radix sort não precisa de base 10: em base 2, cada passada olha um bit.
Com um bit só, o counting sort vira uma SEPARAÇÃO ESTÁVEL: primeiro todos
os que têm aquele bit 0, na ordem em que estão, depois todos os que têm 1,
também na ordem.

Os códigos das 8 linhas de um terminal de ônibus vão de 0 a 15 (4 bits).
Escreva a passada (bit b: (x >> b) & 1) e rode o radix LSD do bit 0 ao
bit 3, mostrando o vetor em binário e em decimal depois de cada passada.

```text
Saída esperada:
início 1100 0101 1001 1110 0011 1010 0110 1011 | 12 5 9 14 3 10 6 11
bit 0   1100 1110 1010 0110 0101 1001 0011 1011 | 12 14 10 6 5 9 3 11
bit 1   1100 0101 1001 1110 1010 0110 0011 1011 | 12 5 9 14 10 6 3 11
bit 2   1001 1010 0011 1011 1100 0101 1110 0110 | 9 10 3 11 12 5 14 6
bit 3   0011 0101 0110 1001 1010 1011 1100 1110 | 3 5 6 9 10 11 12 14
```

**Resposta esperada:** no fim, 0011 0101 0110 1001 1010 1011 1100 1110 (3 5 6 9 10 11 12 14).

---

**Exercício P1809** · ★☆☆ · A tabela do campeonato em ordem decrescente, estável

No campeonato de futsal do bairro, os times já estão em ordem alfabética.
A tabela tem de sair por PONTOS, do maior para o menor, e os empatados
continuam em ordem alfabética. Os pontos vão de 0 a 15.

Complete o counting sort decrescente e estável. Para isso, ordene pela chave
invertida, MAX - pontos, em ordem crescente. Quem tem mais pontos tem chave
menor e vai para o começo, e a estabilidade do counting sort preserva a
ordem alfabética dos empates.

```text
Saída esperada:
1. Goias            15
2. Para             12
3. Amazonas          9
4. Bahia             9
5. Ceara             9
6. Espirito Santo    7
7. Fortaleza         4
8. Distrito Federal  2
```

**Resposta esperada:** Goias 15, Para 12, Amazonas 9, Bahia 9, Ceara 9, Espirito Santo 7, Fortaleza 4, Distrito Federal 2.

---

**Exercício P1810** · ★☆☆ · Conserte o counting sort das notas

Conserte o programa. Ele ordena as notas (inteiras, de 0 a 10) de 12 alunos
com counting sort, mas tem DOIS erros de propósito, e os dois são de
índice. Rode com ./rodar: o AddressSanitizer acusa leitura e escrita fora
do vetor c (stack-buffer-overflow). Ache os dois, conserte e confira a
saída:

```text
Saída esperada:
0 3 4 5 5 6 7 7 8 9 10 10
```

### ★★☆ Para pensar

**Exercício P1811** · ★★☆ · Quatro sequências de saltos no mesmo shell sort

O shell sort é o mesmo algoritmo com qualquer sequência de saltos que
termine em 1, mas o desempenho muda muito. Compare quatro:

- Shell (1959): n/2, n/4, ..., 1;
- Hibbard (1963): 2^k - 1 (1, 3, 7, 15, 31, ...);
- Knuth (1973): h = 3h + 1 (1, 4, 13, 40, 121, ...), começando no maior
h < n/3;
- Sedgewick (1986): 4^k + 3 · 2^(k-1) + 1, com 1 no começo (1, 8, 23, 77,
281, 1073, 4193, ...).

Escreva shell(v, n, saltos, ns), que recebe os saltos em ordem DECRESCENTE,
e conte as comparações. Ordene cópias dos mesmos tempos de entrega (gerados
no esqueleto) para n = 1000 e n = 10000, confira que ficaram ordenados e
mostre as comparações de cada sequência e do insertion sort puro.

```text
Saída esperada:
             n = 1000  n = 10000
Shell           14923     258585
Hibbard         14298     231869
Knuth           13674     233094
Sedgewick       15546     221889
insertion      256897   24710349
Todos ordenados: sim
```

**Resposta esperada:** o insertion sort fica perto de n²/4 (24,7 milhões com n = 10000, contra uns 230 mil das sequências). Com n = 1000 as quatro empatam perto de 15 mil; com n = 10000, Shell é a pior (258585) e Sedgewick, a melhor (221889). A diferença cresce com n.

---

**Exercício P1812** · ★★☆ · Radix LSD mostrando o vetor C de cada passada

Na prova, o radix sort aparece como "qual é o vetor depois da segunda
passada?" e o counting sort como "qual é o vetor C?". Junte os dois: ordene
os 8 códigos de rastreio (3 dígitos) de uma agência dos Correios com radix
LSD em base 10 e, em CADA passada, mostre:

- o dígito usado de cada número;
- o vetor C depois das somas acumuladas (C[d] = quantos têm dígito <= d);
- o vetor depois da passada.

```text
Saída esperada:
Passada div = 1
dígitos: 5 1 2 7 3 0 5 1
C acumulado: 1 3 4 5 5 7 7 8 8 8
vetor: 540 331 801 902 283 465 615 747
Passada div = 10
dígitos: 4 3 0 0 8 6 1 4
C acumulado: 2 3 3 4 6 6 7 7 8 8
vetor: 801 902 615 331 540 747 465 283
Passada div = 100
dígitos: 8 9 6 3 5 7 4 2
C acumulado: 0 0 1 2 3 4 5 6 7 8
vetor: 283 331 465 540 615 747 801 902
```

**Resposta esperada:** depois das unidades, 540 801 331 902 283 465 615 747; depois das dezenas, 801 902 615 331 540 747 465 283; no fim, 283 331 465 540 615 747 801 902.

---

**Exercício P1813** · ★★☆ · Três chaves, três passadas estáveis

A central de suporte quer os chamados ordenados por PRIORIDADE (0 a 3, 0
é a mais urgente), depois por SETOR (0 a 4) e, dentro disso, pelo MINUTO em
que chegaram (0 a 59). Em vez de um comparador com três critérios, use o
truque do radix: passadas estáveis, da chave MENOS significativa para a
MAIS significativa.

Escreva um counting sort genérico que recebe a função da chave:

```text
void counting(Chamado v[], int n, int (*chave)(const Chamado *), int k);
```

e faça três passadas: por minuto, por setor e por prioridade, mostrando a
ordem dos chamados depois de cada uma e, no fim, os campos de cada um.

```text
Saída esperada:
por minuto:     #4 #5 #1 #3 #7 #2 #6 #8
por setor:      #5 #8 #3 #6 #4 #2 #1 #7
por prioridade: #3 #6 #1 #8 #4 #2 #7 #5
  #3 prioridade 0, setor 1, minuto 15
  #6 prioridade 0, setor 1, minuto 40
  #1 prioridade 0, setor 3, minuto 12
  #8 prioridade 1, setor 0, minuto 59
  #4 prioridade 1, setor 2, minuto  5
  #2 prioridade 1, setor 2, minuto 33
  #7 prioridade 2, setor 4, minuto 20
  #5 prioridade 3, setor 0, minuto  8
```

**Resposta esperada:** no fim, #3 #6 #1 #8 #4 #2 #7 #5. Em #4 e #2, mesma prioridade e setor, e o minuto 5 vem antes do 33 porque a primeira passada deixou os dois nessa ordem.

---

**Exercício P1814** · ★★☆ · Mediana: quickselect contra ordenar tudo

Para achar a mediana do tempo de espera de 1001 pacientes de uma UBS, não
é preciso ordenar: o quickselect acha o elemento de posição 500 (a partir
de 0) em tempo médio Θ(n). Confira contando comparações.

Escreva o quickselect (Lomuto, pivô no último) e um merge sort, os dois
contando comparações entre elementos, e mostre a mediana e as comparações
de cada um em dois vetores:

- os tempos sorteados do esqueleto;
- os mesmos tempos JÁ ORDENADOS (o pior caso do pivô no último).

```text
Saída esperada:
sorteado:
  quickselect: mediana 118,   5351 comparações
  merge sort:  mediana 118,   8693 comparações
ordenado:
  quickselect: mediana 118,  90220 comparações
  merge sort:  mediana 118,   5049 comparações
```

**Resposta esperada:** a mesma mediana (118) nos quatro casos; no vetor sorteado, o quickselect faz 5351 comparações contra 8693 do merge sort; no ordenado, o quickselect sobe para 90220, e o merge sort cai para 5049.

---

**Exercício P1815** · ★★☆ · Bucket sort fora de [0, 1): as temperaturas de Manaus

O bucket sort do Cormen supõe valores em [0, 1). As máximas diárias de
Manaus num mês vão de uns 23 °C a uns 38 °C. Para usar baldes, NORMALIZE:
com mín e máx do vetor, o valor x vai para o balde

```text
b = (int)((x - mín) / (máx - mín) * n)
```

e o máximo (que daria b = n) vai para o balde n - 1. Ordene as 12
temperaturas do esqueleto com n baldes (listas encadeadas em ordem, com
malloc), mostre os baldes não vazios e o vetor ordenado.

```text
Saída esperada:
balde  0: 22.9
balde  3: 27.3
balde  5: 29.5
balde  6: 30.7 31.2
balde  7: 32.4
balde  8: 33.8 34.1
balde  9: 35.0
balde 10: 36.4
balde 11: 37.6 38.1
ordenado: 22.9 27.3 29.5 30.7 31.2 32.4 33.8 34.1 35.0 36.4 37.6 38.1
```

**Resposta esperada:** 12 baldes, o 0 com 22.9 e o 11 com 37.6 e 38.1; o vetor ordenado vai de 22.9 a 38.1.

---

**Exercício P1816** · ★★☆ · Os rios do Amazonas ordenados pelo tamanho do nome

Um app de geografia quer mostrar os rios do esqueleto agrupados pelo
NÚMERO DE LETRAS do nome, do mais curto para o mais longo, e, dentro de
cada tamanho, na ordem em que estão na lista.

Ordene o vetor de strings (const char *) com counting sort estável pela
chave strlen(nome). Os nomes têm até 12 letras. Mostre os grupos com o
tamanho na frente e, depois, o vetor C como fica no fim da colocação:
com os decrementos, cada C[x] passa a apontar o INÍCIO do bloco x.

```text
Saída esperada:
3 letras: Ica
5 letras: Negro Purus Jurua
6 letras: Japura Javari Uatuma
7 letras: Madeira Tapajos
8 letras: Solimoes
9 letras: Trombetas
C (depois da colocação, início de cada bloco): 0 0 0 0 1 1 4 7 9 10 11 11 11
```

**Resposta esperada:** 3 letras: Ica; 5: Negro Purus Jurua; 6: Japura Javari Uatuma; 7: Madeira Tapajos; 8: Solimoes; 9: Trombetas.

---

**Exercício P1817** · ★★☆ · Conserte o radix sort das encomendas

Conserte o programa. A transportadora ordena os pesos das encomendas (em
gramas) com radix sort LSD em base 10, mas o colega deixou DOIS erros de
propósito. Não há erro de memória; o resultado é que sai fora de ordem:

```text
Saída que aparece:
45 3005 120 1250 340 12400 870 9800
```

Depois do conserto:

```text
Saída esperada:
45 120 340 870 1250 3005 9800 12400
```

---

**Exercício P1818** · ★★☆ · Onde pôr o depósito: a mediana ponderada

Uma rede tem 7 lojas ao longo da Av. Torquato Tapajós, cada uma num km
(de 0 a 30) e com um número de entregas por dia (o peso). O depósito vai
num km p, e o custo diário é a soma de peso · |km - p|. O melhor p é a
MEDIANA PONDERADA (problema 9-2 do Cormen): ordene as lojas pelo km e ande
somando os pesos; o primeiro km em que a soma chega à metade do peso total
é a resposta.

Ordene as lojas pelo km com counting sort (os km são inteiros pequenos),
ache a mediana ponderada e mostre o custo em quatro candidatos: a mediana
ponderada, a mediana simples dos km (sem pesos), a média ponderada
arredondada e o melhor km por força bruta (testando de 0 a 30).

```text
Saída esperada:
km  2 Cidade Nova          peso  5, acumulado  5 de 23
km  5 Novo Israel          peso  1, acumulado  6 de 23
km  7 Lago Azul            peso  2, acumulado  8 de 23
km 12 Monte das Oliveiras  peso  1, acumulado  9 de 23
km 18 Santa Etelvina       peso  1, acumulado 10 de 23
km 21 Colonia              peso  2, acumulado 12 de 23
Mediana ponderada: km 21, custo 206
Força bruta:       km 21, custo 206
Mediana simples:   km 12, custo 245
Média ponderada:   km 17, custo 220
```

**Resposta esperada:** mediana ponderada no km 21, com custo 206; a força bruta concorda; a mediana simples (km 12) custa 245 e a média (km 17), 220.

---

**Exercício P1819** · ★★☆ · Qual base para o radix? Conte as operações

O radix sort LSD de inteiros sem sinal de 32 bits pode olhar r bits por
passada (base b = 2^r): são ⌈32 / r⌉ passadas de Θ(n + b) cada. Base
pequena faz muitas passadas; base grande faz poucas, mas cada uma paga o
vetor C de b posições.

Escreva radix(v, n, r), que funciona para r = 1, 4, 8 e 16, e conte as
operações: cada passada soma n (contagem) + b (somas acumuladas) + n
(colocação) + n (cópia de volta). Ordene cópias dos mesmos 100000 códigos
de produto (sorteados no esqueleto) com cada r, confira o resultado e
mostre passadas, operações e operações por elemento. Depois, repita com só
n = 1000 elementos.

```text
Saída esperada:
n = 100000
  r =  1: 32 passadas, 9600064 operações ( 96.0 por item), ordenado
  r =  4:  8 passadas, 2400128 operações ( 24.0 por item), ordenado
  r =  8:  4 passadas, 1201024 operações ( 12.0 por item), ordenado
  r = 16:  2 passadas,  731072 operações (  7.3 por item), ordenado
n = 1000
  r =  1: 32 passadas,   96064 operações ( 96.1 por item), ordenado
  r =  4:  8 passadas,   24128 operações ( 24.1 por item), ordenado
  r =  8:  4 passadas,   13024 operações ( 13.0 por item), ordenado
  r = 16:  2 passadas,  137072 operações (137.1 por item), ordenado
```

**Resposta esperada:** com n = 100000, r = 16 ganha (731072 operações, contra 1201024 de r = 8); com n = 1000, r = 8 ganha (13024, contra 137072 de r = 16).

---

**Exercício P1820** · ★★☆ · Counting sort custa n + k: quando o k atrapalha

O counting sort é Θ(n + k): linear em n, mas paga o tamanho k do intervalo
das chaves. Com k pequeno é imbatível; com k enorme, perde até para uma
ordenação por comparação.

Ordene n = 1000 valores sorteados com chaves em [0, k), para k = 10, 1000,
100000 e 1000000, com counting sort e com merge sort. Conte as operações
do counting sort (n na contagem + k nas somas + n na colocação) e as
comparações do merge sort. Mostre as contagens e quem ganhou, e confira que
os dois resultados são iguais.

```text
Saída esperada:
      k  counting   merge  vencedor  iguais
     10      2010    8507  counting  sim
   1000      3000    8719  counting  sim
 100000    102000    8706  merge     sim
1000000   1002000    8712  merge     sim
```

**Resposta esperada:** counting ganha com k = 10 e k = 1000 (2010 e 3000 operações); merge ganha com k = 100000 e 1000000.

### ★★★ Desafio

**Exercício P1821** · ★★★ · O painel de partidas do aeroporto

O painel de partidas do aeroporto de Manaus mostra os voos dos próximos
dias por DIA, HORA e MINUTO e, no mesmo horário, pelo NÚMERO do voo. Os
registros chegam fora de ordem (vetor do esqueleto).

Monte a ordem com passadas estáveis de counting sort, da chave menos
significativa para a mais: número do voo (de 0 a 9999), minuto, hora e
dia. Use um único counting sort genérico, que recebe a chave por ponteiro
de função e o tamanho do intervalo. Mostre a ordem dos números de voo
depois de cada passada, o painel final e a conferência com o qsort usando
um comparador de quatro critérios.

```text
Saída esperada:
por número: 1190 1501 1502 1777 2011 2210 2788 3320 3999 4410
por minuto: 1777 3999 2788 3320 1502 2210 1190 1501 4410 2011
por hora:   1502 2210 1777 3999 2788 3320 2011 1190 1501 4410
por dia:    1502 1190 1501 2210 2788 3320 2011 1777 3999 4410
Data  Hora    Voo  Destino
09/11 06:15  1502  Brasilia
09/11 21:30  1190  Boa Vista
09/11 21:30  1501  Brasilia
10/11 06:15  2210  Porto Velho
10/11 14:05  2788  Sao Paulo
10/11 14:05  3320  Belem
10/11 14:50  2011  Santarem
11/11 08:00  1777  Rio
11/11 08:00  3999  Recife
11/11 23:40  4410  Fortaleza
qsort concorda: sim
```

**Resposta esperada:** o painel começa com o voo 1502 do dia 9 às 06:15 e termina com o 4410 do dia 11 às 23:40; o qsort concorda.

---

**Exercício P1822** · ★★★ · Radix MSD: os municípios em ordem alfabética

O radix LSD precisa de chaves do mesmo tamanho. O radix MSD (do dígito
MAIS significativo) não: ele separa as strings pela primeira letra com um
counting sort e, dentro de cada grupo, resolve RECURSIVAMENTE pela segunda
letra, e assim por diante. Uma string que já acabou (o '\0' na posição d)
vai para o grupo 0 e fica antes de todas as que continuam: é por isso que
"mana" viria antes de "manaus".

Escreva msd(v, ini, fim, d), que ordena os ponteiros v[ini..fim] olhando a
posição d (grupos de 0 a 256, com o caractere + 1 e 0 para o fim da string),
com um vetor auxiliar de ponteiros (pode acrescentar um parâmetro que diga
se a chamada mostra os grupos, para só a primeira mostrar). Ordene os 15 municípios do esqueleto,
conte as chamadas, mostre os grupos do primeiro nível (a letra e quantos
nomes) e o vetor final (5 por linha), e confira com strcmp que ficou em
ordem.

```text
Saída esperada:
Primeiro nível: b(2) c(3) h(1) i(2) m(4) p(1) t(2)
barcelos borba careiro coari codajas
humaita iranduba itacoatiara manacapuru manaus
manicore maues parintins tabatinga tefe
Chamadas: 10 | em ordem pelo strcmp: sim
```

**Resposta esperada:** o primeiro nível tem b(2) c(3) h(1) i(2) m(4) p(1) t(2); a ordem final vai de barcelos a tefe; strcmp confirma.

---

**Exercício P1823** · ★★★ · O ponto de encontro da turma: duas medianas

Nove amigos moram em esquinas de um bairro em grade, e cada um anda pelas
ruas (distância de Manhattan: |x1 - x2| + |y1 - y2| quarteirões). Em que
esquina marcar o churrasco para que a SOMA das distâncias seja a menor
possível?

Como a distância separa x e y, o problema se divide em dois de uma dimensão,
e em uma dimensão a soma de |x - p| é mínima na MEDIANA. Logo, o melhor
ponto é (mediana dos x, mediana dos y), e cada mediana sai de um
quickselect em Θ(n) médio, sem ordenar nada.

Escreva o quickselect (Lomuto, pivô no último; trabalhe em cópias, porque
ele bagunça o vetor) e mostre: o ponto das medianas e a soma das distâncias
nele; o "centro de massa" (médias arredondadas) e a soma nele; e o melhor
ponto por força bruta, testando todas as esquinas de 0 a 20 nos dois
eixos, para conferir.

```text
Saída esperada:
Medianas: (6, 5), soma 67
Centro de massa: (8, 7), soma 75
Força bruta: (6, 5), soma 67
```

**Resposta esperada:** medianas em (6, 5) com soma 67; o centro de massa (8, 7) dá 75; a força bruta confirma (6, 5) e 67.

---

**Exercício P1824** · ★★★ · Por dentro da análise do bucket sort

A análise do bucket sort no Cormen diz: com n valores uniformes em [0, 1)
e n baldes, o número n_i de itens no balde i segue uma distribuição
binomial, E[n_i²] = 2 - 1/n, e o tempo esperado é Θ(n). Confira no
computador.

Gere n = 10000 valores com o gerador do esqueleto, faça o bucket sort
completo (listas encadeadas com malloc, inserção em ordem contando as
comparações, concatenação, free de tudo) e mostre:

- o histograma da ocupação: quantos baldes ficaram com 0, 1, 2, ...
itens, ao lado do esperado pela aproximação de Poisson, n · e^(-1) / j!;
- a soma dos n_i², comparada com n · (2 - 1/n);
- as comparações da inserção, comparadas com a soma dos n_i (n_i - 1)/2
(o pior caso dentro de cada balde) e com n;
- se o vetor final ficou ordenado.

```text
Saída esperada:
itens  baldes  esperado
    0    3663      3679
    1    3736      3679
    2    1776      1839
    3     634       613
    4     149       153
    5      38        31
    6       4         5
Soma dos n_i²: 20024 (esperado n(2 - 1/n) = 19999)
Comparações: 4559 (pior caso nos baldes: 5012; n = 10000)
Ordenado: sim
```

**Resposta esperada:** 3663 baldes vazios (Poisson: 3679), 3736 com 1 item, 1776 com 2 e 634 com 3; soma dos n_i² 20024 (esperado 19999); 4559 comparações, menos de uma por item; ordenado.

```bash
gcc ~/LPEDC/material/P1824.c -o ~/LPEDC/material/P1824 -lm && ~/LPEDC/material/P1824
```

---

**Exercício P1825** · ★★★ · Counting sort sem vetor de saída: as camisas no lugar

O counting sort do Cormen precisa de um vetor de saída B do tamanho da
entrada. Quando a memória aperta, dá para ordenar NO LUGAR com poucas
chaves: conte, calcule onde começa e onde termina cada bloco, e vá
trocando cada item para dentro do seu bloco ("ciclos").

A loja tem 12 camisas de tamanhos P, M, G, GG e XG (chaves 0 a 4). Escreva:

```text
void ordena_no_lugar(Camisa v[], int n);
```

1. conte as chaves e calcule prox[k] (a próxima vaga do bloco k, começando
no início do bloco) e fim[k] (onde o bloco k termina);
2. para cada bloco k, enquanto prox[k] < fim[k]: olhe a camisa em
v[prox[k]]; se ela é do bloco k, avance prox[k]; senão, troque-a com
v[prox[chave]] e avance prox[chave].

Mostre o vetor antes e depois, o número de trocas (cada troca põe pelo
menos uma camisa no lugar definitivo: no máximo n) e se o resultado ficou
ESTÁVEL (compare a ordem dos códigos dentro de cada tamanho).

```text
Saída esperada:
antes:  G(1) XG(2) P(3) G(4) M(5) GG(6) M(7) P(8) XG(9) G(10) GG(11) M(12)
depois: P(3) P(8) M(7) M(12) M(5) G(1) G(10) G(4) GG(6) GG(11) XG(9) XG(2)
Trocas: 9 (n = 12) | estável: não
```

**Resposta esperada:** P P M M M G G G GG GG XG XG, com 9 trocas, e não estável (o M 107 fica antes do M 105, por exemplo).

---

**Exercício P1826** · ★★★ · Os números mais sorteados: frequência, depois valor

Uma lotérica anotou as 40 dezenas (de 1 a 60) que saíram nos últimos
sorteios. Ela quer a lista reordenada pela FREQUÊNCIA, da dezena que mais
saiu para a que menos saiu, com as repetições juntas, e, no empate de
frequência, a dezena MENOR primeiro. Exemplo: se 7 saiu 3 vezes e 2 saiu
3 vezes, a lista começa 2 2 2 7 7 7.

Tudo em tempo linear, sem comparar elementos:

1. conte a frequência de cada dezena (counting, k = 61);
2. monte a lista das dezenas que apareceram em ordem crescente (é só
percorrer o vetor de contagem);
3. ordene essa lista com um counting sort ESTÁVEL pela chave
(maior_freq - freq), que põe as mais frequentes primeiro e preserva a
ordem crescente nos empates;
4. escreva cada dezena freq vezes.

Mostre as dezenas distintas com a frequência, na ordem final, e a lista
completa (10 por linha).

```text
Saída esperada:
Dezenas (frequência):
  6(3) 24(3) 36(3) 1(2) 25(2) 29(2) 50(2) 2(1) 3(1) 4(1)
  5(1) 8(1) 9(1) 17(1) 18(1) 23(1) 26(1) 28(1) 37(1) 38(1)
  44(1) 45(1) 47(1) 48(1) 49(1) 51(1) 52(1) 55(1) 56(1) 60(1)
Lista:
   6  6  6 24 24 24 36 36 36  1
   1 25 25 29 29 50 50  2  3  4
   5  8  9 17 18 23 26 28 37 38
  44 45 47 48 49 51 52 55 56 60
Total: 40 números
```

**Resposta esperada:** 6, 24 e 36 saíram 3 vezes e abrem a lista (6 6 6 24 24 24 36 36 36); depois vêm 1, 25, 29 e 50, com 2; a lista tem 40 números.

---

**Exercício P1827** · ★★★ · n números de 0 a n² - 1 em tempo linear

Exercício clássico do Cormen (8.3-4): ordenar n inteiros no intervalo
[0, n² - 1] em tempo O(n). O counting sort direto pagaria k = n². O radix
sort em base 10 faria lg₁₀(n²) passadas. Use BASE n: todo número
x < n² tem só dois "dígitos" nessa base, x % n e x / n, e cada passada
custa Θ(n + n) = Θ(n).

Uma cooperativa tem n = 1000 produtores, e cada código de lote vai de 0 a
999999 (= n² - 1). Ordene os códigos do esqueleto de três jeitos, contando
as operações (por passada: n na contagem + b nas somas + n na colocação +
n na cópia):

- counting sort direto, com k = n²;
- radix em base 10 (6 passadas);
- radix em base n (2 passadas).

Confira que os três dão o mesmo vetor e mostre as operações de cada um.

```text
Saída esperada:
counting direto (k = n²):  1003000 operações
radix base 10 (6 passadas):  18060 operações
radix base n (2 passadas):    8000 operações
Iguais: sim | menor 581, maior 999150
```

**Resposta esperada:** os três vetores iguais; 1003000, 18060 e 8000 operações.

---

**Exercício P1828** · ★★★ · A entrada que derruba os saltos de Shell

Com os saltos de Shell (n/2, n/4, ..., 2, 1) e n potência de 2, TODOS os
saltos menores que n são pares, menos o último. Então, até a passada com
h = 1, as posições pares só são comparadas com posições pares, e as ímpares
com ímpares. Monte uma entrada que aproveita isso:

- as posições PARES recebem os n/2 maiores valores, em ordem crescente;
- as posições ÍMPARES recebem os n/2 menores, em ordem crescente.

Cada fileira de salto par já está ordenada: as passadas com h >= 2 não
movem nada. A última passada (insertion sort puro) tem de levar cada
pequeno da metade da frente até o seu lugar: Θ(n²).

Gere essa entrada para n = 1024 e n = 4096 (valores 0 a n - 1) e conte as
comparações do shell sort com os saltos de Shell, com os de Hibbard
(2^k - 1, todos ímpares) e com os de Knuth (3h + 1), mais o insertion sort
puro. Repita com um vetor sorteado do mesmo tamanho para comparar.

```text
Saída esperada:
n = 1024 (n²/8 = 131072)
                   ruim   sorteado
  Shell          140544      23965
  Hibbard          9998      15278
  Knuth            8792      14013
  insertion      132350     254622
n = 4096 (n²/8 = 2097152)
                   ruim   sorteado
  Shell         2143232     207201
  Hibbard         50192      79705
  Knuth           44720      78028
  insertion     2102270    4116375
```

**Resposta esperada:** com n = 4096 na entrada ruim, os saltos de Shell fazem 2143232 comparações (mais que o insertion puro, e perto de n²/8 = 2097152), enquanto Hibbard e Knuth ficam perto de 50 mil.

---

**Exercício P1829** · ★★★ · A classificação do campeonato com quatro critérios

No campeonato amador do Amazonas, a classificação segue os critérios, em
ordem: mais PONTOS, depois mais VITÓRIAS, depois maior SALDO de gols e, por
fim, ordem ALFABÉTICA. Os times chegam do sistema já em ordem alfabética.

Monte a tabela só com passadas estáveis de counting sort, da chave menos
significativa para a mais (o alfabeto já vem resolvido pela entrada):
saldo, vitórias e pontos, todas DECRESCENTES. O saldo vai de -30 a +30:
desloque a chave para ficar em 0..60. Mostre a ordem depois de cada
passada e a tabela final, e confira com o qsort e um comparador dos quatro
critérios.

```text
Saída esperada:
por saldo:     Tucu Tamb Boto Jara Arar Pira Peix Vito Onca Suma
por vitórias:  Tucu Boto Jara Tamb Peix Arar Pira Vito Onca Suma
por pontos:    Tucu Boto Jara Tamb Peix Arar Pira Vito Onca Suma
 #  Time           Pts  V  Saldo
 1  Tucunare        22  7    +11
 2  Boto Rosa       19  6     +8
 3  Jaraqui         19  6     +5
 4  Tambaqui        19  5     +9
 5  Peixe-Boi       15  5     -1
 6  Arara Azul      15  4     +3
 7  Pirarucu        15  4     +3
 8  Vitoria-Regia   10  3     -2
 9  Onca Pintada    10  2     -6
10  Sumauma          7  1    -12
qsort concorda: sim
```

**Resposta esperada:** Tucunare (22 pts) em 1º; Boto e Jaraqui empatam em 19 pontos e 6 vitórias, e o saldo (+8 contra +5) põe o Boto na frente; Arara e Pirarucu empatam em tudo menos no nome; o qsort concorda.

---

**Exercício P1830** · ★★★ · O log do servidor: IPs ordenados por radix base 256

O servidor do portal da prefeitura registrou os IPs de 16 acessos, como
strings "a.b.c.d". Para achar quem mais acessou, ordene os IPs e conte as
repetições, que ficam juntas.

Um IPv4 são 4 bytes: guarde cada um num unsigned de 32 bits
((a << 24) | (b << 16) | (c << 8) | d) e ordene com radix LSD em base 256,
4 passadas, uma por byte, do menos significativo (d) para o mais (a).
Escreva:

```text
unsigned ip_de(const char *s);          // com sscanf("%u.%u.%u.%u")
void ip_para(unsigned ip, char s[16]);  // de volta para "a.b.c.d"
void radix256(unsigned v[], int n);
```

Mostre os IPs distintos em ordem com o número de acessos e o IP que mais
acessou. Compare com a ordem das STRINGS: "10.0.0.9" vem depois de
"10.0.0.10" no strcmp, mas antes na ordem numérica.

```text
Saída esperada:
8.8.8.8         1 acesso
10.0.0.9        2 acessos
10.0.0.10       3 acessos
172.16.0.1      2 acessos
192.168.1.3     1 acesso
192.168.1.20    4 acessos
200.17.5.3      2 acessos
200.17.5.30     1 acesso
Distintos: 8 | quem mais acessou: 192.168.1.20 (4)
strcmp("10.0.0.9", "10.0.0.10") > 0: sim
```

**Resposta esperada:** 8 IPs distintos; 10.0.0.9 antes de 10.0.0.10 e 192.168.1.20 com 4 acessos é quem mais acessou.

---

## Desafios do módulo

Problemas para fechar o módulo, misturando os assuntos. Escreva em C e compile
com as flags de estudo.

**1. Quantas passadas?** Você vai ordenar 50 milhões de CPFs (11 dígitos,
guardados em `uint64_t`) com radix sort. Quantas passadas são em base 10? E
em base 256? E em base 65536 (dois bytes por vez)? Qual o tamanho do vetor
de contadores em cada caso?

<details><summary>Resposta</summary>

Em base 10 são **11 passadas**, com 10 contadores. O maior CPF é menor que 10¹¹, que é menor que
2³⁷, então ele cabe em 37 bits. Em base 256 são ⌈37 / 8⌉ = **5 passadas**, com 256 contadores (1
KB). Em base 65536 são ⌈37 / 16⌉ = **3 passadas**, com 65536 contadores (256 KB, que já não
cabem no cache L1). Menos passadas nem sempre é mais rápido, porque os contadores precisam caber
na memória mais próxima do processador.

</details>

**2. Notas do vestibular.** São 2 milhões de candidatos, com notas de 0,00 a
1000,00 (duas casas). Ordene em O(n) do maior para o menor, mantendo, em
caso de empate, a ordem de inscrição.

<details><summary>Resposta</summary>

Multiplique por 100, e as notas viram inteiros de 0 a 100000. Use o counting sort estável com
`k = 100001` contadores (uns 400 KB). Para a ordem decrescente, use a chave invertida,
`100000 - nota`. Os empates ficam na ordem de inscrição porque o terceiro laço anda de trás para
a frente. O custo é O(n + k), uns 2,1 milhões de passos.

</details>

**3. Elemento majoritário.** Um vetor de 1 milhão de votos (números de 1 a
5000) tem um candidato com **mais da metade** dos votos. Ache-o em O(n) de
dois jeitos: com contagem e com o quickselect.

<details><summary>Resposta</summary>

Com contagem: use `c[5001]`, um laço, e pegue o `x` com `c[x] > n / 2`. Com o quickselect: se um
valor aparece mais de `n / 2` vezes, ele ocupa com certeza a posição `n / 2` do vetor ordenado.
Então `quickselect(v, n, n / 2)` é a resposta. O primeiro jeito gasta 20 KB de contadores e não
mexe no vetor. O segundo não gasta memória, mas muda a ordem do vetor.

</details>

**4. Shell sort com Ciura.** Troque os saltos de Knuth pelos de Ciura (1,
4, 10, 23, 57, 132, 301, 701, e depois multiplicando por 2,25) e conte as
comparações num vetor aleatório de 100 mil elementos, com o gerador do
exemplo A237.

<details><summary>Resposta</summary>

Guarde os saltos num vetor. Comece pelo maior salto que seja menor que `n` e vá até o 1. Os
saltos de Ciura foram achados por experimento e costumam fazer menos comparações que os de
Knuth, no caso médio. Para o custo médio, não há fórmula fechada com nenhuma das duas
sequências. É um dos problemas em aberto da análise de algoritmos.

</details>

**5. Os 10 mais próximos.** Um app de entregas tem 200 mil motoboys, cada um
com a distância (em metros) até o restaurante. Ache os 10 mais próximos,
em ordem. Compare três jeitos: ordenar tudo, quickselect + ordenar 10, e um
heap de máximo de tamanho 10 (assunto 0102).

<details><summary>Resposta</summary>

Ordenar tudo custa O(n log n), uns 3,5 milhões de comparações. O quickselect em `k = 9` deixa os
10 menores em `v[0..9]`, e ordenar esses 10 custa quase nada. No total, é O(n) em média, uns 400
mil passos. O heap de 10 passa uma vez pelo vetor. Cada motoboy mais perto que o pior do heap
entra no lugar dele, e o custo é O(n log 10). O heap não muda a ordem do vetor e funciona com
dados que chegam aos poucos.

</details>

**6. Datas e horas em uma chave.** Ordene 1 milhão de registros de ponto
(data e hora de entrada de cada funcionário) em ordem cronológica com **uma**
ordenação linear, sem passadas por campo.

<details><summary>Resposta</summary>

Monte uma chave numérica que já esteja em ordem cronológica:
`chave = ((ano * 12 + mes) * 31 + dia) * 86400 + segundo`, num `uint64_t`. Depois rode um radix
em base 256 sobre a chave (5 passadas bastam para os bits usados). É o mesmo truque das datas do
E724, mas com as casas juntas num número só.

</details>

**7. Bucket sort que se adapta.** O bucket sort do assunto 0122 sofre quando
os dados se concentram numa faixa. Proponha uma versão que não dependa de
o intervalo estar bem espalhado.

<details><summary>Resposta</summary>

Escolha as fronteiras dos baldes pelos **dados**, não pelo intervalo. Pegue uma amostra (por
exemplo, 1000 elementos) e ordene a amostra. Use os percentis dela como fronteiras, quer dizer,
os valores que dividem a amostra em partes de mesmo tamanho. Para achar o balde de um valor,
faça uma busca binária (assunto 0090) nas fronteiras. Cada balde recebe mais ou menos a mesma
quantidade, qualquer que seja a distribuição. É a ideia do *samplesort*, usado em ordenações
paralelas.

</details>

**8. Radix de strings de tamanhos diferentes.** O radix LSD do exemplo A241
exige strings do mesmo tamanho. Ordene `"ana", "bia", "an", "bianca", "a"`
com radix, sem completar as strings com espaços.

<details><summary>Resposta</summary>

Trate a posição que não existe como o caractere 0, que é menor que qualquer letra. A chave da
posição `p` é `p < strlen(s) ? (unsigned char) s[p] : 0`. Faça as passadas da posição `max - 1`
até 0 (aqui, `max = 6`). O resultado é `a an ana bia bianca`. A alternativa é o radix **MSD**.
Ele começa pela primeira letra, divide em baldes e ordena cada balde recursivamente. Assim ele
nem olha o fim das strings curtas.

</details>

**9. Mediana em fluxo.** As temperaturas de um sensor chegam uma a uma, e a
cada leitura você precisa mostrar a mediana até ali. Rodar o quickselect a
cada leitura custa O(n) por leitura. Faça melhor.

<details><summary>Resposta</summary>

Use dois heaps (assunto 0102): um heap de **máximo** com a metade menor e um de **mínimo** com a
metade maior. Os tamanhos diferem no máximo em 1. Cada leitura entra num deles e, se precisar,
um elemento passa de um heap para o outro. A mediana é a raiz do heap maior (ou a média das duas
raízes, se os tamanhos forem iguais). Cada leitura custa O(log n).

</details>

**10. Contar inversões em O(n log n).** O exercício E714 contou inversões
com dois laços, O(n²). Conte as inversões de um vetor de 100 mil elementos
em O(n log n).

<details><summary>Resposta</summary>

Modifique o merge sort (assunto 0094). Na intercalação, quando um elemento da metade **direita**
passa na frente, ele forma inversão com todos os que ainda restam na metade esquerda. Some
`meio - i` nesse momento. O total sai junto com o vetor ordenado. Num vetor decrescente de 100
mil, são 4.999.950.000 inversões, então use `long long`.

</details>

## Questões do POSCOMP

Questões reais do POSCOMP (SBC) sobre este módulo. O enunciado está no caderno oficial: abra o link, resolva e confira o gabarito.

| Ano | Questão | Assunto | Gabarito | Prova |
| --- | --- | --- | --- | --- |
| 2023 | 26 | Ordenação por contagem | C | [caderno](https://www.sbc.org.br/wp-content/uploads/2025/02/0761.001_Exame_POSCOMP_2023.pdf) |

O gabarito de 2023 vem de um blog de terceiros que reproduz o gabarito definitivo; confira no PDF oficial da SBC.

## Questões no estilo da prova

Questões objetivas no formato da prova do PPGI: conceito, afirmações
combinadas, simulação à mão, cálculo e código com erro. Resolva no papel,
marque a letra e só depois abra o gabarito. Sempre que a questão traz código
ou um vetor, dá para conferir rodando.

**1.** O counting sort do assunto 0120 ordena `3 0 2 3 1 0 3 2` (chaves de 0
a 3) com contagem, acumulação e distribuição **de trás para a frente**
(`saida[--c[x]] = v[i]`, de `i = n - 1` até 0). Em que posição do vetor de
saída (contando de 0) cai o elemento `v[0]`, o primeiro 3?

- (A) 3
- (B) 4
- (C) 5
- (D) 6
- (E) 7

<details><summary>Gabarito</summary>

**C.** A contagem dá `2 1 2 3`, e a acumulação dá `c = 2 3 5 8`. Os três 3 ocupam as posições 5,
6 e 7. Andando de trás para a frente, o último 3 (`v[6]`) pega a 7, o do meio (`v[3]`) pega a 6
e o primeiro (`v[0]`) pega a 5. Os iguais ficam na ordem original, e por isso o método é
estável. Com o laço de frente para trás, o `v[0]` iria para a 7 (a alternativa E). Veja 0120.

</details>

**2.** O radix sort LSD do assunto 0121, com counting sort estável em cada
passada e base 10, ordena `457 126 305 891 243 672 118 123`. Como fica o
vetor depois da **segunda** passada (a das dezenas)?

- (A) `305 118 123 126 243 457 672 891`
- (B) `891 672 243 123 305 126 457 118`
- (C) `305 118 126 123 243 457 672 891`
- (D) `118 123 126 243 305 457 672 891`
- (E) `305 118 123 126 243 672 457 891`

<details><summary>Gabarito</summary>

**A.** A passada das unidades dá `891 672 243 123 305 126 457 118` (a alternativa B). Na passada
das dezenas, 123 e 126 têm dezena 2 e mantêm a ordem da passada anterior (123 antes de 126). A C
inverte esse empate, o que só um método instável faria. A D é o vetor depois da terceira
passada. Veja 0121.

</details>

**3.** O shell sort do assunto 0119, com a sequência de saltos 4, 2, 1,
ordena `23 8 41 5 16 30 2 19`. Como fica o vetor depois da rodada com
`h = 2`?

- (A) `16 8 2 5 23 30 41 19`
- (B) `2 5 8 16 19 23 30 41`
- (C) `2 8 16 5 23 19 41 30`
- (D) `2 5 16 8 23 19 41 30`
- (E) `5 8 16 23 2 19 30 41`

<details><summary>Gabarito</summary>

**D.** Depois de `h = 4`, o vetor é `16 8 2 5 23 30 41 19` (a alternativa A). A rodada com
`h = 2` faz insertion sort nas posições pares (`16 2 23 41` vira `2 16 23 41`) e nas ímpares
(`8 5 30 19` vira `5 8 19 30`). Intercalando as duas, fica `2 5 16 8 23 19 41 30`. Falta a
rodada `h = 1`, que termina a ordenação (a B). Veja 0119.

</details>

**4.** Considere as afirmações sobre ordenação linear.

I. O counting sort não compara chaves entre si.
II. O counting sort é estável, qualquer que seja a ordem do laço que
distribui os elementos.
III. O radix sort LSD só funciona se a ordenação usada em cada passada for
estável.
IV. O counting sort é pouco indicado quando o intervalo de chaves `k` é muito
maior que `n`.

Marque a alternativa CORRETA.

- (A) Apenas I e III.
- (B) Apenas I, III e IV.
- (C) Apenas II e IV.
- (D) Apenas I, II e III.
- (E) I, II, III e IV.

<details><summary>Gabarito</summary>

**B.** I é verdadeira: ele usa a chave como índice. II é falsa: só a distribuição de trás para a
frente mantém a ordem dos iguais. O "qualquer que seja" é a pegadinha. III é verdadeira: sem
estabilidade, a passada de um dígito desfaz o trabalho da anterior. IV é verdadeira: o custo e o
espaço são Θ(n + k). Veja 0120 e 0121.

</details>

**5.** Considere as afirmações.

I. O quickselect tem custo esperado Θ(n) para achar o k-ésimo menor elemento
de um vetor de `n` posições.
II. O shell sort não é estável.
III. Todo algoritmo que ordena **só por comparações** faz Ω(n log n)
comparações no pior caso.

Marque a alternativa CORRETA.

- (A) Apenas I.
- (B) Apenas II e III.
- (C) Apenas I e III.
- (D) Apenas I e II.
- (E) I, II e III.

<details><summary>Gabarito</summary>

**E.** I é verdadeira: depois de separar, o quickselect segue por um lado só, e a soma
`n + n/2 + n/4 + ...` dá menos que 2n. II é verdadeira: os saltos de `h` posições passam por
cima de iguais. Em `2a 2b 1`, com saltos 2 e 1, a rodada de salto 2 troca o `2a` com o `1`. O
vetor termina `1 2b 2a`, com os dois iguais invertidos. III é verdadeira: a árvore de decisão
com `n!` folhas tem altura de pelo menos log₂ n!. O "todo" aqui está certo porque a afirmação
fala só dos métodos por comparação. Veja 0119, 0123 e 0117.

</details>

**6.** Chaves inteiras de 48 bits serão ordenadas por radix sort LSD, tomando
12 bits por "dígito" e um counting sort estável em cada passada. Quantas
passadas são feitas e quantos contadores o counting sort usa em cada uma?

- (A) 12 passadas; 4 contadores
- (B) 4 passadas; 48 contadores
- (C) 48 passadas; 2 contadores
- (D) 4 passadas; 4096 contadores
- (E) 2 passadas; 2²⁴ contadores

<details><summary>Gabarito</summary>

**D.** São `b/r = 48/12 = 4` passadas. Cada dígito de 12 bits vai de 0 a 2¹² - 1 = 4095, então
são 4096 contadores. O custo é Θ(4 · (n + 4096)), linear em `n`. Veja 0121.

</details>

**7.** O counting sort abaixo tem chaves de 0 a `K = 4`, mas o laço de
acumulação foi escrito com `x < K`.

```c
#include <stdio.h>

int main(void) {
    enum { K = 4, N = 8 };
    int v[N] = {3, 1, 4, 1, 2, 4, 0, 3};
    int c[K + 1] = {0}, saida[N] = {0};

    for (int i = 0; i < N; i++) c[v[i]]++;
    for (int x = 1; x < K; x++) c[x] += c[x - 1];
    for (int i = N - 1; i >= 0; i--) saida[--c[v[i]]] = v[i];

    for (int i = 0; i < N; i++) printf("%d ", saida[i]);
    printf("\n");
    return 0;
}
```

O que o programa imprime?

- (A) `4 1 1 2 3 3 0 0`
- (B) `0 1 1 2 3 3 4 4`
- (C) `1 1 2 3 3 4 4 0`
- (D) `0 1 1 2 3 3 4 0`
- (E) Nada: o programa não compila.

<details><summary>Gabarito</summary>

**A.** O laço pula `c[4]`, que fica com a contagem simples (2) em vez da acumulada (8). Os dois
4 vão para as posições 1 e 0. A posição 0 deveria ser do 0, e o 0 acaba sobrescrito pelo 4. As
posições 6 e 7 nunca são escritas e ficam com o 0 inicial. O programa compila sem aviso, e o
resultado é o impresso. O limite correto é `x <= K`. Veja 0120.

</details>

**8.** Considere as afirmações.

I. Ordenar 10 inteiros entre 0 e 10⁹ por counting sort direto é uma boa
escolha, porque o custo é linear.
II. O bucket sort que ordena cada balde com insertion sort pode custar Θ(n²)
no pior caso.
III. Para chaves inteiras entre `a` e `b`, o counting sort pode indexar os
contadores por `x - a`, e bastam `b - a + 1` contadores.

Marque a alternativa CORRETA.

- (A) Apenas I e II.
- (B) Apenas II e III.
- (C) Apenas I e III.
- (D) Apenas III.
- (E) I, II e III.

<details><summary>Gabarito</summary>

**B.** I é falsa: o custo é Θ(n + k), e aqui `k` é 10⁹ + 1. Seria um bilhão de contadores para
ordenar 10 números. II é verdadeira: se todos os valores caem no mesmo balde, sobra um insertion
sort de `n` elementos. III é verdadeira, e é a forma de poupar memória quando as chaves ficam
longe de 0. Veja 0120 e 0122.

</details>

**9.** O quickselect (separação de Lomuto, pivô no último elemento do trecho)
procura o **3º menor** elemento de `12 7 19 3 15 8 21`. Qual é o resultado e
quantas separações são feitas?

- (A) 7, com 1 separação
- (B) 8, com 3 separações
- (C) 8, com 2 separações
- (D) 12, com 2 separações
- (E) 19, com 3 separações

<details><summary>Gabarito</summary>

**C.** O 3º menor está no índice 2 do vetor ordenado. Na 1ª separação, o pivô é 21. Ele fica no
índice 6, e o 3º menor está à esquerda. Na 2ª separação, o trecho é `12 7 19 3 15 8` e o pivô
é 8. O vetor fica `7 3 8 12 15 19 21`, e o 8 cai no índice 2. A busca acaba com 2 separações, sem
ordenar o vetor. Veja 0123.

</details>

**10.** Qual é o menor número de comparações que **qualquer** algoritmo de
ordenação por comparações precisa fazer, no pior caso, para ordenar 5
elementos distintos?

- (A) 4
- (B) 5
- (C) 6
- (D) 8
- (E) 7

<details><summary>Gabarito</summary>

**E.** A árvore de decisão tem 5! = 120 folhas, e uma árvore binária de altura `h` tem no máximo
2ʰ folhas. Então 2ʰ ≥ 120, e `h ≥ ⌈log₂ 120⌉ = 7` (2⁶ = 64 é pouco, e 2⁷ = 128 basta). Veja 0117
e 0120.

</details>

## Para ler mais

- CORMEN, T. H. et al. *Algoritmos: teoria e prática*. 4. ed. Rio de Janeiro: GEN LTC, 2024. Cap. 8 (limite inferior, counting, radix e bucket sort) e cap. 9 (medianas e estatísticas de ordem: `RANDOMIZED-SELECT` e `SELECT`).
- ZIVIANI, N. *Projeto de algoritmos com implementações em Pascal e C*. 3. ed. São Paulo: Cengage Learning, 2010. Cap. 4: ordenação (shellsort, estabilidade e ordenação parcial).
- SEDGEWICK, R. *Algorithms in C, parts 1-4*. 3. ed. Boston: Addison-Wesley, 1998. Caps. 6 (shellsort), 7 (quicksort e seleção) e 10 (radix sort).
- SEDGEWICK, R.; WAYNE, K. *Algorithms*. 4. ed. Boston: Addison-Wesley, 2011. Seções 2.1 (shellsort) e 5.1 (ordenação de strings). Disponível em: <https://algs4.cs.princeton.edu/>.
- KNUTH, D. E. *The art of computer programming, volume 3: sorting and searching*. 2. ed. Boston: Addison-Wesley, 1998. Seção 5.2.1 (shellsort) e 5.2.5 (ordenação por distribuição).
- SZWARCFITER, J. L.; MARKENZON, L. *Estruturas de dados e seus algoritmos*. 3. ed. Rio de Janeiro: LTC, 2010. Caps. de ordenação: limite inferior e ordenação por distribuição.
- TENENBAUM, A. M.; LANGSAM, Y.; AUGENSTEIN, M. J. *Estruturas de dados usando C*. São Paulo: Makron Books, 1995. Cap. 6 (classificação: shell sort, radix sort e cálculo de endereço).
- ROVAI, K. R. *Algoritmos e estrutura de dados*. Londrina: Editora e Distribuidora Educacional, 2018. Seção sobre espalhamento por cálculo de endereço (a semente do bucket sort).
- LINTZMAYER, C. N.; MOTA, G. O. *Análise de algoritmos e de estruturas de dados*. Santo André: UFABC, 2023. Rascunho. Seções de shellsort, counting sort e seleção.
- FEOFILOFF, P. *Algoritmos em linguagem C*. Rio de Janeiro: Elsevier, 2009. Caps. de ordenação; e as notas "Ordenação digital" e "Mediana e seleção". Disponível em: <https://www.ime.usp.br/~pf/algoritmos/>.
- HOARE, C. A. R. Algorithm 65: find. *Communications of the ACM*, v. 4, n. 7, p. 321-322, 1961.
- BLUM, M. et al. Time bounds for selection. *Journal of Computer and System Sciences*, v. 7, n. 4, p. 448-461, 1973.
- SHELL, D. L. A high-speed sorting procedure. *Communications of the ACM*, v. 2, n. 7, p. 30-32, 1959.
- CIURA, M. Best increments for the average case of shellsort. In: INTERNATIONAL SYMPOSIUM ON FUNDAMENTALS OF COMPUTATION THEORY, 13., 2001, Riga. *Proceedings*. Berlin: Springer, 2001. p. 106-117.
- KERNIGHAN, B. W.; RITCHIE, D. M. *C: a linguagem de programação padrão ANSI*. Rio de Janeiro: Campus, 1989. Seções 2.9 (operadores bit a bit) e 5.11 (ponteiros para funções).
- CPPREFERENCE. *qsort, qsort_s* e *clock*. Disponível em: <https://en.cppreference.com/w/c/algorithm/qsort> e <https://en.cppreference.com/w/c/chrono/clock>.
- LINUX MAN-PAGES PROJECT. *qsort(3)* e *clock(3)*. Disponível em: <https://man7.org/linux/man-pages/man3/qsort.3.html>.
