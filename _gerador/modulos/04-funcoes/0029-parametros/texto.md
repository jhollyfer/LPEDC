## 0029 · Parâmetros e passagem por valor

Na chamada, o argumento vai até o parâmetro (assunto 0028). O que chega ao
parâmetro é uma cópia do valor, não a variável de quem chamou. Por isso uma
função não consegue mudar as variáveis do `main`. É também por isso que tantas
funções "não funcionam" na primeira tentativa.

Pense num boleto. Você fotografa o boleto e manda no grupo da família. Sua tia
rabisca "pago!" na foto. O boleto de papel, na sua gaveta, continua igual: ela
mexeu numa **cópia**. Toda chamada de função em C segue essa regra. Em
`reajustar(mensalidade, 10)`, o C primeiro calcula o valor de cada argumento.
Depois **copia** esse valor para o parâmetro. Esse jeito de passar dados se
chama **passagem por valor**, e é o único que o C tem (DEITEL; DEITEL, 2011,
cap. 5).

Os livros dão nomes às duas pontas da cópia (ROCHA; BORGES, s.d.). O
**parâmetro formal** é o parâmetro escrito na definição, como o `mensalidade` de
`double reajustar(double mensalidade, double percentual)`. O **argumento** é o
valor que aparece na chamada, e também se chama **parâmetro real**. Na prova,
"formal" quer dizer o da definição e "real" quer dizer o da chamada.

O parâmetro formal é uma variável nova, **local** da função. Ele nasce no
momento da chamada, já com a cópia dentro, e some quando a função termina
(BACKES, 2013, cap. 9). A função pode mudar o parâmetro à vontade. A variável
de quem chamou não muda, mesmo que as duas tenham o mesmo nome. São duas
caixinhas em lugares diferentes da memória, e o nome igual é coincidência.

A função recebe **só o número**. As chamadas `reajustar(mensalidade, 10)`,
`reajustar(120.00, 10)` e `reajustar(100 + 20, 5 * 2)` são iguais para ela,
porque em todas chega 120.00 e chega 10. Ela não sabe de onde o valor veio.
Por isso não tem como alterar a variável original.

Como a função não mexe nas variáveis de quem chama, o resultado volta pelo
`return`. Quem chama precisa **guardar** esse resultado:
`mensalidade = reajustar(...)` (KERNIGHAN; RITCHIE, 1989, cap. 4). Você pode
ignorar o retorno. Faz isso o tempo todo com o `printf`, que devolve quantos
caracteres escreveu. Mas se ninguém guarda o retorno de um cálculo, o cálculo
se perde.

A cópia também converte o tipo quando precisa. Se o argumento não é do tipo
do parâmetro, o C converte o valor como faria numa atribuição (KERNIGHAN;
RITCHIE, 1989, cap. 4). Se você passa `2.9` para um parâmetro `int`, chega
`2`: a parte decimal some, e o `-Wall` não avisa. É o protótipo que deixa o C
fazer essa conversão, porque ele diz ao compilador o tipo de cada parâmetro.

Os livros de algoritmos falam também da passagem **por referência**. Nela a
função recebe a variável original e pode alterar essa variável. O C não tem
isso, mas dá para imitar. Em vez do valor, você passa o **endereço** da
variável, e a função usa o endereço para chegar até ela (DEITEL; DEITEL, 2011,
cap. 5). O `&` do `scanf` faz isso. O assunto 0046 mostra como.

Para uma função sem parâmetros, escreva `void linha(void)`. O `void` entre
parênteses diz "não aceito argumento nenhum", e `linha(5)` vira erro. Já
`void linha()`, com parênteses vazios, no C17 quer dizer "não vou conferir os
argumentos", e `linha(5)` compila sem aviso (BACKES, 2013, cap. 9). Use sempre
`(void)`.

> [!WARNING]
> A função que "deveria" mudar a variável e não muda. Em
> `void trocar(int a, int b)`, a troca acontece entre as cópias e nada muda no
> `main`. Para a função mexer numa variável sua, passe o **endereço** dela (o
> `&` do `scanf`, assunto 0046).

{{exemplo}}

A academia reajusta a mensalidade de R$ 120,00 em 10%. Há duas `mensalidade`
na memória: a do `main` e a cópia da função. Só a cópia vira 132.00:

{{ideia}}

```c
#include <stdio.h>

double reajustar(double mensalidade, double percentual);

int main(void) {
    double mensalidade = 120.00;

    printf("Antes: %.2f\n", mensalidade);
    reajustar(mensalidade, 10); // o resultado é jogado fora
    printf("Depois: %.2f\n", mensalidade); // continua 120.00

    mensalidade = reajustar(mensalidade, 10); // agora guarda o retorno
    printf("Guardando o retorno: %.2f\n", mensalidade);
    return 0;
}

// mensalidade aqui é uma CÓPIA: outra variável, com o mesmo nome
double reajustar(double mensalidade, double percentual) {
    mensalidade = mensalidade * (1 + percentual / 100);
    printf("Dentro: %.2f\n", mensalidade);
    return mensalidade;
}
// Saída:
// Antes: 120.00
// Dentro: 132.00
// Depois: 120.00
// Dentro: 132.00
// Guardando o retorno: 132.00
```

O valor vai por cópia e só volta pelo `return`. O `main` só fica sabendo do
resultado se guardar o retorno:

{{fluxograma}}

{{confira}}

1. Quanto `x` vale no `main` depois da chamada?

```c
void zerar(int n) { n = 0; }
/* no main: */ int x = 7; zerar(x);
```

<details><summary>Resposta</summary>

Continua 7. A função recebeu uma cópia, e zerou só o parâmetro `n`.

</details>

2. Com `int dobro(int n) { return n * 2; }`, quanto vale `dobro(2.9)`?

<details><summary>Resposta</summary>

Vale 4. O `2.9` vira `2` na cópia para o parâmetro `int`, e 2 × 2 dá 4.

</details>

3. Dada `void sair(void)`, a chamada `sair(3)` compila?

<details><summary>Resposta</summary>

Não compila. O `(void)` diz que a função não aceita argumento nenhum.

</details>
