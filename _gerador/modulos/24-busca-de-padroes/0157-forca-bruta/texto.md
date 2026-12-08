## 0157 · Força bruta

Você aperta Ctrl+F no PDF do contrato de aluguel e digita "multa". Em menos de
um segundo o programa marca cada lugar em que a palavra aparece. Por trás disso
há um problema clássico. Você tem um **texto** de `n` letras e um **padrão**
de `m` letras, com `m <= n`, e quer saber em que posições o padrão aparece. É
o mesmo problema que o `grep` resolve num arquivo. Um antivírus também resolve
esse problema quando procura a assinatura de um vírus dentro de um programa
(CORMEN et al., 2024, cap. 32). O módulo tem quatro algoritmos para ele, e a
força bruta é o mais direto.

Imagine uma régua de papel com o padrão escrito nela, deitada sobre o texto.
Você encosta a régua no começo do texto e confere letra por letra. Depois
desliza a régua uma posição para a direita e confere de novo. Cada posição da
régua é um **alinhamento**, quer dizer, o padrão encostado no texto a partir
da posição `i`. Se as `m` letras do padrão são iguais a `texto[i..i+m-1]`, há
uma **ocorrência** em `i`. Em "banana", o padrão "ana" tem ocorrência em 1,
porque `texto[1..3]` é "ana".

A **força bruta**, também chamada de busca ingênua, faz o que a régua faz. Ela
testa todos os alinhamentos, de `i = 0` até `i = n - m`. Em cada um, compara
da esquerda para a direita e desiste na primeira letra diferente (FEOFILOFF,
2009, cap. 13). O último alinhamento é `n - m` porque, depois dele, o padrão
não cabe mais no que sobra do texto. Com `n = 6` e `m = 3`, os alinhamentos
são 0, 1, 2 e 3. São quatro ao todo, ou `n - m + 1`.

```c
for (int i = 0; i <= n - m; i++) {
    int j = 0;
    while (j < m && texto[i + j] == padrao[j]) j++;
    if (j == m) printf("ocorrência em %d\n", i);
}
```

A régua sempre anda uma posição por vez. Por isso a força bruta também acha as
ocorrências que se **sobrepõem**, quer dizer, que têm letras em comum. Em
"banana", "ana" aparece em 1 e em 3, e as duas ocorrências usam o mesmo "a" da
posição 3. Um algoritmo que pulasse o padrão inteiro depois de achar a
primeira perderia a segunda.

O custo é medido em **comparações de letra**. Num texto comum, quase todo
alinhamento falha na primeira ou na segunda letra, então o total fica perto de
`n`. O **pior caso** acontece quando quase todo alinhamento acerta o padrão
inteiro e só falha na última letra. Por exemplo, procurar `"00001"` num código
de vinte zeros compara cinco letras em cada um dos 16 alinhamentos. No geral,
o máximo é `(n - m + 1) · m` comparações, o que dá **O(n·m)**. A memória extra
é O(1), porque a busca só usa os índices `i` e `j` (ZIVIANI, 2010, cap. 8). O
A314 mede esse pior caso.

A biblioteca padrão já tem uma busca pronta. `strstr(texto, padrao)`, de
`string.h`, devolve um ponteiro para a primeira ocorrência, ou `NULL` se o
padrão não aparece (DEITEL; DEITEL, 2011, cap. 8). Para ter a posição, faça a
diferença de ponteiros, `p - texto`. Para achar a próxima ocorrência, chame de
novo a partir de `p + 1`. Se você chamar a partir de `p + m`, perde as
ocorrências sobrepostas (o A313 compara os dois). Quando o texto é um literal,
não escreva pelo ponteiro que o `strstr` devolve: isso é comportamento
indefinido (assunto 0048).

A força bruta desperdiça trabalho. Depois de acertar `k` letras e falhar, ela
esquece tudo o que leu e recomeça uma posição adiante. Os próximos assuntos
reduzem esse desperdício, cada um de um jeito. O KMP aproveita o que já leu. O
Horspool pula posições. O Rabin-Karp troca a comparação de letras por uma
conta.

