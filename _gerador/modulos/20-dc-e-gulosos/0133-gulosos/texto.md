## 0133 · Algoritmos gulosos

Na padaria, o pão deu R$ 3,10 e você pagou com uma nota de 5. O caixa precisa devolver
R$ 1,90 com o menor número de moedas. Ninguém no balcão testa todas as combinações. O
caixa pega a maior moeda que cabe no que falta, depois a maior que cabe no resto, e
assim por diante: 100, 50, 25, 10 e 5 centavos. São cinco moedas, e é o mínimo possível.

Um **algoritmo guloso** (*greedy*) monta a solução passo a passo. A cada passo, ele faz
a escolha que parece a **melhor agora** e nunca volta atrás
(CORMEN et al., 2024, cap. 15). Ele não desfaz escolhas, como faz o backtracking
(assunto 0127). Também não divide o problema em pedaços para resolver cada um, como faz
a divisão e conquista (assunto 0131). Você já viu um guloso: o Dijkstra (assunto 0112)
fixa o vértice mais perto da origem e nunca mais mexe nele (ZIVIANI, 2010, cap. 2).

Quando funciona, o guloso é curto e barato. O troco é um laço que passa pelos `k` tipos
de moeda, do maior para o menor, e o custo é O(k + moedas dadas). O problema é que uma
escolha boa agora pode estragar o resto. O guloso não percebe, porque nunca revê o que
já escolheu.

Veja isso num fliperama com fichas de 1, 3 e 4 créditos. Para dar um troco de 6
créditos, o guloso começa pela maior ficha que cabe, a de 4. Sobram 2, que só dá para
pagar com 1 + 1. São três fichas. Mas 3 + 3 resolve com duas. O 4 parecia a melhor
escolha e impediu a solução boa. Um sistema de moedas em que o guloso sempre acha o
mínimo se chama **canônico**. O sistema do Real é canônico. O sistema {1, 3, 4} não é
(KOZEN; ZAKS, 1994).

Para saber se o guloso acerta, o Cormen pede duas propriedades. A primeira é a
**propriedade da escolha gulosa**: existe alguma solução ótima que começa pela escolha
que o guloso faz. Então escolher assim não impede você de chegar ao ótimo
(CORMEN et al., 2024, cap. 15). A segunda é a **subestrutura ótima**: depois da escolha,
o que sobra é um problema do mesmo tipo, menor, e a solução ótima do todo contém uma
solução ótima desse resto (CORMEN et al., 2024, cap. 15). No troco é assim: depois de
dar a moeda de 100, falta dar R$ 0,90 com o mínimo de moedas, que é o mesmo problema.

A primeira propriedade costuma sair de uma **prova por troca**. Você pega uma solução
ótima qualquer, troca um pedaço dela pela escolha gulosa e mostra que o resultado não
piora (KLEINBERG; TARDOS, 2006, cap. 4). No Real, imagine um troco que usasse duas
moedas de 25 no lugar de uma de 50. Trocar as duas pela de 50 diminuiria a contagem. Por
isso o ótimo nunca evita a moeda maior que cabe. Com {1, 3, 4} a troca falha: duas
fichas de 3 não viram uma de 4.

A regra vale para todo guloso: **um contraexemplo derruba, e só uma prova garante**
(KLEINBERG; TARDOS, 2006, cap. 4). Testar meia dúzia de casos que dão certo não prova
nada. Quando o guloso não serve, a programação dinâmica (módulo 21) resolve o troco de
qualquer sistema de moedas, com um custo maior (CORMEN et al., 2024, cap. 15).

> [!WARNING]
> O troco guloso **depende da ordem** do vetor. Com `{5, 10, 25, 50, 100}`, a função dá
> 38 moedas de 5 centavos para R$ 1,90. Outro cuidado: use **centavos** em `int`. Em
> `double`, `1.90 - 1.00 - 0.50 - 0.25 - 0.10` não dá 0,05 exato.

{{exemplo}}

Dois trocos: o de R$ 1,90 na padaria, em que o guloso acerta, e o de 6 créditos no
fliperama com fichas de 1, 3 e 4. No fliperama, o 4 deixa um resto de 2, e o guloso
nunca chega a testar o 3 + 3:

{{ideia}}

```c
#include <stdio.h>

// troco guloso: sempre a MAIOR moeda que ainda cabe no que falta.
// moedas[] precisa estar em ordem decrescente. Devolve quantas moedas deu.
int troco_guloso(const int moedas[], int k, int valor) {
    int quantas = 0;
    int i = 0;
    printf("Troco de %d:", valor);
    while (valor > 0 && i < k) {
        if (moedas[i] <= valor) {
            printf(" %d", moedas[i]); // escolhe e nunca volta atrás
            valor -= moedas[i];
            quantas++;
        } else {
            i++;                      // essa não cabe mais: tenta a próxima
        }
    }
    printf(" (%d moedas)\n", quantas);
    return quantas;
}

int main(void) {
    int real[] = {100, 50, 25, 10, 5}; // centavos
    int fichas[] = {4, 3, 1};          // créditos do fliperama

    troco_guloso(real, 5, 190);        // R$ 1,90
    troco_guloso(fichas, 3, 6);        // 6 créditos
    return 0;
}
// Saída:
// Troco de 190: 100 50 25 10 5 (5 moedas)
// Troco de 6: 4 1 1 (3 moedas)
```

O código não sabe que errou. Só o contraexemplo mostra que 3 não é o mínimo. No
fluxograma não há volta a uma moeda maior:

{{fluxograma}}

{{confira}}

1. O sistema de moedas é {1, 5, 12}. Qual é o resultado do guloso para um troco de 15, e qual é o mínimo?

<details><summary>Resposta</summary>

O guloso dá 12 + 1 + 1 + 1, quatro moedas. O mínimo é 5 + 5 + 5, três moedas. O sistema não é canônico.

</details>

2. Faça o troco guloso de R$ 0,67 com moedas de 50, 25, 10, 5 e 1 centavo. Quantas moedas saem?

<details><summary>Resposta</summary>

Saem 5: 50, 10, 5, 1 e 1. A moeda de 25 não cabe nos 67, e depois dos 50 sobram 17.

</details>

3. O vetor de moedas está `{1, 5, 10, 25}`, do menor para o maior, e o troco é de 30 centavos. O que o guloso devolve?

<details><summary>Resposta</summary>

Devolve 30 moedas de 1 centavo. A moeda de 1 cabe primeiro, e o guloso só funciona com o vetor do maior para o menor.

</details>
