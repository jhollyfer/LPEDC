## 0063 · Enum

O app de delivery mostra o pedido em quatro etapas, sempre nesta ordem: recebido, em preparo,
saiu para entrega, entregue. O programa precisa guardar em que etapa cada pedido está. Com
números soltos (0, 1, 2, 3), daqui a um mês ninguém lembra o que quer dizer `if (status == 2)`.
Com strings, cada comparação precisa de um `strcmp`, que é lento. E um erro de digitação como
`"entrege"` passa sem nenhum aviso.

Pense nas etapas de um processo num painel de senhas: cada etapa tem um nome para quem lê e um
número para a máquina. O **enum** (enumeração) faz isso. Ele é uma lista de **constantes inteiras
com nome**: você escreve o nome e o compilador usa o número (BACKES, 2013, cap. 8):

```c
typedef enum { RECEBIDO, PREPARANDO, A_CAMINHO, ENTREGUE } Status;
```

A linha cria o tipo `Status` (com o `typedef` do assunto 0060) e quatro constantes. Agora o
código diz `if (s == A_CAMINHO)`, e quem lê entende na hora. Uma variável `Status s = RECEBIDO;`
guarda a etapa de um pedido.

Os valores seguem uma regra fixa. O primeiro nome vale 0, e cada nome seguinte vale o anterior
mais 1: `RECEBIDO` é 0, `PREPARANDO` é 1, `A_CAMINHO` é 2 e `ENTREGUE` é 3. Se você precisar de
outros números, escreva o valor. Em `enum { DEZ = 10, ONZE, VINTE = 20 }`, `ONZE` vale 11,
porque o nome sem valor continua a contagem do anterior (DEITEL; DEITEL, 2011, cap. 10). Por
convenção, os nomes ficam em MAIÚSCULAS, como as constantes do `#define`.

Para o compilador, o enum é **só um inteiro com apelido**. Na compilação, `A_CAMINHO` vira o
número 2, e uma variável `Status` ocupa o mesmo espaço que um `int` (BACKES, 2013, cap. 8). Por
isso o compilador deixa você fazer contas com ela: somar, comparar com `<`, avançar com `s++`.
Isso é prático para passar pelas etapas em ordem. Mas também é a causa do erro descrito no alerta
abaixo.

Se o enum vira número, um `#define RECEBIDO 0` parece fazer o mesmo. Não faz. O `#define` é só
uma troca de texto antes da compilação. Já o enum é um tipo que o compilador conhece. A diferença
aparece no `switch`. Quando cada `case` usa um nome do enum e você esquece um deles, o `-Wall`
avisa `enumeration value
'ENTREGUE' not handled in switch`. O aviso só aparece se o `switch` não tiver `default`, porque
o `default` atende os casos que faltam (DEITEL; DEITEL, 2011, cap. 10).

Um recurso útil é pôr no fim um nome que só conta os outros:
`{ RECEBIDO, PREPARANDO, A_CAMINHO, ENTREGUE, QTD_STATUS }`. Como a contagem começa em 0,
`QTD_STATUS` vale 4, que é o número de etapas. Ele serve de tamanho para um vetor de textos,
`const char *nomes[QTD_STATUS]`. Se você acrescentar uma etapa antes dele, `QTD_STATUS` passa a
valer 5 e o vetor cresce junto.

Os nomes de um enum valem em todo o escopo em que ele foi declarado, não só dentro do enum. Se a
declaração fica fora das funções, o escopo é o arquivo. Dois enums do mesmo escopo não podem ter
um nome igual. Por isso projetos maiores usam prefixo: `STATUS_ENTREGUE`, `PAG_PIX`.

> [!WARNING]
> O C **não confere** se o valor de um enum é válido. `Status s = 42;`
> compila, e `s++` depois de `ENTREGUE` dá 4, que não é etapa nenhuma. A função que
> traduz o enum para texto precisa tratar o valor inválido depois do
> `switch`. E dois enums com `ENTREGUE` não compilam: use prefixo.

{{exemplo}}

O pedido no app de delivery passa por quatro etapas. A variável `s` começa em `RECEBIDO` e
avança uma etapa por vez, com `s++`:

{{ideia}}

```c
#include <stdio.h>

typedef enum {
    RECEBIDO,   // 0
    PREPARANDO, // 1
    A_CAMINHO,  // 2
    ENTREGUE    // 3
} Status;

const char *nome_status(Status s) {
    switch (s) {
    case RECEBIDO:
        return "recebido pelo restaurante";
    case PREPARANDO:
        return "em preparo";
    case A_CAMINHO:
        return "saiu para entrega";
    case ENTREGUE:
        return "entregue";
    }
    return "desconhecido"; // só chega aqui com um valor inválido
}

int main(void) {
    Status s = RECEBIDO;

    while (s != ENTREGUE) {
        printf("[%d] Pedido %s\n", s, nome_status(s));
        s++; // enum é um inteiro: avança para o próximo status
    }
    printf("[%d] Pedido %s. Bom apetite!\n", s, nome_status(s));
    return 0;
}
// Saída:
// [0] Pedido recebido pelo restaurante
// [1] Pedido em preparo
// [2] Pedido saiu para entrega
// [3] Pedido entregue. Bom apetite!
```

É um laço comum. A condição do laço é uma pergunta sobre o enum, e o `s++` leva o pedido para a
etapa seguinte:

{{fluxograma}}

{{confira}}

1. Em `enum { A, B, C = 10, D }`, quanto valem `B` e `D`?

<details><summary>Resposta</summary>

`B` vale 1 e `D` vale 11. Sem valor escrito, o nome vale o anterior mais 1.

</details>

2. Com `Status s = ENTREGUE;` (o último nome, valor 3), o que acontece depois de `s++;`?

<details><summary>Resposta</summary>

`s` passa a valer 4, que não é etapa nenhuma, e o compilador não reclama. O C não confere se o valor de um enum é válido.

</details>

3. Você acrescenta `ATRASADO` ao enum e esquece de tratá-lo num `switch` sem `default`. O que o `gcc -Wall` faz?

<details><summary>Resposta</summary>

Avisa `enumeration value 'ATRASADO' not handled in switch`. Se o `switch` tivesse `default`, o aviso não apareceria.

</details>
