## 0030 · Escopo e tempo de vida

Com funções, o programa passa a ter muitas variáveis espalhadas. Você precisa
saber duas coisas sobre cada uma. A primeira: se uma variável do `main` pode
ser usada dentro de outra função. A segunda: se o valor de uma variável da
função continua guardado de uma chamada para a seguinte. As duas respostas
dependem de onde e de como a variável foi declarada.

No banco, o painel chama a senha 101, depois a 102, depois a 103: ele
**lembra** onde parou. O atendente faz o contrário. Ele começa a conversa do
zero a cada cliente e não guarda nada do anterior. Um programa precisa das duas
coisas, e o C tem uma ferramenta para cada. Para saber qual usar, separe duas
características que toda variável tem (DEITEL; DEITEL, 2011, cap. 5). O
**escopo** diz **onde** no código o nome da variável pode ser usado. O
**tempo de vida**, também chamado de duração, diz **quando** a variável existe
na memória.

A variável **local** é declarada dentro de um bloco `{ }` e só pode ser usada
nele (BACKES, 2013, cap. 9). Os parâmetros são locais da função, e o `i` de
`for (int i = 0; ...)` é local do laço. O tempo de vida acompanha o escopo: a
local nasce quando o programa entra no bloco e morre quando sai. Por isso ela
também se chama **automática**. É o atendente: a cada chamada, a local começa
de novo. Se você não der um valor inicial, ela começa com **lixo**. Isso
acontece porque a memória que ela ocupa ainda guarda o que sobrou de antes.

A variável **global** é declarada fora de qualquer função. O escopo dela vai
do ponto da declaração até o fim do arquivo, e ela vive enquanto o programa
roda (BACKES, 2013, cap. 9). Parece prático, porque todas as funções enxergam
a global. O problema aparece quando algo dá errado. Se o valor está estranho,
qualquer função pode ter mexido nele. Você precisa ler o programa inteiro para
achar qual foi. Prefira passar dados por parâmetro e devolver pelo `return`.

O painel do banco pede uma terceira combinação: uma variável que só a função
enxerga, mas que lembra o valor entre as chamadas. É a **`static` local**,
declarada dentro do bloco com a palavra `static`. Ela tem o escopo de uma
local e o tempo de vida de uma global (KERNIGHAN; RITCHIE, 1989, cap. 4). A
linha `static int senha = 100;` roda **uma vez**, antes de o programa
começar. Nas chamadas seguintes, a variável continua com o valor que tinha
quando a função terminou da última vez.

Globais e `static` têm outra diferença em relação às locais: sem valor
inicial, começam em **0**. Elas ficam numa região fixa da memória, separada da
região das locais. Essa região é preparada quando o programa é carregado. As
locais ficam na **pilha**, que é o assunto 0031.

Dois escopos podem ter o mesmo nome. Se um bloco interno declara um nome que
já existe fora, o de dentro **esconde** o de fora até o bloco acabar (DEITEL;
DEITEL, 2011, cap. 5). Vale sempre a declaração mais próxima. O de fora não
mudou. Ele só fica fora de alcance naquele trecho.

A palavra `static` tem um segundo uso: numa global, fora de qualquer função.
Ali ela não muda o tempo de vida, que já é o programa todo. Ela limita o
escopo ao arquivo `.c` em que a global está (KERNIGHAN; RITCHIE, 1989, cap. 4).
O assunto 0034 usa isso para esconder dados de um módulo.

A tabela resume os três tipos de variável:

| Tipo | Onde declara | Escopo | Tempo de vida |
| --- | --- | --- | --- |
| **local** (automática) | dentro de `{ }` | só aquele bloco | nasce ao entrar no bloco, morre ao sair |
| **global** | fora de qualquer função | do ponto da declaração até o fim do arquivo | o programa todo |
| **`static` local** | dentro de `{ }`, com `static` | só aquele bloco | o programa todo |

> [!WARNING]
> `static int senha = 100;` não volta a valer 100 a cada chamada: a
> inicialização acontece uma vez. O contrário também engana: uma local **sem**
> inicialização começa com lixo, não com 0. E esconder nomes compila sem aviso
> com `-Wall`: só o `-Wshadow` reclama.

{{exemplo}}

O painel do banco lembra a última senha. O atendente zera a conversa a cada
cliente. A função `chamar` usa a global `atendidos`, a `static` `senha` e a
local `vezes`. Depois de três chamadas:

{{ideia}}

```c
#include <stdio.h>

int atendidos = 0; // global: vive o programa todo, todo mundo enxerga

int chamar(void) {
    static int senha = 100; // static: inicializada uma vez só, guarda o valor
    int vezes = 0;          // local: nasce de novo a cada chamada

    senha++;
    vezes++;
    atendidos++;
    printf("Senha %d | vezes: %d | atendidos: %d\n", senha, vezes, atendidos);
    return senha;
}

int main(void) {
    chamar();
    chamar();
    int ultima = chamar();
    printf("Última senha chamada: %d\n", ultima);
    return 0;
}
// Saída:
// Senha 101 | vezes: 1 | atendidos: 1
// Senha 102 | vezes: 1 | atendidos: 2
// Senha 103 | vezes: 1 | atendidos: 3
// Última senha chamada: 103
```

A local nasce de novo com 0 a cada chamada. A `static` já está lá com o valor
anterior:

{{fluxograma}}

{{confira}}

1. Quanto vale `n` devolvido na terceira chamada de `contar()`?

```c
int contar(void) {
    static int n = 0;
    n++;
    return n;
}
```

<details><summary>Resposta</summary>

Vale 3. O `static int n = 0;` roda uma vez, e `n` guarda o valor entre as chamadas: 1, 2, 3.

</details>

2. Num programa há `int total;` fora de qualquer função e `int soma;` dentro de `main`, nenhuma com valor inicial. Com que valor cada uma começa?

<details><summary>Resposta</summary>

`total` começa em 0, porque a global fica numa região zerada. `soma` começa com lixo, porque a local ocupa memória usada antes.

</details>

3. Que valor aparece?

```c
int x = 5;
{
    int x = 9;
}
printf("%d\n", x);
```

<details><summary>Resposta</summary>

Aparece 5. O `x` de dentro esconde o de fora só até o bloco acabar, e não muda o de fora.

</details>
