## 0103 · Heapsort

Os tempos da corrida de rua, em minutos, chegaram nesta ordem: 52, 18, 73,
40, 91, 25 e 66. Você quer o ranking em ordem crescente, no próprio vetor,
sem alocar outro, e com O(n log n) garantido. O merge sort (assunto 0094)
garante o tempo, mas pede um rascunho. O quick sort (assunto 0095) não precisa
de rascunho, mas pode cair em O(n²). O heap do assunto 0102 atende as duas
exigências de uma vez.

O heap entrega o maior elemento em O(log n). Se você tirar os n elementos um
a um, eles saem do maior para o menor, já em ordem. Esse é o **heapsort**:
ordenar tirando o máximo do heap n vezes (CORMEN et al., 2024, cap. 6). Ele
não precisa de um segundo vetor. A cada máximo que sai, o heap encolhe uma
casa. A casa que ficou livre no fim do vetor é a posição final daquele
máximo. Assim o heap e a parte ordenada dividem o mesmo vetor.

O método tem duas fases. A **fase 1 constrói o heap** dentro do vetor
bagunçado. Inserir um elemento por vez funcionaria, mas há um jeito mais
barato: fazer cada **pai** descer, como na remoção do assunto 0102. Você
começa pelo último pai, no índice `n / 2 - 1`, e volta até a raiz. As folhas
são a metade final do vetor. Elas já são heaps de um elemento só e não
precisam de nada. A maioria dos nós está nos níveis de baixo e desce pouco.
Por isso a fase inteira custa só O(n). No Cormen ela se chama
`BUILD-MAX-HEAP` (CORMEN et al., 2024, cap. 6). Nos tempos da corrida, os
pais são os índices 2, 1 e 0, e o vetor vira o heap `[91 52 73 40 18 25 66]`.

A **fase 2 ordena**. Cada volta tem três passos:

1. Você troca a raiz, que é o máximo, com o último elemento do heap. O
   máximo cai no lugar definitivo.
2. Você encolhe o heap em uma casa, para ele deixar de enxergar esse máximo.
3. Você faz a nova raiz descer, para consertar a ordem.

Você repete até sobrar um elemento. Durante essa fase, o vetor tem o **heap**
no começo e a parte **ordenada** no fim. A fronteira anda uma casa para a
esquerda a cada volta (FEOFILOFF, 2009). Na primeira volta, o 91 troca com o
66 e fica no fim. O 66 desce pelo maior filho, o 73.

O custo é a soma das duas fases. A fase 1 é O(n). A fase 2 faz n - 1
descidas, e cada uma desce no máximo log₂ n níveis. O total é **O(n log n)**
em **todos** os casos, porque nenhuma entrada força o heap a ficar mais alto
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 6).

O heapsort tem mais duas propriedades. Ele é **in-place**: usa O(1) de
memória extra e nem precisa de recursão, porque a descida é um laço. E ele
não é **estável** (o termo está no assunto 0092). As trocas entre a raiz e o
fim do vetor atravessam longas distâncias e podem inverter chaves iguais.
Mesmo com a garantia de O(n log n), na prática o quick sort costuma ser mais
rápido. O quick sort acessa posições vizinhas da memória e aproveita melhor o
cache do processador. O heapsort salta de `i` para `2 * i + 1` (TENENBAUM;
LANGSAM; AUGENSTEIN, 1995, cap. 6).

> [!WARNING]
> Na fase 2, o `desce` recebe o tamanho **do heap** (`fim`), não o do vetor
> (`n`). Com `desce(v, n, 0)`, a raiz trata os já ordenados como filhos e
> desfaz o trabalho, sem aviso: os índices continuam válidos.

{{exemplo}}

Os tempos da corrida de rua chegaram como 52, 18, 73, 40, 91, 25 e 66. Depois
da fase 1, o heap é `[91 52 73 40 18 25 66]`. O 91 troca com o 66 e fica no
fim, em verde. O 66 desce pelo maior filho (73):

