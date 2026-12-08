## 0161 · Juntando tudo

O síndico quer ler só os avisos do condomínio que falam da garagem. No
terminal, `grep garagem avisos.txt` resolve. O **grep** é o programa que
mostra as linhas de um arquivo que contêm um padrão (KERNIGHAN; RITCHIE,
1989). Neste assunto você monta um mini-grep com os quatro algoritmos do
módulo. Depois usa o próprio programa para medir qual deles trabalha menos. O
seu grep só aceita **padrões fixos**, quer dizer, palavras exatas, sem os
curingas do grep de verdade.

Para trocar de algoritmo sem reescrever o programa, os quatro precisam receber
os mesmos parâmetros e devolver a mesma coisa. Eles ficam num TAD, com a
interface em `padroes.h` e a implementação em `padroes.c`. Todos têm a mesma
**assinatura**, que é a lista de tipos dos parâmetros e do retorno:

```c
typedef int (*Busca)(const char *texto, int n, const char *padrao, int m,
                     int pos[], int max, long *comparacoes);

int pb_forca_bruta(...);   // os quatro com os mesmos parâmetros
int pb_kmp(...);
int pb_horspool(...);
int pb_rabin_karp(...);
```

Cada função devolve quantas ocorrências achou. As posições das primeiras `max`
ocorrências vão para o vetor `pos`. Se `pos` for `NULL`, a função só conta. O
último parâmetro é um contador. A função **soma** em `*comparacoes` as
comparações de letra que fez, em vez de zerar. Assim, quando você chama a
busca linha a linha, o contador junta o custo do arquivo inteiro.

O `typedef` da primeira linha cria o tipo `Busca`, um **ponteiro para função**
(assunto 0050). É uma variável que guarda o endereço de uma função e deixa
você chamar essa função depois (KERNIGHAN; RITCHIE, 1989). Qualquer um dos
quatro algoritmos cabe numa variável `Busca`, porque todos têm a assinatura
certa. O programa usa um vetor de structs `{nome, busca}`. Cada posição guarda
o nome de um algoritmo e o ponteiro para ele. Então, para trocar de algoritmo,
você só troca o índice: `algs[a].busca(...)`.

Para comparar os quatro, o programa conta **comparações de letra**. Essa
medida não depende da máquina: dá o mesmo resultado no seu computador e no de
qualquer outra pessoa. Mas ela não é tempo. O Rabin-Karp troca comparações de
letra por multiplicações e restos, que o contador não conta. O Horspool
consulta a tabela de saltos a cada alinhamento, e isso também fica de fora.

Para medir tempo de verdade, use `clock()`, de `<time.h>`. Ela devolve o tempo
de processador em tiques. A diferença entre duas chamadas, dividida por
`CLOCKS_PER_SEC`, dá o tempo em segundos. Meça trechos grandes, de milhões de
letras, porque uma busca curta termina antes de o relógio mudar. Tome cuidado
também com a otimização: com `-O2`, o `gcc` pode apagar uma busca cujo
resultado ninguém usa. Por isso o A321 imprime o total achado.

Nenhum dos quatro é o melhor em todos os casos. A tabela resume quando cada
um compensa. O **preparo** é o que o algoritmo calcula antes de ler o texto. A
**memória extra** é o que ele guarda além do texto e do padrão:

| | preparo | memória extra | pior caso | caso comum | ponto forte |
| --- | --- | --- | --- | --- | --- |
| força bruta | nenhum | nenhuma | O(n·m) | perto de `n` | simples; ótima para padrão curto |
| KMP | tabela π, O(m) | `m` inteiros | O(n + m) | entre `n` e `2n` | garantia; lê o texto uma vez, sem voltar |
| Horspool | saltos, O(256 + m) | 256 inteiros | O(n·m) | perto de `n / m` | pula letras; melhora com padrão longo |
| Rabin-Karp | hash do padrão, O(m) | nenhuma | O(n·m) | O(n + m) | vários padrões de uma vez; texto como números |

Olhe a coluna do caso comum. Num texto do dia a dia, a força bruta falha na
primeira letra de quase todo alinhamento. O KMP faz comparações a mais quando
recua, e por isso pode fazer até mais comparações que ela. A vantagem do KMP
só aparece quando o texto repete muitos pedaços do começo do padrão. O
Horspool, que pula letras, costuma ser o mais rápido em texto comum.

> [!WARNING]
> Os algoritmos trabalham com **bytes**, não com letras. Em UTF-8,
> "Reunião" tem 7 letras e 8 bytes, as posições que o grep mostra são de
> byte, e "garagem" não acha "GARAGEM", porque maiúscula e minúscula são
> bytes diferentes (E963 e E951).

