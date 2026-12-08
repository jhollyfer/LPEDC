## 0168 · Complexidade espacial

O motorista de entregas tem a rota do dia anotada numa folha: paradas 12,
7, 30, 5, 18 e 9. Na volta, ele quer fazer o caminho ao contrário. Ele pode
copiar a rota invertida numa folha nova. Ou pode trocar os números na
própria folha, sem gastar papel: a primeira parada com a última, a segunda
com a penúltima, e assim por diante. Com 6 paradas, tanto faz. Com 1 milhão
de paradas guardadas como `int`, a folha nova ocupa 4 MB.

Até aqui a análise contou passos, que são o **tempo**. A **complexidade
espacial** conta **memória**: quanto o algoritmo ocupa em função de `n`. Ela
usa as mesmas notações O, Ω e Θ (ZIVIANI, 2010, cap. 1). Quase sempre o que
interessa é o **espaço extra**, também chamado de **espaço auxiliar**. É o
que a função usa **além da entrada** que recebeu (LINTZMAYER; MOTA, 2023).
A rota já existe antes de a função ser chamada, então ela não conta.

Com essa medida, as duas inversões ficam diferentes. Copiar numa folha nova
pede um vetor auxiliar de `n` posições: espaço extra Θ(n). Trocar as pontas
pede uma única variável, que guarda um valor durante a troca. Isso vale
para a rota de 6 paradas e para a de 1 milhão: espaço extra Θ(1). Um
algoritmo é **in-place**, ou "no lugar", quando mexe na própria entrada e
usa só um número fixo de variáveis simples
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 6).

```c
for (int i = 0, j = n - 1; i < j; i++, j--) {
    int tmp = rota[i];   // a única memória extra
    rota[i] = rota[j];
    rota[j] = tmp;
}
```

O espaço extra aparece em três lugares. O primeiro é o mais fácil de ver:
vetores declarados e blocos pedidos ao `malloc`. Um vetor auxiliar de `n`
posições é Θ(n). Uma matriz `n × n` é Θ(n²).

O segundo é a **pilha de chamadas**, e é o mais fácil de esquecer. Cada
chamada de função que ainda não terminou ocupa um **quadro** na pilha (em
inglês, *frame*), com seus parâmetros e variáveis locais (assunto 0031).
Numa recursão, os quadros se acumulam enquanto as chamadas descem. O espaço
da recursão é a **profundidade máxima** vezes o tamanho do quadro. A
profundidade máxima é o maior número de chamadas ativas ao mesmo tempo. Ela
não é o total de chamadas feitas ao longo da execução
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 3). A busca binária recursiva
faz umas `log n` chamadas, uma dentro da outra. Por isso ela usa Θ(log n)
de pilha. A versão com laço usa Θ(1).

O terceiro são as tabelas criadas para ganhar tempo: a memoização, que
guarda resultados já calculados, o vetor de contagem do counting sort, a
tabela hash. Em todos, o algoritmo gasta memória para economizar passos. É
a troca de **tempo por espaço** (CORMEN et al., 2024).

Cada tipo de memória fica num lugar diferente do processo, com limites
diferentes. Variáveis locais e quadros ficam na **pilha**, que é pequena e
tem tamanho fixo: no Linux, `ulimit -s` costuma mostrar 8192 KB. O
`malloc` usa o **heap**, que pode crescer até o tamanho da RAM. Uma
variável `static` fica na área de **dados estáticos**, reservada quando o
programa começa (LINUX MAN-PAGES PROJECT, s.d.). Um
`static int grande[1000000]` ocupa 4 MB nos dados estáticos. Sem o `static`,
dentro de uma função, seriam 4 MB na pilha, metade do limite.

A tabela resume tempo e espaço extra dos algoritmos que você já viu:

| algoritmo | tempo | espaço extra |
| --- | --- | --- |
| inverter trocando as pontas | Θ(n) | Θ(1) |
| busca binária com laço | Θ(log n) | Θ(1) |
| busca binária recursiva | Θ(log n) | Θ(log n), da pilha |
| soma recursiva de `n` elementos | Θ(n) | Θ(n), da pilha |
| insertion sort, heapsort | Θ(n²), Θ(n log n) | Θ(1) |
| merge sort | Θ(n log n) | Θ(n), do vetor auxiliar |
| quick sort | Θ(n log n) em média | Θ(log n) em média, Θ(n) no pior, da pilha |
| counting sort com valores de 0 a k | Θ(n + k) | Θ(n + k) |

