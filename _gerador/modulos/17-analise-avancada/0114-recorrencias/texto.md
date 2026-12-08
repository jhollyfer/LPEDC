## 0114 · Recorrências e árvore de recursão

No módulo 10, você mediu o custo de um algoritmo contando as voltas dos laços. Uma função
recursiva quase não tem laço. O trabalho dela fica espalhado pelas chamadas que ela faz a si
mesma. Pense na contabilidade de uma rede de farmácias. A chefe recebe um lote de notas fiscais
e confere o lote inteiro. Depois divide o lote em dois iguais e entrega cada metade a um
auditor. Cada auditor faz o mesmo com a sua metade. Quem recebe uma nota só confere e para. Para
saber quantas notas são olhadas no total, contar laços não serve.

A ferramenta para isso é a **recorrência**. É uma equação que dá o custo de uma função recursiva
para uma entrada de tamanho `n` usando o custo dela para entradas menores. Ela vem com um caso
base, que diz quanto custa a menor entrada (CORMEN et al., 2024, cap. 4). Chame de `T(n)` o
custo de conferir um lote de `n` notas. A auditoria fica assim:

```text
T(1) = 1                  (caso base: confere a nota e para)
T(n) = 2 T(n/2) + n       (duas chamadas com metade, mais n de trabalho)
```

Para escrever a recorrência a partir do código, responda a três perguntas (ZIVIANI, 2010, cap.
2):

1. Quantas chamadas recursivas a função faz, e com que tamanho? Aqui são 2, cada uma com metade.
   Isso vira o termo `2 T(n/2)`.
2. Quanto trabalho ela faz fora das chamadas? Aqui ela olha as `n` notas. Isso vira o `+ n`.
3. Qual é o caso base e quanto ele custa? Aqui é `T(1) = 1`.

A recorrência tem `T` dos dois lados, então ela ainda não diz quanto custa. **Resolver** a
recorrência é chegar numa fórmula que só depende de `n`. O jeito mais visual é a **árvore de
recursão**. Cada chamada vira um nó. Dentro do nó fica o trabalho que a chamada faz sozinha, sem
contar as filhas. Depois você soma **nível por nível** (LINTZMAYER; MOTA, 2023). Na auditoria, o
nível 0 é a chefe, com `n` notas. O nível 1 tem 2 auditores com `n/2` notas cada, que somam `n`.
O nível `k` tem `2^k` chamadas de `n/2^k` notas, e a soma dá `n` de novo. Os lotes caem pela
metade até chegar em 1. Isso leva `log₂ n` divisões, então há `log₂ n + 1` níveis. O total é
`n log₂ n + n`, ou **Θ(n log n)**.

O símbolo **Θ** (teta) diz que a função cresce **exatamente** naquele ritmo. O `O` do assunto
0072 é um teto: ele garante que o custo não passa daquilo. O Θ é teto e piso ao mesmo tempo. O
custo não passa daquele ritmo nem fica abaixo dele, sem contar as constantes. As definições
formais estão no assunto 0166 (CORMEN et al., 2024, cap. 3).

A árvore também serve para dar um palpite da resposta de uma recorrência difícil. Depois você
confirma o palpite com o **método da substituição**. Nele, você supõe que a resposta vale para
entradas menores e prova por indução que ela vale para `n`. O cuidado é chegar **exatamente** na
expressão do palpite no passo da indução. Uma constante a mais, mesmo que pareça não fazer
diferença, invalida a prova (CORMEN et al., 2024, cap. 4). O terceiro método é o teorema mestre,
no assunto 0115.

A árvore também mostra os dois recursos que uma função recursiva gasta. Ela é o registro da
pilha de chamadas do assunto 0031 ao longo da execução. O **tempo** é a soma de todos os nós.
Para 8 notas, são `2n - 1 = 15` chamadas. A **memória** é a altura da árvore. Só os quadros de
um caminho da raiz até uma folha ficam vivos ao mesmo tempo, e são no máximo `log₂ n + 1 = 4`
(FEOFILOFF, 2009).

A forma da recorrência decide a forma da árvore, e a forma da árvore decide o resultado. Uma
chamada só, com o tamanho caindo de 1 em 1, dá uma linha de `n` nós. Uma chamada só, com o
tamanho caindo pela metade, dá uma linha de `log n` nós. Duas chamadas, com o tamanho caindo de
1 em 1, dão uma árvore que dobra a cada nível. A tabela reúne os casos que mais aparecem:

| recorrência | árvore | resultado | exemplo |
| --- | --- | --- | --- |
| `T(n) = T(n-1) + 1` | uma linha de n nós | Θ(n) | percorrer lista recursivamente |
| `T(n) = T(n/2) + 1` | uma linha de log n nós | Θ(log n) | busca binária |
| `T(n) = T(n-1) + n` | uma linha, nós encolhendo | Θ(n²) | selection sort recursivo |
| `T(n) = 2 T(n/2) + n` | binária, log n níveis de custo n | Θ(n log n) | merge sort, a auditoria |
| `T(n) = 2 T(n-1) + 1` | binária, n níveis que dobram | Θ(2ⁿ) | Hanói (assunto 0033) |

