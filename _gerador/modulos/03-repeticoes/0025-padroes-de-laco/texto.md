## 0025 · Padrões de laço

Dias de calor e você anotou a máxima de cada um: 28, 31, 36, 25 e
30 °C. Agora quer saber quantos dias foram, qual a média, qual o dia mais
quente e o mais frio, e se teve algum dia de 35 °C ou mais. O laço que lê as
temperaturas você já sabe escrever. Falta saber o que fazer com cada valor
lido para as respostas estarem prontas no fim.

Cada uma dessas perguntas tem uma solução conhecida, chamada **padrão de
laço**. Um padrão é um jeito de usar uma variável que já foi usado milhares
de vezes. Você só precisa reconhecer qual é o caso (DEITEL; DEITEL, 2011,
cap. 3). Todos seguem o mesmo roteiro, em três momentos. A variável recebe um
valor **antes** do laço, é atualizada **dentro** dele e é usada **depois**.
Um erro em qualquer um dos três momentos dá resposta errada, mesmo com o laço
certo.

O **contador** responde "quantos?". Ele começa em 0 e soma 1 a cada volta:
`dias++`. O **acumulador** responde "quanto ao todo?". Ele também começa em 0,
mas soma o valor lido: `soma += temp` (DEITEL; DEITEL, 2011, cap. 3). Com os
dois, você calcula a média depois do laço. O acumulador também pode
multiplicar, e aí o valor inicial muda: um **produto** começa em 1, porque
começar em 0 deixaria tudo em 0 desde a primeira volta.

O **maior** e o **menor** guardam o recorde até agora. A cada valor lido, você
compara com o recorde e troca se o novo for melhor:
`if (temp > maior) maior = temp`. O cuidado é com o valor inicial. O
recorde começa com o **primeiro valor lido**, nunca com um número inventado
como 0, porque o 0 pode ganhar de todos os valores reais (BACKES, 2013,
cap. 5). O alerta mais abaixo mostra o caso.

A **flag** (bandeira) responde "aconteceu alguma vez?". É uma variável `bool`
que começa `false` e passa para `true` quando o caso aparece:
`if (temp >= 35) calorao = true`. Ela só vai de `false` para `true`, nunca
volta. Se você puser um `else calorao = false`, um dia de 25 °C depois do de
36 apaga a resposta. Aí a flag passa a dizer só se o **último** dia foi
quente (LEAL, 2016).

A **sentinela** resolve outro problema: como avisar ao programa que os dados
acabaram. Ela é um valor que **não pode** ser dado real e só serve para mandar
parar (DEITEL; DEITEL, 2011, cap. 3). Temperatura pode ser 0 ou negativa, e
por isso a sentinela aqui é 999. Ela não entra em conta nenhuma, porque o
laço testa o valor antes de contar ou somar.

Para isso funcionar, a leitura aparece em dois lugares: uma vez **antes** do
laço e outra no **fim** do corpo. Isso se chama **leitura antecipada**. Com
ela, a pergunta do `while` sempre olha um valor que acabou de chegar. Assim a
sentinela é barrada antes de entrar no corpo (DEITEL; DEITEL, 2011, cap. 3).

A média pede dois cuidados. O primeiro é o tipo: `soma / dias` com dois `int`
joga fora os decimais. Por isso você escreve `(double) soma / dias`, com o
cast do assunto 0008. O segundo é o zero: se a primeira entrada for a
sentinela, `dias` fica 0. Com `double`, 0 / 0 dá `nan` (*not a number*). Com
`int`, o programa quebra. Teste `dias > 0` antes de dividir. O acumulador
também tem os limites do tipo. Um `int` que passa de 2.147.483.647 estoura.
Somar 0,1 em `double` muitas vezes acumula erro de arredondamento. Para
dinheiro, some **centavos** num `long long` e divida por 100 só na hora de
mostrar (DEITEL; DEITEL, 2011).

A tabela junta os padrões para você consultar:

