## 0015 · if/else e o = no lugar do ==

O `if` do assunto 0014 fazia um passo a mais ou nada. Mas muitas situações
têm dois resultados, e um deles **sempre** acontece: o aluno passa ou fica
de recuperação, o pagamento é aprovado ou recusado. Com um `if` só, você
teria de escrever a pergunta duas vezes, uma afirmando e outra negando. O C
tem um jeito direto de dizer "se não, faça isto".

Pense na catraca do metrô. Você encosta o cartão, e ela faz uma pergunta:
há saldo para a tarifa de R$ 5,00? Se há, ela libera a passagem e
desconta. Se não há, ela barra e mostra quanto falta. Não existe terceira
saída, e as duas nunca acontecem juntas.

Com dois `if` separados, o erro aparece com valores. O cartão tem R$ 6,00. O primeiro `if (saldo >= 5)` libera e desconta, e o saldo cai para R$ 1,00. O segundo `if (saldo < 5)` testa o saldo novo, dá Sim e barra o mesmo passageiro que acabou de passar.

Esse segundo caminho é o **`else`**, "senão" em inglês. Junto com o `if`,
ele forma a **seleção dupla**: exatamente um dos dois blocos roda, nunca os
dois e nunca nenhum (DEITEL; DEITEL, 2011, cap. 3). Se a condição é
verdadeira, roda o bloco do `if`. Se é falsa, roda o bloco do `else`.
Depois, os dois caminhos se juntam de novo na linha seguinte.

```c
if (condição) {
    // caminho do Sim
} else {
    // caminho do Não
}
```

O `else` **não tem condição**. Ele quer dizer "todo o resto", tudo o que não
passou no teste do `if`. Por isso `else (saldo < 5)` é erro de compilação.
Se você precisa de outra pergunta, ela vira um novo `if`, tema do assunto
0016 (BACKES, 2013, cap. 4).

As regras de chaves do assunto 0014 continuam valendo. Sem chaves, o `else`
controla uma instrução só, e o curso usa chaves sempre. O `;` depois do
`if`, que lá compilava e dava resultado errado sem aviso, aqui costuma ser
pego. Em `if (c); { ... } else { ... }`, o `;` encerra o `if`, o bloco fica
solto e o `else` aparece sem nenhum `if` antes dele. O compilador recusa
(DEITEL; DEITEL, 2011, cap. 3).

O erro mais famoso do C é um que o compilador **não** recusa: o `=` no lugar
do `==`. No assunto 0009 você viu que a atribuição é uma expressão e vale o
valor que acabou de guardar. Então `if (saldo = 0)` não compara nada.
Primeiro ele **guarda 0** em `saldo`. Depois testa esse 0, que é falso
(DEITEL; DEITEL, 2011, cap. 4). O saldo some e o `else` roda sempre. Do
mesmo jeito, `if (opcao = 1)` guarda 1 e é sempre verdade, seja qual for a
opção digitada.

Quando o programa roda, nada mostra o erro. O único alerta vem do
compilador. Com `-Wall`, o gcc mostra "suggest parentheses around assignment
used as truth value" na linha do `if` (GNU, s.d.). Trate todo aviso como
erro: código bom compila com zero avisos. Há também um jeito de escrever
que protege: pôr a constante à esquerda, `if (0 == saldo)`. Se faltar um
`=`, a linha vira `0 = saldo`, que não compila, porque 0 não é um lugar da
memória.

> [!WARNING]
> **`=` no lugar de `==`** compila e dá resultado errado sem aviso. Com
> `if (saldo = 0)`, o saldo vira zero e o `else` roda sempre. Compile com
> `-Wall` ou escreva a constante à esquerda, `if (0 == saldo)`.

{{exemplo}}

Na catraca do metrô, o cartão tem R$ 3,50 e a tarifa é R$ 5,00. A resposta é
Não, e o caminho de baixo é o que vale:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    double saldo = 3.50;
    double tarifa = 5.00;

    if (saldo >= tarifa) {
        saldo = saldo - tarifa;
        printf("Catraca liberada. Saldo: R$ %.2f\n", saldo);
    } else {
        printf("Saldo insuficiente.\n");
        printf("Faltam R$ %.2f\n", tarifa - saldo);
    }
    return 0;
}
// Saída:
// Saldo insuficiente.
// Faltam R$ 1.50
```

Cada lado do losango tem seu bloco, e os dois se juntam de novo no Fim:

{{fluxograma}}

{{confira}}

1. `int op = 2;` e `if (op = 1) printf("um\n"); else printf("outro\n");`. O que sai, e quanto vale `op` depois?

<details><summary>Resposta</summary>

Sai `um`, e `op` passa a valer 1. O `=` guarda 1 em `op`, e esse 1 é verdade.

</details>

2. Por que `else (x > 3)` não compila? Como escrever a segunda pergunta?

<details><summary>Resposta</summary>

O `else` não tem condição, ele pega todo o resto. A segunda pergunta vira `else if (x > 3)`.

</details>

3. O `;` depois do `if` aqui impede a compilação ou só muda o resultado?

```c
if (c > 0); { puts("a"); } else { puts("b"); }
```

<details><summary>Resposta</summary>

Impede a compilação. O `;` fecha o `if`, o bloco fica solto e o `else` aparece sem `if` antes dele.

</details>