> [!WARNING]
> Saber que há "duas chamadas recursivas" não basta. O que decide o custo é o **tamanho** de
> cada chamada. `2 T(n/2) + 1` (achar o máximo dividindo o vetor) dá Θ(n). `2 T(n-1) + 1`
> (Hanói) dá Θ(2ⁿ): para `n = 30`, é mais de um bilhão de chamadas.

{{exemplo}}

A chefe da contabilidade confere um lote de notas, divide em dois e passa cada metade a um
auditor, que faz o mesmo. O desenho mostra o caso de 8 notas. Cada caixa é uma chamada. Cada
linha soma 8, e são 4 linhas:

{{ideia}}

O código soma as notas de cada nível num vetor indexado pela profundidade. Depois ele confere
`n log₂ n + n` para lotes maiores:

```c
#include <stdio.h>

#define MAX_NIVEIS 32

long custo_nivel[MAX_NIVEIS]; // notas conferidas em cada nível da recursão

// confere o lote [ini, fim): olha todas as notas e divide o lote em dois
void audita(int ini, int fim, int nivel) {
    int n = fim - ini;
    custo_nivel[nivel] += n;            // trabalho fora das chamadas: n
    if (n == 1) {
        return;                         // caso base: uma nota só
    }
    int meio = ini + n / 2;
    audita(ini, meio, nivel + 1);       // T(n/2)
    audita(meio, fim, nivel + 1);       // T(n/2)
}

// zera os níveis, audita n notas e devolve o total
long total_auditado(int n, int mostrar) {
    for (int k = 0; k < MAX_NIVEIS; k++) {
        custo_nivel[k] = 0;
    }
    audita(0, n, 0);
    long total = 0;
    for (int k = 0; k < MAX_NIVEIS && custo_nivel[k] > 0; k++) {
        if (mostrar) {
            printf("nível %d: %ld notas\n", k, custo_nivel[k]);
        }
        total += custo_nivel[k];
    }
    return total;
}

int main(void) {
    printf("total: %ld notas\n\n", total_auditado(8, 1));

    int tamanhos[] = {8, 64, 1024, 1048576};
    int lg[] = {3, 6, 10, 20};          // log2 de cada tamanho
    printf("      n         T(n)   n log n + n\n");
    for (int i = 0; i < 4; i++) {
        int n = tamanhos[i];
        printf("%7d %12ld %12ld\n", n, total_auditado(n, 0), (long)n * lg[i] + n);
    }
    return 0;
}
// Saída:
// nível 0: 8 notas
// nível 1: 8 notas
// nível 2: 8 notas
// nível 3: 8 notas
// total: 32 notas
//
//       n         T(n)   n log n + n
//       8           32           32
//      64          448          448
//    1024        11264        11264
// 1048576     22020096     22020096
```

O fluxograma é a função `audita`, e ela não tem laço. As duas caixas `audita` são o `2 T(n/2)`.
A caixa `custo_nivel += n` é o `+ n`:

{{fluxograma}}

### Passo a passo

Abrir o `T` até o caso base, com `n = 8`:

| passo | conta | valor |
| --- | --- | --- |
| T(1) | caso base | 1 |
| T(2) | 2 · T(1) + 2 = 2 + 2 | 4 |
| T(4) | 2 · T(2) + 4 = 8 + 4 | 12 |
| T(8) | 2 · T(4) + 8 = 24 + 8 | **32** |

O valor bate com a árvore (4 níveis de 8) e com o programa.

{{confira}}

1. Uma função com `f(n/2)` mais um laço de `n` voltas tem `T(n) = T(n/2) + n`. Quanto vale o custo?

<details><summary>Resposta</summary>

Vale Θ(n). Os níveis custam `n`, `n/2`, `n/4`, ..., uma soma que fica abaixo de `2n`.

</details>

2. Uma função chama `f(n - 1)` e depois faz um laço de `n` voltas. Qual a recorrência e o custo?

<details><summary>Resposta</summary>

A recorrência é `T(n) = T(n-1) + n`, que dá Θ(n²). A árvore é uma linha em que os nós custam `n`, `n-1`, ..., 1.

</details>

3. Na auditoria `T(n) = 2 T(n/2) + n` com `n = 16`, quantas chamadas há e quantos quadros ficam vivos ao mesmo tempo, no máximo?

<details><summary>Resposta</summary>

Há `2n - 1 = 31` chamadas, e no máximo 5 quadros vivos (`log₂ 16 + 1`), os de um caminho da raiz até uma folha.

</details>
