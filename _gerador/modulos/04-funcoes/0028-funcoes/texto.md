## 0028 · Funções

O app de corrida mostra o preço antes de você confirmar: R$ 5,00 de bandeirada
mais R$ 2,50 por quilômetro. Essa conta aparece em três lugares: na tela de
estimativa, no recibo e no histórico. Imagine a fórmula copiada nos três. Se a
tarifa mudar, você precisa achar e trocar todas as cópias. Se esquecer uma, o
recibo mostra um preço diferente da estimativa. A saída é escrever a fórmula
**uma vez**, dar um nome a ela e chamar esse nome quando precisar.

Esse pedaço de código com nome é uma **função**. Quer dizer, um bloco que
recebe dados, faz uma tarefa e devolve um resultado. Você escreve uma vez e
chama quantas vezes precisar (DEITEL; DEITEL, 2011, cap. 5). É como uma receita
de bolo no caderno. Você não escreve a receita de novo a cada festa: abre na
página certa, separa os ingredientes daquele dia e segue os passos. Você já usa
funções que outras pessoas escreveram, como `printf`, `scanf` e `sqrt`. Agora
vai escrever as suas. A forma geral em C é esta:

```c
tipo_de_retorno nome(tipo parametro1, tipo parametro2) {
    // corpo
    return valor;
}
```

Cada parte tem um papel (BACKES, 2013, cap. 9). O **tipo de retorno** diz o
que a função devolve: `int`, `double`, e assim por diante. Se ela não devolve
nada, o tipo é `void` ("vazio"). Os **parâmetros** ficam entre parênteses. São
as variáveis que recebem os dados de quem chama, como os ingredientes da
receita. Cada parâmetro leva o próprio tipo. Escreva `double a, double b`,
nunca `double a, b`, que é erro de compilação. O **corpo** fica entre chaves e
é a tarefa da função.

O **`return`** faz duas coisas ao mesmo tempo. Ele devolve o valor para quem
chamou e **encerra a função na hora** (KERNIGHAN; RITCHIE, 1989, cap. 4). O
que vem depois dele, naquele caminho, não roda. Por isso uma função pode ter
vários `return`, um em cada ramo de um `if`. O primeiro `return` que o programa
alcança decide o resultado.

Quatro nomes ajudam a falar de funções sem confusão. A **definição** é a função
inteira, cabeçalho e corpo. A **chamada** é o uso, como `preco_corrida(4.0)`.
O **argumento** é o valor que vai entre parênteses na chamada, o `4.0`. O
**parâmetro** é a variável da definição que recebe esse valor, o `km` (DEITEL;
DEITEL, 2011, cap. 5). A chamada acontece em três passos. Primeiro o programa
pula para o corpo da função. Depois roda até o `return`. Por fim volta ao ponto
de onde saiu, trazendo o resultado.

Os livros e a prova usam outros nomes (ROCHA; BORGES, s.d.). Toda função é
uma **sub-rotina**, ou subprograma. A sub-rotina que devolve valor se chama
**função**. A que só faz uma tarefa e não devolve nada se chama
**procedimento**. Em C as duas se escrevem do mesmo jeito, e o procedimento é
a função `void`. Dividir um programa em sub-rotinas, cada uma com sua tarefa,
é a **modularização**.

A ordem no arquivo também conta. O compilador lê o arquivo **de cima para
baixo**, uma vez só. Se o `main` chama `preco_corrida` antes de a definição
aparecer, o compilador ainda não sabe o tipo de retorno nem os parâmetros. Para
resolver isso você usa o **protótipo**: o cabeçalho da função terminado em `;`,
escrito antes do `main` (ROCHA; BORGES, s.d.). O protótipo é um aviso ao
compilador: "essa função existe, recebe um `double` e devolve um `double`; a
definição vem depois". Com ele, o compilador confere o tipo e a quantidade de
argumentos de cada chamada.

Uma boa função faz **uma tarefa só** (DEITEL; DEITEL, 2011, cap. 5). Se você
não acha um nome curto para ela, é sinal de que ela faz coisas demais. Divida
em duas. Pelo mesmo motivo, a função de cálculo recebe os dados por parâmetro
e devolve o resultado pelo `return`. Ler do teclado e mostrar na tela fica com
quem chama. Assim a mesma `preco_corrida` serve para a estimativa e para o
recibo.

> [!WARNING]
> Dois erros comuns. O primeiro é chamar a função antes de ela aparecer no
> arquivo, sem protótipo: o gcc 14 se recusa a compilar (`implicit declaration`).
> O segundo é esquecer o `return` numa função que não é `void`: o `-Wall` avisa
> `control reaches end of non-void function`, e quem chamou recebe lixo.

{{exemplo}}

O app de corrida cobra R$ 5,00 de bandeirada mais R$ 2,50 por km. O `main`
chama `preco_corrida(4.0)`. O 4.0 vai para `km`, e o 15.00 volta:

{{ideia}}

```c
#include <stdio.h>

// protótipo: avisa o compilador que a função existe e como chamá-la
double preco_corrida(double km);

int main(void) {
    printf("Corrida 1: R$ %.2f\n", preco_corrida(4.0));
    printf("Corrida 2: R$ %.2f\n", preco_corrida(10.0));
    printf("Corrida 3: R$ %.2f\n", preco_corrida(2.5));
    return 0;
}

// definição: bandeirada de R$ 5.00 mais R$ 2.50 por km
double preco_corrida(double km) {
    double preco = 5.00 + 2.50 * km;
    return preco; // devolve o valor para quem chamou
}
// Saída:
// Corrida 1: R$ 15.00
// Corrida 2: R$ 30.00
// Corrida 3: R$ 11.25
```

A chamada é um desvio. O programa sai do `main`, roda a função e volta ao mesmo
ponto com o valor. Isso acontece uma vez por corrida:

{{fluxograma}}

{{confira}}

1. Qual é o erro desta definição? `int soma(int a, b) { return a + b; }`

<details><summary>Resposta</summary>

O parâmetro `b` está sem tipo, e isso é erro de compilação. Cada parâmetro leva o próprio tipo: `int soma(int a, int b)`.

</details>

2. O que `sinal(5)` devolve, e o `return 0` do fim chega a rodar?

```c
int sinal(int n) {
    if (n > 0) return 1;
    if (n < 0) return -1;
    return 0;
}
```

<details><summary>Resposta</summary>

Devolve 1, e o `return 0` não roda. O primeiro `return` alcançado devolve o valor e encerra a função.

</details>

3. O `main` chama `media(4.0, 6.0)`, e a definição de `media` está depois do `main`. O que falta para compilar?

<details><summary>Resposta</summary>

Falta o protótipo antes do `main`: `double media(double a, double b);`. Sem ele, o compilador ainda não conhece a função na hora da chamada.

</details>