> [!WARNING]
> O laço vai até `i <= n - m`, **inclusive**: com `<`, a última ocorrência
> some. Guarde `n` e `m` em `int`: `strlen` devolve `size_t`, sem sinal, e com
> padrão maior que o texto `n - m` **dá a volta**, vira um número enorme e o
> laço lê além do `'\0'`.

{{exemplo}}

Procure "ana" em "banana bacana". São 11 alinhamentos, com ocorrências no 1, no
3 e no 10. O 0 falha no "b" e o 5 falha no espaço:

{{ideia}}

Em C, com um contador das comparações de letra:

```c
#include <stdio.h>
#include <string.h>

// mostra cada posição onde o padrão aparece; devolve quantas vezes apareceu
int forca_bruta(const char *texto, const char *padrao, int *comparacoes) {
    int n = (int) strlen(texto);
    int m = (int) strlen(padrao);
    int achados = 0;
    *comparacoes = 0;
    for (int i = 0; i <= n - m; i++) {    // cada alinhamento possível
        int j = 0;
        while (j < m) {
            (*comparacoes)++;
            if (texto[i + j] != padrao[j]) {
                break;                    // errou uma letra: desiste daqui
            }
            j++;
        }
        if (j == m) {                     // as m letras bateram
            printf("  achou na posição %d\n", i);
            achados++;
        }
    }
    return achados;
}

int main(void) {
    const char *placa = "banana bacana";
    int comparacoes;

    printf("Procurando \"ana\" em \"%s\":\n", placa);
    int total = forca_bruta(placa, "ana", &comparacoes);
    printf("%d ocorrências, %d comparações\n", total, comparacoes);
    return 0;
}
// Saída:
// Procurando "ana" em "banana bacana":
//   achou na posição 1
//   achou na posição 3
//   achou na posição 10
// 3 ocorrências, 19 comparações
```

### Passo a passo

A tabela mostra as 19 comparações, alinhamento por alinhamento (`n = 13`,
`m = 3`):

| i | trecho do texto | comparações | resultado |
| --- | --- | --- | --- |
| 0 | `ban` | 1 (`b` ≠ `a`) | falha |
| 1 | `ana` | 3 | **ocorrência** |
| 2 | `nan` | 1 | falha |
| 3 | `ana` | 3 | **ocorrência** |
| 4 | `na␣` | 1 | falha |
| 5 | `a␣b` | 2 (o espaço ≠ `n`) | falha |
| 6, 7 | `␣ba`, `bac` | 1 cada | falha |
| 8 | `aca` | 2 (`c` ≠ `n`) | falha |
| 9 | `can` | 1 | falha |
| 10 | `ana` | 3 | **ocorrência** |

O máximo seria `11 · 3 = 33`. Deu 19 porque quase todo alinhamento falha cedo.

O laço de fora avança o alinhamento `i`, e o de dentro avança a letra `j`. O
`i` sempre avança 1, tenha achado ou não:

{{fluxograma}}

{{confira}}

1. Procure `"aa"` em `"aaaa"` com a força bruta. Quantas ocorrências e quantas comparações de letra?

<details><summary>Resposta</summary>

Três ocorrências, nas posições 0, 1 e 2, com 6 comparações. Com `n = 4` e `m = 2` há 3 alinhamentos, e em todos as duas letras batem. As ocorrências se sobrepõem, e a força bruta acha todas.

</details>

2. Com `n = 10` e `m = 4`, quantos alinhamentos existem e qual o máximo de comparações?

<details><summary>Resposta</summary>

São 7 alinhamentos (`n - m + 1`) e no máximo 28 comparações (`7 · 4`). O último alinhamento é `i = 6`, porque dali o padrão ainda cabe até a posição 9.

</details>

3. Dado `char *texto = "abcabc";` e `char *p = strstr(texto, "bc");`, o que vale `strstr(p + 1, "bc") - texto`?

<details><summary>Resposta</summary>

Vale 4. O `p` aponta para a posição 1. Buscando a partir de `p + 1`, o `strstr` acha o "bc" que começa na posição 4 e devolve esse ponteiro, e a diferença com `texto` é a posição.

</details>