{{exemplo}}

O síndico quer os avisos do condomínio que falam da garagem. São 8 avisos, e o
grep mostra as linhas 3, 5 e 8 (a 3 tem duas ocorrências). Os quatro algoritmos
dão o mesmo resultado, mas cada um faz uma quantidade diferente de trabalho:

{{ideia}}

O programa:

```c
#include <stdio.h>
#include <string.h>
#include "padroes.h"

typedef struct {
    const char *nome;
    Busca busca;          // ponteiro para a função (assunto 0050)
} Algoritmo;

int main(void) {
    const char *avisos[] = {
        "Aviso: a piscina fecha na segunda para limpeza",
        "Reunião de condomínio sexta às 19h no salão",
        "A garagem do bloco B será pintada; tire o carro da garagem até quinta",
        "Achados e perdidos: uma chave de carro na portaria",
        "Proibido lavar carro na garagem",
        "Mudanças só de segunda a sábado, das 8h às 18h",
        "Festa junina no salão: traga um prato",
        "Interfone da garagem com defeito",
    };
    int linhas = sizeof avisos / sizeof avisos[0];
    Algoritmo algs[] = {
        {"força bruta", pb_forca_bruta},
        {"KMP", pb_kmp},
        {"Horspool", pb_horspool},
        {"Rabin-Karp", pb_rabin_karp},
    };
    const char *padrao = "garagem";
    int m = (int) strlen(padrao);

    // 1. o grep: as linhas que têm o padrão (aqui, pelo KMP)
    printf("grep \"%s\":\n", padrao);
    for (int l = 0; l < linhas; l++) {
        long comp = 0;
        int k = pb_kmp(avisos[l], (int) strlen(avisos[l]), padrao, m, NULL, 0, &comp);
        if (k > 0) {
            printf("%d: %s\n", l + 1, avisos[l]);
        }
    }

    // 2. o cronômetro que não depende da máquina: comparações de letra
    printf("\nas mesmas 8 linhas com cada algoritmo:\n");
    for (int a = 0; a < 4; a++) {
        long comp = 0;
        int total = 0;
        for (int l = 0; l < linhas; l++) {
            total += algs[a].busca(avisos[l], (int) strlen(avisos[l]), padrao, m,
                                   NULL, 0, &comp);
        }
        printf("  %d ocorrências, %3ld comparações: %s\n", total, comp, algs[a].nome);
    }
    return 0;
}
// Saída:
// grep "garagem":
// 3: A garagem do bloco B será pintada; tire o carro da garagem até quinta
// 5: Proibido lavar carro na garagem
// 8: Interfone da garagem com defeito
//
// as mesmas 8 linhas com cada algoritmo:
//   4 ocorrências, 348 comparações: força bruta
//   4 ocorrências, 368 comparações: KMP
//   4 ocorrências,  83 comparações: Horspool
//   4 ocorrências,  28 comparações: Rabin-Karp
```

O grep é um laço que passa pelas linhas e chama a busca em cada uma:

{{fluxograma}}

O KMP fez **mais** comparações que a força bruta, porque em texto comum ela
falha na primeira letra. O número do Rabin-Karp só conta a conferência letra a
letra. As contas de hash das 317 janelas não entram.

{{confira}}

1. Você tem 500 palavras de 6 letras para procurar no mesmo texto de uma vez. Qual dos quatro algoritmos combina melhor com isso?

<details><summary>Resposta</summary>

O Rabin-Karp. Ele trata cada janela como um número e compara o hash dela com os 500 hashes dos padrões, que têm o mesmo tamanho. Isso custa quase o mesmo que procurar um padrão só.

</details>

2. Por que o contador de comparações de letra não serve para dizer qual algoritmo é mais rápido em segundos?

<details><summary>Resposta</summary>

Porque ele só conta comparações de letra. As multiplicações e restos do Rabin-Karp e as consultas à tabela do Horspool ficam de fora. Para o tempo, meça com `clock()` em textos grandes.

</details>

3. Escreva a chamada que conta quantas vezes `"ana"` aparece em `"banana"` usando o KMP por um ponteiro `Busca`, sem guardar posições.

<details><summary>Resposta</summary>

`long c = 0; Busca b = pb_kmp; int total = b("banana", 6, "ana", 3, NULL, 0, &c);`. Com `pos` igual a `NULL` a função só conta, e `total` vale 2 (posições 1 e 3).

</details>
