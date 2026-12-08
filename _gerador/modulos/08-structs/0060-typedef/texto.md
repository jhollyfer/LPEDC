## 0060 · Typedef

No assunto 0059, todo pedido era declarado como `struct pedido p1;`. Escrever as duas palavras
toda vez cansa num programa grande, e o nome do tipo fica mais comprido que a ideia que ele
representa. O C tem um jeito de dar um nome mais curto, ou mais claro, a um tipo que já existe.

No grupo da família, ninguém chama o seu tio de "José Carlos da Silva". É "Zé". O apelido não
cria outra pessoa: é o mesmo tio, com um nome mais prático. O **typedef** faz isso com tipos.
Ele dá um **apelido** a um tipo que já existe. O apelido é um sinônimo, quer dizer, outro nome
para o mesmo tipo, e não um tipo novo (BACKES, 2013, cap. 8).

Para escrever um typedef, faça assim. Escreva a declaração de uma variável do jeito de sempre.
Depois ponha a palavra `typedef` na frente. O nome que seria da variável passa a ser o nome do
tipo (FEOFILOFF, 2009, ap. J):

```c
double Reais;          // uma variável chamada Reais
typedef double Reais;  // um apelido: Reais agora é o mesmo que double
```

Depois da segunda linha, `Reais saldo;` e `double saldo;` declaram
a mesma coisa. O que melhora é a leitura: quem vê `Reais` entende que ali fica um valor em
dinheiro. Para o compilador, continua sendo um `double`.

O uso mais comum é com struct, e há duas maneiras. Na primeira, você dá o apelido a uma struct
que já tem nome, com `typedef struct pix Pix;`. Na segunda, você faz tudo de uma vez: declara a
struct sem nome e escreve o apelido logo depois da chave (DEITEL; DEITEL, 2011, cap. 10):

```c
typedef struct {
    char chave[40];
    Reais valor;
    int hora;
} Pix;
```

A partir daí você escreve só `Pix p;`, sem a palavra `struct`. O campo `valor` usa o apelido
`Reais`, definido antes: um typedef pode usar outro. Escrever nome de tipo com a inicial
maiúscula é uma convenção. Ela ajuda a separar tipo de variável no meio do código: `Pix` é o
tipo, `p` é a variável (DEITEL; DEITEL, 2011, cap. 10).

Struct, union e enum, com ou sem `typedef`, formam o que o edital e a bibliografia chamam de
**tipos definidos pelo programador**. São tipos que não vêm prontos com a linguagem: você monta
cada um para descrever o seu problema (CELES; CERQUEIRA; RANGEL, 2016). O enum e a union estão
nos assuntos 0063 e 0064.

Você já usou vários typedefs. `size_t` (o tipo que o `sizeof` devolve), `uint8_t`, `int32_t` e o
`FILE` do módulo 09 são apelidos definidos nos cabeçalhos da biblioteca (KERNIGHAN; RITCHIE,
1988, cap. 6). O `uint8_t` mostra a vantagem. Ele quer dizer "exatamente 8 bits sem sinal" em
qualquer máquina, e cada compilador liga esse apelido ao tipo certo. Você escreve o mesmo código,
e o apelido resolve a diferença entre as máquinas.

Como o typedef só dá outro nome, o compilador não distingue o apelido do tipo original. Isso tem
um lado bom: o apelido funciona em qualquer lugar que aceita o tipo. E tem um lado perigoso: o
compilador deixa você misturar dois apelidos do mesmo tipo, como o alerta abaixo mostra.

> [!WARNING]
> `typedef` cria um **sinônimo**, não um tipo novo. Com `typedef double Reais;`
> e `typedef double Dolares;`, `Reais r = dolares;` compila: os dois são
> `double`. Para o compilador barrar a mistura, embrulhe numa struct:
> `typedef struct { double v; } Reais;`. E `typedef int *PInt;` esconde que
> `PInt a, b;` são ponteiros.

{{exemplo}}

Um Pix de R$ 1.500,00 às 22h passa do limite noturno de R$ 1.000,00, que vale entre 20h e 6h.
`Pix` e `Reais` são só apelidos para tipos que já existiam:

{{ideia}}

```c
#include <stdbool.h>
#include <stdio.h>

typedef double Reais; // Reais é só outro nome para double

typedef struct {      // struct sem nome, batizada de Pix pelo typedef
    char chave[40];
    Reais valor;
    int hora;         // 0 a 23
} Pix;

#define LIMITE_NOTURNO 1000.0

bool pix_permitido(Pix p) {
    bool noturno = p.hora >= 20 || p.hora < 6;
    return !(noturno && p.valor > LIMITE_NOTURNO);
}

int main(void) {
    Pix p = {"ana@email.com", 1500.00, 22}; // sem a palavra struct

    printf("Pix de R$ %.2f para %s às %dh\n", p.valor, p.chave, p.hora);
    if (pix_permitido(p)) {
        printf("Enviado!\n");
    } else {
        printf("Bloqueado: o limite noturno é R$ %.2f\n", LIMITE_NOTURNO);
    }
    return 0;
}
// Saída:
// Pix de R$ 1500.00 para ana@email.com às 22h
// Bloqueado: o limite noturno é R$ 1000.00
```

O programa só bloqueia o Pix se for horário noturno **e** o valor passar do limite:

{{fluxograma}}

{{confira}}

1. Com `typedef double Reais;` e `typedef double Dolares;`, a linha `Dolares d = r;` compila quando `r` é `Reais`?

<details><summary>Resposta</summary>

Compila, porque os dois apelidos são o mesmo tipo, `double`. O `typedef` cria sinônimo, não tipo novo. Para o compilador barrar a mistura, embrulhe cada valor numa struct.

</details>

2. Como você daria o apelido `Byte` ao tipo `unsigned char`?

<details><summary>Resposta</summary>

`typedef unsigned char Byte;`. Escreva a declaração de uma variável, `unsigned char Byte;`, e ponha `typedef` na frente.

</details>

3. Dado `typedef struct { int dia; int mes; } Data;`, a declaração `struct Data d2;` compila?

<details><summary>Resposta</summary>

Não. A struct foi declarada sem nome, e só o apelido `Data` existe. Escreva `Data d2;`.

</details>
