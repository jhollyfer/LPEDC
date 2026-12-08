## 0021 · Do-while

A geladeira custa R$ 1.200 e o app pergunta: "em quantas parcelas (1 a 12)?".
Você digita 15, ele recusa e pergunta de novo. A ordem importa: o app precisa
fazer a pergunta pelo menos uma vez antes de ter algo para conferir. Com o
`while` do assunto 0020, a conferência vem antes de tudo. Você teria de
inventar um valor inválido só para entrar no laço (`parcelas = 0`). Isso
funciona, mas quem lê o código não entende de primeira por que o valor está
ali.

Pense numa prova de roupa. Você veste primeiro e só depois decide se serve. Se
não serviu, troca e veste de novo. Ninguém decide se a roupa serve antes de
vestir. O **`do...while`** funciona assim: **faz primeiro e pergunta
depois**. Primeiro ele roda o corpo. Depois testa a condição. Se ela for
verdadeira, volta ao começo do corpo (DEITEL; DEITEL, 2011, cap. 4).

```c
do {
    // corpo: roda pelo menos uma vez
} while (condição);   // o ; no fim é obrigatório
```

Como a pergunta fica no fim, ele é o laço **com teste no fim**, também chamado
de pós-teste. A diferença para o `while` é esta: o corpo roda **uma ou mais
vezes**, nunca zero. Por isso você não precisa dar um valor inicial falso
para a variável da condição. A primeira volta acontece de qualquer jeito, e é
ela que dá o primeiro valor (CARVALHO, 2010).

Um detalhe de escrita causa muito erro. No `do...while`, o `while (...)` do
fim é o último pedaço do comando. Por isso ele leva **`;`** logo depois do
parêntese (BACKES, 2013, cap. 5). Sem o `;`, o compilador dá erro. É o
contrário do `while` comum, em que o `;` depois do parêntese estraga o laço.

Use o `do...while` quando a primeira volta é obrigatória (BACKES, 2013, cap.
5). O caso mais comum é a **validação de entrada**: você lê o dado e repete a
leitura enquanto ele vier inválido. Outro caso é o **menu**: o programa mostra
as opções, executa a escolhida e repete até a pessoa escolher "sair" (o
exemplo A042 faz um caixa eletrônico assim). O terceiro caso é o "jogar de
novo?": a primeira partida sempre acontece, e só depois faz sentido
perguntar.

Na validação, a condição descreve o valor **inválido**, porque é ele que faz o
programa perguntar de novo. Para parcelas de 1 a 12, o valor inválido é o que
fica abaixo de 1 ou acima de 12: `parcelas < 1 || parcelas > 12` (DEITEL;
DEITEL, 2011, cap. 3). Leia em voz alta: "peça as parcelas **enquanto** forem
menores que 1 ou maiores que 12".

O pseudocódigo da prova costuma usar outra forma de pós-teste: `repita ...
até condição`. Ele também testa no fim, mas a condição é de **parar**, não de
continuar. Para passar para C, você inverte a condição: `repita ... até x > 10`
vira `do { ... } while (!(x > 10));`, que é o mesmo que `while (x <= 10)`
(DORNELLES FILHO, 1997). Na prova, veja sempre se o enunciado usa "enquanto"
ou "até" antes de contar as voltas.

> [!WARNING]
> A condição é de **continuar**, não de parar. Quem escreve
> `while (parcelas >= 1 && parcelas <= 12)` faz o programa ao contrário: ele
> repete com o 4 e aceita o 15. Para inverter uma condição com `&&`, use De
> Morgan (assunto 0013): o contrário de `a && b` é `!a || !b`.

{{exemplo}}

A geladeira de R$ 1.200 em 1 a 12 parcelas. A pessoa digita 0, 15 e 4. Os
dois primeiros ficam fora da faixa, e o programa pergunta de novo. O 4 passa.
O `if` em volta do `scanf` confere se chegou um número (assunto 0006):

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    double preco = 1200.0; // a geladeira
    int parcelas;

    do {
        printf("Em quantas parcelas (1 a 12)? ");
        if (scanf("%d", &parcelas) != 1) { // letra no lugar de número
            printf("\nIsso não é um número.\n");
            return 1;
        }
    } while (parcelas < 1 || parcelas > 12); // repete ENQUANTO for inválido

    printf("%dx de R$ %.2f\n", parcelas, preco / parcelas);
    return 0;
}
// Exemplo de execução:
// Em quantas parcelas (1 a 12)? 0
// Em quantas parcelas (1 a 12)? 15
// Em quantas parcelas (1 a 12)? 4
// 4x de R$ 300.00
```

A leitura vem **antes** do losango, e a seta do Sim volta ao começo do corpo.
No `while` o losango ficava no começo do laço. Aqui ele fica no fim:

{{fluxograma}}

{{confira}}

1. Com `int x = 50;`, o que aparece na tela?

```c
do {
    printf("%d\n", x);
    x++;
} while (x < 10);
```

<details><summary>Resposta</summary>

Aparece só `50`. O corpo roda uma vez antes da primeira pergunta, e depois `51 < 10` dá falso.

</details>

2. Escreva a condição do `while` do fim para repetir a leitura de uma idade que deve ficar entre 0 e 120.

<details><summary>Resposta</summary>

`while (idade < 0 || idade > 120);`. A condição descreve o valor inválido, que é o que faz perguntar de novo.

</details>

3. Como fica em C o pseudocódigo `repita ... até n == 0`?

<details><summary>Resposta</summary>

`do { ... } while (n != 0);`. O `até` é condição de parar, então você inverte para a condição de continuar.

</details>