{{ideia}}

O `desce` é o mesmo do heap e recebe o tamanho atual do heap como parâmetro. A
`mostra` separa o heap da parte ordenada com `|`:

```c
#include <stdio.h>

void troca(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

// mostra o heap (v[0..fim-1]) e a parte já ordenada, separados por |
void mostra(const char *rotulo, const int v[], int n, int fim) {
    printf("%-12s", rotulo);
    for (int i = 0; i < n; i++) {
        printf(i == fim ? " | %d" : " %d", v[i]);
    }
    printf("\n");
}

// desce v[i] dentro do heap v[0..n-1], trocando com o maior filho
void desce(int v[], int n, int i) {
    while (2 * i + 1 < n) {
        int f = 2 * i + 1;
        if (f + 1 < n && v[f + 1] > v[f]) {
            f++;
        }
        if (v[i] >= v[f]) {
            break;
        }
        troca(&v[i], &v[f]);
        i = f;
    }
}

void heapsort(int v[], int n) {
    // fase 1: transforma o vetor em heap, do último pai até a raiz
    for (int i = n / 2 - 1; i >= 0; i--) {
        desce(v, n, i);
    }
    mostra("heap:", v, n, n);
    // fase 2: o máximo vai para o fim; o heap encolhe uma casa
    for (int fim = n - 1; fim > 0; fim--) {
        troca(&v[0], &v[fim]);
        desce(v, fim, 0);
        mostra("", v, n, fim);
    }
}

int main(void) {
    int tempos[] = {52, 18, 73, 40, 91, 25, 66}; // minutos de cada corredor
    int n = 7;

    mostra("antes:", tempos, n, n);
    heapsort(tempos, n);
    return 0;
}
// Saída:
// antes:       52 18 73 40 91 25 66
// heap:        91 52 73 40 18 25 66
//              73 52 66 40 18 25 | 91
//              66 52 25 40 18 | 73 91
//              52 40 25 18 | 66 73 91
//              40 18 25 | 52 66 73 91
//              25 18 | 40 52 66 73 91
//              18 | 25 40 52 66 73 91
```

No fluxograma, a fase 1 é uma caixa só. O laço da fase 2 repete trocar e
descer até `fim` chegar a 0:

{{fluxograma}}

### Passo a passo

A fase 1. Os pais são os índices 2, 1 e 0 (`n / 2 - 1 = 2`):

| Pai que desce | Filhos | O que acontece | Vetor |
| --- | --- | --- | --- |
| `v[2] = 73` | 25 e 66 | 73 já é o maior: fica | `52 18 73 40 91 25 66` |
| `v[1] = 18` | 40 e 91 | troca com o 91 | `52 91 73 40 18 25 66` |
| `v[0] = 52` | 91 e 73 | troca com o 91; depois, filhos 40 e 18: fica | `91 52 73 40 18 25 66` |

{{confira}}

1. Na fase 1 do heapsort, construa o heap de `[4 9 7 2]`. Quais pais descem e como fica o vetor?

<details><summary>Resposta</summary>

Os pais são os índices 1 e 0 (`n / 2 - 1 = 1`). O 9 já é maior que o filho 2 e fica. O 4 troca com o 9, e o vetor vira `[9 4 7 2]`.

</details>

2. Em `[9 4 7 2]`, faça a primeira volta da fase 2. Como fica o vetor?

<details><summary>Resposta</summary>

Fica `[7 4 2 | 9]`. O 9 troca com o 2 e fica no fim. O heap encolhe para 3 posições, e o 2 desce trocando com o 7.

</details>

3. Quantas voltas a fase 2 faz para ordenar 1000 elementos?

<details><summary>Resposta</summary>

Faz 999 voltas, uma por elemento, até sobrar só um. Cada volta custa no máximo log₂ 1000 trocas na descida.

</details>
