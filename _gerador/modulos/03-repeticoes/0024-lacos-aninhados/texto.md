## 0024 · Laços aninhados

Uma sala de cinema tem 4 fileiras, de A a D, com 5 poltronas cada. Para
mostrar o mapa da sala, você passa pela fileira A da poltrona 1 à 5, desce
para a B e faz tudo de novo, até a D. São duas repetições, uma dentro da
outra: a das fileiras e, para cada fileira, a das poltronas. Um laço só não
resolve isso.

Isso se chama **laço aninhado**: o corpo de um laço tem outro laço inteiro
dentro (BACKES, 2013, cap. 5). A regra é esta: a cada volta do laço **de
fora**, o laço **de dentro** roda **do começo ao fim**. Pense no relógio de
ponteiros. O ponteiro dos minutos dá uma volta completa a cada hora, e só
depois o das horas avança uma casa. O laço de fora é o das horas. O de
dentro é o dos minutos.

Dessa regra saem três coisas. A primeira: o contador de dentro **recomeça**
a cada volta de fora (BACKES, 2013, cap. 5). No `for`, isso é automático,
porque o início do cabeçalho (`int poltrona = 1`) roda de novo toda vez que o
laço de dentro começa. No `while`, o início fica fora do laço. Então você
mesmo precisa pôr o contador de volta no valor inicial antes de cada nova
fileira. Se esquecer, o laço de dentro roda só na primeira fileira, porque
nas seguintes o contador já está no fim. O exercício E142 mostra esse erro.

A segunda é a conta de voltas. O corpo do laço de dentro roda
(voltas de fora) × (voltas de dentro) vezes (DEITEL; DEITEL, 2011, cap. 4). No
cinema, são 4 × 5 = 20 poltronas mostradas. Essa conta vale quando o laço de
dentro tem sempre o mesmo tamanho.

Nem sempre ele tem o mesmo tamanho. A terceira coisa é que o limite de dentro
pode **depender** do contador de fora (DEITEL; DEITEL, 2011, cap. 4). Com
`for (int col = 1; col <= linha; col++)`, a linha 1 tem 1 asterisco, a linha 2
tem 2, a linha 3 tem 3, e o desenho vira um triângulo. O exemplo A048 faz
isso. Nesse caso a conta de voltas não é mais uma multiplicação. Ela vira uma
soma: 1 + 2 + 3 + ... até a última linha.

A multiplicação também mostra o **custo** de um laço aninhado. Com 4 × 5, o
custo é pequeno demais para importar. Mas comparar 1.000 clientes com 1.000
pedidos, cada um contra cada um, dá 1 milhão de comparações. Quando o tamanho
da entrada dobra, o trabalho fica quatro vezes maior. Isso é o crescimento
quadrático, o **O(n²)** que o módulo 10 estuda (CELES; CERQUEIRA; RANGEL,
2016). Quando você vir um laço dentro de outro, faça a conta antes de rodar
com dados grandes.

Com dois contadores ao mesmo tempo, o nome faz diferença. Use nomes que digam
o que cada um conta: `fileira` e `poltrona`, `linha` e `coluna`. Com `i` e
`j`, é fácil trocar um pelo outro numa condição ou num `printf` sem perceber,
e o programa compila do mesmo jeito. Lembre também que `break` e `continue`
valem só para o laço mais interno (assunto 0023): um `break` no laço das
poltronas encerra a fileira atual, não o mapa.

> [!WARNING]
> O `printf("\n")` no lugar errado muda o desenho. Dentro do laço de dentro,
> sai uma poltrona por linha. Fora dos dois laços, sai tudo numa linha só.
> Pergunte: isto acontece **uma vez por poltrona**, **uma vez por fileira** ou
> **uma vez no programa**? A resposta diz em que nível o comando vai.

{{exemplo}}

O mapa de um cinema com 4 fileiras (A a D) de 5 poltronas. O desenho mostra
o programa no meio do caminho: a fileira A já saiu inteira, a B está na
poltrona 3, e a C e a D esperam o laço de fora. O `printf("\n")` fica
**entre** os dois laços:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    int lugares = 0;

    for (char fileira = 'A'; fileira <= 'D'; fileira++) {    // laço de fora
        for (int poltrona = 1; poltrona <= 5; poltrona++) {  // laço de dentro
            printf("%c%d ", fileira, poltrona);
            lugares++;
        }
        printf("\n"); // acabou a fileira: pula linha
    }
    printf("Total: %d lugares\n", lugares);
    return 0;
}
// Saída:
// A1 A2 A3 A4 A5 
// B1 B2 B3 B4 B5 
// C1 C2 C3 C4 C5 
// D1 D2 D3 D4 D5 
// Total: 20 lugares
```

São dois losangos, cada um com sua seta de volta. A volta pequena fica
**dentro** da grande. Logo depois do Sim de fora vem `poltrona = 1`: é ali
que o laço de dentro recomeça:

{{fluxograma}}

{{confira}}

1. Quantas vezes roda o corpo de dentro em `for (i = 1; i <= 3; i++) for (j = 1; j <= 4; j++)`?

<details><summary>Resposta</summary>

Roda 12 vezes, porque 3 × 4 = 12.

</details>

2. Quantos asteriscos saem no total?

```c
for (int i = 1; i <= 4; i++)
    for (int j = 1; j <= i; j++)
        printf("*");
```

<details><summary>Resposta</summary>

Saem 10. O laço de dentro dá 1, 2, 3 e 4 voltas, e 1 + 2 + 3 + 4 = 10.

</details>

3. O que sai, se o `break` fica no laço de dentro?

```c
for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++) {
        if (j == 1) break;
        printf("%d%d ", i, j);
    }
```

<details><summary>Resposta</summary>

Sai `00 10 20`. O `break` encerra só o laço de dentro, e o de fora segue para o próximo `i`.

</details>
