<!-- Gerado por _gerador. Para mudar este arquivo, edite _gerador/modulos/02-condicionais/ e rode: cd _gerador && npm run gerar -->

# Módulo 02 · Decisões

> [!IMPORTANT]
> **Mundo 1 · Primeiros passos · Rota do jogo: etapa 2 de 29**
>
> **Missão:** fazer o programa escolher caminhos com `if`, `else` e `switch`.
>
> **Vem de:** [Módulo 01 · Fundamentos de C](01-fundamentos.md). **Segue para:** [Módulo 03 · Laços](03-repeticoes.md).
>
> **Checkpoints desta fase:**
> - [ ] Ler os assuntos 0012 a 0019 e refazer os exemplos
> - [ ] Resolver os 4 exercícios de cada assunto, escrevendo o código sozinho
> - [ ] Fechar a lista prática (P0201 a P0230)
> - [ ] Enfrentar os desafios do módulo
> - [ ] Chefão: resolver as questões de prova do módulo sem consultar

Decidir é a segunda peça de todo algoritmo: o programa **escolhe** um
caminho. O módulo trata de relacionais e lógicos, `if`, `if/else`, `else if`,
o ternário e o `switch`. Ele também mostra os erros que compilam e dão
resultado errado sem aviso. Você precisa do módulo 01 (variáveis, `scanf` e o
retorno dele, `%`, `math.h`). Este módulo prepara o 03.

## O que você vai aprender

- **operadores relacionais** e a verdade em C: comparação vale 0 ou 1; `bool` de `<stdbool.h>`
- **operadores lógicos** `&&`, `||` e `!`, tabela-verdade, **curto-circuito** e De Morgan
- o **`if`**, as chaves e a armadilha do `;` depois da condição
- o **`if/else`** e a pegadinha do `=` no lugar de `==`
- **`else if`**, `if` aninhado e o **else pendurado**
- o **operador ternário**, a decisão que devolve um valor
- o **`switch`**, o `break` e o **fall-through**
- um programa que lê dados, valida a entrada e decide

## Antes de começar

Nos fluxogramas, o caminho verde mostra por onde o exemplo passou.

Teste **cada caminho** e os **valores de fronteira**. Se a regra é "a partir
de R$ 200", teste 199,99, 200 e 200,01. O erro de decisão mais comum é
trocar `>` por `>=`.

Os exercícios com teclado aceitam entrada por pipe. Assim fica mais fácil
testar vários casos:

```bash
gcc ~/LPEDC/material/A028.c -o ~/LPEDC/material/A028 && printf '12.90 8.50\n' | ~/LPEDC/material/A028
```

Os exercícios "ache o erro" trazem código quebrado **de propósito** e mostram
avisos; o enunciado avisa quando é o caso. Nos demais, **zero avisos**.

