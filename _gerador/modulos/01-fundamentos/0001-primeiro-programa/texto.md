## 0001 · O primeiro programa

O processador do computador só entende números. Cada instrução dele é uma
sequência em binário e faz uma coisa muito simples. Ninguém consegue escrever
um programa inteiro desse jeito. Por isso você escreve em C, que é um texto que
dá para ler. Depois o **compilador**, quer dizer, o programa tradutor, passa
esse texto para a língua da máquina. O curso inteiro parte daqui: um arquivo
`.c` que vira um executável (o arquivo que o computador roda) e mostra alguma
coisa na tela.

Pense numa receita de bolo. Ela tem um título, uma lista do que você precisa
ter à mão e os passos, que você segue de cima para baixo. Um programa em C
tem as mesmas partes. Ele é um conjunto de **funções**. Uma função é um bloco
de instruções com nome. O programa sempre começa a rodar pela função
**`main`** (KERNIGHAN; RITCHIE, 1988, cap. 1). O sistema operacional procura a
`main`, entra nela e executa as instruções na ordem em que aparecem.

```c
#include <stdio.h>

int main(void) {
    printf("Bom dia\n");
    return 0;
}
```

Cada **instrução** é um comando completo e termina com ponto e vírgula. As
**chaves** `{ }` juntam várias instruções num **bloco**, que funciona como
uma coisa só. Tudo o que está entre a `{` depois de `main(void)` e a `}` final
pertence à `main` (DEITEL; DEITEL, 2011, cap. 2). A linha `int main(void)` diz
duas coisas. O `void` diz que a função não recebe nada de fora. O `int` diz
que ela devolve um número inteiro para quem a chamou.

A primeira linha não é instrução. Tudo o que começa com `#` é uma ordem para
o **pré-processador**, que é a primeira etapa da tradução. Por isso essa linha
não leva `;`. O `#include <stdio.h>` manda colar ali o conteúdo do arquivo
`stdio.h`. Esse arquivo declara as funções de entrada e saída, e o `printf` é
uma delas (BACKES, 2013, cap. 1). Sem essa linha, o compilador não sabe que o
`printf` existe nem como chamá-lo.

O `printf("...\n")` mostra o texto entre aspas. O `\n` dentro das aspas é
um caractere especial que pula para a linha de baixo. O `return 0` encerra
a `main` e entrega o número 0 ao sistema. O 0 é o código combinado para
"terminou bem" (BACKES, 2013, cap. 1). Um valor diferente de zero avisa que
algo deu errado.

O arquivo também aceita texto que não é para a máquina. O **comentário** é
ignorado pelo compilador e serve só para quem lê. O `//` comenta até o fim
da linha. O par `/* ... */` comenta tudo o que fica entre eles, mesmo em
várias linhas (DEITEL; DEITEL, 2011, cap. 2). O C também diferencia maiúsculas
de minúsculas: `Main` e `Printf` são nomes que não existem.

| Linha | Para que serve |
| --- | --- |
| `#include <stdio.h>` | declara o `printf` |
| `int main(void) {` | começa a `main`; não recebe nada e devolve um `int` |
| `printf("...\n");` | mostra texto; `\n` pula a linha |
| `return 0;` | termina com sucesso |
| `}` | fecha o bloco |

Para o texto virar executável, o `gcc` passa por quatro etapas, uma depois
da outra (GNU, s.d.):

1. Primeiro, o **pré-processador** trata as linhas com `#` e cola o `stdio.h`
   no lugar do `#include`.
2. Depois, o **compilador** confere a gramática e os tipos e traduz o C para
   **assembly**, que são as instruções do processador escritas como texto.
3. Depois, o **montador** transforma o assembly em **código objeto** (`.o`).
   O `.o` já está em binário, mas incompleto: ele sabe que você chamou o
   `printf`, mas não sabe onde o `printf` está.
4. Por fim, o **ligador** (*linker*) junta o `.o` com a **biblioteca padrão**,
   que é onde fica o código do `printf`, e grava o executável.

Um comando só faz as quatro etapas: `gcc padaria.c -o padaria`. Depois,
`./padaria` roda o resultado.

Saber em que etapa o processo parou ajuda a consertar. Há três tipos de erro
(DEITEL; DEITEL, 2011, cap. 2). O **erro de compilação** aparece quando o
texto quebra a gramática do C, como faltar um `;` ou escrever `Int` no lugar
de `int`. O gcc mostra arquivo, linha e coluna e não gera executável. O **erro
de ligação** aparece quando a gramática está certa, mas a função não existe
em lugar nenhum. Com `prinft`, o ligador para com `undefined reference to
'prinft'`. O **erro de execução** é o pior: o programa compila, roda e mostra
um valor errado ou quebra no meio. O compilador não vê esse erro. Os
**avisos** (*warnings*) do gcc com `-Wall` e o AddressSanitizer pegam parte
deles.

> [!WARNING]
> O `printf` não pula linha sozinho: `printf("Pão"); printf("Quente");`
> mostra `PãoQuente`. Ponha o `\n` onde a linha acaba. Se faltar um `;`, o
> gcc reclama (`expected ';' before ...`) na linha **seguinte**, onde ele
> percebe a falta.

{{exemplo}}

Um aviso de três linhas para o painel de LED de uma padaria. O `padaria.c`
passa pelas quatro etapas até virar o executável:

{{ideia}}

```c
// Aviso do painel da padaria
#include <stdio.h>

int main(void) {
    printf("Padaria Pão Quente\n");
    printf("Pão francês saindo às 17h\n");
    printf("R$ 0,90 a unidade\n");
    return 0; // 0 = terminou bem
}
// Saída:
// Padaria Pão Quente
// Pão francês saindo às 17h
// R$ 0,90 a unidade
```

Cada etapa pode parar o processo. Aqui todas passam:

{{fluxograma}}

{{confira}}

1. Você esqueceu o `;` depois de um `printf` e rodou `gcc padaria.c -o padaria`. O arquivo `padaria` é criado? Em que etapa o problema aparece?

<details><summary>Resposta</summary>

Não é criado. O erro aparece na compilação (a segunda etapa, que traduz o C), e o `gcc` para ali com arquivo, linha e coluna. Sem compilação não há montagem nem ligação, então não sai executável.

</details>

2. O programa compila sem erro, mas mostra o troco errado. Que tipo de erro é esse, e quem pode achá-lo?

<details><summary>Resposta</summary>

É erro de lógica: o C está certo, a conta é que está errada. O compilador não tem como saber o que você queria calcular. Quem acha é você, comparando a saída com o resultado esperado.

</details>

3. Por que o `main` termina com `return 0;`?

<details><summary>Resposta</summary>

O valor devolvido pelo `main` vai para quem rodou o programa (o terminal). Zero quer dizer que tudo deu certo; outro número avisa que houve falha.

</details>
