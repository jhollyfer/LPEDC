## 0050 · Ponteiro para função

Às vezes uma função precisa receber **outra função**. Uma rotina que conta
dias quentes e outra que conta dias frios fazem quase a mesma coisa: passam
pelo vetor de temperaturas e contam quem passa num teste. Só o teste muda.
Escrever uma função por teste repete o laço inteiro. O melhor é ter uma rotina
só, que recebe o teste pronto e só chama esse teste. Em C, você faz isso com
um ponteiro.

O código de uma função também fica guardado na memória, numa área própria, a
área de **código**. Como a função fica num lugar, ela tem endereço. O nome da
função, sem parênteses, **já é esse endereço**, do mesmo jeito que o nome de
um vetor é o endereço do primeiro item. Uma variável que guarda esse endereço
é um **ponteiro para função** (BACKES, 2013, cap. 13). Pense no número de
telefone de um eletricista. Você não carrega o eletricista no bolso, só o
número, e liga quando precisa.

A declaração parece estranha na primeira vez:

```text
int (*criterio)(int);
```

Leia de dentro para fora. `*criterio` diz que `criterio` é um ponteiro. O
`(int)` à direita diz que ele aponta para uma função que recebe um `int`. O
`int` à esquerda é o que essa função devolve. Os parênteses em volta de
`*criterio` são obrigatórios. Sem eles, `int *criterio(int);` declara uma
**função** chamada `criterio` que devolve `int *`, e não um ponteiro (DEITEL;
DEITEL, 2011, cap. 7).

O tipo do ponteiro inclui a **assinatura** da função, quer dizer, os tipos dos
parâmetros e do retorno. Por isso `criterio` só aceita funções que recebem um
`int` e devolvem `int`. Uma função com outro protótipo não serve (BACKES,
2013, cap. 13).

Para usar, bastam duas linhas. `criterio = eh_calor;` guarda o endereço da
função, sem `&` e sem parênteses. `criterio(31)` chama a função apontada,
passando 31, como se `criterio` fosse o próprio nome dela. A forma
`(*criterio)(31)` também vale e aparece em código antigo. As duas fazem a
mesma chamada (DEITEL; DEITEL, 2011, cap. 7).

O uso mais comum é passar o ponteiro como **parâmetro**. A função que recebe
o ponteiro fica genérica, e quem chama decide o que ela faz. A função
entregue assim se chama **callback**, porque a rotina genérica "liga de
volta" para ela na hora certa (CELES; RANGEL, 2002). Com isso, uma única
`conta_se` conta dias quentes ou frios. Depende do teste que você entrega.

A biblioteca padrão usa esse recurso no **`qsort`**, do `<stdlib.h>`. Ele
ordena um vetor de qualquer tipo, desde que você entregue a função que
compara dois elementos. Essa função recebe dois `const void *`, os endereços
dos dois elementos (o assunto 0051 explica esse tipo). Ela devolve um número
negativo se o primeiro vem antes, zero se empatam e positivo se o primeiro
vem depois (LINUX MAN-PAGES PROJECT, s.d.). O A100 ordena a tabela do
campeonato assim.

Chamar por ponteiro tem um custo pequeno. É uma **chamada indireta**: o
processador lê o endereço guardado na variável e salta para ele. Com isso o
compilador não consegue copiar o corpo da função no lugar da chamada, uma
otimização chamada *inline*. Então `criterio(v[i])` pode sair mais lento que
escrever o teste `v[i] >= 30` direto no laço. Na maioria dos programas a
diferença não aparece.

> [!WARNING]
> A comparação curta `return *(const int *)a - *(const int *)b;` estoura
> o `int` quando os números têm sinais opostos e são grandes (`signed integer
> overflow`), e a ordem sai errada. Use `return (x > y) - (x < y);`. E não
> esqueça os parênteses: `int *f(int)` é função, não ponteiro.

{{exemplo}}

As máximas da semana estão num vetor. `conta_se` conta os dias que passam num
critério que ela não conhece. Ela recebe o endereço de `eh_calor` (ou
`eh_frio`) e chama a função por esse endereço:

{{ideia}}

```c
#include <stdio.h>

int eh_calor(int t) { return t >= 30; }
int eh_frio(int t) { return t <= 18; }

// conta quantos elementos passam no teste; QUAL teste, quem chama decide
int conta_se(const int *v, int n, int (*criterio)(int)) {
    int cont = 0;
    for (int i = 0; i < n; i++) {
        if (criterio(v[i])) { // chama a função para onde criterio aponta
            cont++;
        }
    }
    return cont;
}

int main(void) {
    int temps[7] = {31, 27, 33, 18, 16, 29, 34}; // máximas da semana

    int (*regra)(int) = eh_calor;  // o nome da função já é o endereço dela
    printf("Dias de calor: %d\n", conta_se(temps, 7, regra));
    printf("Dias de frio:  %d\n", conta_se(temps, 7, eh_frio));
    return 0;
}
// Saída:
// Dias de calor: 3
// Dias de frio:  2
```

É o contador do assunto 0025. A diferença é que o teste do losango é a função
que chegou pelo parâmetro:

{{fluxograma}}

{{confira}}

1. Declare `f`, um ponteiro para função que recebe dois `int` e devolve `double`.

<details><summary>Resposta</summary>

`double (*f)(int, int);`. Os parênteses em volta de `*f` são obrigatórios.

</details>

2. O que declara `int *g(int);`?

<details><summary>Resposta</summary>

Declara uma função `g`, que recebe um `int` e devolve um `int *`. Não é um ponteiro para função.

</details>

3. Escreva uma comparação de `int` para o `qsort` em ordem crescente, sem risco de estouro.

<details><summary>Resposta</summary>

`int cmp(const void *a, const void *b) { int x = *(const int *)a, y = *(const int *)b; return (x > y) - (x < y); }`. Ela devolve -1, 0 ou 1, sem subtrair.

</details>
