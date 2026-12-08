## 0054 · malloc e free

Fim do mês, hora de somar as corridas de aplicativo. Teve mês com 4 corridas e teve mês com 60.
Se você declarar `double corridas[100];`, desperdiça espaço nos meses fracos e estoura no mês em
que passar de 100. Você só sabe o tamanho certo quando o programa já está rodando e pergunta
quantas corridas foram. Você precisa de um jeito de pedir memória nessa hora, do tamanho exato.

Quem atende esse pedido é o **`malloc`** (*memory allocation*, alocação de memória), da
biblioteca `<stdlib.h>`. Você diz **quantos bytes** quer. Ele separa um bloco desse tamanho no
heap (assunto 0053) e devolve o **endereço** do começo. Você guarda esse endereço num ponteiro, e
o ponteiro funciona como vetor: `corridas[i]` vale como em qualquer vetor, pela regra
`v[i] == *(v + i)` do assunto 0047 (BACKES, 2013, cap. 11).

```c
double *corridas = malloc(n * sizeof(double)); // n * 8 bytes
```

Cada parte dessa linha tem um motivo. O `malloc` conta em **bytes**, não em elementos:
`malloc(4)` dá 4 bytes, e não 4 `double`. Por isso o pedido é `n * sizeof(double)`, quer dizer,
o número de itens vezes o tamanho de cada um. Com `n` igual a 4, são 32 bytes (CELES; RANGEL,
2002).

O `malloc` devolve um `void *` (assunto 0051), porque ele não sabe o que você vai guardar no
bloco. Em C, esse `void *` vira `double *` sozinho na atribuição. Por isso você não precisa
escrever o cast `(double *)` na frente do `malloc` (BACKES, 2013, cap. 11).

O pedido pode falhar. Se não houver memória livre suficiente, o `malloc` devolve **`NULL`** em
vez de um endereço. Confira sempre, com `if (corridas
== NULL)`, antes de usar o bloco. Escrever num `NULL` derruba o programa (FEOFILOFF, 2009, ap. F).

O bloco também não vem limpo. O `malloc` não zera nada, então os bytes guardam o **lixo** que
estava ali antes. Preencha cada posição antes de ler (BACKES, 2013, cap. 11). O `calloc`, do
assunto 0055, entrega o bloco zerado.

Quando não precisar mais do bloco, devolva-o com **`free(corridas)`**. Passe exatamente o
endereço que o `malloc` deu. O `free` não pergunta o tamanho porque o `malloc` anotou esse número
num cabeçalho escondido, logo antes do bloco. É por isso que `free(p + 1)` dá errado: o `free`
procuraria o cabeçalho no lugar errado (KERNIGHAN; RITCHIE, 1989, seção 8.7).

Depois do `free`, o ponteiro continua guardando o endereço antigo, que já não é seu. Ele aponta
para um lugar devolvido, e usá-lo é um erro. Para evitar isso, anule o ponteiro logo em seguida:
`corridas = NULL;` (FEOFILOFF, 2009, ap. F).

A regra é: **todo `malloc` tem um `free`**. O bloco esquecido fica ocupado até o programa acabar.
Se o pedido se repete num laço, a memória livre vai diminuindo aos poucos. Esse erro se chama
**vazamento de memória** (*memory leak*) (DEITEL; DEITEL, 2011, cap. 12). O assunto 0057 mostra
como encontrá-lo.

> [!WARNING]
> O erro mais comum é contar elementos em vez de bytes: `malloc(n)` para `n`
> inteiros reserva um quarto do necessário, porque cada `int` ocupa 4 bytes. Tire o tipo do
> próprio ponteiro: `int *v = malloc(n * sizeof *v);`. Se `v` virar `double *`, a conta
> acompanha.

{{exemplo}}

O programa pergunta quantas corridas de aplicativo houve no mês (4). Depois pede ao heap
`4 * 8 = 32` bytes, guarda os valores, soma e devolve o bloco:

{{ideia}}

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    printf("Quantas corridas? ");
    if (scanf("%d", &n) != 1 || n <= 0) {
        printf("Quantidade inválida\n");
        return 1;
    }

    // pede n * 8 bytes ao heap; o tamanho só é conhecido agora
    double *corridas = malloc(n * sizeof(double));
    if (corridas == NULL) {
        printf("Sem memória\n");
        return 1;
    }

    for (int i = 0; i < n; i++) {
        printf("Valor da corrida %d: ", i + 1);
        if (scanf("%lf", &corridas[i]) != 1) { // usa como um vetor comum
            printf("Valor inválido\n");
            free(corridas);
            return 1;
        }
    }

    double total = 0;
    for (int i = 0; i < n; i++) {
        total += corridas[i];
    }
    printf("Total: R$ %.2f\n", total);
    printf("Média: R$ %.2f\n", total / n);

    free(corridas);  // devolve os bytes ao heap
    corridas = NULL; // o ponteiro não aponta mais para lugar nenhum
    return 0;
}
// Exemplo de uso:
// Quantas corridas? 4
// Valor da corrida 1: 12.50
// Valor da corrida 2: 18
// Valor da corrida 3: 25.90
// Valor da corrida 4: 9.60
// Total: R$ 66.00
// Média: R$ 16.50
```

Todo caminho que sai do programa depois do `malloc` passa por um `free`. Isso inclui a saída de
erro no meio da leitura, que é a mais fácil de esquecer:

{{fluxograma}}

{{confira}}

1. Para guardar 10 `int`, alguém escreveu `int *v = malloc(10);`. Quantos `int` cabem de fato e como corrigir?

<details><summary>Resposta</summary>

Cabem 2 `int`, porque o `malloc` conta em bytes e 10 bytes dão 8 para dois `int`, com 2 sobrando. Corrija para `malloc(10 * sizeof *v)`, que pede 40 bytes.

</details>

2. `char *s = malloc(5); free(s); free(s);`. Qual é o erro, e o que o ASan diz?

<details><summary>Resposta</summary>

É um free duplo, que é comportamento indefinido. O ASan diz `attempting double-free`. Se você fizer `s = NULL;` depois do primeiro `free`, o segundo `free(s)` não faz nada.

</details>

3. `int *p = malloc(3 * sizeof *p);` e logo depois `printf("%d", p[0]);`. O que sai?

<details><summary>Resposta</summary>

Um valor imprevisível, o lixo que estava no bloco, porque o `malloc` não zera nada. Atribua `p[0]` antes de ler, ou use `calloc`. Também falta conferir se `p` é `NULL`.

</details>
