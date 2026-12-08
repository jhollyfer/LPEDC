## 0007 · Aritmética

A entrada (assunto 0006) e a saída (assunto 0005) estão prontas. Falta o meio
do modelo: o **processamento**, quer dizer, calcular o que vai sair a partir
do que entrou. Quase toda conta começa nas quatro operações da escola, e o C
escreve essas operações de um jeito parecido. Mas atenção: a divisão não
funciona como na calculadora.

Pense em cinco amigos que pedem três pizzas de 8 fatias. São 24 fatias, e
cada um pega uma por rodada. Quatro rodadas completas dão 20 fatias, e
sobram 4 na caixa. Ninguém corta fatia ao meio. A divisão entre inteiros do
C funciona assim: ela conta as rodadas completas e deixa a sobra de lado.

Antes, dois nomes. Em `24 / 5`, o `/` é o **operador**, o símbolo da
operação. O 24 e o 5 são os **operandos**, os valores que entram na operação.
Operadores, operandos e parênteses formam uma **expressão**, e toda
expressão tem um valor (DEITEL; DEITEL, 2011, cap. 2). `24 - 4` vale 20, e
`3 * 8` vale 24.

| Operador | Faz | Exemplo | Resultado |
| --- | --- | --- | --- |
| `+` `-` | soma, subtração | `24 - 4` | `20` |
| `*` | multiplicação | `3 * 8` | `24` |
| `/` | divisão | `24 / 5` | `4` (!) |
| `%` | resto da divisão | `24 % 5` | `4` |

O cuidado é com o `/`. Quando os **dois** operandos são inteiros, a divisão
é **inteira**: o resultado é inteiro e a parte depois da vírgula é jogada
fora, sem arredondar. `7 / 2` dá 3, e `2 / 3` dá 0. Basta **um** lado ser
real para a divisão ser real: `159.0 / 5` dá 31,8 (DEITEL; DEITEL, 2011,
cap. 2). O que decide é o tipo dos operandos. A variável que vai receber o
resultado não muda nada.

```c
printf("%d %d\n", 24 / 5, 24 % 5);   // 4 4
printf("%.1f\n", 159.0 / 5);         // 31.8
```

O **`%`**, chamado de módulo, devolve o resto da divisão inteira e só
aceita inteiros. O `/` diz quantas vezes o 5 cabe no 24. O `%` diz o que
sobrou. As duas respostas sempre fecham a conta:
`(a / b) * b + a % b == a` (DEITEL; DEITEL, 2011, cap. 2). O resto tem muitos
usos. `2026 % 10` dá 6, o último dígito. `n % 2` dá 0 quando `n` é par e 1
quando é ímpar. E `segundos % 60` dá os segundos que sobram depois de contar
os minutos.

Com números negativos, o C segue uma regra fixa desde o C99. A divisão corta
em direção ao zero, então `-7 / 2` dá -3. O resto fica com o sinal do
dividendo, que é o número da esquerda, então `-7 % 3` dá -1 (FEOFILOFF, 2009,
ap. C). A igualdade do parágrafo anterior continua valendo: -3 × 2 + (-1)
dá -7.

Quando a expressão tem vários operadores, vale a **precedência**, que é a
ordem em que eles são calculados. Ela é a mesma da escola: `*`, `/` e `%`
antes de `+` e `-`. Quando dois operadores têm a mesma precedência, a conta
vai da esquerda para a direita. Essa regra se chama **associatividade**:
`100 / 10 / 2` é `(100 / 10) / 2`, que dá 5 (BACKES, 2013, cap. 3). Em
`2 + 3 * 4 % 5`, primeiro `3 * 4` dá 12, depois `12 % 5` dá 2 e por fim
`2 + 2` dá 4. Os parênteses passam na frente de tudo e deixam claro para
quem lê o que você quis calcular.

Falta a potência. O C não tem operador para ela. O `^` existe, mas faz
outra coisa (assunto 0065). Para elevar ao quadrado, multiplique, `x * x`,
ou use a função `pow` do assunto 0010 (DEITEL; DEITEL, 2011, cap. 2).

Por último, a divisão por zero. Com inteiros, o padrão não diz o que
acontece: é comportamento indefinido. No Linux x86 o programa cai na hora,
com a mensagem `Floating point exception`. Com `double`, o programa
continua e o resultado é `inf`, o infinito (ISO/IEC, 2018). Nos dois casos
a conta está errada. Confira o divisor antes de dividir.

> [!WARNING]
> Com `int a = 7, b = 8;`, `double media = (a + b) / 2;` guarda **7.0**: a
> divisão é entre dois `int` **antes** de ir para o `double`. Escreva
> `(a + b) / 2.0`. E `a + b / 2` divide só o `b`.

{{exemplo}}

Cinco amigos dividem três pizzas de 8 fatias e uma conta de R$ 159. O `/`
conta as rodadas completas de fatias e o `%` as que sobram:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    int pizzas = 3;
    int fatias = pizzas * 8;      // 24
    int amigos = 5;

    int cada = fatias / amigos;   // divisão inteira: 4
    int sobra = fatias % amigos;  // resto: 4

    printf("%d fatias para %d amigos\n", fatias, amigos);
    printf("Cada um come %d, sobram %d\n", cada, sobra);

    double conta = 159.00;
    printf("Cada um paga R$ %.2f\n", conta / amigos); // real / int: divisão real
    printf("Com inteiros: R$ %d\n", 159 / amigos);    // int / int: corta o resto
    return 0;
}
// Saída:
// 24 fatias para 5 amigos
// Cada um come 4, sobram 4
// Cada um paga R$ 31.80
// Com inteiros: R$ 31
```

Cada conta é um retângulo, e a ordem importa, porque `cada` e `sobra`
dependem de `fatias`:

{{fluxograma}}

{{confira}}

1. Com `int a = 7, b = 8;`, quanto vale `double media = (a + b) / 2;`?

<details><summary>Resposta</summary>

7.0. A divisão é entre dois `int`, dá 7, e só depois vira `double`. Escreva `(a + b) / 2.0`.

</details>

2. Quanto vale `2 + 3 * 4 % 5`?

<details><summary>Resposta</summary>

Vale 4. `*` e `%` vêm antes do `+` e vão da esquerda para a direita: `3 * 4` é 12, `12 % 5` é 2, e `2 + 2` é 4.

</details>

3. Como saber se `n` é múltiplo de 3 sem dividir à mão, e quanto vale `-7 % 3` em C?

<details><summary>Resposta</summary>

`n % 3 == 0`. E `-7 % 3` vale -1, porque o resto fica com o sinal do dividendo.

</details>
