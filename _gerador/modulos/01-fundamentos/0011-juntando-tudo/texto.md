## 0011 · Juntando tudo

Cada assunto do módulo ensinou uma peça separada: variável, tipo, constante,
`printf`, `scanf`, aritmética, conversão, atribuição e `math.h`. Um problema
de verdade pede todas ao mesmo tempo. Aí a dificuldade é outra: decidir por
onde começar e em que ordem juntar as peças. Para isso, use sempre o mesmo
roteiro antes de escrever a primeira linha.

Pense na conta de luz de uma república. Todo mês alguém pega a fatura, faz
a divisão no celular e manda no grupo quanto cada um deve. Antes de abrir a
calculadora, essa pessoa já sabe três coisas: o que precisa olhar (as duas
leituras do relógio e quantos moram na casa), que conta fazer e o que
mandar no grupo. O programa segue o mesmo roteiro.

Esse roteiro tem nome: **entrada → processamento → saída**. Antes de
escrever o código, separe o que o programa lê, o que ele calcula com isso e
o que ele mostra no fim (LEAL, 2016). A entrada vira variáveis lidas com
`scanf`. O processamento vira expressões e atribuições. A saída vira
`printf`. Com essa separação feita no papel, você sabe para que serve cada
parte do código. Um erro também fica mais fácil de achar, porque você sabe
se procura na leitura, na conta ou na hora de mostrar.

Todos os programas deste módulo têm a mesma forma, chamada **estrutura
sequencial**. Nela, os passos são sempre os mesmos e rodam sempre na mesma
ordem, de cima para baixo. O programa não decide nada e não repete nada
(CARVALHO, 2010). Isso também é um limite. O programa da conta de luz não
confere se a leitura atual é maior que a anterior. Ele também não sabe
repetir a conta para vários meses. Conferir é assunto do módulo 02, com as
condicionais. Repetir é assunto do módulo 03, com os laços.

O programa do exemplo junta as peças assim. A tarifa e a taxa fixa viram
constantes com `#define` (assunto 0004), para mudar num lugar só. As leituras
do relógio são `int` e o dinheiro é `double` (assunto 0002). O `scanf` leva
`&` em cada variável, e o retorno dele fica guardado (assunto 0006). No
processamento entram três coisas. O `+=` soma a taxa fixa (assunto 0009). Um
**cast** não deixa a média por dia virar divisão inteira (assunto 0008). O
`ceil` (assunto 0010) arredonda o centavo para cima, porque com um centavo a
menos por pessoa faltaria dinheiro para pagar a conta. Na saída, o `printf`
usa largura e duas casas para alinhar as colunas (assunto 0005).

Para conferir se a fórmula está certa, faça o **teste de mesa**. Você
executa o programa no papel, uma linha de cada vez, e anota numa tabela o
valor de cada variável depois de cada passo (CARVALHO, 2010). No teste de
mesa você faz a conta que o computador faria, com os tipos que ele usaria.
Por isso ele pega a divisão inteira, o arredondamento no lugar errado e a
variável que nunca recebeu valor. O exemplo abaixo traz um teste de mesa
completo para você acompanhar.

> [!WARNING]
> Sem o cast, `consumo / DIAS` seria `257 / 30` entre dois `int` e daria 8.
> A ordem também importa: com o `ceil` antes do `* 100`, `ceil(76.4133)`
> daria R$ 77. Faça o teste de mesa antes de confiar numa fórmula.

{{exemplo}}

A conta de luz de uma república com três moradores. Entram as duas leituras
do relógio e o número de moradores. O consumo é 257 kWh, a conta é R$ 229,24
e cada um paga R$ 76,42, com o centavo para cima:

{{ideia}}

```c
#include <stdio.h>
#include <math.h>

#define TARIFA_KWH 0.82    // R$ por kWh
#define ILUMINACAO 18.50   // taxa fixa de iluminação pública
#define DIAS 30

int main(void) {
    int anterior, atual, moradores;

    // entrada
    printf("Leitura anterior (kWh): ");
    scanf("%d", &anterior);
    printf("Leitura atual (kWh): ");
    scanf("%d", &atual);
    printf("Moradores: ");
    int lidos = scanf("%d", &moradores);

    // processamento
    int consumo = atual - anterior;
    double total = consumo * TARIFA_KWH;
    total += ILUMINACAO;
    double por_dia = (double) consumo / DIAS;
    double cada = ceil(total / moradores * 100) / 100; // centavo para cima

    // saída
    printf("\n%-18s %8d kWh\n", "Consumo:", consumo);
    printf("%-18s %8.2f kWh\n", "Por dia:", por_dia);
    printf("%-18s R$ %8.2f\n", "Total da conta:", total);
    printf("%-18s R$ %8.2f\n", "Cada morador:", cada);
    printf("(o último scanf leu %d item)\n", lidos);
    return 0;
}
// Exemplo de execução:
// Leitura anterior (kWh): 45230
// Leitura atual (kWh): 45487
// Moradores: 3
//
// Consumo:                257 kWh
// Por dia:               8.57 kWh
// Total da conta:    R$   229.24
// Cada morador:      R$    76.42
// (o último scanf leu 1 item)
```

### Passo a passo

Teste de mesa com a entrada 45230, 45487 e 3. As colunas mostram as variáveis
depois de cada instrução:

| Instrução | consumo | total | por_dia | cada |
| --- | --- | --- | --- | --- |
| `consumo = atual - anterior` | 257 | | | |
| `total = consumo * TARIFA_KWH` | 257 | 210.74 | | |
| `total += ILUMINACAO` | 257 | 229.24 | | |
| `por_dia = (double) consumo / DIAS` | 257 | 229.24 | 8.5666... | |
| `cada = ceil(total / moradores * 100) / 100` | 257 | 229.24 | 8.5666... | 76.42 |

Na última linha: 229,24 ÷ 3 = 76,4133... Vezes 100, dá 7641,33... O `ceil`
sobe para 7642. Dividido por 100, dá 76,42. Três vezes 76,42 dá 229,26:
sobram dois centavos, mas a conta fica paga.

Entrada, quatro contas e saída, sem nenhum losango:

{{fluxograma}}

{{confira}}

1. Antes de escrever código para dividir a conta de luz da república, quais três coisas você decide?

<details><summary>Resposta</summary>

A entrada (as duas leituras do relógio e quantos moram na casa), o processamento (o consumo e a divisão) e a saída (quanto cada um paga e em que formato).

</details>

2. Se o consumo e o número de moradores são `int`, onde precisa entrar um `double` para a parte de cada um não perder centavos?

<details><summary>Resposta</summary>

Na divisão: pelo menos um operando tem que ser real antes da conta, com o valor em `double` ou um cast. Senão a divisão inteira corta os centavos antes de qualquer atribuição.

</details>

3. A tarifa por kWh aparece em três contas do programa. Como você a escreve?

<details><summary>Resposta</summary>

Uma vez só, com nome: `const double TARIFA_KWH = ...;` (ou `#define`). Se a tarifa mudar, você troca um lugar e as três contas acompanham.

</details>
