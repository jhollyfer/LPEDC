## 0022 · For

Você comprou uma TV de R$ 1.800 em 6 parcelas de R$ 300 e quer ver o carnê
inteiro, da parcela 1 à 6. Desta vez você **sabe** quantas voltas são antes de
começar. Esse é o **laço com contador**: uma variável começa num valor, anda
de passo em passo e para num valor conhecido (DEITEL; DEITEL, 2011, cap. 4).
Dá para escrever com `while`, mas o contador fica espalhado em três lugares:

```c
int parcela = 1;              // começa
while (parcela <= 6) {        // pergunta
    printf("Parcela %d\n", parcela);
    parcela++;                // passo, lá no fim do corpo
}
```

O começo está antes do laço, a pergunta está no cabeçalho e o passo está no
fim do corpo. Num corpo longo, é fácil não ver o `parcela++`, e esquecer dele
dá laço infinito. O **`for`** junta as três peças numa linha só, o cabeçalho.
Assim o corpo fica só com o trabalho de cada volta (BACKES, 2013, cap. 5):

```c
for (int parcela = 1; parcela <= 6; parcela++) {
    printf("Parcela %d\n", parcela);
}
```

Pense na catraca do ônibus com contador. Ela é zerada uma vez, no início do
dia. Antes de cada passageiro, confere se ainda cabe gente. O passageiro
passa. Só depois que ele passou o número sobe. O `for` roda nessa mesma
ordem, que não é a ordem em que você lê a linha (CARVALHO, 2010):

1. O **início** (`int parcela = 1`) roda **uma vez**, antes de tudo.
2. A **condição** (`parcela <= 6`) é testada antes de cada volta. Se der
   falso, o laço acaba.
3. Se der verdadeiro, roda o **corpo**.
4. Por fim roda o **passo** (`parcela++`), e o programa volta para a
   condição.

O passo é a última parte do cabeçalho, mas só acontece depois do corpo.

O `for` é o `while` de cima escrito de outro jeito. O compilador trata os
dois do mesmo jeito (KERNIGHAN; RITCHIE, 1988, cap. 3). A única diferença
aparece com o `continue` (assunto 0023): no `for`, o passo ainda roda. Você escolhe pelo que
fica mais fácil de ler. Use `for` quando há um contador com começo, fim e
passo conhecidos, como o carnê. Use `while` quando você só sabe a condição de
parada, como no cofrinho do assunto 0020, em que o número de meses é a
resposta.

O cabeçalho aceita várias formas (BACKES, 2013, cap. 5). A variável declarada
no início, como o `int parcela`, só existe dentro do laço. Isso vale do padrão
C99 em diante e impede que o contador seja usado por engano no resto do
programa. O passo pode ser qualquer conta: `c += 10`, `s--`, `x *= 3`. O
contador pode ser `char`, porque em C um caractere é um número. Com a vírgula
você controla duas variáveis ao mesmo tempo:
`for (int i = 1, j = 9; i < j; i++, j--)`. O exemplo A044 mostra essas
variações. Qualquer parte do cabeçalho pode ficar vazia, mas os dois `;` são
obrigatórios. `for (;;)` não tem condição e roda para sempre: é um laço
infinito escrito de propósito.

Para saber quantas voltas um `for` dá sem rodar o programa, olhe o primeiro e
o último valor que passam pela condição (DEITEL; DEITEL, 2011, cap. 4). Em
`for (i = a; i < b; i++)`, o contador vai de `a` até `b - 1`, e isso dá
`b - a` voltas. Com `<=`, ele chega até o próprio `b` e dá `b - a + 1`
voltas. O carnê, de 1 a 6 com `<=`, dá 6 voltas.

> [!WARNING]
> O erro mais comum é o **erro por um** (*off-by-one*): uma volta a mais ou a
> menos. `for (int p = 1; p < 6; p++)` mostra 5 parcelas. Pergunte qual é o
> **primeiro** e o **último** valor que passa. E contador é sempre inteiro:
> `for (double x = 0.1; x != 1.0; x += 0.1)` nunca termina, porque 0,1 não é
> exato em binário e `x` pula o 1,0.

{{exemplo}}

Uma TV de R$ 1.800 em 6 parcelas. O carnê começa com `parcela = 1` uma vez
só. Depois pergunta "parcela <= 6?", roda o corpo, dá o passo e volta à
pergunta. Na sétima pergunta, a resposta é Não:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    double preco = 1800.0;
    int total_parcelas = 6;
    double valor = preco / total_parcelas;
    double falta = preco;

    for (int parcela = 1; parcela <= total_parcelas; parcela++) {
        falta = falta - valor;
        printf("Parcela %d/%d: R$ %.2f (falta R$ %.2f)\n",
               parcela, total_parcelas, valor, falta);
    }
    printf("Carnê quitado!\n");
    return 0;
}
// Saída:
// Parcela 1/6: R$ 300.00 (falta R$ 1500.00)
// Parcela 2/6: R$ 300.00 (falta R$ 1200.00)
// Parcela 3/6: R$ 300.00 (falta R$ 900.00)
// Parcela 4/6: R$ 300.00 (falta R$ 600.00)
// Parcela 5/6: R$ 300.00 (falta R$ 300.00)
// Parcela 6/6: R$ 300.00 (falta R$ 0.00)
// Carnê quitado!
```

O fluxograma é igual ao de um `while`. O passo `parcela++` fica no fim do
corpo, e a seta sai dele de volta ao losango:

{{fluxograma}}

{{confira}}

1. Quais valores `i` mostra em `for (int i = 2; i <= 10; i += 3) printf("%d ", i);`?

<details><summary>Resposta</summary>

Mostra `2 5 8`. Depois do 8, o passo leva `i` a 11, e `11 <= 10` dá falso.

</details>

2. Quantas voltas dá `for (int i = 3; i < 8; i++)`?

<details><summary>Resposta</summary>

Dá 5 voltas, de 3 a 7. Com `<`, são `8 - 3` voltas.

</details>

3. Quantas vezes `x` aparece na tela?

```c
for (int i = 0; i < 3; i++);
printf("x\n");
```

<details><summary>Resposta</summary>

Uma vez. O `;` depois do `for` é o corpo vazio, e o `printf` fica fora do laço.

</details>