| # | Assunto |
| --- | --- |
| [0012](#0012--relacionais-e-a-verdade-em-c) | Relacionais e a verdade em C |
| [0013](#0013--lógicos-e-ou-não) | Lógicos: E, OU, NÃO |
| [0014](#0014--if) | if |
| [0015](#0015--ifelse-e-o--no-lugar-do-) | if/else e o = no lugar do == |
| [0016](#0016--else-if-if-aninhado-e-o-else-pendurado) | else if, if aninhado e o else pendurado |
| [0017](#0017--ternário-condição--a--b) | Ternário: condição ? a : b |
| [0018](#0018--switch-case-break-e-fall-through) | switch, case, break e fall-through |
| [0019](#0019--juntando-tudo-a-conta-de-luz) | Juntando tudo: a conta de luz |

---

> [!NOTE]
> Cada assunto tem estas partes: **Conceito** (a explicação), **Exemplo** (um programa que compila sozinho: rode e compare com a saída no fim do código), **Confira** (perguntas para aplicar a ideia num caso novo, com a resposta escondida) e **Exercícios** (cada um é um arquivo em `material/` com o esqueleto e o espaço para a resposta; resoluções em `_respostas/02-condicionais/`).

## 0012 · Relacionais e a verdade em C

### Conceito

Os programas do módulo 01 seguiam sempre o mesmo caminho, de cima para
baixo. Para decidir alguma coisa, o programa precisa primeiro de uma pergunta
de sim ou não: a compra passou de R$ 200? A senha está certa? O saldo dá?
Tudo neste módulo usa perguntas assim, e toda pergunta dessas começa numa
comparação.

Pense na tabela do campeonato no fim do domingo. O jogo terminou 2 x 1 para
o mandante, e a tabela precisa saber três coisas: o mandante fez mais gols?
Empatou? Fez menos? Cada resposta é sim ou não. Da resposta sai a pontuação:
3 pontos pela vitória, 1 pelo empate, 0 pela derrota.

Para fazer essas perguntas, o C tem seis **operadores relacionais**, que
comparam dois valores: `>` (maior), `<` (menor), `>=` (maior ou igual),
`<=` (menor ou igual), `==` (igual, com dois sinais) e `!=` (diferente)
(DEITEL; DEITEL, 2011, cap. 2).

| Operador | Pergunta | Com o placar 2 x 1 |
| --- | --- | --- |
| `>` | maior que? | `2 > 1` vale 1 |
| `<` | menor que? | `2 < 1` vale 0 |
| `>=` | maior ou igual? | `2 >= 1` vale 1 |
| `<=` | menor ou igual? | `2 <= 1` vale 0 |
| `==` | igual? (dois sinais!) | `2 == 1` vale 0 |
| `!=` | diferente? | `2 != 1` vale 1 |

Na última coluna, a resposta aparece como um número. No C, uma comparação
dá um `int` que vale **1** quando é verdade e **0** quando é mentira
(KERNIGHAN; RITCHIE, 1988, cap. 2). Como é um número, você pode mostrar com
`%d`, somar e multiplicar. A tabela do campeonato nem precisa decidir nada:
os pontos do mandante são `3 * (gm > gv) + (gm == gv)`. Com 2 x 1, a conta
dá 3 × 1 + 0 = 3.

```c
int gm = 2, gv = 1;
printf("%d %d %d\n", gm > gv, gm == gv, gm < gv);   // 1 0 0
```

O caminho contrário também existe, e é ele que o `if` (assunto 0014) vai
usar. Quando o C precisa saber se um valor é verdadeiro, ele segue uma regra
simples: **0 é falso, e qualquer outro valor é verdadeiro**. Valem como
verdade 1, 42, -3 e até 0.5. Por isso `if (num)` é o mesmo que
`if (num != 0)` (BACKES, 2013, cap. 3).

Como a comparação vale um número, uma comparação em cadeia não faz o que
parece. Em `7 > 3 > 1`, o C calcula da esquerda para a direita. Primeiro
`7 > 3` vale 1. Depois `1 > 1` vale 0. A expressão inteira dá falso, mesmo
com 7 maior que 3 e 3 maior que 1. Para juntar duas comparações, você precisa
do E lógico do assunto 0013.

Para deixar claro que uma variável guarda sim ou não, o C99 criou o
cabeçalho **`<stdbool.h>`**, com o tipo **`bool`** e os nomes **`true`**
(vale 1) e **`false`** (vale 0). O `bool` só guarda 0 ou 1: qualquer valor
diferente de zero vira `true`. Por isso `bool b = 42;` guarda 1 (BACKES,
2013, cap. 3).

Por fim, três erros de escrita aparecem muito. O primeiro: os símbolos `=<`,
`=>` e `<>` não existem. O sinal vem antes do `=`, e diferente se escreve
`!=`. O segundo: o `= =` com espaço no meio também não vale. O terceiro: o
`=` sozinho é **atribuição**, não comparação (DEITEL; DEITEL, 2011, cap. 2).
Leia `=` como "recebe" e `==` como "é igual a". O assunto 0015 mostra o que
essa troca causa dentro de um `if`.

> [!WARNING]
> **Não compare `float` ou `double` com `==`.** `0.1 + 0.2 == 0.3` vale
> **0**. O motivo: 0,1 não tem representação exata em binário, e a soma dá
> 0.30000000000000004. Pergunte se os dois estão perto o bastante,
> `fabs(a - b) < 1e-9`, ou guarde dinheiro em **centavos** num `int`.

Aula visual, com mapa, desenhos e perguntas: [0012-aula.html](material/0012-aula.html).

### Exemplo

Fim de jogo, mandante 2 x 1 visitante. Os dois placares viram três perguntas.
Cada resposta é 0 ou 1, e a tabela usa esses números direto na conta dos
pontos:

<p align="center"><img src="material/0012-ideia.svg" alt="Diagrama da ideia: Relacionais e a verdade em C" width="858"></p>

```c
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int gols_casa = 2;
    int gols_fora = 1;

    printf("casa >  fora? %d\n", gols_casa > gols_fora);
    printf("casa == fora? %d\n", gols_casa == gols_fora);
    printf("casa <  fora? %d\n", gols_casa < gols_fora);

    bool venceu = gols_casa > gols_fora;   // guarda a resposta: true
    bool empatou = gols_casa == gols_fora; // false

    int pontos = 3 * venceu + empatou;     // 3 * 1 + 0
    printf("Pontos do mandante: %d\n", pontos);
    return 0;
}
// Saída:
// casa >  fora? 1
// casa == fora? 0
// casa <  fora? 0
// Pontos do mandante: 3
```

O fluxograma não tem losango, porque comparar só **calcula** uma resposta e
guarda essa resposta. Quem escolhe o caminho é o `if` (assunto 0014):

<p align="center"><img src="material/0012-fluxograma.svg" alt="Fluxograma: Relacionais e a verdade em C" width="1510"></p>

Mais exemplos para rodar:

- [`A023.c`](material/A023.c): A nota no limite e a contagem sem if
- [`A024.c`](material/A024.c): Zero é falso, o resto é verdade

### Confira

1. `int a = 5, b = 5;` e `printf("%d\n", a != b);`. O que sai?

<details><summary>Resposta</summary>

Sai 0. Os dois valem 5, então "diferente?" é mentira, e a comparação dá 0.

</details>

2. Com `int x = 25;`, quanto vale `10 < x < 20`, e por quê?

<details><summary>Resposta</summary>

Vale 1, mesmo com 25 fora do intervalo. Primeiro `10 < 25` dá 1, depois `1 < 20` dá 1. Para o intervalo, use `x > 10 && x < 20`.

</details>

3. Depois de `bool b = -5;`, o que `printf("%d\n", b);` mostra?

<details><summary>Resposta</summary>

Mostra 1. O `bool` guarda 1 para qualquer valor diferente de zero, e -5 é diferente de zero.

</details>

### Exercícios

**Exercício E067** · ★☆☆

No posto, a regra de bolso diz que o etanol compensa quando custa no
máximo 70% do preço da gasolina. Leia o preço do etanol e o da gasolina, nessa
ordem e sem mostrar perguntas, e guarde a resposta num bool. Mostre o bool com
%d (sem if: só a comparação).

```text
Entrada:
4.19
6.09
Saída esperada:
Etanol compensa? 1
```

**Exercício E069** · ★★☆

A loja cobra frete de R$ 24.90, mas só quando a compra é menor que
R$ 199.00. Leia o total da compra, sem mostrar pergunta, e calcule o frete SEM
usar if: multiplique 24.90 pelo 0 ou 1 de uma comparação. Mostre o frete e o
valor a pagar.

```text
Entrada:
150
Saída esperada:
Frete: R$ 24.90
A pagar: R$ 174.90
```

**Exercício E070** · ★★☆

A bala custa R$ 0,70 e a criança pagou com sete moedas de 10 centavos.
Escreva um programa com preco = 0.7 e pago = 0.1 * 7 (double). Mostre pago
com 20 casas e responda "Pagou o valor exato?" de dois jeitos: (a) comparando
os doubles com uma tolerância de 1e-9, usando fabs; (b) trabalhando com
centavos em int (70 e 7 * 10).

```text
Saída esperada:
pago = 0.70000000000000006661
Pagou o valor exato? 1
Pagou o valor exato? 1
```

```bash
gcc ~/LPEDC/material/E070.c -o ~/LPEDC/material/E070 -lm && ~/LPEDC/material/E070
```

**Exercício E072** · ★★★

Desconto progressivo, sem nenhum if: compras a partir de R$ 100 ganham
5%; a partir de R$ 300, ganham mais 5% (10% no total). Leia o total, sem
mostrar pergunta, calcule a porcentagem só com comparações e mostre o total,
o desconto e o valor a pagar.

```text
Entrada:
150
Saída esperada:
Total: R$ 150.00
Desconto: 5%
A pagar: R$ 142.50
```

---

## 0013 · Lógicos: E, OU, NÃO

### Conceito

Uma comparação sozinha responde uma pergunta. Muitas regras do dia a dia
dependem de várias ao mesmo tempo. Pode dirigir quem tem 18 anos **e** tem
carteira. Ganha frete grátis quem é assinante **ou** comprou acima de
R$ 100. Para juntar comparações numa resposta só, o C tem os operadores
lógicos.

Pense na bilheteria do cinema. Paga meia quem é estudante **ou** tem 60
anos ou mais, **e** a sessão **não** é pré-estreia. São três respostas de
sim ou não, ligadas pelas palavras E, OU e NÃO. A atendente usa as três toda
vez que vende um ingresso, mesmo sem pensar nelas.

Os **operadores lógicos** do C são esses três (DEITEL; DEITEL, 2011, cap.
4). O **E**, escrito `a && b`, é verdade só quando as duas partes são
verdade. O **OU**, escrito `a || b`, é verdade quando pelo menos uma parte é
verdade. O **NÃO**, escrito `!a`, inverte: `!1` vale 0 e `!0` vale 1. Como
nas comparações do assunto 0012, o resultado é um `int` que vale 0 ou 1.

A **tabela-verdade** mostra todas as combinações possíveis de `a` e `b` e o
resultado de cada operador. Leia uma linha de cada vez. Por exemplo, com `a`
falso e `b` verdadeiro, o E dá 0, porque falta uma parte. Já o OU dá 1,
porque uma parte basta.

| `a` | `b` | `a && b` | `a \|\| b` | `!a` |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 |

O uso mais comum do E é o intervalo. Na matemática você escreve
18 ≤ idade ≤ 65. No C, o intervalo é um E de duas comparações:
`idade >= 18 && idade <= 65` (BACKES, 2013, cap. 3). Escrever
`18 <= idade <= 65` compila, mas faz outra coisa. Primeiro o C calcula
`18 <= idade`, que dá 0 ou 1. Depois ele compara esse 0 ou 1 com 65, e os
dois são menores que 65. Por isso, com idade 67, o resultado é 1.

Quando a expressão mistura vários operadores, vale a **precedência**. Da
mais forte para a mais fraca, a ordem é: o `!` (junto com o menos de `-x`),
os aritméticos, os relacionais (`<`, `>`, `<=`, `>=`), a igualdade (`==`,
`!=`), o `&&` e, por último, o `||` (KERNIGHAN; RITCHIE, 1988, cap. 2).
Por isso `x > 0 && x < 10` não precisa de parênteses: as comparações são
feitas antes do E. E `a || b && c` é lido como `a || (b && c)`. Na dúvida,
ponha parênteses. Eles também deixam claro para quem lê o que você quis
dizer.

O C calcula `&&` e `||` da esquerda para a direita e **para assim que sabe a
resposta**. Isso se chama **curto-circuito**, e o padrão garante esse
comportamento (DEITEL; DEITEL, 2011, cap. 4). Em `a && b`, se `a` é falso,
o resultado já é falso e o `b` nem é calculado. Em `a || b`, se `a` é
verdade, o resultado já é verdade e o `b` é pulado. Isso protege contas
perigosas: em `n != 0 && total / n > 3`, a divisão só acontece quando `n`
não é zero. Também poupa trabalho. Ponha à esquerda o teste mais rápido ou
o que dá falso mais vezes.

Às vezes você precisa negar uma condição inteira. As **leis de De Morgan**
dizem como fazer: o NÃO entra nos parênteses e troca E por OU. `!(a && b)` é
o mesmo que `!a || !b`, e `!(a || b)` é o mesmo que `!a && !b` (DEITEL;
DEITEL, 2011, cap. 4). Em palavras: "não é (estudante ou idoso)" é "não é
estudante e não é idoso". O erro mais comum é esquecer de trocar o E pelo
OU.

> [!WARNING]
> **`&` não é `&&`.** O `&` é o E **bit a bit** (assunto 0065). Ele não tem
> curto-circuito e tem precedência **menor** que a do `==`. Por isso
> `if (x & 1 == 0)` vira `x & (1 == 0)`, que é sempre 0. O certo é
> `(x & 1) == 0` ou `x % 2 == 0`. O `-Wall` avisa: "suggest parentheses".

Aula visual, com mapa, desenhos e perguntas: [0013-aula.html](material/0013-aula.html).

### Exemplo

No cinema, paga meia quem é estudante **ou** tem 60 anos ou mais, **e** a
sessão **não** é pré-estreia. A pessoa do exemplo tem 67 anos, não é
estudante e vai a uma sessão comum. O OU dá verdade por causa da idade. O
NÃO dá verdade. Então o E dá verdade, e o ingresso é meia-entrada:

<p align="center"><img src="material/0013-ideia.svg" alt="Diagrama da ideia: Lógicos: E, OU, NÃO" width="882"></p>

```c
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int idade = 67;
    bool estudante = false;
    bool pre_estreia = false;

    // os parênteses são obrigatórios aqui: && vem antes de ||
    bool meia = (estudante || idade >= 60) && !pre_estreia;

    printf("Meia-entrada? %d\n", meia);
    printf("Ingresso: R$ %.2f\n", 40.0 - meia * 20.0);
    return 0;
}
// Saída:
// Meia-entrada? 1
// Ingresso: R$ 20.00
```

O C faz uma pergunta de cada vez. Como `estudante` é falso, ele olha a
idade. Se `estudante` fosse verdade, ele pularia direto para a pré-estreia.
O fluxograma mostra esse curto-circuito:

<p align="center"><img src="material/0013-fluxograma.svg" alt="Fluxograma: Lógicos: E, OU, NÃO" width="418"></p>

Mais exemplos para rodar:

- [`A025.c`](material/A025.c): Dentro, fora e "só um dos dois"
- [`A026.c`](material/A026.c): O curto-circuito protege a divisão

### Confira

1. Com `n = 0` e `total = 10`, a condição `n != 0 && total / n > 3` vale quanto? A divisão acontece?

<details><summary>Resposta</summary>

Vale 0, e a divisão não acontece. `n != 0` já deu falso, então o `&&` para e não calcula o lado direito.

</details>

2. Escreva o contrário de `idade < 18 || !tem_cnh` usando De Morgan.

<details><summary>Resposta</summary>

`idade >= 18 && tem_cnh`. O NÃO entra nos parênteses, o OU vira E, e cada parte se inverte.

</details>

3. Com `a = 1`, `b = 0` e `c = 0`, quanto vale `a || b && c`?

<details><summary>Resposta</summary>

Vale 1. O `&&` vem antes: `b && c` dá 0, e depois `1 || 0` dá 1. É o mesmo que `a || (b && c)`.

</details>

### Exercícios

**Exercício E073** · ★☆☆

Monte a tabela-verdade no terminal. Para cada uma das quatro combinações
de a e b (0 0, 0 1, 1 0, 1 1), dê os valores às duas variáveis e mostre
uma linha com a, b, a && b, a || b e !a, calculados pelo programa (nada de
digitar os resultados no printf). Primeiro vem a linha de títulos.

```text
Saída esperada:
a b | E OU NAO
0 0 | 0 0  1
0 1 | 0 1  1
1 0 | 0 1  0
1 1 | 1 1  0
```

**Exercício E075** · ★★☆

Um ano é bissexto quando é divisível por 4 e não por 100, ou quando é
divisível por 400. Leia o ano, sem mostrar pergunta, e calcule a resposta numa
ÚNICA expressão, guardada num bool (sem if). Mostre o bool com %d.

```text
Entrada:
2024
Saída esperada:
Bissexto? 1
```

**Exercício E076** · ★★☆

Na portaria do show, a regra do "barrado" é !(idade >= 18 && tem_ingresso).
Leia a idade e depois 1 ou 0 para "tem ingresso", sem mostrar perguntas.
Calcule o barrado de duas formas: a original e uma reescrita por De Morgan, sem
o ! do lado de fora de parênteses. Mostre as duas lado a lado.

```text
Entrada:
16
1
Saída esperada:
barrado (original):  1
barrado (De Morgan): 1
```

**Exercício E077** · ★★★

O app do banco mostra se o gasto médio por dia passou de R$ 100. Leia o
gasto total e o número de dias (dois inteiros, em um scanf), sem mostrar
pergunta. gasto_alto é verdade quando a média (gasto / dias) passa de 100;
alerta é verdade quando não há dias registrados OU quando o gasto é alto.
Conta nova tem 0 dias: o programa não pode dividir por zero em nenhuma das
duas linhas. Sem if. Teste com 900 6 e com 900 0.

```text
Entrada:
900 6
Saída esperada:
Gasto alto? 1
Alerta? 1
```

```text
Entrada:
900 0
Saída esperada:
Gasto alto? 0
Alerta? 1
```

---

## 0014 · if

### Conceito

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

Aula visual, com mapa, desenhos e perguntas: [0014-aula.html](material/0014-aula.html).

### Exemplo

No mercado, compras a partir de R$ 200 ganham 10% de desconto. Entram
R$ 230, a resposta é Sim e o valor final é R$ 207. Com Não, a seta cinza iria
direto ao final (`%%` mostra um `%` no `printf`):

<p align="center"><img src="material/0014-ideia.svg" alt="Diagrama da ideia: if" width="870"></p>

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

<p align="center"><img src="material/0014-fluxograma.svg" alt="Fluxograma: if" width="367"></p>

Mais exemplos para rodar:

- [`A027.c`](material/A027.c): Avisos independentes no painel do carro
- [`A028.c`](material/A028.c): Dois preços em ordem

### Confira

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

### Exercícios

**Exercício E079** · ★☆☆

Leia a temperatura de uma pessoa, sem mostrar pergunta, e mostre sempre
o valor lido. Só se ela passar de 37.5, mostre também o aviso de febre.

```text
Entrada:
38.2
Saída esperada:
Temperatura: 38.2 °C
Febre! Procure um médico.
```

**Exercício E081** · ★★☆

O cinema barra menores de 18 anos neste filme. Leia a idade, sem mostrar
pergunta. Se for menor que 18, mostre "Entrada proibida para menores.". Para
todo mundo, mostre "Bom filme!" no final. Teste com 25 e com 15.

```text
Entrada:
25
Saída esperada:
Bom filme!
```

```text
Entrada:
15
Saída esperada:
Entrada proibida para menores.
Bom filme!
```

**Exercício E082** · ★★☆

Três lojas deram orçamento para a mesma geladeira. Leia os três valores
(inteiros, em reais, na mesma linha) e mostre o MAIOR, usando só if (sem
else).

```text
Entrada:
3200 3790 3450
Saída esperada:
Maior orçamento: R$ 3790
```

**Exercício E084** · ★★★

A conta de água da cidade funciona assim: até 10 m³, paga a tarifa mínima
de R$ 45.00. Cada m³ acima de 10 custa R$ 6.20. E, se o consumo passar de
30 m³, a conta inteira ganha 15% de multa por desperdício. Leia o consumo
(inteiro), sem mostrar pergunta, e mostre a conta. Use só if, sem else.

```text
Entrada:
18
Saída esperada:
Conta: R$ 94.60
```

---

## 0015 · if/else e o = no lugar do ==

### Conceito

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

Aula visual, com mapa, desenhos e perguntas: [0015-aula.html](material/0015-aula.html).

### Exemplo

Na catraca do metrô, o cartão tem R$ 3,50 e a tarifa é R$ 5,00. A resposta é
Não, e o caminho de baixo é o que vale:

<p align="center"><img src="material/0015-ideia.svg" alt="Diagrama da ideia: if/else e o = no lugar do ==" width="864"></p>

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

<p align="center"><img src="material/0015-fluxograma.svg" alt="Fluxograma: if/else e o = no lugar do ==" width="626"></p>

Mais exemplos para rodar:

- [`A029.c`](material/A029.c): O estacionamento e a constante à esquerda
- [`A030.c`](material/A030.c): Par ou ímpar no palitinho

### Confira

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

### Exercícios

**Exercício E085** · ★☆☆

Leia a idade, sem mostrar pergunta. Se for 18 ou mais, mostre "Maior de
idade."; senão, mostre quantos anos faltam para os 18.

```text
Entrada:
16
Saída esperada:
Faltam 2 ano(s) para a maioridade.
```

**Exercício E087** · ★★☆

O caixa eletrônico bloqueia o cartão na 3ª senha errada. Leia quantas
senhas erradas já foram digitadas, sem mostrar pergunta. Se forem 3, mostre
"Cartão bloqueado."; senão, mostre quantas tentativas restam (3 menos o
valor lido). No fim, para qualquer caso, mostre quantas tentativas foram
registradas. Teste com 1 e com 3.

```text
Entrada:
1
Saída esperada:
Senha errada. Restam 2 tentativa(s).
Tentativas registradas: 1
```

```text
Entrada:
3
Saída esperada:
Cartão bloqueado.
Tentativas registradas: 3
```

**Exercício E088** · ★★☆

No empréstimo consignado, a parcela não pode passar de 35% do salário.
Leia o salário e o valor da parcela, nessa ordem e sem mostrar perguntas.
Mostre o limite e se o empréstimo foi aprovado ("Aprovado!") ou negado.

```text
Entrada:
3000
1200
Saída esperada:
Limite da parcela: R$ 1050.00
Negado: a parcela passa do limite.
```

**Exercício E090** · ★★★

Bhaskara. Leia os coeficientes a, b e c de ax² + bx + c = 0 (suponha
a diferente de zero), sem mostrar pergunta. Calcule delta = b² - 4ac. Se
delta for negativo, mostre "Sem raízes reais."; senão, calcule e mostre as
duas raízes com duas casas (x1 com a raiz do delta somada, x2 subtraída).

```text
Entrada:
1 -5 6
Saída esperada:
x1 = 3.00
x2 = 2.00
```

```bash
gcc ~/LPEDC/material/E090.c -o ~/LPEDC/material/E090 -lm && ~/LPEDC/material/E090
```

---

## 0016 · else if, if aninhado e o else pendurado

### Conceito

O `if/else` do assunto 0015 escolhe entre dois caminhos. Mas muita regra tem
mais de duas saídas. Uma nota vira conceito A, B, C ou D. Uma conta de luz
cai numa de várias faixas de tarifa. Você precisa de um jeito de fazer
várias perguntas, uma depois da outra, e ficar com a primeira que der Sim.

Pense no radar de uma avenida com limite de 60 km/h. O Código de Trânsito
divide o excesso em faixas: até 20% acima do limite, infração média; de
20% a 50% acima, grave; acima de 50%, gravíssima. Com o limite de 60, as
faixas terminam em 72 e 90 km/h. O agente olha a velocidade e procura a
primeira faixa em que ela cabe, começando pela menor. São quatro caminhos,
e só um vale.

Com só `if/else`, o radar teria duas saídas: multa ou não. Quem passou a 65 km/h e quem passou a 120 km/h pagariam o mesmo valor, o que não é justo. Faltam saídas, e cada uma precisa da sua pergunta.

Para isso, o C liga uma pergunta na outra com **`else if`**. Cada `else`
traz uma nova pergunta, e só um bloco da cadeia roda (DEITEL; DEITEL, 2011,
cap. 3).

```c
if (velocidade <= 60) {
    // dentro do limite
} else if (velocidade <= 72) {
    // média
} else if (velocidade <= 90) {
    // grave
} else {
    // gravíssima
}
```

O C testa as condições **de cima para baixo** e **para no primeiro Sim**.
Ele roda aquele bloco e pula todo o resto da cadeia, sem fazer os testes que
faltam (BACKES, 2013, cap. 4). Isso ajuda você. Quando o programa chega em
`velocidade <= 72`, a velocidade com certeza passou de 60. Se não tivesse
passado, ele teria parado no primeiro teste. Por isso você não precisa
escrever `velocidade > 60 && velocidade <= 72`: os testes anteriores já
garantem o começo da faixa. Veja com 80 km/h:

1. Primeiro, o C pergunta "80 <= 60?". Não.
2. Depois, pergunta "80 <= 72?". Não.
3. Por fim, pergunta "80 <= 90?". Sim, e ele para ali.

Pela mesma regra, a **ordem importa**. Se o primeiro teste fosse
`velocidade <= 90`, os 65 km/h cairiam nele e virariam "grave", porque 65
também é menor que 90. Teste as faixas sempre num sentido só, da menor
para a maior ou o contrário (DEITEL; DEITEL, 2011, cap. 3). O `else` final
é opcional. Ele pega o que sobrou, quer dizer, o caso em que nenhuma pergunta
deu Sim.

O `else if` é um caso particular de uma coisa mais geral: o **`if`
aninhado**, que é um `if` dentro do bloco de outro `if`. Ele serve quando a
segunda pergunta só faz sentido depois de um Sim na primeira: "o usuário
existe? Se existe, a senha confere?". Não adianta conferir a senha de quem
não existe. E o `else if` nem é uma palavra-chave do C. Ele é um `else` que
tem uma instrução só, e essa instrução é um `if`. Os dois ficam na mesma
linha para o código não virar uma escada de recuos (KERNIGHAN; RITCHIE,
1988, cap. 3).

Quando há `if` dentro de `if` sem chaves, aparece uma dúvida: de qual `if`
é o `else`? A regra do C é fixa e não olha para o recuo. Um `else` pertence
ao `if` **mais próximo**, acima dele, que ainda não tem `else` (BACKES,
2013, cap. 4). Esse caso tem nome: o **else pendurado**. Com chaves em volta
do `if` de dentro, a dúvida some, porque o bloco fecha antes do `else`.

> [!WARNING]
> **O `else` pendurado.** O recuo engana:
>
> ```c
> if (pessoas > 0)
>     if (pessoas == 1)
>         printf("Mesa para um.\n");
> else
>     printf("Restaurante vazio.\n");
> ```
>
> O `else` é do segundo `if`: com 4 pessoas aparece "Restaurante vazio.". O
> `-Wall` avisa. A solução são **chaves** em volta do `if` de dentro.

Aula visual, com mapa, desenhos e perguntas: [0016-aula.html](material/0016-aula.html).

### Exemplo

O radar da avenida tem limite de 60 km/h e você passou a 80. As faixas são
calculadas a partir do limite: 80 <= 60? Não. <= 72? Não. <= 90? Sim, e a
busca para ali:

<p align="center"><img src="material/0016-ideia.svg" alt="Diagrama da ideia: else if, if aninhado e o else pendurado" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    int limite = 60;
    int velocidade = 80;
    int faixa_media = limite + limite / 5; // 72: até 20% acima
    int faixa_grave = limite + limite / 2; // 90: até 50% acima

    if (velocidade <= limite) {
        printf("Dentro do limite. Boa viagem!\n");
    } else if (velocidade <= faixa_media) {
        printf("Infração média: R$ 130.16\n");
    } else if (velocidade <= faixa_grave) {
        printf("Infração grave: R$ 195.23\n");
    } else {
        printf("Infração gravíssima: R$ 880.41\n");
    }
    return 0;
}
// Saída:
// Infração grave: R$ 195.23
```

O fluxograma é uma escada de losangos, cada um no Não do anterior. Os
losangos que ficam abaixo do primeiro Sim não são visitados:

<p align="center"><img src="material/0016-fluxograma.svg" alt="Fluxograma: else if, if aninhado e o else pendurado" width="998"></p>

Mais exemplos para rodar:

- [`A031.c`](material/A031.c): FizzBuzz e a ordem que importa
- [`A032.c`](material/A032.c): Login com if aninhado

### Confira

1. Com nota 75, qual letra sai?

```c
if (nota >= 90) c = 'A';
else if (nota >= 70) c = 'B';
else if (nota >= 50) c = 'C';
else c = 'D';
```

<details><summary>Resposta</summary>

Sai `B`. O teste `75 >= 90` dá Não e `75 >= 70` dá Sim, então a cadeia para ali.

</details>

2. Se a cadeia começasse por `nota >= 50` (depois `>= 70`, depois `>= 90`), qual letra sairia para 95?

<details><summary>Resposta</summary>

Sairia `C`. O `95 >= 50` dá Sim já no primeiro teste, e os outros nunca rodam. A ordem importa.

</details>

3. Com `a = 5`, o que aparece?

```c
if (a > 0)
    if (a > 10) puts("grande");
else puts("negativo");
```

<details><summary>Resposta</summary>

Aparece `negativo`. O `else` é do `if` mais próximo, `a > 10`, que deu falso. O recuo não conta.

</details>

### Exercícios

**Exercício E091** · ★☆☆

O plano de saúde cobra por faixa de idade: até 18 anos, R$ 150; de 19 a
38, R$ 280; de 39 a 58, R$ 520; de 59 em diante, R$ 900. Leia a idade, sem
mostrar pergunta, e mostre a mensalidade usando uma cadeia de else if.

```text
Entrada:
45
Saída esperada:
Mensalidade: R$ 520.00
```

**Exercício E093** · ★★☆

O assistente do celular lê duas respostas, cada uma 1 ou 0: você vai sair?
Vai chover? Quem vai sair e vê chuva lê "Leve o guarda-chuva."; quem NÃO vai
sair lê "Fique em casa e descanse."; quem vai sair sem chuva não lê nenhum
dos dois. Todo mundo lê "Bom dia!" no fim. Leia as duas respostas em um
scanf, sem mostrar pergunta, e use chaves em todos os blocos. Teste com
0 1, 1 0 e 1 1.

```text
Entrada:
0 1
Saída esperada:
Fique em casa e descanse.
Bom dia!
```

```text
Entrada:
1 0
Saída esperada:
Bom dia!
```

```text
Entrada:
1 1
Saída esperada:
Leve o guarda-chuva.
Bom dia!
```

**Exercício E094** · ★★☆

Leia a nota (real), sem mostrar pergunta, e mostre o conceito: A para
9 ou mais, B para 7 ou mais, C para 5 ou mais, D para abaixo de 5. Use uma
cadeia de else if. Teste com 9.5, 7.2, 5 e 3.

```text
Entrada:
9.5
Saída esperada:
Conceito A
```

```text
Entrada:
7.2
Saída esperada:
Conceito B
```

```text
Entrada:
5
Saída esperada:
Conceito C
```

```text
Entrada:
3
Saída esperada:
Conceito D
```

**Exercício E095** · ★★★

Leia três medidas inteiras (em cm), na mesma linha. Primeiro diga se
elas formam um triângulo: cada lado tem que ser menor que a soma dos outros
dois ("Não forma triângulo." se não). Se formarem, classifique: equilátero (3
lados iguais), isósceles (só 2 iguais) ou escaleno (todos diferentes).

```text
Entrada:
5 5 8
Saída esperada:
Triângulo isósceles.
```

---

## 0017 · Ternário: condição ? a : b

### Conceito

Muitas decisões servem só para escolher um valor. O frete é zero ou
R$ 19,90. A palavra é "item" ou "itens". A nota mínima é 5 ou 6. Com
`if/else`, cada escolha dessas ocupa cinco linhas e repete o nome da
variável nos dois blocos. Quando o programa tem várias delas, o código
cresce sem fazer nada de novo.

Pense no carrinho de uma loja on-line. Ele mostra "3 itens" ou "1 item",
dependendo da quantidade. Ele também mostra o frete, que é zero para compras
a partir de R$ 199. Nenhuma dessas decisões executa passos diferentes: cada
uma só escolhe o que vai aparecer numa lacuna da tela.

Para isso o C tem o **operador ternário**, o único da linguagem com três
partes: uma condição, o valor para quando ela é verdadeira e o valor para
quando é falsa (DEITEL; DEITEL, 2011, cap. 3). O `?` separa a condição do
primeiro valor, e o `:` separa os dois valores.

```c
condição ? valor_se_verdade : valor_se_falso
```

O `if` e o ternário são coisas de tipos diferentes. O `if` é um comando: ele
escolhe quais instruções rodam. O ternário é uma **expressão**: ele
**devolve um valor**, como `2 + 3` devolve 5 (BACKES, 2013, cap. 4). Por
isso ele pode ficar em lugares em que um `if` não pode: à direita de uma
atribuição, dentro dos argumentos de um `printf`, no meio de uma conta.

```c
double frete = total >= 199 ? 0.0 : 19.90;   // escolhe um valor
printf("%s\n", qtd == 1 ? "item" : "itens"); // escolhe um texto
```

O C calcula primeiro a condição e depois **só um** dos lados, o escolhido. O
outro nem é calculado, como no curto-circuito do assunto 0013. Por isso é
seguro escrever `b != 0 ? a / b : 0`: quando `b` é zero, a divisão nunca
acontece (KERNIGHAN; RITCHIE, 1988, cap. 2).

Como o ternário devolve um valor só, esse valor precisa ter um tipo só. Os
dois lados são convertidos para um **tipo comum**, pelas regras de
conversão do assunto 0008. Em `n > 0 ? n : 0.5`, com `n` inteiro, o
resultado é `double` mesmo quando o valor escolhido é o `n` (KERNIGHAN;
RITCHIE, 1988, cap. 2). O mais simples é deixar os dois lados com o mesmo
tipo.

Com o ternário, você já conhece quase todos os operadores do C. A tabela
abaixo mostra a ordem completa deles, do mais forte ao mais fraco. Quando
dois operadores da mesma linha aparecem juntos, quem decide é a
**associatividade**, quer dizer, o sentido em que a conta é feita. `a - b - c`
é `(a - b) - c`, da esquerda para a direita. Já `a = b = c` é `a = (b = c)`,
da direita para a esquerda (CPPREFERENCE, s.d.). A tabela completa, com os
operadores de bits e de ponteiros, está no assunto 0170.

| Operadores | Associatividade |
| --- | --- |
| `x++` `x--` (pós) | esquerda → direita |
| `!` `-x` `++x` `--x` `(tipo)` `sizeof` | direita → esquerda |
| `*` `/` `%` | esquerda → direita |
| `+` `-` | esquerda → direita |
| `<` `<=` `>` `>=` | esquerda → direita |
| `==` `!=` | esquerda → direita |
| `&&` | esquerda → direita |
| `\|\|` | esquerda → direita |
| `?:` | direita → esquerda |
| `=` `+=` `-=` `*=` `/=` `%=` | direita → esquerda |

O `?:` fica quase no fim, acima só da atribuição. É por isso que acontece o
erro do alerta abaixo. Use o ternário para escolher **um valor** entre dois,
com uma condição curta. Se cada lado precisa fazer várias coisas, ou se você
começa a pôr um ternário dentro de outro, volte ao `if/else`, que é mais
fácil de ler.

> [!WARNING]
> **O ternário tem precedência muito baixa.** `40 - estudante ? 20 : 0` é
> `(40 - estudante) ? 20 : 0`, que dá 20 para todo mundo. Escreva
> `40 - (estudante ? 20 : 0)`. No meio de uma conta, ponha o ternário entre
> parênteses.

Aula visual, com mapa, desenhos e perguntas: [0017-aula.html](material/0017-aula.html).

### Exemplo

No carrinho da loja, o frete é zero a partir de R$ 199. Entram R$ 150, a
resposta de "chegou a 199?" é Não, e o ternário devolve 19.90 para a caixinha
`frete`:

<p align="center"><img src="material/0017-ideia.svg" alt="Diagrama da ideia: Ternário: condição ? a : b" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    int qtd = 3;
    double total = 150.0;

    double frete = total >= 199 ? 0.0 : 19.90;

    printf("%d %s no carrinho\n", qtd, qtd == 1 ? "item" : "itens");
    printf("Frete: R$ %.2f\n", frete);
    printf("Total: R$ %.2f\n", total + frete);
    return 0;
}
// Saída:
// 3 itens no carrinho
// Frete: R$ 19.90
// Total: R$ 169.90
```

O desenho é um `if/else` em que cada lado só guarda um valor na mesma
variável. Um ternário faz isso em uma linha:

<p align="center"><img src="material/0017-fluxograma.svg" alt="Fluxograma: Ternário: condição ? a : b" width="377"></p>

Mais exemplos para rodar:

- [`A033.c`](material/A033.c): O ternário que protege a divisão
- [`A034.c`](material/A034.c): Maior, distância do zero e verdade em texto

### Confira

1. Com `int n = 1;`, o que mostra `printf("%d %s\n", n, n == 1 ? "ponto" : "pontos");`?

<details><summary>Resposta</summary>

Mostra `1 ponto`. A condição `n == 1` é verdade, e o ternário devolve o primeiro texto.

</details>

2. Com `int est = 0;`, o que `printf("%d\n", 50 - est ? 25 : 0);` mostra? Era 50 que se esperava.

<details><summary>Resposta</summary>

Mostra 25. O `?:` tem precedência baixa, e a conta vira `(50 - est) ? 25 : 0`. Para o resultado esperado, escreva `50 - (est ? 25 : 0)`.

</details>

3. Com `int b = 0;`, a divisão acontece em `int r = b != 0 ? 100 / b : -1;`?

<details><summary>Resposta</summary>

Não acontece. Só o lado escolhido é calculado, e `r` recebe -1.

</details>

### Exercícios

**Exercício E097** · ★☆☆

O ingresso do cinema custa R$ 40.00 para quem tem 18 anos ou mais e
R$ 20.00 para os menores. Leia a idade, sem mostrar pergunta, e guarde o
preço numa variável double em UMA linha, com o operador ternário (sem if).
Mostre o preço com duas casas.

```text
Entrada:
15
Saída esperada:
Ingresso: R$ 20.00
```

**Exercício E099** · ★★☆

Leia dois inteiros, a e b, sem mostrar pergunta, e mostre quatro linhas,
cada resultado saído de UM ternário (nada de if): a distância entre os dois
(o maior menos o menor); se a soma é "par" ou "ímpar"; o menor dos dois; e se
a é "divisível" ou "não divisível" por b. Com b igual a 0, a última linha
mostra "não dá para dividir por zero", sem calcular o resto. Teste com 2 5.

```text
Entrada:
2 5
Saída esperada:
Distância: 3
Soma: ímpar
Menor: 2
2 por 5: não divisível
```

**Exercício E100** · ★★☆

Leia três notas inteiras de jurados, na mesma linha, e mostre a maior,
usando só o operador ternário (nada de if).

```text
Entrada:
7 10 9
Saída esperada:
Maior nota: 10
```

**Exercício E102** · ★★★

Converta uma hora do formato 24 h (0 a 23) para o formato de 12 h com AM e
PM, usando ternários. Meia-noite é 12 AM e meio-dia é 12 PM. Se a hora não
estiver entre 0 e 23, mostre "Hora inválida." (pode usar um if para isso).
Teste com 13, 0 e 12.

```text
Entrada:
13
Saída esperada:
1 PM
```

```text
Entrada:
0
Saída esperada:
12 AM
```

```text
Entrada:
12
Saída esperada:
12 PM
```

---

## 0018 · switch, case, break e fall-through

### Conceito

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

Aula visual, com mapa, desenhos e perguntas: [0018-aula.html](material/0018-aula.html).

### Exemplo

Na lanchonete, 1 é X-Burger, 2 é X-Salada, 3 é Misto quente. Entra o código
2. O `switch` pula direto para o `case 2`, sem testar o 1 nem o 3, e o
`break` sai antes do `case 3`:

<p align="center"><img src="material/0018-ideia.svg" alt="Diagrama da ideia: switch, case, break e fall-through" width="882"></p>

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

<p align="center"><img src="material/0018-fluxograma.svg" alt="Fluxograma: switch, case, break e fall-through" width="965"></p>

Mais exemplos para rodar:

- [`A035.c`](material/A035.c): Faixas de nota com a divisão inteira
- [`A036.c`](material/A036.c): Quantos dias tem o mês

### Confira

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

### Exercícios

**Exercício E103** · ★☆☆

Leia um número de 1 a 7, sem mostrar pergunta, e mostre o dia da semana
(1 é domingo, 7 é sábado). Qualquer outro número mostra "Dia inválido.". Use
switch.

```text
Entrada:
4
Saída esperada:
Quarta-feira
```

**Exercício E105** · ★★☆

O atendimento por telefone do banco tem um menu de teclas: 1 mostra
"Consultar saldo."; 2 mostra "Segunda via da fatura."; 9 mostra "Transferindo
para um atendente..."; 0 mostra "Repetindo o menu.". Qualquer outra tecla mostra
"Opção inválida." e, em seguida, também repete o menu. Escreva com UM switch
em que o default fica no meio, logo antes do case 0, e cai nele de propósito
(sem repetir o printf do menu). Leia a tecla sem mostrar pergunta. Teste com 7.

```text
Entrada:
7
Saída esperada:
Opção inválida.
Repetindo o menu.
```

**Exercício E106** · ★★☆

Calculadora de bolso. Leia uma conta no formato "número operador número"
(por exemplo, 20 / 4), sem mostrar pergunta, e mostre o resultado com duas
casas depois de "= ". Aceite + - * / e trate dois erros: "Divisão por zero." e
"Operador inválido.".

```text
Entrada:
20 / 4
Saída esperada:
= 5.00
```

**Exercício E107** · ★★★

A pizzaria mostra o preço da pizza escolhida. Leia uma letra, sem mostrar
pergunta: M é Muçarela (R$ 45.00), C é Calabresa (R$ 50.00) e P é Portuguesa
(R$ 55.00), em maiúscula ou minúscula. Use switch e mostre só a linha da pizza
escolhida. Qualquer outra letra mostra "Opção inválida.". Teste com m, P e x.

```text
Entrada:
m
Saída esperada:
Muçarela: R$ 45.00
```

```text
Entrada:
P
Saída esperada:
Portuguesa: R$ 55.00
```

```text
Entrada:
x
Saída esperada:
Opção inválida.
```

---

## 0019 · Juntando tudo: a conta de luz

### Conceito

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

Aula visual, com mapa, desenhos e perguntas: [0019-aula.html](material/0019-aula.html).

### Exemplo

A conta de luz do módulo 01 volta, agora com decisões. Com 230 kWh, bandeira
amarela e sem tarifa social, cada decisão do módulo aparece uma vez:

<p align="center"><img src="material/0019-ideia.svg" alt="Diagrama da ideia: Juntando tudo: a conta de luz" width="876"></p>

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

<p align="center"><img src="material/0019-fluxograma.svg" alt="Fluxograma: Juntando tudo: a conta de luz" width="534"></p>

Mais exemplos para rodar:

- [`A037.c`](material/A037.c): A situação no fim do semestre
- [`A038.c`](material/A038.c): Pedra, papel e tesoura

### Confira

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

### Exercícios

**Exercício E109** · ★☆☆

Leia o peso (kg) e a altura (m), na mesma linha, calcule o IMC = peso /
altura² e mostre o IMC com duas casas e a classificação: abaixo de 18.5,
"Abaixo do peso"; abaixo de 25, "Peso normal"; abaixo de 30, "Sobrepeso"; senão,
"Obesidade". Se a leitura falhar ou a altura não for positiva, mostre "Dados
inválidos." e saia com return 1.

```text
Entrada:
70 1.75
Saída esperada:
IMC: 22.86
Peso normal
```

**Exercício E111** · ★★☆

Leia uma data no formato dia/mês/ano e diga se ela existe ("Data
válida." ou "Data inválida."). O mês vai de 1 a 12; o dia vai de 1 até o
número de dias do mês, e fevereiro tem 29 dias nos anos bissextos. Teste
com 29/02/2023 e com 29/02/2024.

```text
Entrada:
29/02/2023
Saída esperada:
Data inválida.
```

```text
Entrada:
29/02/2024
Saída esperada:
Data válida.
```

**Exercício E112** · ★★☆

Escreva o programa do pedágio. Leia a categoria: 1 moto paga R$ 6.00; 2
carro paga R$ 12.00; 3 caminhão paga R$ 12.00 por eixo (nesse caso, leia
também o número de eixos). Outra categoria mostra "Categoria inválida." e
termina com return 1. Depois leia a hora (0 a 23). No horário de pico (das 17h
às 19h59), a tarifa sobe 20% (use um ternário). Não mostre perguntas.
Mostre se é horário de pico ("sim" ou "não") e a tarifa. Teste com carro às
18h e com caminhão de 4 eixos às 10h.

```text
Entrada:
2
18
Saída esperada:
Horário de pico? sim
Tarifa: R$ 14.40
```

```text
Entrada:
3
4
10
Saída esperada:
Horário de pico? não
Tarifa: R$ 48.00
```

**Exercício E114** · ★★★

Dia seguinte. Leia uma data válida no formato dia/mês/ano e mostre a
data do dia seguinte, com dois dígitos no dia e no mês. Cuidado com as
viradas: fim de mês, fim de ano e fevereiro de ano bissexto. Teste com
28/02/2024 e com 31/12/2023.

```text
Entrada:
28/02/2024
Saída esperada:
Dia seguinte: 29/02/2024
```

```text
Entrada:
31/12/2023
Saída esperada:
Dia seguinte: 01/01/2024
```

---

## Lista do módulo

30 exercícios que misturam os assuntos do módulo, no ritmo da prova. Arquivos P0201.c a P0230.c, em `material/`; resoluções em `_respostas/02-condicionais/lista/`.

### ★☆☆ Aquecimento

**Exercício P0201** · ★☆☆ · O rodízio de placas

No rodízio de carros, o último dígito da placa decide o dia em que o carro não
roda: 1 e 2 na segunda, 3 e 4 na terça, 5 e 6 na quarta, 7 e 8 na quinta, 9
e 0 na sexta. A placa do seu carro termina em 4827. Escreva um programa que
pegue o último dígito com % e use um switch com case empilhados para mostrar
o dia:

```text
Saída esperada:
Final da placa: 7
Rodízio na quinta-feira
```

---

**Exercício P0202** · ★☆☆ · A multa da biblioteca

A biblioteca cobra R$ 1.50 por dia de atraso na devolução. Escreva um
programa que leia quantos dias o livro atrasou e mostre a multa; se não
atrasou (0 dias), mostre "Sem multa." Um exemplo de interação:

```text
Saída esperada:
Dias de atraso: 4
Multa: R$ 6.00
```

**Resposta esperada:** com 4 dias, Multa: R$ 6.00; com 0, Sem multa.

---

**Exercício P0203** · ★☆☆ · O ingresso do sócio-torcedor

No jogo do Manaus FC, o ingresso custa R$ 60.00, e sócio-torcedor paga
metade. Escreva um programa com duas variáveis bool, carla_socia = true e
beto_socio = false, e calcule o preço de cada um com o operador ternário
(nenhum if):

```text
Saída esperada:
Carla paga R$ 30.00
Beto paga R$ 60.00
```

**Resposta esperada:** R$ 30.00 e R$ 60.00.

---

**Exercício P0204** · ★☆☆ · A bandeira da conta de luz

A conta de luz custa R$ 0.80 por kWh, mais um adicional por bandeira a cada
100 kWh: verde ('V') R$ 0.00, amarela ('A') R$ 1.885, vermelha 1 ('R')
R$ 4.463 e vermelha 2 ('P') R$ 7.877. Neste mês a casa gastou 220 kWh com
bandeira amarela. Escreva um programa com char bandeira = 'A'; que escolha o
adicional com um switch e mostre a conta:

```text
Saída esperada:
Consumo: 220 kWh
Adicional da bandeira: R$ 4.15
Total: R$ 180.15
```

---

**Exercício P0205** · ★☆☆ · Pode doar sangue?

Para doar sangue, a pessoa precisa ter de 16 a 69 anos e pesar pelo menos
50 kg. Escreva um programa com os dados de duas pessoas, Ana (17 anos, 52 kg)
e Rui (72 anos, 80 kg), que guarde a resposta de cada uma numa variável bool
e mostre "sim" ou "não":

```text
Saída esperada:
Ana pode doar? sim
Rui pode doar? não
```

**Resposta esperada:** Ana sim, Rui não.

---

**Exercício P0206** · ★☆☆ · O Pix que passou do saldo

Você tem R$ 150.00 na conta e mandou um Pix de R$ 200.00 usando o cheque
especial. Escreva um programa que desconte o Pix do saldo e, se o saldo
ficou negativo, mostre o saldo e os juros de 8% sobre o que ficou devendo;
senão, mostre só o saldo:

```text
Saída esperada:
Saldo: R$ -50.00
Você entrou no cheque especial.
Juros do mês: R$ 4.00
```

---

**Exercício P0207** · ★☆☆ · O radar da avenida

O radar da avenida marca 60 km/h. Até 60, nada acontece. Acima de 60 até 72
(20% a mais), a infração é média: R$ 130.16. Acima de 72 até 90 (50% a mais),
é grave: R$ 195.23. Acima de 90, gravíssima: R$ 880.41. Escreva um programa
que leia a velocidade (inteira) e mostre a infração com else if:

```text
Saída esperada:
Velocidade (km/h): 75
Infração grave: R$ 195.23
```

**Resposta esperada:** com 75, Infração grave: R$ 195.23.

---

**Exercício P0208** · ★☆☆ · A recarga do cartão do ônibus

A máquina de recarga pede quantas passagens de R$ 4.50 você quer. Se a
pessoa digitar algo que não é número, o scanf não lê nada. Escreva um
programa que confira o retorno do scanf: se não for 1, mostre "Entrada
inválida." e termine com return 1; se for, mostre o valor da recarga.
Duas interações:

```text
Saída esperada:
Quantas passagens? abc
Entrada inválida.
```

```text
Quantas passagens? 10
Recarga: R$ 45.00
```

**Resposta esperada:** "Entrada inválida." com abc; R$ 45.00 com 10.

---

**Exercício P0209** · ★☆☆ · O troco que não bate

O caixa somou duas moedas de R$ 0.10 e R$ 0.20 e comparou com R$ 0.30 usando
==. O programa abaixo diz que o troco está errado, mas a conta está certa: o
problema é a comparação de double, e ela está assim de propósito. Conserte o
if: considere iguais os valores que diferem menos de 0.000001 (use fabs):

```text
Saída esperada:
Soma: 0.30000000000000004
Troco certo.
```

```bash
gcc ~/LPEDC/material/P0209.c -o ~/LPEDC/material/P0209 -lm && ~/LPEDC/material/P0209
```

---

**Exercício P0210** · ★☆☆ · O drone na área liberada

O drone de filmagem só pode voar no retângulo liberado pela prefeitura, que
vai de x = 0 a x = 200 e de y = 0 a y = 120 (metros), bordas incluídas.
Escreva um programa que diga, para o drone em (150, 130) e depois em
(200, 45), se ele está dentro ou fora da área:

```text
Saída esperada:
Drone em (150, 130): fora da área
Drone em (200, 45): dentro da área
```

**Resposta esperada:** fora, depois dentro (200 está na borda, e a borda vale).

### ★★☆ Para pensar

**Exercício P0211** · ★★☆ · A nota do jurado do meio

No festival de quadrilha, três jurados dão notas e vale a nota do meio (a
mediana): nem a maior, nem a menor. Os jurados deram 7.5, 9.0 e 8.0.
Escreva um programa que descubra a nota do meio com if e else if, sem
ordenar nada:

```text
Saída esperada:
Notas: 7.5 9.0 8.0
Nota do meio: 8.0
```

---

**Exercício P0212** · ★★☆ · A integração do ônibus

A passagem custa R$ 4.50, e a segunda viagem é de graça se começar até 120
minutos depois da primeira. Você embarcou às 07:40 e pegou o segundo ônibus
às 09:25. Escreva um programa que converta os dois horários para minutos
desde a meia-noite, calcule o intervalo e mostre quanto a segunda viagem
custa:

```text
Saída esperada:
Intervalo: 105 min
Integração: a segunda viagem sai por R$ 0.00
```

**Resposta esperada:** 105 min, R$ 0.00.

---

**Exercício P0213** · ★★☆ · A divisão por zero do estoque

A loja quer avisar quando o pedido é maior que o dobro do estoque. O programa
abaixo testa pedido / estoque >= 2 e, com estoque zerado, divide por zero e
quebra. O bug está lá de propósito. Conserte só a condição, usando o
curto-circuito do &&, para que a divisão nunca aconteça com estoque 0:

```text
Saída esperada:
Estoque: 0, pedido: 5
Sem estoque: avise o cliente.
```

---

**Exercício P0214** · ★★☆ · O financiamento aprovado

O programa abaixo aprova o financiamento com três if aninhados: renda de pelo
menos R$ 3000, idade de 18 a 65 anos e nome limpo. Ele funciona, mas é
difícil de ler. Refatore: troque os três if por um if só, com && e ||, e um
else. A saída tem que continuar a mesma:

```text
Saída esperada:
Renda: R$ 4200.00, idade: 34, nome limpo: 1
Financiamento aprovado.
```

---

**Exercício P0215** · ★★☆ · Que horas são em Manaus?

O Brasil tem quatro fusos: Fernando de Noronha ('F', uma hora a mais que
Brasília), Brasília ('B'), Manaus ('M', uma a menos) e Acre ('A', duas a
menos). O jogo começa às 23:30 de Brasília. Escreva um programa que leia a
letra do fuso e mostre a hora local, com um switch para achar a diferença e
% 24 para a hora não passar de 23 nem ficar negativa:

```text
Saída esperada:
Fuso (F, B, M ou A): F
Hora local: 00:30
```

**Resposta esperada:** F dá 00:30; M dá 22:30; A dá 21:30.

---

**Exercício P0216** · ★★☆ · O cupom da loja virtual

A regra da promoção é: o cupom vale para cliente VIP ou para compra acima de
R$ 100, mas em qualquer caso só se o cupom não estiver vencido. O programa
abaixo dá desconto para um VIP com cupom vencido, porque o && é feito antes
do ||. O erro está lá de propósito: conserte a condição com parênteses:

```text
Saída esperada:
Compra: R$ 80.00, VIP: 1, cupom vencido: 1
Cupom recusado.
```

---

**Exercício P0217** · ★★☆ · A bandeira 2 do táxi

O táxi cobra R$ 5.50 de bandeirada mais o km rodado: R$ 3.20 na bandeira 1 e
R$ 3.84 na bandeira 2. A bandeira 2 vale aos domingos (dia 0) e, em qualquer
dia, das 20h às 6h (hora >= 20 ou hora < 6). Escreva um programa para uma
corrida de 8.5 km numa quarta-feira (dia 3) às 21h:

```text
Saída esperada:
Bandeira 2
Corrida de 8.5 km: R$ 38.14
```

**Resposta esperada:** Bandeira 2, R$ 38.14.

---

**Exercício P0218** · ★★☆ · O ícone da bateria

O celular mostra a bateria como "cheia" (80% ou mais), "ok" (de 20% a 79%) ou
"baixa" (menos de 20%). Escreva um programa que classifique 95, 47 e 12 por
cento usando um ternário encadeado (um ternário dentro do outro), sem if:

```text
Saída esperada:
95%: cheia
47%: ok
12%: baixa
```

**Resposta esperada:** cheia, ok e baixa.

---

**Exercício P0219** · ★★☆ · Pedra, papel, tesoura, lagarto, Spock

Numere as jogadas assim: 0 pedra, 1 Spock, 2 papel, 3 lagarto, 4 tesoura.
Nessa ordem, cada jogada vence as duas que vêm antes dela, dando a volta: se
d = (a − b + 5) % 5, então d = 0 é empate, d = 1 ou 2 o jogador A vence, e
d = 3 ou 4 o B vence. Escreva um programa que leia as duas jogadas e mostre
o resultado com um switch em d:

```text
Saída esperada:
Jogada de A (0 a 4): 4
Jogada de B (0 a 4): 3
A vence!
```

**Resposta esperada:** 4 (tesoura) contra 3 (lagarto): A vence!

---

**Exercício P0220** · ★★☆ · Poupança ou CDB?

Você tem R$ 5000.00 para guardar por 6 meses. A poupança rende 0.5% ao mês e
não paga imposto. O CDB rende 0.9% ao mês, mas paga 22.5% de imposto sobre o
rendimento. Escreva um programa que calcule o rendimento líquido de cada um
(juros compostos com pow) e diga qual vale mais:

```text
Saída esperada:
Poupança: R$ 151.89
CDB: R$ 214.02
Melhor opção: CDB
```

```bash
gcc ~/LPEDC/material/P0220.c -o ~/LPEDC/material/P0220 -lm && ~/LPEDC/material/P0220
```

### ★★★ Desafio

**Exercício P0221** · ★★★ · Que dia do ano é a prova

A prova do PPGI é em 27/11/2026. Escreva um programa que descubra que dia do
ano é essa data (1º de janeiro é o dia 1) com um switch no mês que usa o
fall-through de propósito: comece no case do mês anterior ao da data e vá
somando os dias de cada mês até janeiro. Mostre também quantos dias faltam
para o ano acabar:

```text
Saída esperada:
27/11/2026 é o dia 331 do ano
Faltam 34 dias para o ano acabar
```

**Resposta esperada:** dia 331, faltam 34 dias.

---

**Exercício P0222** · ★★★ · A data por extenso

O sistema da secretaria quer a data por extenso, com o dia da semana. Escreva
um programa que leia uma data no formato dd/mm/aaaa, confira se o scanf leu
os três números e se o mês vai de 1 a 12, descubra o dia da semana com a
fórmula (a = (14 − mês) / 12, y = ano − a, m = mês + 12a − 2, semana = (dia
+ y + y/4 − y/100 + y/400 + 31m/12) % 7, com 0 = domingo) e mostre tudo por
extenso, com um switch para o mês e outro para o dia da semana:

```text
Saída esperada:
Data (dd/mm/aaaa): 27/11/2026
27 de novembro de 2026, sexta-feira
```

---

**Exercício P0223** · ★★★ · O placar do set de vôlei

Um set de vôlei acaba quando um time chega a 25 pontos com pelo menos 2 de
vantagem; se empatar em 24, o jogo segue até alguém abrir 2 (26 × 24, 27 ×
25...). Escreva um programa que leia o placar dos times A e B e diga se o set
está em andamento, quem venceu, ou se o placar é impossível (negativo, ou
acima de 25 com mais de 2 de diferença, como 27 × 20, porque o set teria
acabado antes). Três interações:

```text
Saída esperada:
Placar (A B): 25 23
Set do time A (25 x 23)
```

```text
Placar (A B): 25 24
Set em andamento
```

```text
Placar (A B): 27 20
Placar impossível
```

**Resposta esperada:** as três saídas acima.

---

**Exercício P0224** · ★★★ · O desempate do campeonato

No campeonato, a classificação desempata nesta ordem: pontos, vitórias, saldo
de gols (gols pró − gols contra) e gols pró. Se tudo empatar, vale o sorteio.
O Manaus FC fez 58 pontos, 17 vitórias, 50 gols pró e 31 contra. O Amazonas
FC fez 58 pontos, 17 vitórias, 54 gols pró e 35 contra. Escreva um programa
que diga quem fica na frente e qual critério decidiu:

```text
Saída esperada:
Manaus FC: 58 pts, 17 V, saldo 19, 50 GP
Amazonas FC: 58 pts, 17 V, saldo 19, 54 GP
Na frente: Amazonas FC (critério: gols pró)
```

---

**Exercício P0225** · ★★★ · Choque de horários na agenda

A agenda precisa avisar quando dois compromissos se sobrepõem. Escreva um
programa que leia o início e o fim de dois compromissos no formato hh:mm e
mostre se há conflito e de quantos minutos. Encostar (um acaba às 10:00 e o
outro começa às 10:00) não é conflito. Duas interações:

```text
Saída esperada:
Compromisso 1 (início fim): 14:00 15:30
Compromisso 2 (início fim): 15:00 16:00
Conflito de 30 minutos
```

```text
Compromisso 1 (início fim): 09:00 10:00
Compromisso 2 (início fim): 10:00 11:00
Sem conflito
```

**Resposta esperada:** 30 minutos no primeiro caso; sem conflito no segundo.

---

**Exercício P0226** · ★★★ · O caixa eletrônico com poucas notas

O caixa eletrônico tem só 2 notas de R$ 50, 10 de R$ 20 e 3 de R$ 10.
Escreva um programa que leia o valor do saque e pague com as notas maiores
primeiro, sem passar do que existe de cada uma. Se não der para pagar o
valor exato, mostre "Sem notas para esse valor." Sem laço: para cada nota,
use = menor entre (resto / nota) e as notas que existem. Duas interações:

```text
Saída esperada:
Saque: 290
2 x R$ 50
9 x R$ 20
1 x R$ 10
```

```text
Saque: 380
Sem notas para esse valor.
```

**Resposta esperada:** 2 x 50, 9 x 20 e 1 x 10 para 290; sem notas para 380.

---

**Exercício P0227** · ★★★ · O ano em algarismos romanos

A placa da praça mostra o ano da fundação em algarismos romanos. Escreva um
programa que leia um ano de 1 a 3999 e mostre em romanos. Sem laço: separe
milhar, centena, dezena e unidade com / e %, e use um switch para cada casa
(as centenas usam C, D e M; as dezenas, X, L e C; as unidades, I, V e X):

```text
Saída esperada:
Ano (1 a 3999): 2026
MMXXVI
```

---

**Exercício P0228** · ★★★ · O saque-aniversário do FGTS

No saque-aniversário, o valor liberado depende do saldo, numa tabela de
alíquota mais parcela fixa:

```text
até R$ 500.00             50%  + R$ 0.00
de 500.01 a 1000.00       40%  + R$ 50.00
de 1000.01 a 5000.00      30%  + R$ 150.00
de 5000.01 a 10000.00     20%  + R$ 650.00
de 10000.01 a 15000.00    15%  + R$ 1150.00
de 15000.01 a 20000.00    10%  + R$ 1900.00
acima de 20000.00          5%  + R$ 2900.00
```

Escreva um programa que leia o saldo, confira a leitura e se o saldo não é
negativo, e mostre a faixa, a alíquota e o valor do saque:

```text
Saída esperada:
Saldo do FGTS: 3200.00
Faixa 3: 30% + R$ 150.00
Saque liberado: R$ 1110.00
```

**Resposta esperada:** com 3200.00, Saque liberado: R$ 1110.00.

---

**Exercício P0229** · ★★★ · A tarifa do aplicativo de corrida

O aplicativo de corrida calcula assim: R$ 4.00 fixos, mais R$ 1.80 por km e
R$ 0.35 por minuto. A tarifa dinâmica multiplica tudo por 1.5 quando está
chovendo ou quando é sexta (5) ou sábado (6) a partir das 22h. A corrida
nunca sai por menos de R$ 9.00. Por fim, o cupom dá 10% de desconto, mas no
máximo R$ 8.00. Escreva o programa para uma corrida de 10 km e 20 minutos,
num sábado às 23h, sem chuva, com cupom:

```text
Saída esperada:
Preço base: R$ 29.00
Dinâmica: sim (x1.5)
Antes do cupom: R$ 43.50
Desconto do cupom: R$ 4.35
Total: R$ 39.15
```

---

**Exercício P0230** · ★★★ · A senha de 4 dígitos do app

O app do banco recusa senhas fracas de 4 dígitos (0000 a 9999). A senha é
fraca se tiver os quatro dígitos iguais (7777), se for uma sequência
crescente (1234, 3456) ou decrescente (9876), ou se parecer um ano entre
1950 e 2026. Escreva um programa que leia a senha como int, separe os
dígitos com / e % e diga se ela é aceita ou qual regra ela quebrou (a
primeira que falhar, nessa ordem). Três interações:

```text
Saída esperada:
Senha: 1234
Senha fraca: sequência crescente
```

```text
Senha: 1987
Senha fraca: parece um ano
```

```text
Senha: 4071
Senha aceita
```

**Resposta esperada:** as três saídas acima.

---

## Desafios do módulo

Problemas extras, só com decisões (sem laços). Escreva cada um num arquivo
seu, compile com as flags de estudo e teste todos os caminhos.

**1. Maior e menor de quatro.** Leia quatro números inteiros e mostre o maior
e o menor, usando só `if` (sem `else`). Conte as comparações com uma variável
`comparacoes`, somando 1 antes de cada `if`, e mostre o total. Depois
acrescente ao mesmo programa uma segunda versão que ache o maior e o menor
com só 4 comparações e mostre a contagem dela também. Teste com 7 2 9 4.

<details><summary>Resposta</summary>

```text
Quatro números: 7 2 9 4
Direto: maior 9, menor 2, 6 comparações
Em pares: maior 9, menor 2, 4 comparações
```

O jeito direto faz 6 comparações: `maior = a`, depois um `if` para cada outro
número, e o mesmo para o menor. A versão de 4 compara em pares (a com b, c
com d). Depois, o maior de cada par disputa o maior, e o menor de cada par
disputa o menor. Zere `comparacoes` antes da segunda versão.

</details>

**2. Três números em ordem.** Leia três inteiros e mostre em ordem
crescente. Use trocas com uma variável auxiliar, como no A028.

<details><summary>Resposta</summary>

Com 8, 3, 5 → **3 5 8**. Bastam três `if` com troca, nesta ordem:

1. Se `a > b`, troca a e b.
2. Se `b > c`, troca b e c.
3. Se `a > b` de novo, troca a e b.

Depois disso `a <= b <= c`. Teste também com números repetidos (5, 5, 1).

</details>

**3. Bhaskara completo.** Estenda o E090: se `a` for 0, avise que não é
equação do 2º grau (e resolva a do 1º grau, se `b` não for 0); se delta for
zero, mostre uma raiz só; se for positivo, as duas; se for negativo, "Sem
raízes reais".

<details><summary>Resposta</summary>

0 2 -8 → "não é do 2º grau", x = **4.00**; 1 -6 9 → raiz única **3.00**;
1 -3 -4 → **4.00** e **-1.00**; 1 0 1 → sem raízes reais. Cuidado com o
`delta == 0` em `double`. Com coeficientes inteiros ele funciona. Com
valores quebrados, use `fabs(delta) < 1e-9`.

</details>

**4. Conceito por switch.** Leia uma nota inteira de 0 a 100 e mostre o
conceito: 90 a 100 é A, 80 a 89 é B, 70 a 79 é C, 60 a 69 é D e abaixo de 60
é F. A regra: use `switch`, sem nenhum `if` (fora a validação da faixa).

<details><summary>Resposta</summary>

A solução é `switch (nota / 10)`: a divisão inteira transforma 87 em 8. Os
casos ficam `case 10: case 9:` → A (dois `case` seguidos, porque 100 / 10 é
10), `case 8:` → B, `case 7:` → C, `case 6:` → D e `default:` → F. 100 → A,
87 → B, 60 → D, 59 → F.

</details>

**5. Bom dia, boa tarde, boa noite.** Leia a hora (0 a 23) e cumprimente: de
5h a 11h59 "Bom dia", de 12h a 17h59 "Boa tarde", senão "Boa noite". No mesmo
programa, faça duas versões, uma com `else if` e outra com ternários
encadeados dentro de um `printf("%s")`, e mostre as duas respostas, uma por
linha, para conferir que batem. Rode com 4, 5, 12 e 18.

<details><summary>Resposta</summary>

```text
Hora: 12
else if:  Boa tarde
ternário: Boa tarde
```

4 → Boa noite; 5 → Bom dia; 18 → Boa noite, nas duas linhas. "Boa
noite" vale para duas faixas separadas (0 a 4 e 18 a 23). Com `else if`
começando por `hora >= 5 && hora < 12`, ela cai no `else`. O
ternário encadeado fica `cond1 ? "Bom dia" : cond2 ? "Boa tarde" : "Boa
noite"`. Ele é curto, mas só use quando couber numa linha pequena.

</details>

**6. Quem chegou primeiro?** Leia dois horários no formato `hh:mm` (com
`scanf("%d:%d", ...)`) e diga qual é mais cedo e quantos minutos separam um
do outro. Valide as horas (0 a 23) e os minutos (0 a 59).

<details><summary>Resposta</summary>

Converta tudo para minutos desde a meia-noite: `h * 60 + m`. 08:45 e 10:20 →
525 e 620: o primeiro é mais cedo, com **95 minutos** de diferença. Comparar
horas e minutos separados também funciona, mas pede uma condição composta
(`h1 < h2 || (h1 == h2 && m1 < m2)`).

</details>

**7. De Morgan na prática.** Simplifique, sem mudar o resultado, a condição
`!(nota < 5 || faltas > 15) && !(trancou != 0)`. Depois escreva um programa
que imprima as duas versões para alguns valores e prove que batem.

<details><summary>Resposta</summary>

`!(nota < 5 || faltas > 15)` vira `nota >= 5 && faltas <= 15`, e
`!(trancou != 0)` vira `trancou == 0`. Resultado:
`nota >= 5 && faltas <= 15 && trancou == 0`. Em português: é aprovado quem
tem nota, tem frequência e não trancou.

</details>

**8. O else que trocou de dono.** Sem mudar nenhuma linha, só acrescentando
chaves, faça este trecho mostrar exatamente o que se pede em cada caso:

```c
if (x > 0)
if (y > 0)
printf("A ");
else
printf("B ");
printf("C\n");
```

(a) com x = 1 e y = -1, mostrar só "C"; (b) com x = -1 e y = 1, mostrar
"B C"; (c) com x = 1 e y = 1, mostrar "A C".

<details><summary>Resposta</summary>

Sem chaves, o `else` é do `if (y > 0)`, e (b) mostraria só "C". Ponha
chaves em volta do `if (y > 0) printf("A ");`. Aí o `else` passa para o
`if (x > 0)`: (a) "C", (b) "B C", (c) "A C". Os três casos se resolvem com a
mesma versão.

</details>

**9. Jogo de dados.** Dois dados foram lançados (leia os dois valores, de 1 a
6). Na primeira jogada do craps: soma 7 ou 11 vence; soma 2, 3 ou 12 perde;
qualquer outra soma vira o "ponto". Mostre o resultado com um `switch` na
soma.

<details><summary>Resposta</summary>

`case 7: case 11:` → vence; `case 2: case 3: case 12:` → perde;
`default:` → "Ponto: %d". 3 e 4 → soma 7, vence; 1 e 1 → 2, perde; 4 e 6 →
10, ponto 10. Antes, valide os dados (1 a 6) com uma guarda, porque valor 0
ou 7 não existe num dado.

</details>

**10. Signo pela data.** Leia dia e mês de nascimento e mostre o signo. Cada
signo começa num dia de um mês e termina no mês seguinte (Áries: 21/03 a
19/04; Touro: 20/04 a 20/05; e assim por diante).

<details><summary>Resposta</summary>

Use um `switch (mes)` com um `if` dentro de cada `case`. Em abril, por
exemplo, `dia <= 19` é Áries, senão é Touro. 25/04 → **Touro**; 10/04 →
**Áries**. São 12 `case`, cada um com um ternário ou `if/else`. Valide a
data antes (o E111 já faz isso).

</details>

## Questões do POSCOMP

Questões reais do POSCOMP (SBC) sobre este módulo. O enunciado está no caderno oficial: abra o link, resolva e confira o gabarito.

| Ano | Questão | Assunto | Gabarito | Prova |
| --- | --- | --- | --- | --- |
| 2019 | 33 | Estruturas de seleção em programação | A | [caderno](https://www.sbc.org.br/wp-content/uploads/2025/02/0518.002_Exame_POSCOMP_2019.pdf) |
| 2024 | 47 | Escolha de instrução condicional encadeada | D | [caderno](https://www2.uesb.br/curso/cienciadacomputacao/wp-content/uploads/2026/05/caderno_2024.pdf) |
| 2025 | 45 | Comando de seleção simples if | a conferir no gabarito oficial | [caderno](https://www2.uesb.br/curso/cienciadacomputacao/wp-content/uploads/2026/05/caderno_2025.pdf) |

O gabarito oficial de 2025 não estava disponível quando este material foi montado.

## Questões no estilo da prova

Questões objetivas no formato da Prova do PPGI, com uma alternativa certa.
Resolva no papel antes do gabarito. Vários trechos fazem o `-Wall` reclamar
de propósito, porque o erro é justamente o que a questão cobra.

**1.** Qual a saída?

```c
int x = 0, y = 0, z;
z = x++ && y++;
printf("%d %d %d\n", x, y, z);
```

- (A) 1 1 0
- (B) 0 0 0
- (C) 1 0 0
- (D) 1 1 1
- (E) 0 1 0

<details><summary>Gabarito</summary>

**(C).** `x++` vale o valor antigo de `x`, que é 0 (falso), e `x` vira 1.
Como o lado esquerdo do `&&` deu falso, o **curto-circuito** pula o lado
direito, e o `y++` nunca roda. O resultado do `&&` é 0. Veja 0013 (e o 0009
para o `x++`).

</details>

**2.** Qual o valor de `t` no fim?

```c
int op = 2, t = 0;
switch (op) {
case 1: t += 1;
case 2: t += 2;
case 3: t += 3; break;
default: t += 10;
}
```

- (A) 2
- (B) 15
- (C) 3
- (D) 6
- (E) 5

<details><summary>Gabarito</summary>

**(E).** O `switch` pula direto para o `case 2`, e o `case 1` não roda. Sem
`break`, a execução **cai** no `case 3`: 2 + 3 = 5. O `break` do `case 3` sai
antes do `default`. Veja 0018.

</details>

**3.** O que o trecho mostra?

```c
int a = 5, b = 3;
if (a > 10)
    if (b > 2) printf("X");
else printf("Y");
printf("Z\n");
```

- (A) YZ
- (B) Z
- (C) XZ
- (D) XYZ
- (E) Y

<details><summary>Gabarito</summary>

**(B).** É o **else pendurado**. O `else` pertence ao `if` mais próximo que
ainda não tem `else`, que é o `if (b > 2)`. O recuo não importa. Como
`a > 10` é falso, o `if` de fora pula tudo, inclusive o `else`. Só o `Z`
aparece. O gcc avisa: `suggest explicit braces to avoid ambiguous 'else'`.
Veja 0016.

</details>

**4.** Qual a saída?

```c
int n = 0;
if (n = 5) printf("sim"); else printf("nao");
printf(" %d\n", n);
```

- (A) sim 5
- (B) nao 0
- (C) sim 0
- (D) nao 5
- (E) não compila: `=` não pode aparecer dentro do `if`

<details><summary>Gabarito</summary>

**(A).** `n = 5` é uma **atribuição**, não uma comparação. Ela guarda 5 em
`n` e vale 5. Como 5 é diferente de zero, a condição é verdadeira. O trecho
compila, com o aviso
`suggest parentheses around assignment used as truth value`. Veja 0015.

</details>

**5.** Com `int k = 15;`, quanto vale `10 < k < 12`?

- (A) 0, porque 15 não está entre 10 e 12
- (B) 15
- (C) não compila
- (D) 1
- (E) o valor é indefinido

<details><summary>Gabarito</summary>

**(D).** O C lê da esquerda para a direita. Primeiro `10 < k` vale 1
(verdade). Depois `1 < 12` também vale 1. Um intervalo se escreve com um E:
`k > 10 && k < 12`, que daria 0. Veja 0012 e 0013.

</details>

**6.** Sobre o comando `switch` em C, considere as afirmações e marque a alternativa CORRETA.

- **I.** Sem `break`, a execução continua no `case` seguinte.
- **II.** A expressão do `switch` pode ser um `float`.
- **III.** O rótulo `default` precisa ser o último do bloco.
- **IV.** Os rótulos `case` têm que ser constantes inteiras (ou `char`) distintas.

- (A) Apenas I e III
- (B) Apenas I e IV
- (C) Apenas II e III
- (D) Apenas II e IV
- (E) Apenas III e IV

<details><summary>Gabarito</summary>

**(B).** I e IV são verdadeiras: sem `break` a execução cai no `case` seguinte, e os rótulos são constantes inteiras que não se repetem. II é falsa: o `switch` só aceita expressão inteira (`char` entra porque é inteiro). III é falsa: o `default` pode estar em qualquer posição, e o `switch` pula para ele quando nenhum `case` tem o valor. Veja 0018.

</details>

**7.** Considere as afirmações abaixo e marque a alternativa CORRETA.

- **I.** `!(a > 0 && b <= 5)` é equivalente a `a <= 0 || b > 5`.
- **II.** Em `x && y++`, se `x` vale 0, o `y++` não é executado.
- **III.** Para `a` e `b` inteiros diferentes de zero, `a & b` e `a && b` sempre dão o mesmo resultado.
- **IV.** `if (n = 5)` é erro de compilação em C.

- (A) Apenas I
- (B) Apenas II e III
- (C) Apenas I e II
- (D) Apenas I, II e IV
- (E) Apenas III e IV

<details><summary>Gabarito</summary>

**(C).** I é verdadeira (De Morgan: nega cada comparação e troca `&&` por `||`). II é verdadeira: o curto-circuito pula o lado direito quando o esquerdo já decide. III é falsa: `2 & 4` é 0, e `2 && 4` é 1. IV é falsa: a atribuição dentro do `if` compila e só gera aviso. Veja 0013, 0015 e 0065.

</details>

**8.** Qual a saída?

```c
int p = 2, s = 4;
printf("%d %d\n", p & s, p && s);
```

- (A) 1 1
- (B) 6 1
- (C) 2 4
- (D) 0 0
- (E) 0 1

<details><summary>Gabarito</summary>

**(E).** `&` é o E **bit a bit**: `010 & 100` não tem nenhum bit ligado em
comum, então dá 0. `&&` é o E **lógico**: 2 e 4 são diferentes de zero, os
dois são verdade, então dá 1. O 6 seria o `|` bit a bit. Veja 0013 (o aviso)
e 0065.

</details>

**9.** O que o trecho mostra?

```c
char c = 'b';
switch (c) {
default: printf("D");
case 'a': printf("A"); break;
case 'c': printf("C");
}
```

- (A) D
- (B) nada, porque o `default` tem que ser o último
- (C) DAC
- (D) DA
- (E) não compila: `char` não pode ir num `switch`

<details><summary>Gabarito</summary>

**(D).** Nenhum `case` vale `'b'`, então o `switch` pula para o `default`,
**em qualquer posição que ele esteja**. Sem `break`, a execução cai no
`case 'a'`, mostra `A` e o `break` sai. `char` é número, então pode ir no
`switch`. Veja 0018.

</details>

**10.** O que o trecho mostra numa máquina comum (IEEE 754)?

```c
float f = 0.1f;
if (f == 0.1) printf("igual\n"); else printf("diferente\n");
```

- (A) diferente
- (B) igual
- (C) depende de o `if` ter chaves
- (D) não compila: `float` não se compara com `double`
- (E) igual, porque o `float` vira `double` antes da comparação

<details><summary>Gabarito</summary>

**(A).** O 0.1 não tem representação exata em binário. O `0.1f` guarda a
aproximação de 24 bits. O `0.1` (sem `f`) é um `double`, com 53 bits. O
`float` é convertido para `double`, sim, mas a aproximação dele continua
diferente da do `double`. Compare reais com uma tolerância:
`fabs(f - 0.1) < 1e-6`. Veja 0012.

</details>

## Para ler mais

- DEITEL, P.; DEITEL, H. *C: como programar*. 6. ed. São Paulo: Pearson Prentice Hall, 2011. Cap. 3 (seleção com `if` e `if...else`) e cap. 4 (`switch` e operadores lógicos).
- CELES, W.; CERQUEIRA, R.; RANGEL, J. L. *Introdução a estruturas de dados: com técnicas de programação em C*. 2. ed. Rio de Janeiro: Elsevier, 2016. Capítulo de controle de fluxo: `if`, `switch` e operadores lógicos.
- BACKES, A. *Linguagem C: completa e descomplicada*. Rio de Janeiro: Elsevier, 2013. Cap. 3 (operadores) e cap. 4 (comandos de controle condicional).
- BACKES, A. R. *Linguagem C: descomplicada*. Uberlândia: FACOM/UFU, [s.d.]. Apostila. Capítulos de operadores e de condicionais.
- HARA, C.; ZOLA, W. *Linguagem C: notas de aula*. Curitiba: UFPR, 2008.
- CARVALHO, V. A. *Lógica de programação*. Colatina: IFES / e-Tec Brasil, 2010.
- LEAL, G. C. L. *Algoritmos e lógica de programação II*. Maringá: Unicesumar, 2016.
- ANTONELLO, R. *Linguagem C*. 1. ed. Disponível em: <http://www.antonello.com.br>.
- LAGO, S. *Linguagem C*. Apostila. São Paulo, [s.d.].
- MARTINS, L. G. A. *Apostila de linguagem C: conceitos básicos*. Uberlândia: FACOM/UFU, [s.d.].
- DORNELLES FILHO, A. A. *Fundamentos de linguagem C*. Caxias do Sul: SENAI-RS, 1997.
- KERNIGHAN, B. W.; RITCHIE, D. M. *The C programming language*. 2. ed. Englewood Cliffs: Prentice Hall, 1988. Seções 2.6 (relacionais e lógicos), 2.11 (expressões condicionais) e 3.1 a 3.4 (`if-else`, `else-if`, `switch`).
- CPPREFERENCE. *if statement*; *switch statement*; *Operator precedence*. Disponível em: <https://en.cppreference.com/w/c/language>.
- GNU. *Using the GNU Compiler Collection (GCC)*: Warning Options (`-Wparentheses`, `-Wempty-body`, `-Wimplicit-fallthrough`, `-Wdangling-else`). Disponível em: <https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html>.
