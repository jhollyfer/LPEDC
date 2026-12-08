## 0126 · Permutações

No assunto 0125, a pergunta era quais itens entram. Agora todos entram, e a pergunta é
em que ordem. Pense num sarau com três grupos: rap, samba e forró. A organização quer
ver todas as ordens possíveis de apresentação para escolher a melhor. Qualquer um dos 3
pode abrir a noite. Para o segundo lugar sobram 2. Para o último sobra 1. São 3 × 2 × 1
= 6 ordens.

Cada ordem é uma **permutação**, quer dizer, um jeito de pôr os `n` elementos em
sequência usando cada um exatamente uma vez. A conta do sarau vale para qualquer `n`. Há
`n` escolhas para a primeira posição, `n - 1` para a segunda, e assim por diante até 1.
O total é o fatorial, **n!** (FEOFILOFF, 2009).

A recursão gera as permutações decidindo **uma posição por vez**. A função
`permuta(v, i)` parte de uma garantia: as posições `0` até `i - 1` do vetor já estão
decididas. Os candidatos à posição `i` são os elementos que sobraram, guardados em
`v[i..n-1]` (WIRTH, 1989). Quando `i` chega a `n`, não sobra posição para decidir, e a
função mostra a ordem completa.

Para cada candidato `j`, de `i` até `n - 1`, a função faz três passos (FEOFILOFF, 2009):

1. **Escolhe**: troca `v[i]` com `v[j]`. Assim o candidato vai para a posição `i`.
2. **Desce**: chama `permuta(v, i + 1)`, que cuida das posições seguintes.
3. **Desfaz**: troca `v[i]` com `v[j]` de novo. Assim o vetor volta a ser o que era
   antes da escolha.

Veja com o vetor {rap, samba, forró} e `i = 0`. A primeira volta do laço troca o rap com
ele mesmo e gera as ordens que abrem com rap. A segunda troca rap com samba e gera as
que abrem com samba. A terceira gera as que abrem com forró.

O terceiro passo é a diferença para o assunto anterior. Nos subconjuntos, a escolha
ficava num parâmetro e se desfazia sozinha na volta da chamada. Aqui a troca mexe no
**vetor**. O vetor é um só, e todas as chamadas usam o mesmo, porque o C passa vetor
como endereço. Se você não destroca, a próxima volta do laço recebe o vetor bagunçado
pela chamada anterior. Aí os candidatos deixam de ser os que deveriam
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 3).

As trocas têm um efeito colateral: as ordens não saem em ordem de dicionário, que também
se chama **ordem lexicográfica**. Para três elementos a diferença aparece só no fim, mas
cresce com `n`. Se você precisa da ordem lexicográfica, use outro método de geração
(KNUTH, 2011).

O custo cresce mais rápido que o dos subconjuntos. São `n!` folhas, e cada uma gasta `n`
passos para mostrar a ordem. Por isso o total é **O(n · n!)**, pior que O(n · 2ⁿ). Para
ter ideia do tamanho, 13! vale 6.227.020.800 e já não cabe num `int` de 32 bits. E 20!,
cerca de 2,4 · 10¹⁸, fica perto do limite de um `long long` (FEOFILOFF, 2009). Se os
elementos são textos, troque os ponteiros e não os textos. Trocar dois `char *` custa 8
bytes por elemento, seja qual for o tamanho do nome.

> [!WARNING]
> Sem o **desfaz**, o programa ainda mostra n! linhas, mas com ordens repetidas e outras
> faltando. A regra: tudo o que você altera antes da chamada recursiva, você desfaz
> depois dela, na ordem inversa.

{{exemplo}}

Num sarau, três grupos (rap, samba e forró) se apresentam em todas as ordens possíveis.
As 6 folhas da árvore são as 6 ordens, na sequência da saída:

{{ideia}}

O vetor guarda ponteiros para os nomes (assunto 0048). Trocar dois elementos é trocar
dois ponteiros, e os textos não saem do lugar.

```c
#include <stdio.h>

#define N 3

int ordens = 0;

void troca(const char **a, const char **b) {
    const char *t = *a;   // troca só os ponteiros, não as letras
    *a = *b;
    *b = t;
}

// as posições 0..i-1 já estão decididas; decide a posição i
void permuta(const char *v[], int i) {
    if (i == N) {
        ordens++;
        printf("%d: %s, %s, %s\n", ordens, v[0], v[1], v[2]);
        return;
    }
    for (int j = i; j < N; j++) {
        troca(&v[i], &v[j]);    // escolhe: v[j] vai para a posição i
        permuta(v, i + 1);      // decide o resto
        troca(&v[i], &v[j]);    // desfaz: devolve o vetor como estava
    }
}

int main(void) {
    const char *shows[N] = {"Rap", "Samba", "Forró"};
    permuta(shows, 0);
    printf("%d ordens; no fim: %s, %s, %s\n", ordens, shows[0], shows[1], shows[2]);
    return 0;
}
// Saída:
// 1: Rap, Samba, Forró
// 2: Rap, Forró, Samba
// 3: Samba, Rap, Forró
// 4: Samba, Forró, Rap
// 5: Forró, Samba, Rap
// 6: Forró, Rap, Samba
// 6 ordens; no fim: Rap, Samba, Forró
```

Na última linha, o vetor voltou a ser `Rap, Samba, Forró`, porque cada chamada desfez o
que fez. O laço do `j` abre os ramos, com troca e destroca em volta da chamada
recursiva:

{{fluxograma}}

{{confira}}

1. Cinco bandas vão se apresentar numa noite. Quantas ordens existem, e quantas existem se a banda de abertura já está decidida?

<details><summary>Resposta</summary>

Existem 120 ordens, que é 5!. Com a abertura fixa, sobram 4 bandas para 4 posições, então são 4! = 24.

</details>

2. O vetor é `{1, 2, 3}` e você chama `permuta(v, 1)`. O que a função mostra?

<details><summary>Resposta</summary>

Mostra `1 2 3` e `1 3 2`. A posição 0 já está decidida, e só os elementos de `v[1..2]` trocam de lugar.

</details>

3. Quantos passos de impressão o programa faz para listar todas as permutações de 10 elementos?

<details><summary>Resposta</summary>

Faz cerca de 36 milhões. São 10! = 3.628.800 folhas, e cada uma gasta 10 passos para mostrar a ordem.

</details>
