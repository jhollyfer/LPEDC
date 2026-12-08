## 0044 · Memória e endereços

Até aqui você guardou valores em variáveis e usou cada uma pelo nome. Isso
funcionou porque o compilador cuidou de um detalhe por você: decidir em que
lugar da memória cada variável fica. Para entender ponteiros, passagem por
referência e memória dinâmica, você precisa conhecer esse detalhe.

Pense no guarda-volumes do mercado. Você entrega a mochila e recebe a ficha
47. Não precisa saber em que prateleira ela ficou. Com o número, o funcionário
vai direto à gaveta certa. A **memória** principal do computador, a RAM,
funciona assim. Ela é uma fileira enorme de gavetas de **1 byte**. Cada gaveta
tem um número, que é o **endereço** dela (FEOFILOFF, 2009, ap. D).

Quando você declara `int idade = 30;`, o compilador separa 4 gavetas
seguidas para `idade` e guarda o 30 nelas. O **endereço da variável** é o
número da primeira dessas gavetas. Cada tipo ocupa uma quantidade diferente:
o `char` usa 1 gaveta, o `int` usa 4 e o `double` usa 8, como o `sizeof` do
assunto 0002 mostra. Com qualquer tamanho, o endereço da variável é sempre o
da primeira gaveta (BACKES, 2013, cap. 10).

Você pensa em nomes, como `idade` e `preco`. O processador não conhece nomes.
Ele só sabe ler e escrever em endereços. Quem liga uma coisa à outra é o
compilador: quando traduz o programa, ele troca cada nome pelo endereço
daquela variável (BACKES, 2013, cap. 10). Os nomes existem para você, e os
endereços para a máquina.

O C deixa você pedir o endereço de uma variável com o operador **`&`**, que
se lê "endereço de". `&idade` quer dizer "a gaveta em que `idade` fica". Você
usa esse operador desde o assunto 0006, no `scanf("%d", &idade)`. O `scanf`
precisa saber **onde** guardar o número que leu, e o `&` entrega esse lugar
(DEITEL; DEITEL, 2011, cap. 7). O assunto 0046 explica isso por inteiro.

Para ver um endereço na tela, o `printf` tem o **`%p`**. Ele mostra o número
em hexadecimal, a base 16, como `0x7ffd5e8c`. O `%p` espera um valor do tipo
`void *`, então a forma correta é `printf("%p\n", (void *)&idade);`. O
assunto 0051 explica esse tipo (DEITEL; DEITEL, 2011, cap. 7).

Se você rodar o mesmo programa duas vezes, os endereços mudam. Não é erro. A
cada execução, o sistema sorteia a região da memória em que o programa vai
ficar. É um recurso de segurança chamado **ASLR**: quem tenta explorar uma
falha não sabe antes onde as coisas estão. Por isso, não decore endereços nem
conte com eles de uma execução para outra.

As variáveis locais, como `idade` dentro do `main`, ficam na **pilha** do
assunto 0031. O módulo 07 mostra o mapa completo da memória de um programa,
com a pilha e as outras regiões.

> [!WARNING]
> Nunca mostre endereço com `%d` ou `%x`: o endereço tem 8 bytes em 64 bits,
> e o `%d` lê só 4, então o número sai cortado ou negativo. Use `%p` com
> `(void *)`. E não conclua nada da ordem de variáveis soltas: o compilador
> arruma essas variáveis como quiser. Só num vetor a ordem é garantida.

{{exemplo}}

No cadastro da academia, a idade (`int`), a mensalidade (`double`) e o plano
(`char`) ganham gavetas. Os endereços do desenho são inventados:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    int idade = 30;
    double mensalidade = 119.90;
    char plano = 'B';

    // & pergunta "em que gaveta você mora?"; %p mostra a resposta em hexa
    printf("idade:       %d, mora em %p, ocupa %zu bytes\n",
           idade, (void *)&idade, sizeof idade);
    printf("mensalidade: %.2f, mora em %p, ocupa %zu bytes\n",
           mensalidade, (void *)&mensalidade, sizeof mensalidade);
    printf("plano:       %c, mora em %p, ocupa %zu byte\n",
           plano, (void *)&plano, sizeof plano);
    return 0;
}
// Saída (os endereços mudam a cada execução):
// idade:       30, mora em 0x7f0440e00030, ocupa 4 bytes
// mensalidade: 119.90, mora em 0x7f0440e00040, ocupa 8 bytes
// plano:       B, mora em 0x7f0440e00020, ocupa 1 byte
```

Rode duas vezes. Os valores e os tamanhos se repetem, e os endereços não (o
sistema sorteia onde o programa fica). Para cada variável, o programa mostra
as mesmas três coisas: o que tem dentro, onde fica e quanto ocupa:

{{fluxograma}}

{{confira}}

1. Com `char c; int n; double d;`, quantas gavetas cada variável ocupa, e `&n` é o endereço de qual gaveta?

<details><summary>Resposta</summary>

Ocupam 1, 4 e 8 gavetas. O `&n` é o endereço da primeira das 4 gavetas do `n`.

</details>

2. Como mostrar corretamente o endereço de uma variável `x`?

<details><summary>Resposta</summary>

`printf("%p\n", (void *)&x);`. O `%d` leria só 4 dos 8 bytes do endereço.

</details>

3. Você roda o mesmo programa duas vezes e o `&x` sai diferente. Há erro no programa?

<details><summary>Resposta</summary>

Não há erro. O sistema sorteia a região da memória a cada execução (ASLR), então os endereços mudam.

</details>
