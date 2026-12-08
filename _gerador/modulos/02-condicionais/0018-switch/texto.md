## 0018 · switch, case, break e fall-through

O `else if` do assunto 0016 resolve faixas: até 60, até 72, até 90. Existe
outro tipo de escolha, mais simples, em que você só quer saber **qual valor
exato** chegou: a opção 1, 2 ou 3 de um menu, ou a letra S ou N de uma
resposta. Dá para fazer com `else if`, repetindo `codigo == 1`,
`codigo == 2`, `codigo == 3`. Mas o C tem um comando feito para isso.

Pense na lanchonete com cardápio numerado: 1 é X-Burger, 2 é X-Salada, 3 é
Misto quente. Você diz "um 2". O atendente não testa se o seu número é
maior ou menor que alguma coisa. Ele vai direto à linha 2 do cardápio.

Esse "vá direto ao valor igual" é o **`switch`**, chamado de **seleção
múltipla**. Ele calcula a expressão entre parênteses uma vez só e **pula
direto** para o `case` que tem o mesmo valor. Se nenhum `case` tiver esse
valor, o programa vai para o **`default`**, que pega todo o resto (DEITEL;
DEITEL, 2011, cap. 4). O `default` é opcional, mas é nele que você trata o
valor inválido, como um código 7 que não existe no cardápio.

```c
switch (codigo) {
case 1:
    // código igual a 1
    break;
case 2:
    // código igual a 2
    break;
default:
    // nenhum dos anteriores
}
```

O `switch` é rápido, mas tem regras mais rígidas que as do `if`. A expressão
do `switch` tem de ser **inteira**: `int`, `char` (que é um número, assunto
0002) ou parecido. Um `double` ou um texto não compilam (DEITEL; DEITEL,
2011, cap. 4). Cada `case` leva uma **constante**, quer dizer, um valor que
já é conhecido na hora de compilar, como `case 2:` ou `case 'S':`. Por isso
`case x:`, com uma variável, e `case > 10:`, com uma comparação, não valem.
Dois `case` também não podem ter o mesmo valor (KERNIGHAN; RITCHIE, 1988,
cap. 3).

Essas regras têm um motivo. Os valores dos `case` são conhecidos antes de o
programa rodar. Por isso o compilador pode montar uma **tabela de saltos**,
que é uma lista de endereços em que o valor diz a posição. Com valores
próximos, como 1, 2 e 3, o programa vai ao `case` certo num passo só. Ele
não precisa comparar um por um, como numa escada de `else if`.

Agora a parte que mais causa erro. O `case` não é um bloco. Ele é só um
**rótulo**, quer dizer, uma marca que diz por onde entrar. Depois de entrar,
o C executa **tudo para baixo** e passa pelos `case` seguintes, até
encontrar um **`break`** ou chegar ao fim do `switch` (BACKES, 2013,
cap. 4). Esse passar direto tem nome: **fall-through**, "cair através". O
`break` é a ordem de sair do `switch` naquele ponto. Por isso ele aparece no
fim de quase todo `case`.

Às vezes o fall-through é o que você quer. Vários `case` seguidos, sem nada
entre eles, usam o mesmo trecho: `case 'S': case 's':` aceita a resposta em
maiúscula e em minúscula. Se o fall-through for de propósito e houver código
no meio do caminho, avise quem lê com o comentário `// fall through`. O gcc
reconhece esse comentário e não reclama (GNU, s.d.).

> [!WARNING]
> **Esquecer o `break`.** Sem o `break` do `case 2`, pedir X-Salada mostra
> também "Misto quente" e o preço vira **9.00**, porque o `case 3` também
> rodou e escreveu por cima do preço. O compilador não vê erro. O `-Wextra`
> avisa ("this statement may fall through").

{{exemplo}}

Na lanchonete, 1 é X-Burger, 2 é X-Salada, 3 é Misto quente. Entra o código
2. O `switch` pula direto para o `case 2`, sem testar o 1 nem o 3, e o
`break` sai antes do `case 3`:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    int codigo = 2;
    int quantidade = 2;
    double preco = 0;

    switch (codigo) {
    case 1:
        printf("X-Burger\n");
        preco = 15.00;
        break;
    case 2:
        printf("X-Salada\n");
        preco = 18.00;
        break; // sem ele, cairia no case 3
    case 3:
        printf("Misto quente\n");
        preco = 9.00;
        break;
    default:
        printf("Código inválido\n");
    }
    printf("Total: R$ %.2f\n", quantidade * preco);
    return 0;
}
// Saída:
// X-Salada
// Total: R$ 36.00
```

O losango do `switch` tem **várias** saídas, uma por `case` e uma para o
`default`. As setas levam o valor no lugar de Sim e Não:

{{fluxograma}}

{{confira}}

1. Com `int mes = 2;`, o que sai? Não há `break` nos dois primeiros.

```c
switch (mes) {
case 1: puts("jan");
case 2: puts("fev");
case 3: puts("mar"); break;
default: puts("outro");
}
```

<details><summary>Resposta</summary>

Saem `fev` e `mar`, nesta ordem. O `case 2` é só o ponto de entrada, e o fluxo cai no `case 3` até o `break`.

</details>

2. Como aceitar `'S'` e `'s'` como sim, sem repetir o código?

<details><summary>Resposta</summary>

Ponha os dois `case` seguidos, sem nada entre eles: `case 'S': case 's':` e depois o código. É um fall-through de propósito.

</details>

3. O `switch` serve para separar a nota em faixas (0 a 4, 5 a 7, 8 a 10)?

<details><summary>Resposta</summary>

Não é a ferramenta certa. O `case` compara um valor exato e constante. Faixas pedem `else if`.

</details>