| Padrão | Antes do laço | Dentro do laço | Depois |
| --- | --- | --- | --- |
| **contador** | `dias = 0` | `dias++` | quantos foram |
| **acumulador** | `soma = 0` (produto: `= 1`) | `soma += temp` | total, média |
| **maior/menor** | o **primeiro** valor | `if (temp > maior) maior = temp` | o recorde |
| **flag** | `calorao = false` | `if (temp >= 35) calorao = true` | aconteceu ou não? |
| **sentinela** | ler o primeiro valor | ler o próximo, no fim | (o laço para nela) |

> [!WARNING]
> `maior = 0` parece certo, mas falha no inverno. Com máximas de -3, -1 e
> -4 °C, o programa diz que o dia mais quente teve 0 °C, um dia que nunca
> existiu. Comece com o **primeiro valor lido** ou com `INT_MIN` (e `INT_MAX`
> para o menor), de `<limits.h>`.

{{exemplo}}

As máximas de cinco dias: 28, 31, 36, 25 e 30 °C, e 999 como sentinela (uma
temperatura pode ser 0 ou negativa). Cada valor atualiza as caixinhas. O 999
só manda parar:

{{ideia}}

```c
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    const int FIM = 999;          // sentinela: nenhuma temperatura real vale 999
    int temp;
    int dias = 0;                 // contador
    int soma = 0;                 // acumulador
    int maior = 0, menor = 0;     // só valem depois do 1º dia
    bool calorao = false;         // flag: algum dia chegou a 35?

    printf("Máxima do dia (999 encerra): ");
    if (scanf("%d", &temp) != 1) {
        temp = FIM;
    }
    while (temp != FIM) {
        dias++;
        soma += temp;
        if (dias == 1 || temp > maior) {
            maior = temp;
        }
        if (dias == 1 || temp < menor) {
            menor = temp;
        }
        if (temp >= 35) {
            calorao = true;       // levanta a flag e não abaixa mais
        }
        printf("Máxima do dia (999 encerra): ");
        if (scanf("%d", &temp) != 1) {
            temp = FIM;
        }
    }

    if (dias == 0) {
        printf("Nenhum dia lido.\n");
        return 0;
    }
    printf("Dias: %d\n", dias);
    printf("Média: %.1f °C\n", (double) soma / dias);
    printf("Maior: %d °C | Menor: %d °C\n", maior, menor);
    printf("Teve dia de 35 °C ou mais? %s\n", calorao ? "sim" : "não");
    return 0;
}
// Exemplo de execução:
// Máxima do dia (999 encerra): 28
// Máxima do dia (999 encerra): 31
// Máxima do dia (999 encerra): 36
// Máxima do dia (999 encerra): 25
// Máxima do dia (999 encerra): 30
// Máxima do dia (999 encerra): 999
// Dias: 5
// Média: 30.0 °C
// Maior: 36 °C | Menor: 25 °C
// Teve dia de 35 °C ou mais? sim
```

Há **duas** caixas de leitura: "Ler temp", antes do losango, e "Ler a próxima
temp", no fim do corpo, de onde sai a seta de volta:

{{fluxograma}}

{{confira}}

1. As máximas são 12, 8 e 15, e o programa começa com `menor = 0`. Que valor ele mostra como menor?

<details><summary>Resposta</summary>

Mostra 0, um valor que ninguém digitou. Nenhuma máxima é menor que 0. O recorde deve começar no primeiro valor lido.

</details>

2. Com os valores 10 e 5, `int soma = 15, dias = 2;` e `double media = soma / dias;`. Que valor `media` guarda, e como corrigir?

<details><summary>Resposta</summary>

Guarda 7.0, porque a divisão é entre dois `int` e joga fora o 0,5. Corrija com `(double) soma / dias`, que dá `7.5`.

</details>

3. Para calcular o fatorial de 4 com um acumulador, qual é o valor inicial, e que resultado dá se ele for 0?

<details><summary>Resposta</summary>

O valor inicial é 1, e o resultado é 24. Começando em 0, todo produto dá 0.

</details>
