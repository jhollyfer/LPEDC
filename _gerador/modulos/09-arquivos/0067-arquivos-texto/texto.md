## 0067 · Arquivos texto

Todo programa que você escreveu até aqui esquece tudo ao terminar. As variáveis moram na RAM, a
memória de trabalho do computador, e **somem quando o programa acaba**. Se o programa calcula as
despesas do mês, na próxima execução ele começa do zero. Para manter os dados de uma execução
para a outra, o programa precisa guardá-los no disco. O disco mantém o conteúdo mesmo com a
máquina desligada.

É a diferença entre guardar as despesas de cabeça e anotar num caderno. O caderno do programa é
o **arquivo**: uma sequência de bytes guardada no disco, com um nome, que continua lá depois que
o programa termina (BACKES, 2013, cap. 12). Num **arquivo texto**, esses bytes são caracteres
que você lê num editor comum. O número 152.40 não fica guardado como um `double` de 8 bytes. Ele
fica como os seis caracteres `'1' '5' '2' '.' '4' '0'` (BACKES, 2013, cap. 12). A outra opção, o
arquivo binário, está no assunto 0068.

Trabalhar com arquivo sempre tem três passos: **abrir**, **ler ou escrever** e **fechar**. Todas
as funções vêm do `<stdio.h>`, o mesmo cabeçalho do `printf` (KERNIGHAN; RITCHIE, 1989, cap. 7).

Para abrir, use `fopen(caminho, modo)`. O caminho é o nome do arquivo, como `"despesas.txt"` ou
`"/tmp/despesas.txt"`. O modo diz o que você quer fazer: `"r"` para ler, `"w"` para escrever do
zero, `"a"` para acrescentar no fim. O `fopen` devolve um `FILE *`, um ponteiro para uma struct
que a biblioteca usa para controlar o arquivo. Você nunca mexe nos campos dela, só passa o
ponteiro para as outras funções. Se o arquivo não abrir, o `fopen` devolve `NULL`. Isso acontece
quando a pasta não existe, falta permissão ou o disco encheu. Por isso todo `fopen` vem seguido
de um `if`. O `perror("Erro ao abrir")` escreve o motivo, como `No such file or directory`
(CELES; RANGEL, 2002). A tabela mostra o que cada modo faz quando o arquivo existe e quando não
existe:

| modo | o que faz | se o arquivo não existe | se já existe |
| --- | --- | --- | --- |
| `"r"` | só leitura | `fopen` devolve `NULL` | lê do começo |
| `"w"` | só escrita | cria vazio | **apaga tudo** e começa vazio |
| `"a"` | escrita no fim (*append*) | cria vazio | mantém e escreve depois do fim |
| `"r+"` `"w+"` `"a+"` | leitura e escrita | como `r`, `w` e `a` | como `r`, `w` e `a` |

Para escrever, você já conhece quase tudo. `fprintf(arq, "Luz %.2f\n",
98.75)` é o `printf` com o arquivo como primeiro argumento, e usa os mesmos formatos do assunto
0005. `fputs(texto, arq)` grava uma string inteira, sem acrescentar `\n`. `fputc(c, arq)` grava
um caractere (BACKES, 2013, cap. 12).

Para ler, há três funções, e cada uma devolve um valor que diz se a leitura deu certo (CELES;
RANGEL, 2002). `fgets(linha, tamanho, arq)` traz uma linha inteira, com o `\n` no fim, e devolve
`NULL` quando o arquivo acaba. É o mesmo `fgets` do assunto 0042, agora lendo do arquivo.
`fscanf(arq, "%s %lf", nome, &valor)` lê campos com formato, como o `scanf`, e devolve quantos
campos conseguiu ler. `fgetc(arq)` lê um caractere e devolve um `int`. Esse `int` vale a
constante `EOF` (*end of file*, fim de arquivo) quando não há mais nada para ler.

