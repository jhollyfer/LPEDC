## 0159 · Horspool

Na feira, você procura a banca que vende "MANGA" lendo as placas. A força
bruta e o KMP leem todas as letras do texto, uma por uma. Dá para ler
**menos** do que isso, se você olhar primeiro para o lugar certo.

A ideia é comparar o padrão **da direita para a esquerda**. Encoste o padrão
no texto e olhe primeiro a letra do texto que está sob a **última** posição do
padrão. Se essa letra nem existe no padrão, nenhum alinhamento que passe por
ela pode dar certo. Então o padrão pode pular `m` posições de uma vez
(FEOFILOFF, 2009, cap. 13). Procurando "MANGA" (`m = 5`), se sob a última
posição aparece um `E`, você avança cinco posições sem olhar as outras quatro
letras.

Se a letra existe no padrão, ela pode fazer parte de uma ocorrência, e o salto
tem de ser menor. O **algoritmo de Horspool** move o padrão até que a
ocorrência **mais à direita** dessa letra no padrão fique exatamente sob ela
(HORSPOOL, 1980). Ele é uma versão simplificada do **Boyer-Moore**, que também
compara da direita para a esquerda.

Os saltos dependem só do padrão. Por isso ficam numa **tabela de saltos**,
calculada antes da busca. Uma letra em C é um byte, então a tabela tem uma
posição para cada um dos 256 valores possíveis. Ela é montada em dois passos
(ZIVIANI, 2010, cap. 8). Primeiro, toda letra recebe `m`, que é o salto de
quem não está no padrão. Depois, para cada `j` de 0 até `m - 2`,
`salto[padrao[j]] = m - 1 - j`, que é a distância da posição `j` até a última
posição. Como `j` cresce, uma letra repetida fica com o valor da ocorrência
mais à direita. Esse é o menor salto, e o mais seguro, porque um salto maior
poderia passar por cima de uma ocorrência.

Para "MANGA", o `M` está na posição 0 e salta `5 - 1 - 0 = 4`. O primeiro `A`
dá 3, o `N` dá 2 e o `G` dá 1. O último `A`, na posição 4, fica de fora: o
salto dele seria 0, e a busca não sairia do lugar. Assim, a tabela fica
M = 4, A = 3, N = 2, G = 1, e 5 para todas as outras letras.

A busca é curta. Em cada alinhamento `i`, compare de `j = m - 1` para trás
enquanto as letras forem iguais. Achando ou não, o próximo alinhamento é
`i + salto[texto[i + m - 1]]`. Quem decide o salto é sempre a letra do texto
sob a última posição do padrão.

```c
while (i <= n - m) {
    int j = m - 1;
    while (j >= 0 && texto[i + j] == padrao[j]) j--;
    if (j < 0) printf("ocorrência em %d\n", i);
    i += salto[(unsigned char) texto[i + m - 1]];
}
```

O ganho aparece quando o alfabeto é grande, como o das letras e sinais de um
texto comum. Nesse caso, a maioria das letras do texto não está no padrão.
Então o salto fica perto de `m`, e a busca olha mais ou menos `n / m` letras.
Disso sai uma propriedade: quanto **maior** o padrão, **mais rápida** a busca
(ZIVIANI, 2010, cap. 8). O A317 mede isso. Mas o pior caso continua O(n·m).
Procurar "baaa" num texto só de `a` compara quatro letras e salta só uma
posição por alinhamento (E952).

O Boyer-Moore completo tem uma segunda tabela, a do **bom sufixo**. Ela
aproveita as letras que já casaram e garante busca linear. O Horspool não tem
essa garantia. Em troca, o código dele tem poucas linhas, e em texto do dia a
dia ele é tão rápido quanto o Boyer-Moore.

> [!WARNING]
> O índice da tabela tem que ser `unsigned char`. Em UTF-8, o `ã` começa com
> o byte 0xC3, que num `char` com sinal vale **-61**, e `salto[-61]` escreve
> fora do vetor sem erro de compilação. Converta: `salto[(unsigned char) c]`.
> E não ponha a última letra do padrão na tabela.

{{exemplo}}

Procure "MANGA" (`m = 5`) na placa "A BANCA VENDE MANGA" (19 letras). Os saltos
são M = 4, A = 3, N = 2, G = 1 e 5 para as outras letras. O padrão salta 2, 3,
5 e 4, até casar no alinhamento 14:

{{ideia}}

Em C:

```c
#include <stdio.h>
#include <string.h>

#define ALFABETO 256

// salto[c]: quanto andar quando a letra c está sob a última casa do padrão
void monta_saltos(const char *p, int m, int salto[]) {
    for (int c = 0; c < ALFABETO; c++) {
        salto[c] = m;                     // letra fora do padrão: pula tudo
    }
    for (int j = 0; j < m - 1; j++) {     // a última letra fica de fora
        salto[(unsigned char) p[j]] = m - 1 - j;
    }
}

int horspool(const char *texto, const char *padrao) {
    int n = (int) strlen(texto);
    int m = (int) strlen(padrao);
    int salto[ALFABETO];
    int achados = 0, alinhamentos = 0;
    monta_saltos(padrao, m, salto);

    int i = 0;
    while (i <= n - m) {
        alinhamentos++;
        int j = m - 1;                    // compara da direita para a esquerda
        while (j >= 0 && texto[i + j] == padrao[j]) {
            j--;
        }
        unsigned char ultima = (unsigned char) texto[i + m - 1];
        if (j < 0) {
            printf("i = %2d: achou!\n", i);
            achados++;
        } else {
            printf("i = %2d: falhou; sob a última casa está '%c', salta %d\n",
                   i, ultima, salto[ultima]);
        }
        i += salto[ultima];
    }
    printf("%d alinhamentos (a força bruta faria %d)\n", alinhamentos, n - m + 1);
    return achados;
}

int main(void) {
    const char *placa = "A BANCA VENDE MANGA";
    int salto[ALFABETO];
    monta_saltos("MANGA", 5, salto);
    printf("saltos: M=%d A=%d N=%d G=%d outras=%d\n",
           salto['M'], salto['A'], salto['N'], salto['G'], salto['Z']);
    horspool(placa, "MANGA");
    return 0;
}
// Saída:
// saltos: M=4 A=3 N=2 G=1 outras=5
// i =  0: falhou; sob a última casa está 'N', salta 2
// i =  2: falhou; sob a última casa está 'A', salta 3
// i =  5: falhou; sob a última casa está 'E', salta 5
// i = 10: falhou; sob a última casa está 'M', salta 4
// i = 14: achou!
// 5 alinhamentos (a força bruta faria 15)
```

### Passo a passo

A tabela mostra os cinco alinhamentos. A última letra de `texto[i..i+4]`
decide o salto:

| i | janela | comparações (da direita) | última letra | salto |
| --- | --- | --- | --- | --- |
| 0 | `A BAN` | 1 (`N` ≠ `A`) | `N` | 2 |
| 2 | `BANCA` | 2 (`A` = `A`, `C` ≠ `G`) | `A` | 3 |
| 5 | `CA VE` | 1 | `E` | 5 |
| 10 | `NDE M` | 1 | `M` | 4 |
| 14 | `MANGA` | 5: **achou** | `A` | 3 (passa do fim) |

Foram 10 comparações, e a força bruta faz 19. No fluxograma, o quanto o `i`
avança vem da tabela, pela última letra da janela:

{{fluxograma}}

{{confira}}

1. Monte a tabela de saltos do Horspool para `"ABACA"`. Quanto salta o `A`, o `B`, o `C` e o `Z`?

<details><summary>Resposta</summary>

`A` salta 2, `B` salta 3, `C` salta 1 e `Z` salta 5. Com `m = 5`, o salto é `m - 1 - j` da ocorrência mais à direita, sem contar a última letra. O `A` vale 2 porque a posição 2 sobrescreve a posição 0, e o último `A` fica de fora.

</details>

2. Procure `"ABC"` em `"XXABC"`. Em que alinhamentos o padrão é testado?

<details><summary>Resposta</summary>

Nos alinhamentos 0 e 2. No 0, a janela é `XXA`, o `A` falha contra o `C` e salta 2, porque `salto['A'] = 3 - 1 - 0 = 2`. No 2 a janela é `ABC` e a ocorrência é achada.

</details>

3. Num texto comum, o Horspool é mais rápido com padrão de 3 letras ou de 30? Por quê?

<details><summary>Resposta</summary>

Com 30 letras. A maioria das letras do texto não está no padrão e salta perto de `m`, então a busca olha mais ou menos `n / m` letras. Quanto maior o `m`, menos letras ela olha.

</details>
