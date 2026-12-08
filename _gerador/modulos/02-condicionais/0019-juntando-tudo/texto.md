## 0019 · Juntando tudo: a conta de luz

O módulo mostrou as ferramentas de decisão do C: comparações, operadores
lógicos, `if` e `if/else`, `else if`, ternário e `switch`. Num programa de
verdade elas aparecem juntas. Aí você já sabe como escrever cada uma, e o que
falta é saber qual delas usar em cada caso. Com a ferramenta certa, o código
fica curto e fácil de conferir. Com a errada, ele vira uma escada de `if`
difícil de seguir.

Pense de novo na conta de luz do assunto 0011, agora com as regras de
verdade. O valor depende do consumo e da **bandeira** do mês, que é verde,
amarela ou vermelha. Famílias de baixa renda têm a **tarifa social**, um
desconto. A taxa de iluminação muda com o consumo, e um carimbo diz se o
consumo foi baixo, médio ou alto. Cada uma dessas regras é uma decisão
diferente e pede uma ferramenta diferente.

O tipo da pergunta diz qual ferramenta usar (DEITEL; DEITEL, 2011, cap. 4).
Se a resposta é um entre poucos **valores exatos**, como a letra da
bandeira, o `switch` (assunto 0018) pula direto para ela. Se a regra pede
**duas condições ao mesmo tempo**, como ter tarifa social e consumir até 220
kWh, use um `if` com `&&` (assunto 0013), que faz um passo a mais ou nada. Se
a decisão só **escolhe um valor** entre dois, como R$ 15 ou R$ 5 de
iluminação, o ternário (assunto 0017) resolve numa linha. Se o valor cai em
**faixas**, como baixo, médio e alto, o `else if` (assunto 0016) testa em
ordem. A tabela resume:

| Decisão | Ferramenta | Por quê |
| --- | --- | --- |
| a bandeira é V, A ou R? | `switch` | valores exatos de um `char` |
| tem tarifa social **e** consumo até 220 kWh? | `if` com `&&` | duas condições juntas, um passo a mais ou nada |
| iluminação: R$ 15 acima de 100 kWh, senão R$ 5 | ternário | escolhe **um valor** entre dois |
| consumo baixo, médio ou alto? | `else if` | faixas, testadas em ordem |
| a leitura deu certo e o consumo não é negativo? | `if` com `\|\|` | barra a entrada ruim logo no começo |

A última linha da tabela trata de outra coisa: a entrada. Um programa que
lê do teclado não pode confiar no que a pessoa digita. O `scanf` devolve
**quantos valores leu** (assunto 0006). Se ele pediu um número e veio "abc",
ele devolve 0, e a variável continua com lixo (BACKES, 2013, cap. 2). Por
isso a primeira decisão do programa é conferir a leitura: `scanf(...) != 1`
ou um consumo negativo querem dizer entrada ruim.

O jeito de tratar essa entrada ruim tem nome: **cláusula de guarda**. Você
trata o caso ruim primeiro, mostra um aviso e encerra o programa com
`return 1`. O número 1 é um código de erro que o terminal recebe. Depois de
rodar o programa, o comando `echo $?` mostra esse código. A vantagem está no
resto do código. Como o caso ruim já saiu, tudo o que vem depois segue em
linha reta, sem um `else` enorme em volta do programa inteiro.

As tarifas do exemplo são simplificadas para você conseguir fazer a conta de
cabeça. A energia custa R$ 0,80 por kWh. A bandeira amarela soma R$ 0,02 por
kWh, e a vermelha soma R$ 0,05. A verde não soma nada. O desconto social é
de 40% e vale sobre a energia e a bandeira, mas não sobre a iluminação.

> [!WARNING]
> **A ordem dos passos faz parte da regra.** O desconto entra antes de somar
> a iluminação. Teste um caso que passe por todos os ramos: 150 kWh, verde,
> social dá 120 + 0 - 48 + 15 = **R$ 87.00**.

{{exemplo}}

A conta de luz do módulo 01 volta, agora com decisões. Com 230 kWh, bandeira
amarela e sem tarifa social, cada decisão do módulo aparece uma vez:

{{ideia}}

```c
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int consumo, resposta;
    char bandeira;

    printf("Consumo do mês (kWh): ");
    if (scanf("%d", &consumo) != 1 || consumo < 0) { // guarda
        printf("Consumo inválido.\n");
        return 1;
    }
    printf("Bandeira (V, A ou R): ");
    if (scanf(" %c", &bandeira) != 1) {
        printf("Bandeira inválida.\n");
        return 1;
    }
    printf("Tarifa social (1 = sim, 0 = não): ");
    if (scanf("%d", &resposta) != 1) {
        printf("Resposta inválida.\n");
        return 1;
    }
    bool social = resposta;

    double adicional; // por kWh, conforme a bandeira
    switch (bandeira) {
    case 'V':
    case 'v':
        adicional = 0.0;
        break;
    case 'A':
    case 'a':
        adicional = 0.02;
        break;
    case 'R':
    case 'r':
        adicional = 0.05;
        break;
    default:
        printf("Bandeira inválida.\n");
        return 1;
    }

    double energia = consumo * 0.80;
    double extra = consumo * adicional;
    double desconto = 0.0;
    if (social && consumo <= 220) {
        desconto = (energia + extra) * 0.40;
    }
    double iluminacao = consumo > 100 ? 15.0 : 5.0;
    double total = energia + extra - desconto + iluminacao;

    printf("Energia: R$ %.2f\n", energia);
    printf("Bandeira: R$ %.2f\n", extra);
    if (desconto > 0) {
        printf("Desconto social: -R$ %.2f\n", desconto);
    }
    printf("Iluminação pública: R$ %.2f\n", iluminacao);

    if (consumo <= 100) {
        printf("Consumo baixo.\n");
    } else if (consumo <= 300) {
        printf("Consumo médio.\n");
    } else {
        printf("Consumo alto.\n");
    }
    printf("Total: R$ %.2f\n", total);
    return 0;
}
// Exemplo de execução:
// Consumo do mês (kWh): 230
// Bandeira (V, A ou R): A
// Tarifa social (1 = sim, 0 = não): 0
// Energia: R$ 184.00
// Bandeira: R$ 4.60
// Iluminação pública: R$ 15.00
// Consumo médio.
// Total: R$ 203.60
```

A guarda tem uma saída direta para o Fim. Depois dela, o caminho é quase reto,
com um único desvio opcional para o desconto:

{{fluxograma}}

{{confira}}

1. Qual ferramenta escolher para "estacionamento: R$ 8 acima de 15 minutos, senão grátis"?

<details><summary>Resposta</summary>

O ternário, como em `minutos > 15 ? 8.0 : 0.0`. A decisão só escolhe um valor entre dois.

</details>

2. O `scanf("%d", &consumo)` recebe `abc`. O que ele devolve, e o que a guarda faz?

<details><summary>Resposta</summary>

Devolve 0, porque nenhum valor foi lido. O teste `!= 1` vira verdade, o programa avisa e sai com `return 1`.

</details>

3. Com 100 kWh, bandeira R, tarifa social, qual é o total no programa do exemplo?

<details><summary>Resposta</summary>

R$ 56.00. Energia 80,00 mais bandeira 5,00, menos 34,00 de desconto (40% de 85), mais 5,00 de iluminação, porque 100 não passa de 100.

</details>
