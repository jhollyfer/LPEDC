## 0084 · Pilha na prática: parênteses e notação pós-fixa

Você esquece de fechar um colchete no editor de código e ele sublinha o lugar
exato do erro. Para isso, o editor precisa saber, a cada `)`, `]` ou `}`, qual
abertura ele está fechando. A pilha resolve esse problema. Ela resolve também
outro, que aparece em toda calculadora: fazer contas sem depender de
parênteses. São as duas aplicações clássicas da pilha.

Comece pelo jeito mais simples. Com um só tipo de parêntese, um contador
basta: some 1 em cada `(` e tire 1 em cada `)`. No fim, o contador tem de
valer zero sem nunca ter ficado negativo. Com três tipos (`()`, `[]` e `{}`),
o contador falha. Em `( [ ) ]` as contas fecham, mas o `)` chegou quando quem
esperava fechamento era o `[` (TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 2).
Falta lembrar a **ordem** das aberturas, e não só quantas são.

A regra que resolve é esta: todo fechamento casa com a abertura **mais
recente** que ainda está pendente, quer dizer, que ainda não foi fechada. "A
mais recente pendente" é o topo de uma pilha, porque a última abertura
empilhada é a primeira que pede fechamento (FEOFILOFF, 2009). Pense em caixas
dentro de caixas: você só fecha a caixa de fora depois de fechar a de dentro.

O algoritmo passa pela string uma vez, caractere por caractere:

1. Se o caractere abre (`(`, `[` ou `{`), você **empilha**.
2. Se fecha, você **desempilha** e confere se o par combina. Se a pilha
   estava vazia ou o par não combina, a expressão tem erro.
3. Qualquer outro caractere é ignorado.
4. Quando a string acaba, a pilha tem de estar **vazia**. Se sobrou abertura,
   faltou fechar alguma coisa (FEOFILOFF, 2009).

Em `{ x = v[(i + 1)] }`, os três primeiros delimitadores entram na pilha.
Depois o `)` encontra `(` no topo, o `]` encontra `[` e o `}` encontra `{`.

A segunda aplicação é a conta. O jeito de escrever que você aprendeu na
escola é a **notação infixa**: o operador fica no meio dos operandos, como em
`(35 + 25) * 3 / 4`. Ela precisa de parênteses e de regras de precedência
para dizer o que vem primeiro. Na **notação pós-fixa**, também chamada de
polonesa reversa, o operador vem **depois** dos dois operandos. A mesma conta
fica `35 25 + 3 * 4 /` (TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 2). A
calculadora HP 12C funciona assim. A ordem da escrita já é a ordem das
contas, e você não precisa de nenhum parêntese.

Para calcular a pós-fixa, você usa uma pilha de números. Se leu um número,
**empilhe**. Se leu um operador, **desempilhe dois** números, faça a conta e
**empilhe o resultado**. No fim sobra um só número na pilha, e ele é o
resultado (KERNIGHAN; RITCHIE, 1989, seção 4.3). Se faltar operando para um
operador, ou se sobrar mais de um número no fim, a expressão está mal
escrita. A conta do exemplo é a do bar: três rodadas de petisco (R$ 35) e
bebida (R$ 25), divididas entre 4 amigos. A pilha recebe 35 e 25, fica com 60
no `+`, com 180 no `*` e termina com 45 no `/`. O Passo a passo mostra cada
leitura.

As duas aplicações custam o mesmo. Cada caractere é lido uma vez, então o
tempo é O(n) para uma string de n caracteres. A pilha nunca passa de n itens
(o pior caso é `((((((`), então a memória também é O(n) (FEOFILOFF, 2009).

> [!WARNING]
> Na pós-fixa, o **primeiro** a sair é o operando da **direita**. Em `8 3 -`,
> sai o 3 (b) e depois o 8 (a): a conta é `a - b = 5`. Teste com `-` e `/`,
> em que a inversão aparece. Nos parênteses, esquecer o teste final de pilha
> vazia faz `{ [ (` passar como balanceada.

{{exemplo}}

Em `{ x = v[(i + 1)] }` sobram os delimitadores `{ [ ( ) ] }`. Os três
primeiros são empilhados. O `)` encontra `(` no topo e casa. Depois `]` casa
com `[` e `}` com `{`:

{{ideia}}

O verificador testa quatro expressões, com o `pilha.h` e o `pilha.c` do assunto 0083:

```c
#include <stdbool.h>
#include <stdio.h>
#include "pilha.h"

// a abertura que combina com cada fechamento
char abertura_de(char fecha) {
    if (fecha == ')') {
        return '(';
    }
    if (fecha == ']') {
        return '[';
    }
    return '{';
}

bool balanceada(const char *s) {
    Pilha *p = pilha_cria();
    if (p == NULL) {
        return false;
    }
    bool ok = true;
    for (int i = 0; s[i] != '\0' && ok; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            pilha_empilha(p, c); // abriu: espera o fechamento lá na frente
        } else if (c == ')' || c == ']' || c == '}') {
            int topo;
            // fechou: tem que existir uma abertura e ela tem que ser do mesmo tipo
            if (!pilha_desempilha(p, &topo) || topo != abertura_de(c)) {
                ok = false;
            }
        }
    }
    if (!pilha_vazia(p)) {
        ok = false; // sobrou abertura sem fechamento
    }
    pilha_libera(p);
    return ok;
}

int main(void) {
    const char *testes[] = {"{ x = v[(i + 1)] }", "( [ ) ]", "(a + b))", "{ [ ("};
    for (int i = 0; i < 4; i++) {
        printf("%-20s %s\n", testes[i], balanceada(testes[i]) ? "balanceada" : "com erro");
    }
    return 0;
}
// Saída:
// { x = v[(i + 1)] }   balanceada
// ( [ ) ]              com erro
// (a + b))             com erro
// { [ (                com erro
```

O laço tem duas saídas antecipadas para o erro. A pergunta "pilha vazia?" só
é feita no fim da string:

{{fluxograma}}

### Passo a passo: notação pós-fixa

A conta do bar, `(35 + 25) * 3 / 4`, dividida por 4 amigos, vira
`35 25 + 3 * 4 /`:

| lê | faz | pilha (topo à direita) |
| --- | --- | --- |
| `35` | empilha | 35 |
| `25` | empilha | 35 25 |
| `+` | tira 25 e 35, empilha 35 + 25 | 60 |
| `3` | empilha | 60 3 |
| `*` | tira 3 e 60, empilha 60 * 3 | 180 |
| `4` | empilha | 180 4 |
| `/` | tira 4 e 180, empilha 180 / 4 | 45 |

Cada um paga R$ 45. O A168 faz essa tabela em C.

{{confira}}

1. A expressão `{ ( } )` tem dois parênteses e duas chaves. Está balanceada?

<details><summary>Resposta</summary>

Não. O `}` chega e encontra o `(` no topo da pilha, e o par não combina. Contar aberturas e fechamentos não pega esse erro.

</details>

2. Calcule a pós-fixa `8 3 - 2 *`.

<details><summary>Resposta</summary>

O resultado é 10. O `-` desempilha 3 e 8 e empilha `8 - 3 = 5`, e o `*` empilha `5 * 2 = 10`.

</details>

3. Ao fim da leitura de `{ [ (`, a pilha tem 3 itens. A conferência final dá que resultado?

<details><summary>Resposta</summary>

A expressão está desbalanceada. A pilha deveria terminar vazia, e as três aberturas sobraram sem fechamento.

</details>
