## 0013 · Lógicos: E, OU, NÃO

Uma comparação sozinha responde uma pergunta. Muitas regras do dia a dia
dependem de várias ao mesmo tempo. Pode dirigir quem tem 18 anos **e** tem
carteira. Ganha frete grátis quem é assinante **ou** comprou acima de
R$ 100. Para juntar comparações numa resposta só, o C tem os operadores
lógicos.

Pense na bilheteria do cinema. Paga meia quem é estudante **ou** tem 60
anos ou mais, **e** a sessão **não** é pré-estreia. São três respostas de
sim ou não, ligadas pelas palavras E, OU e NÃO. A atendente usa as três toda
vez que vende um ingresso, mesmo sem pensar nelas.

Os **operadores lógicos** do C são esses três (DEITEL; DEITEL, 2011, cap.
4). O **E**, escrito `a && b`, é verdade só quando as duas partes são
verdade. O **OU**, escrito `a || b`, é verdade quando pelo menos uma parte é
verdade. O **NÃO**, escrito `!a`, inverte: `!1` vale 0 e `!0` vale 1. Como
nas comparações do assunto 0012, o resultado é um `int` que vale 0 ou 1.

A **tabela-verdade** mostra todas as combinações possíveis de `a` e `b` e o
resultado de cada operador. Leia uma linha de cada vez. Por exemplo, com `a`
falso e `b` verdadeiro, o E dá 0, porque falta uma parte. Já o OU dá 1,
porque uma parte basta.

| `a` | `b` | `a && b` | `a \|\| b` | `!a` |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 |

O uso mais comum do E é o intervalo. Na matemática você escreve
18 ≤ idade ≤ 65. No C, o intervalo é um E de duas comparações:
`idade >= 18 && idade <= 65` (BACKES, 2013, cap. 3). Escrever
`18 <= idade <= 65` compila, mas faz outra coisa. Primeiro o C calcula
`18 <= idade`, que dá 0 ou 1. Depois ele compara esse 0 ou 1 com 65, e os
dois são menores que 65. Por isso, com idade 67, o resultado é 1.

Quando a expressão mistura vários operadores, vale a **precedência**. Da
mais forte para a mais fraca, a ordem é: o `!` (junto com o menos de `-x`),
os aritméticos, os relacionais (`<`, `>`, `<=`, `>=`), a igualdade (`==`,
`!=`), o `&&` e, por último, o `||` (KERNIGHAN; RITCHIE, 1988, cap. 2).
Por isso `x > 0 && x < 10` não precisa de parênteses: as comparações são
feitas antes do E. E `a || b && c` é lido como `a || (b && c)`. Na dúvida,
ponha parênteses. Eles também deixam claro para quem lê o que você quis
dizer.

O C calcula `&&` e `||` da esquerda para a direita e **para assim que sabe a
resposta**. Isso se chama **curto-circuito**, e o padrão garante esse
comportamento (DEITEL; DEITEL, 2011, cap. 4). Em `a && b`, se `a` é falso,
o resultado já é falso e o `b` nem é calculado. Em `a || b`, se `a` é
verdade, o resultado já é verdade e o `b` é pulado. Isso protege contas
perigosas: em `n != 0 && total / n > 3`, a divisão só acontece quando `n`
não é zero. Também poupa trabalho. Ponha à esquerda o teste mais rápido ou
o que dá falso mais vezes.

Às vezes você precisa negar uma condição inteira. As **leis de De Morgan**
dizem como fazer: o NÃO entra nos parênteses e troca E por OU. `!(a && b)` é
o mesmo que `!a || !b`, e `!(a || b)` é o mesmo que `!a && !b` (DEITEL;
DEITEL, 2011, cap. 4). Em palavras: "não é (estudante ou idoso)" é "não é
estudante e não é idoso". O erro mais comum é esquecer de trocar o E pelo
OU.

> [!WARNING]
> **`&` não é `&&`.** O `&` é o E **bit a bit** (assunto 0065). Ele não tem
> curto-circuito e tem precedência **menor** que a do `==`. Por isso
> `if (x & 1 == 0)` vira `x & (1 == 0)`, que é sempre 0. O certo é
> `(x & 1) == 0` ou `x % 2 == 0`. O `-Wall` avisa: "suggest parentheses".

{{exemplo}}

No cinema, paga meia quem é estudante **ou** tem 60 anos ou mais, **e** a
sessão **não** é pré-estreia. A pessoa do exemplo tem 67 anos, não é
estudante e vai a uma sessão comum. O OU dá verdade por causa da idade. O
NÃO dá verdade. Então o E dá verdade, e o ingresso é meia-entrada:

{{ideia}}

```c
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int idade = 67;
    bool estudante = false;
    bool pre_estreia = false;

    // os parênteses são obrigatórios aqui: && vem antes de ||
    bool meia = (estudante || idade >= 60) && !pre_estreia;

    printf("Meia-entrada? %d\n", meia);
    printf("Ingresso: R$ %.2f\n", 40.0 - meia * 20.0);
    return 0;
}
// Saída:
// Meia-entrada? 1
// Ingresso: R$ 20.00
```

O C faz uma pergunta de cada vez. Como `estudante` é falso, ele olha a
idade. Se `estudante` fosse verdade, ele pularia direto para a pré-estreia.
O fluxograma mostra esse curto-circuito:

{{fluxograma}}

{{confira}}

1. Com `n = 0` e `total = 10`, a condição `n != 0 && total / n > 3` vale quanto? A divisão acontece?

<details><summary>Resposta</summary>

Vale 0, e a divisão não acontece. `n != 0` já deu falso, então o `&&` para e não calcula o lado direito.

</details>

2. Escreva o contrário de `idade < 18 || !tem_cnh` usando De Morgan.

<details><summary>Resposta</summary>

`idade >= 18 && tem_cnh`. O NÃO entra nos parênteses, o OU vira E, e cada parte se inverte.

</details>

3. Com `a = 1`, `b = 0` e `c = 0`, quanto vale `a || b && c`?

<details><summary>Resposta</summary>

Vale 1. O `&&` vem antes: `b && c` dá 0, e depois `1 || 0` dá 1. É o mesmo que `a || (b && c)`.

</details>
