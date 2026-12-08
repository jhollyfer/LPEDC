## 0014 · if

Com as comparações (assunto 0012) e os operadores lógicos (assunto 0013), o
programa já sabe fazer perguntas e calcular a resposta. Mas ele ainda não
sabe fazer coisas diferentes para cada resposta. Todo programa até aqui
executava as mesmas linhas, sempre. O `if` é o primeiro comando que muda o
caminho: ele deixa um trecho rodar só quando uma condição é verdadeira.

Pense no caixa do mercado com a placa: compras a partir de R$ 200 ganham
10% de desconto. A operadora soma tudo e olha o total. Se passou de
R$ 200, ela faz um passo a mais e aplica o desconto. Se não passou, não faz
nada de especial e segue para o pagamento. O passo a mais depende da
resposta. O resto acontece de qualquer jeito.

Sem esse recurso, o programa só teria dois jeitos, e os dois erram. Se aplicar o
desconto sempre, o cliente de R$ 150 paga R$ 135 e a loja perde R$ 15. Se
nunca aplicar, o cliente de R$ 230 paga R$ 230 em vez de R$ 207. O programa
precisa olhar o total antes de decidir.

Esse "só se" é o **`if`**, a **seleção simples**. Quando a condição é
verdadeira, o programa executa o bloco do `if`. Quando é falsa, ele pula o
bloco inteiro e continua na linha seguinte. É um passo a mais ou nada
(DEITEL; DEITEL, 2011, cap. 3). Aqui não há "senão". Ele aparece no assunto
0015.

```c
if (condição) {
    // só roda quando a condição é verdadeira
}
// daqui em diante roda sempre
```

A **condição** vem entre parênteses e pode ser qualquer expressão que dê um
número. Pode ser uma comparação, como `total >= 200`. Pode ser uma combinação
lógica, como `idade >= 18 && tem_cnh`. Pode ser uma variável sozinha. Vale a
regra do assunto 0012: **zero é falso, o resto é verdade** (BACKES, 2013,
cap. 4). Assim, `if (saldo)` é o mesmo que `if (saldo != 0)`, e
`if (!saldo)` é o mesmo que `if (saldo == 0)`. As duas formas funcionam. A
forma com a comparação escrita deixa a pergunta mais clara.

O **bloco** é o trecho entre chaves, e ele aceita quantas instruções você
quiser. Tudo o que está entre a `{` e a `}` roda junto, ou nada roda. Sem
chaves, o `if` controla **uma** instrução só: a primeira que vem depois
dele (BACKES, 2013, cap. 4). A linha seguinte já está fora do `if`, mesmo
que pareça estar dentro.

```c
if (total >= 200)
    total = total * 0.9;   // depende do if
printf("Pronto\n");        // NÃO depende, apesar de qualquer recuo
```

O que engana é o **recuo**, quer dizer, os espaços no começo da linha. Ele
serve só para quem lê. O compilador ignora o recuo por completo. Se você
puser uma segunda linha recuada debaixo de um `if` sem chaves, ela parece
fazer parte do `if`, mas roda sempre. Por isso o curso usa **chaves sempre**,
mesmo quando o bloco tem uma linha só (KERNIGHAN; RITCHIE, 1988, cap. 3).
Com as chaves, pôr mais uma linha depois não muda o sentido do código.

Um último detalhe sobre a condição: ela é calculada uma vez só, no momento
em que o programa chega ao `if`. Se `total` mudar depois, o `if` não é
testado de novo. No exemplo do mercado, o desconto multiplica o total por 0,9
dentro do bloco. A linha que mostra o valor final fica fora do bloco. Ela
mostra o total com desconto se o programa passou pelo bloco, e o total
original se não passou.

> [!WARNING]
> **O `;` depois do `if` anula a condição.** Em `if (total >= 200);`, o `;`
> é uma **instrução vazia** e vira o corpo do `if`. O bloco seguinte roda
> **sempre**, e todo mundo ganha desconto. O `-Wextra` avisa ("suggest
> braces around empty body"). No fim da linha do `if` nunca vai `;`.

{{exemplo}}

No mercado, compras a partir de R$ 200 ganham 10% de desconto. Entram
R$ 230, a resposta é Sim e o valor final é R$ 207. Com Não, a seta cinza iria
direto ao final (`%%` mostra um `%` no `printf`):

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    double total = 230.0;

    printf("Total: R$ %.2f\n", total);
    if (total >= 200) {
        total = total * 0.9; // 10% de desconto
        printf("Desconto de 10%% aplicado!\n");
    }
    printf("A pagar: R$ %.2f\n", total);
    return 0;
}
// Saída:
// Total: R$ 230.00
// Desconto de 10% aplicado!
// A pagar: R$ 207.00
```

A saída Não do losango não faz nada. Ela vai direto ao "Mostrar", que é
aonde o Sim também chega depois do desconto:

{{fluxograma}}

{{confira}}

1. Com `int n = 8;`, o que aparece na tela?

```c
if (n < 5)
    printf("pequeno\n");
    printf("fim\n");
```

<details><summary>Resposta</summary>

Aparece só `fim`. Sem chaves, o `if` controla uma instrução, e o `printf("fim")` roda sempre, apesar do recuo.

</details>

2. Com `int pontos = 2;`, o `printf` do bloco roda?

```c
if (pontos > 100);
{
    printf("Prêmio\n");
}
```

<details><summary>Resposta</summary>

Roda e escreve `Prêmio`. O `;` depois do `if` é uma instrução vazia, e o bloco passa a rodar sempre.

</details>

3. `int saldo = -3;` e `if (saldo) { ... }`. O bloco roda?

<details><summary>Resposta</summary>

Roda. Só o zero é falso, e -3 é diferente de zero.

</details>
