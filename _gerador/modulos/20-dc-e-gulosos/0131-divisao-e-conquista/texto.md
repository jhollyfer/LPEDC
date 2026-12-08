## 0131 · Divisão e conquista

Uma corrente no grupo da família: quem recebe a mensagem repassa para 3 contatos. Você
quer saber quantas mensagens saem na rodada 20. A conta é 3²⁰. O jeito direto é um laço
que começa em 3 e multiplica por 3 mais 19 vezes. Funciona, mas o número de
multiplicações cresce junto com o expoente. Para um expoente de 1 milhão, seria quase 1
milhão de voltas.

Existe um atalho. 3²⁰ é 3¹⁰ vezes 3¹⁰. Então, se você já sabe 3¹⁰, chega a 3²⁰ com uma
única multiplicação. Do mesmo jeito, 3¹⁰ é 3⁵ vezes 3⁵. E 3⁵ é 3² vezes 3² vezes 3,
porque o expoente ímpar deixa sobrar um 3. A cada passo, o problema vira outro do mesmo
tipo com metade do tamanho. É como dividir a arrumação de uma casa: cada cômodo é uma
arrumação menor, e no fim a casa está arrumada porque cada cômodo está.

A **divisão e conquista** (*divide and conquer*) resolve um problema assim: quebra em
pedaços menores do mesmo tipo, resolve cada pedaço e junta as respostas
(CORMEN et al., 2024, cap. 4). São três passos, nesta ordem:

1. **Dividir**: quebrar o problema em pedaços menores.
2. **Conquistar**: resolver cada pedaço chamando a própria função, quer dizer, por
   recursão (assunto 0032).
3. **Combinar**: juntar as respostas dos pedaços na resposta do todo
   (CORMEN et al., 2024, cap. 4).

A recursão precisa parar em algum ponto. O **caso base** é o pedaço pequeno o bastante
para ser resolvido direto, sem dividir de novo (ZIVIANI, 2010, cap. 2). Na potência, o
caso base é `n == 0`, porque qualquer x⁰ vale 1. Sem ele, a função cortaria o expoente
para sempre, e a pilha estouraria.

Na potência rápida, dividir é cortar o expoente ao meio, e combinar é elevar o resultado
ao quadrado. Se o expoente é ímpar, a divisão inteira perde uma unidade. Para compensar,
a combinação multiplica mais um `x`. A fórmula é xⁿ = (x^(n/2))², com um `x` a mais
quando `n` é ímpar (LINTZMAYER; MOTA, 2023). Por exemplo, com `n = 5`, a chamada calcula
x², eleva ao quadrado (x⁴) e multiplica por `x` (x⁵).

Você já viu essa estratégia em outros assuntos. O que muda de um para outro é onde fica
o trabalho. O merge sort (assunto 0094) divide sem esforço, ao meio, e gasta o trabalho
na combinação, que é a intercalação. O quick sort (assunto 0095) gasta o trabalho na
divisão, que é a partição, e não precisa combinar nada. A busca binária (assunto 0090)
divide e descarta uma das metades (FEOFILOFF, 2009). Ao estudar um algoritmo desse tipo,
procure onde está o trabalho: na divisão ou na combinação.

O custo sai de uma **recorrência**, quer dizer, uma fórmula que dá o custo de um tamanho
a partir do custo de tamanhos menores. Cada chamada da potência faz uma chamada com
metade do expoente e mais um trabalho constante: T(n) = T(n/2) + O(1). Pelo teorema
mestre (assunto 0115), isso dá **O(log n)**. Para n = 1 milhão, são uns 20 níveis de
recursão, contra 1 milhão de voltas do laço (CORMEN et al., 2024, cap. 4).

A estratégia só compensa com uma condição: os pedaços **não podem se repetir**. Se dois
pedaços diferentes pedem a mesma sub-resposta, a recursão calcula essa sub-resposta de
novo a cada vez, e o tempo cresce demais (ZIVIANI, 2010, cap. 2). Quando os pedaços se
repetem, use a programação dinâmica, do módulo 21.

> [!WARNING]
> `return potencia(x, n / 2) * potencia(x, n / 2);` dá o resultado certo, mas faz
> **duas** chamadas por nível. O custo vira T(n) = 2T(n/2) + O(1), que é O(n). Guarde a
> metade numa variável e use a variável duas vezes.

{{exemplo}}

Numa corrente de mensagens, cada um repassa para 3 contatos: na rodada 20, saem 3²⁰. A
recursão desce dividindo o expoente (20, 10, 5, 2, 1, 0). Depois sobe combinando: o 1 do
caso base vira 3, 9, 243, até 3²⁰.

{{ideia}}

```c
#include <stdio.h>

static int mult = 0; // quantas multiplicações foram feitas

// x elevado a n, dividindo o expoente ao meio
long long potencia(long long x, int n) {
    if (n == 0) {
        return 1;                          // caso base: x^0 = 1
    }
    long long metade = potencia(x, n / 2); // conquista: resolve o pedaço menor
    long long r;
    if (n % 2 == 0) {
        r = metade * metade;               // combina: x^n = (x^(n/2))^2
        mult += 1;
    } else {
        r = metade * metade * x;           // n ímpar: sobra um x
        mult += 2;
    }
    printf("3^%-2d = %lld\n", n, r);
    return r;
}

int main(void) {
    long long total = potencia(3, 20);
    printf("Na rodada 20: %lld mensagens\n", total);
    printf("%d multiplicações (o laço simples faria 19)\n", mult);
    return 0;
}
// Saída:
// 3^1  = 3
// 3^2  = 9
// 3^5  = 243
// 3^10 = 59049
// 3^20 = 3486784401
// Na rodada 20: 3486784401 mensagens
// 7 multiplicações (o laço simples faria 19)
```

Os resultados saem de baixo para cima, pela pilha de chamadas (assunto 0031). Cuidado
com o estouro: 3³⁹ cabe num `long long`, 3⁴⁰ não. O fluxograma segue a chamada
com `n = 20`:

{{fluxograma}}

{{confira}}

1. Siga `potencia(2, 13)`. Quais expoentes as chamadas recebem, e qual valor sobe de volta?

<details><summary>Resposta</summary>

Os expoentes são 13, 6, 3, 1 e 0. Na volta saem 1, 2, 8, 64 e 8192, que é 2¹³. Nos expoentes ímpares (13, 3 e 1) a combinação multiplica mais um `x`.

</details>

2. Uma função acha o maior valor de um vetor dividindo-o ao meio, achando o maior de cada metade e comparando os dois. Qual é a recorrência e o custo?

<details><summary>Resposta</summary>

É T(n) = 2T(n/2) + O(1), que dá O(n). São duas chamadas por nível e uma comparação para combinar. Não ganha de um laço simples, que também é O(n).

</details>

3. A `potencia(10, 19)` em `long long` dá o valor certo?

<details><summary>Resposta</summary>

Não. 10¹⁹ passa do maior `long long`, que é cerca de 9,22 · 10¹⁸. Com expoente 18 ainda cabe.

</details>
