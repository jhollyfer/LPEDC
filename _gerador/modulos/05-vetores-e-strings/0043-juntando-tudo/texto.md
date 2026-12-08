## 0043 · Juntando tudo

A escola do bairro abriu uma enquete para o mascote da festa junina: arara,
boto ou capivara. Os votos chegam um por linha, do jeito que cada pessoa
digitou: `boto`, `Arara`, `CAPIVARA`, `Tatu`. Você precisa contar os votos,
desenhar um gráfico de barras e anunciar o vencedor. Nenhuma peça é nova. O
trabalho é encaixar as peças do módulo.

Comece pela entrada. O `fgets` (assunto 0042) lê um voto por linha e
devolve `NULL` quando a entrada acaba. Isso vira um **laço com sentinela**
(assunto 0025): o laço continua enquanto o `fgets` não devolve `NULL`. Você
não precisa saber antes quantos votos vão chegar (LINUX MAN-PAGES
PROJECT, s.d.).

Cada linha lida precisa de uma limpeza antes da comparação. Esse passo se
chama **normalizar**. O `strcspn` tira o `'\n'` que o `fgets` guardou. O
`tolower` (assunto 0040) passa cada letra para minúscula. Assim "BOTO",
"Boto" e "boto" viram o mesmo texto. O `(unsigned char)` antes do `tolower`
protege contra votos com acento (DEITEL; DEITEL, 2011, cap. 8).

Os candidatos ficam numa **matriz de `char`** (assunto 0039), um nome por
linha: `char nomes[3][12]`. Ela ocupa 36 bytes contínuos. "arara" usa 6 bytes
da linha 0, e o resto da linha fica com zeros. `nomes[i]` começa em início +
i × 12. Por causa dessa conta, a função que recebe a matriz precisa do
`[TAM_NOME]` no parâmetro (BACKES, 2013, cap. 9). Nomes de tamanhos muito
diferentes desperdiçam espaço. No módulo 07, a memória dinâmica guarda cada
nome com o tamanho exato.

A contagem usa um **vetor de contadores** (assunto 0037), `int votos[3]`. As
posições dos dois vetores combinam: `votos[i]` conta os votos do candidato que
está em `nomes[i]`. Se a capivara é a linha 2 da matriz, os votos dela ficam
em `votos[2]` (DEITEL; DEITEL, 2011, cap. 6).

Agora ligue o voto à posição. A função `buscar` compara a linha com cada
nome usando `strcmp`. Ela devolve a posição em que achou ou -1, como no A076.
O -1 resolve o voto inválido sem `if` especial. "Tatu" não está na matriz,
então a busca devolve -1, e o `main` soma esse voto aos inválidos (BACKES,
2013, cap. 9).

As funções seguem o assunto 0038. `normalizar` recebe a linha e altera a
linha, porque recebeu o endereço do vetor. `buscar` só lê, e por isso o
parâmetro `voto` leva `const`. O `main` cuida do laço e do resultado, e cada
função faz uma coisa só.

Uma operação aparece no exercício de ordenar uma lista: trocar dois nomes de
lugar. String não se atribui com `=`, então a troca usa três `strcpy` e uma
variável auxiliar:

1. Copie o primeiro para a auxiliar.
2. Copie o segundo para o primeiro.
3. Copie a auxiliar para o segundo.

O A086 ordena uma lista assim (KERNIGHAN; RITCHIE, 1989, cap. 5).

> [!WARNING]
> **Empate**: com `votos[i] > votos[vencedor]`, ganha quem aparece primeiro na
> matriz. Com `>=`, ganha o último. A regra do empate fica escondida no
> operador, então escolha de propósito. E `"boto "`, com espaço no fim, é
> inválido para o `strcmp`: `normalizar` não corta espaços.

{{exemplo}}

A enquete do mascote da festa junina: arara, boto ou capivara. Cada linha lida
passa pelos mesmos três passos: normaliza, procura na matriz e soma 1. "Tatu"
vai para os inválidos:

{{ideia}}

Para testar sem digitar, mande os votos com
`printf 'boto\nArara\n...' | ./programa`:

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define CANDIDATOS 3
#define TAM_NOME 12
#define TAM_LINHA 40

// tira o '\n' e deixa tudo em minúsculas: "BOTO\n" vira "boto"
void normalizar(char s[]) {
    s[strcspn(s, "\n")] = '\0';
    for (int i = 0; s[i] != '\0'; i++) {
        s[i] = (char) tolower((unsigned char) s[i]);
    }
}

// devolve a posição do candidato, ou -1 se o voto não bate com nenhum
int buscar(char nomes[][TAM_NOME], int n, const char voto[]) {
    for (int i = 0; i < n; i++) {
        if (strcmp(nomes[i], voto) == 0) {
            return i;
        }
    }
    return -1;
}

void mostrar_barra(const char nome[], int votos) {
    printf("%-9s ", nome);
    for (int i = 0; i < votos; i++) {
        putchar('#');
    }
    printf(" %d\n", votos);
}

int main(void) {
    char nomes[CANDIDATOS][TAM_NOME] = {"arara", "boto", "capivara"};
    int votos[CANDIDATOS] = {0};
    int invalidos = 0;
    char linha[TAM_LINHA];

    while (fgets(linha, sizeof(linha), stdin) != NULL) { // um voto por linha
        normalizar(linha);
        int pos = buscar(nomes, CANDIDATOS, linha);
        if (pos >= 0) {
            votos[pos]++;
        } else {
            invalidos++;
        }
    }

    int vencedor = 0;
    for (int i = 0; i < CANDIDATOS; i++) {
        mostrar_barra(nomes[i], votos[i]);
        if (votos[i] > votos[vencedor]) {
            vencedor = i;
        }
    }
    printf("Inválidos: %d\n", invalidos);
    printf("Vencedor: %s\n", nomes[vencedor]);
    return 0;
}
// Entrada (um voto por linha):
// boto, Arara, CAPIVARA, boto, Tatu, capivara, Boto, arara, boto
// Saída:
// arara     ## 2
// boto      #### 4
// capivara  ## 2
// Inválidos: 1
// Vencedor: boto
```

Dentro do laço há uma decisão: achou o candidato ou não. O resultado só sai
quando a entrada acaba:

{{fluxograma}}

{{confira}}

1. Sem normalizar, o que `strcmp("Boto", "boto")` devolve, e o que isso faz com o voto?

<details><summary>Resposta</summary>

Devolve um número negativo, porque `'B'` (66) vem antes de `'b'` (98). O voto não bate com nenhum candidato e conta como inválido.

</details>

2. Em `char nomes[3][12]`, quantos bytes depois do começo da matriz fica o início de `nomes[2]`?

<details><summary>Resposta</summary>

24 bytes, porque 2 × 12.

</details>

3. Os votos são 4, 4 e 2. Com `votos[i] > votos[vencedor]`, quem é o vencedor?

<details><summary>Resposta</summary>

O de posição 0. Com `>`, o empate mantém quem apareceu primeiro.

</details>