Por fim, `fclose(arq)` fecha o arquivo. Ele é necessário por causa do **buffer**, quer dizer,
uma área na RAM em que a biblioteca junta os bytes antes de gravar. O disco é lento, então o
`fprintf` não grava no disco a cada chamada: ele copia os bytes para o buffer. Os bytes só vão
para o disco em três momentos: quando o buffer enche, no `fflush(arq)` ou no `fclose`. Se o
programa quebrar antes do `fclose`, o que estava no buffer se perde (BACKES, 2013, cap. 12). A
regra é a mesma do `malloc`: tudo o que você abre, você fecha.

Você já usou três arquivos sem abrir nenhum. `stdin` (o teclado), `stdout` (a tela) e `stderr`
(a saída de erros) são `FILE *` que o programa já recebe abertos. `printf("oi")` é o mesmo que
`fprintf(stdout, "oi")`, e `fgets(linha, 100, stdin)` lê do teclado (FEOFILOFF, 2009, ap. H).

> [!WARNING]
> Não use `while (!feof(arq))`: o `feof` só fica verdadeiro **depois** que uma
> leitura falhou, e a última linha é processada duas vezes. Teste o retorno da
> leitura (`fgets(...) != NULL`, `fscanf(...) == 2`). Com `fgetc`, guarde em
> `int`, não em `char`: num `char`, o `EOF` (-1) se confunde com um byte real.

{{exemplo}}

O programa grava as três despesas do mês (mercado, luz, internet) em `/tmp/despesas.txt`. Depois
abre o arquivo de novo para leitura, e o `fgets` traz as linhas, uma por vez:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    const char *caminho = "/tmp/despesas.txt";

    FILE *arq = fopen(caminho, "w");          // "w": cria (ou apaga) o arquivo
    if (arq == NULL) {
        perror("Erro ao criar o arquivo");
        return 1;
    }
    fprintf(arq, "Mercado %.2f\n", 152.40);   // printf, mas no arquivo
    fprintf(arq, "Luz %.2f\n", 98.75);
    fprintf(arq, "Internet %.2f\n", 99.90);
    fclose(arq);                              // descarrega o buffer no disco

    arq = fopen(caminho, "r");                // agora para ler
    if (arq == NULL) {
        perror("Erro ao abrir o arquivo");
        return 1;
    }
    char linha[100];
    int n = 0;
    while (fgets(linha, sizeof linha, arq) != NULL) { // NULL = acabou
        n++;
        printf("%d: %s", n, linha);           // a linha já traz o '\n'
    }
    fclose(arq);

    printf("%d linhas em %s\n", n, caminho);
    return 0;
}
// Saída:
// 1: Mercado 152.40
// 2: Luz 98.75
// 3: Internet 99.90
// 3 linhas em /tmp/despesas.txt
```

A leitura é um laço que testa o retorno do `fgets`. O programa sabe que o arquivo acabou quando
uma leitura falha:

{{fluxograma}}

{{confira}}

1. `notas.txt` tem 10 linhas e o programa faz `fopen("notas.txt", "w")` para acrescentar uma nota. O que acontece?

<details><summary>Resposta</summary>

O arquivo é apagado na abertura e fica vazio, então as 10 linhas se perdem. Para acrescentar no fim, use o modo `"a"`.

</details>

2. Um arquivo tem 3 linhas, todas terminadas em `\n`. Quantas vezes roda o corpo de `while (!feof(arq)) { fgets(linha, 100, arq); printf("%s", linha); }`?

<details><summary>Resposta</summary>

Roda 4 vezes. O `feof` só fica verdadeiro depois de uma leitura falhar, então na 4ª volta o `fgets` falha e o `printf` repete a última linha. Teste o retorno: `while (fgets(linha, 100, arq) != NULL)`.

</details>

3. Por que `char c = fgetc(arq);` é um erro quando o laço compara `c` com `EOF`?

<details><summary>Resposta</summary>

O `fgetc` devolve um `int`, e `EOF` vale -1. Num `char`, o valor se confunde com um byte real (ou nunca é igual a -1, se o `char` não tem sinal). Guarde o resultado num `int`.

</details>