> [!WARNING]
> Recursão **custa** espaço, mesmo sem vetor. `soma(v, n) = v[n-1] +
> soma(v, n-1)` tem espaço extra Θ(n): são `n` quadros empilhados. Com 1
> milhão de elementos, a pilha de 8 MB estoura em *segmentation fault*. O
> laço usa Θ(1). Procure a **profundidade máxima**, não só os `malloc`.

{{exemplo}}

Um motorista quer a rota do dia ao contrário. Em cima, a cópia: 6 gavetas a
mais, `6 · 4 = 24` bytes. Embaixo, a inversão no lugar: só a caixinha `tmp`, 4
bytes, para qualquer rota:

{{ideia}}

```c
#include <stdio.h>
#include <stdlib.h>

// inverte usando uma rota auxiliar do mesmo tamanho: Θ(n) de espaço extra
size_t inverte_copiando(int rota[], int n) {
    int *aux = malloc(n * sizeof(int));
    if (aux == NULL) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        aux[i] = rota[n - 1 - i];
    }
    for (int i = 0; i < n; i++) {
        rota[i] = aux[i];
    }
    free(aux);
    return n * sizeof(int);              // bytes extras que a função pediu
}

// inverte trocando as pontas: só uma variável extra, Θ(1) de espaço
size_t inverte_no_lugar(int rota[], int n) {
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int tmp = rota[i];
        rota[i] = rota[j];
        rota[j] = tmp;
    }
    return sizeof(int);                  // o tmp (i e j existem nas duas)
}

void mostra(const int rota[], int n) {
    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%d" : " %d", rota[i]);
    }
    printf("\n");
}

int main(void) {
    int rota[6] = {12, 7, 30, 5, 18, 9}; // paradas da entrega, na ida

    size_t b1 = inverte_copiando(rota, 6);
    printf("volta (copiando): ");
    mostra(rota, 6);
    size_t b2 = inverte_no_lugar(rota, 6);
    printf("ida (no lugar):   ");
    mostra(rota, 6);
    printf("bytes extras com 6 paradas: %zu e %zu\n", b1, b2);

    static int grande[1000000];
    printf("bytes extras com 1 milhão: %zu e %zu\n",
           inverte_copiando(grande, 1000000), inverte_no_lugar(grande, 1000000));
    return 0;
}
// Saída:
// volta (copiando): 9 18 5 30 7 12
// ida (no lugar):   12 7 30 5 18 9
// bytes extras com 6 paradas: 24 e 4
// bytes extras com 1 milhão: 4000000 e 4
```

O `i` anda da esquerda e o `j` da direita até se cruzarem. São 3 trocas para
6 paradas, tempo Θ(n) e espaço extra Θ(1):

{{fluxograma}}

{{confira}}

1. Uma busca binária recursiva procura numa lista de 1 milhão de elementos. Quantos quadros ficam empilhados, no máximo, e qual o espaço extra?

<details><summary>Resposta</summary>

Uns 20 quadros, porque `log₂ 1 000 000` é perto de 20. O espaço extra é Θ(log n), todo da pilha. A versão com laço usa Θ(1).

</details>

2. Dentro de `main`, você declara `int tabela[2000000];` (sem `static`). Qual o risco?

<details><summary>Resposta</summary>

O vetor ocupa 8 000 000 bytes na pilha, quase todo o limite típico de 8 MB (8 388 608 bytes), e o programa pode terminar em *segmentation fault*. Com `static` ou `malloc`, ele sai da pilha.

</details>

3. Merge sort e heapsort custam Θ(n log n) de tempo. Qual dos dois é in-place?

<details><summary>Resposta</summary>

O heapsort, com espaço extra Θ(1). O merge sort usa um vetor auxiliar de Θ(n) para a intercalação.

</details>
