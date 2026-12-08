## 0127 · Backtracking

A enumeração dos assuntos 0125 e 0126 visita tudo, até os caminhos que já começaram
errados. Imagine um cartão-presente de R$ 35 que não dá troco: ou você gasta o valor
exato, ou o resto se perde. Na vitrine há um atlas de R$ 30, um mangá de R$ 20, um livro
de poesia de R$ 15 e um marcador de R$ 5. Você quer as combinações que fecham R$ 35. Dá
para testar os 2⁴ = 16 subconjuntos. Mas atlas e mangá juntos já somam R$ 50. Mesmo
assim, a enumeração sem critério continua testando todo subconjunto que começa com os
dois, como se ainda houvesse chance.

O **backtracking**, que também se chama retrocesso ou **tentativa e erro**, é a
enumeração que **desiste cedo**. A cada escolha, ele verifica se o começo montado até
ali ainda pode virar uma solução. Se não pode, volta um passo e tenta outra opção. Assim
ele não gasta tempo completando o que já não tem como dar certo (ZIVIANI, 2010, cap. 2).

Na árvore de decisões, desistir cedo economiza muito. Cada nó tem abaixo dele uma
subárvore inteira de possibilidades. Quando você volta daquele nó, descarta todas de uma
vez. Cortar um galho inteiro sem visitar o que há nele se chama **poda** (WIRTH, 1989).
Quanto mais perto da raiz a poda acontece, mais folhas ela elimina.

Todo backtracking segue o mesmo esqueleto, com três partes, nesta ordem
(FEOFILOFF, 2009):

1. O **caso de parada**: a solução está completa? Se está, mostre ou conte e volte.
2. A **poda**: o começo já é inviável, quer dizer, já não tem como virar solução? Se é,
   volte sem descer.
3. A **escolha**: para cada opção disponível, escolha, desça com uma chamada recursiva
   e, na volta, **desfaça** a escolha, como nas permutações.

O problema do cartão é um caso clássico, a **soma de subconjuntos**: achar quais itens
de uma lista somam exatamente um valor-alvo (FEOFILOFF, 2009). A poda vem de uma
propriedade dos dados. Os preços são positivos, então acrescentar um item só aumenta a
soma. Se a soma **passou** de 35, nenhum item a mais conserta, e você pode cortar o
galho. Se a soma deu **exatamente** 35, a solução está pronta, e também não há motivo
para descer. Por exemplo, com atlas e mangá na cesta, a soma de 50 corta de uma vez os
quatro subconjuntos que começam com os dois.

Como nos subconjuntos, a volta precisa deixar o estado como estava. O que é
**parâmetro**, como a soma acumulada, se desfaz sozinho. Cada chamada tem a sua cópia, e
voltar devolve o valor anterior. O que é global, como o vetor `leva[]` que marca os
itens escolhidos, é um só para todas as chamadas. Esse você precisa desfazer à mão:
`leva[i] = false` antes de tentar o caminho sem o item (KERNIGHAN; RITCHIE, 1989).

A poda não muda a garantia de pior caso. Se os dados forem desfavoráveis, ela quase não
corta nada, e o backtracking continua **O(2ⁿ)**. O que muda é quanto da árvore você
visita na prática. Em muitos problemas a diferença é enorme (ROVAI, 2018).

> [!WARNING]
> A poda só pode cortar o que **com certeza** não leva a solução. Se você podar com `>=`
> no lugar de `>`, descarta as somas que batem o alvo, e a saída fica vazia. A ordem dos
> testes também importa: teste "fechou" antes de "acabaram os itens".

{{exemplo}}

Um cartão-presente de R$ 35 não dá troco. Na vitrine: atlas (R$ 30), mangá (R$ 20),
poesia (R$ 15) e marcador (R$ 5). Na árvore, o ramo da esquerda leva o item. As caixas
vermelhas são podas, as verdes são soluções e as cinzas são becos sem saída:

{{ideia}}

```c
#include <stdbool.h>
#include <stdio.h>

#define N 4
#define ALVO 35

const char *itens[N] = {"atlas", "mangá", "poesia", "marcador"};
const int precos[N] = {30, 20, 15, 5}; // reais
bool leva[N];
int chamadas = 0;

// já decidiu os itens 0..i-1, que somam soma reais
void tenta(int i, int soma) {
    chamadas++;
    if (soma > ALVO) {
        return;                         // poda: passou, nada abaixo serve
    }
    if (soma == ALVO) {                 // fechou: mostra e não desce mais
        printf("R$ %d:", soma);
        for (int j = 0; j < i; j++) {
            if (leva[j]) {
                printf(" %s", itens[j]);
            }
        }
        printf("\n");
        return;
    }
    if (i == N) {
        return;                         // acabaram os itens sem fechar
    }
    leva[i] = true;                     // tenta com o item i
    tenta(i + 1, soma + precos[i]);
    leva[i] = false;                    // volta e tenta sem ele
    tenta(i + 1, soma);
}

int main(void) {
    tenta(0, 0);
    printf("%d chamadas (sem poda seriam 31)\n", chamadas);
    return 0;
}
// Saída:
// R$ 35: atlas marcador
// R$ 35: mangá poesia
// 21 chamadas (sem poda seriam 31)
```

A árvore completa de 4 itens tem 31 nós, e a poda deixou 21. Com 30 itens e um alvo
pequeno, são alguns milhares de chamadas em vez de um bilhão:

{{fluxograma}}

{{confira}}

1. Os preços são 10, 8 e 2, e o alvo é 10. Quais subconjuntos o backtracking da soma devolve, e onde ele poda?

<details><summary>Resposta</summary>

Devolve {10} e {8, 2}. A soma 10 + 8 = 18 passa do alvo, então o galho que leva os dois é podado.

</details>

2. Os preços são 4 e 3, e o alvo é 7. A poda foi escrita como `soma >= alvo`. O que o programa mostra?

<details><summary>Resposta</summary>

Não mostra nada. Com `>=`, a soma 7 é cortada antes de ser reconhecida como solução. O certo é podar só com `soma > alvo`.

</details>

3. A lista passa a ter um item de preço -5. A poda `soma > alvo` continua correta?

<details><summary>Resposta</summary>

Não. Com preço negativo, acrescentar um item pode baixar a soma, e um galho que passou do alvo ainda pode voltar a bater nele. A poda só vale quando todos os preços são positivos.

</details>
