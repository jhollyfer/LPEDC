## 0033 · Recursão na prática: Fibonacci, Hanói e Euclides

O fatorial do assunto 0032 faz uma chamada recursiva por vez, e o custo é
fácil de prever. Muitos problemas pedem mais de uma chamada. Nesses, a recursão
pode sair muito barata ou muito cara. Três problemas que caem na prova mostram
os dois lados. Fibonacci repete trabalho. A Torre de Hanói não repete nada. O
MDC de Euclides diminui depressa.

Comece pela escada do prédio. Ela tem 4 degraus, e você sobe de 1 em 1 ou
pulando 2. Para contar de quantos jeitos dá para subir, pense no último passo.
Você chegou ao degrau 4 vindo do 3, com um passo, ou vindo do 2, com um pulo.
Então os jeitos de chegar ao 4 são os jeitos de chegar ao 3 **mais** os de
chegar ao 2. Cada resposta é a soma das duas anteriores: 1, 2, 3, 5. São 5
jeitos.

Essa conta gera a sequência de **Fibonacci**: 0, 1, 1, 2, 3, 5, 8, 13, 21...
Cada termo é a soma dos dois anteriores, e os dois primeiros são dados. A
definição já é recursiva (BACKES, 2013, cap. 9). Há **dois** casos base,
`fib(0) = 0` e `fib(1) = 1`, e um caso recursivo com **duas** chamadas:
`fib(n) = fib(n - 1) + fib(n - 2)`. A escada de 4 degraus é `fib(5) = 5`.

O código tem três linhas e funciona, mas custa caro. Para ver o motivo,
desenhe a **árvore de chamadas**: um nó para cada chamada, ligado aos nós das
chamadas que ela faz (DEITEL; DEITEL, 2011, cap. 5). Cada `fib` gera mais
duas, e uma não aproveita o que a outra já calculou. Para calcular `fib(5)`, a
árvore calcula `fib(3)` duas vezes e `fib(2)` três vezes, sempre do zero. O
total chega a 15 nós. A cada `n` a mais, o número de chamadas quase dobra. Esse
crescimento é **exponencial**: `fib(30)` já faz perto de 2,7 milhões de
chamadas.

A árvore ajuda a separar duas medidas (FEOFILOFF, 2009, cap. 5). O **tempo**
de `fib(n)` acompanha o número de nós, que cresce como 1,618ⁿ. A **memória**
acompanha a altura da árvore, que é no máximo `n`. Isso acontece porque o
programa desce um galho de cada vez. Quando um galho termina, os quadros dele
saem da pilha, e o espaço fica livre para o galho seguinte. Por isso `fib(40)`
demora, mas não estoura a pilha. Um laço com duas variáveis, `anterior` e
`atual`, faz a mesma conta em `n` passos. Quando as chamadas **repetem
trabalho**, desconfie da recursão.

A **Torre de Hanói** mostra o outro lado. São três estacas, A, B e C, e
discos de tamanhos diferentes empilhados em A, o maior embaixo. O objetivo é
levar todos para C. Você move um disco por vez e nunca põe um disco maior
sobre um menor. A solução recursiva tem três passos (DEITEL; DEITEL, 2011,
cap. 5):

1. Mova os `n - 1` discos de cima de A para B, usando C de apoio.
2. Mova o disco maior de A para C.
3. Mova os `n - 1` discos de B para C, usando A de apoio.

O primeiro e o terceiro passos são o mesmo problema com um disco a menos e com
as estacas trocadas de papel. Por isso a função recebe as três estacas como
parâmetro.

Com `n` discos, a solução faz `2ⁿ - 1` movimentos, e não existe jeito mais
curto. As duas chamadas de Hanói resolvem pedaços diferentes do problema, sem
repetir nada. Então aqui a recursão não desperdiça trabalho. O custo continua
exponencial, mas porque o próprio problema exige esse número de movimentos.

O terceiro problema é o **máximo divisor comum** (MDC). A recursão tem mais de
2.000 anos e é atribuída a Euclides. A regra é: o MDC de `a` e `b` é o MDC de
`b` e `a % b`. Quando o segundo número chega a 0, o primeiro é a resposta
(DEITEL; DEITEL, 2011, cap. 5). Em `mdc(1071, 462)`, as chamadas passam por
`mdc(462, 147)`, `mdc(147, 21)` e `mdc(21, 0)`, que devolve 21. Há uma
chamada por vez, como no fatorial. O resto diminui tão depressa que poucos
passos bastam, mesmo para números enormes.

> [!WARNING]
> Fibonacci recursivo serve para aprender recursão e custo, não para
> calcular. E `fib(47)` = 2.971.215.073 não cabe num `int` de 32 bits, que vai
> até 2.147.483.647. Com `long long`, a conta vai até `fib(92)`.

{{exemplo}}

Uma escada de 4 degraus, subindo de 1 em 1 ou pulando 2, tem `fib(5) = 5`
jeitos. A árvore de `fib(5)` tem 15 nós. Os dois amarelos são `fib(3)`,
calculado duas vezes:

{{ideia}}

```c
#include <stdio.h>

long chamadas = 0; // conta quantas vezes fib foi chamada

int fib(int n) {
    chamadas++;
    if (n < 2) {
        return n; // fib(0) = 0 e fib(1) = 1
    }
    return fib(n - 1) + fib(n - 2); // duas chamadas por vez
}

int main(void) {
    for (int n = 5; n <= 30; n += 5) {
        chamadas = 0;
        int resultado = fib(n);
        printf("fib(%d) = %d, com %ld chamadas\n", n, resultado, chamadas);
    }
    return 0;
}
// Saída:
// fib(5) = 5, com 15 chamadas
// fib(10) = 55, com 177 chamadas
// fib(15) = 610, com 1973 chamadas
// fib(20) = 6765, com 21891 chamadas
// fib(25) = 75025, com 242785 chamadas
// fib(30) = 832040, com 2692537 chamadas
```

São quase 2,7 milhões de chamadas para `fib(30)`, contra 30 passos de um laço.
No fluxograma, a segunda chamada só começa quando a primeira volta:

{{fluxograma}}

### Passo a passo

O MDC de Euclides em C é `return b == 0 ? a : mdc(b, a % b);`. O teste de
mesa de `mdc(1071, 462)`:

| Chamada | a | b | a % b |
| --- | --- | --- | --- |
| `mdc(1071, 462)` | 1071 | 462 | 147 |
| `mdc(462, 147)` | 462 | 147 | 21 |
| `mdc(147, 21)` | 147 | 21 | 0 |
| `mdc(21, 0)` | 21 | 0 | caso base: devolve **21** |

{{confira}}

1. Quanto vale `fib(6)` na sequência 0, 1, 1, 2, 3, 5, 8?

<details><summary>Resposta</summary>

Vale 8. Cada termo é a soma dos dois anteriores, e `fib(6)` é o sétimo termo, contando de `fib(0)`.

</details>

2. Quantos movimentos a Torre de Hanói faz com 4 discos?

<details><summary>Resposta</summary>

Faz 15 movimentos, porque 2⁴ - 1 = 15.

</details>

3. Quais chamadas `mdc(48, 18)` faz, e qual é o resultado?

<details><summary>Resposta</summary>

Faz `mdc(18, 12)`, `mdc(12, 6)` e `mdc(6, 0)`. O resultado é 6.

</details>
