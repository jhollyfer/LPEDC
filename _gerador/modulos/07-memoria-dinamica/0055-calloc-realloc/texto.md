## 0055 · calloc e realloc

Você abriu uma vaquinha para o churrasco e os Pix vão chegando: R$ 50, R$ 120, R$ 35. Você não
sabe quantos serão. O `malloc` do assunto 0054 pede um bloco de tamanho certo, mas você precisa
saber o tamanho na hora do pedido. Aqui você só descobre o tamanho no fim. O bloco não cresce
sozinho: quem faz o bloco crescer é você, com o `realloc`. Antes dele vem o `calloc`, um parente
do `malloc` que resolve outro problema, o do lixo no bloco.

O **`calloc`** recebe dois argumentos separados: a quantidade de itens e o tamanho de cada um.
Ele entrega o bloco **zerado**, com todos os bytes valendo 0 (BACKES, 2013, cap. 11):

```c
int *contagem = calloc(5, sizeof(int)); // 5 ints, todos valendo 0
```

Use o `calloc` quando o zero inicial importa: contadores, placares, tabelas de frequência. Com o
`malloc`, o bloco viria com lixo e você precisaria de um laço só para zerá-lo. Assim como o
`malloc`, o `calloc` devolve `NULL` se faltar memória.

O **`realloc(p, novo_tamanho)`** muda o tamanho de um bloco que já está no heap. Ele **preserva o
conteúdo** até o menor dos dois tamanhos. Se o bloco cresceu, a parte nova vem com lixo. Se
encolheu, o que passava do novo tamanho se perde (BACKES, 2013, cap. 11).

Para fazer o bloco crescer, o `realloc` trabalha assim. Primeiro ele tenta esticar o bloco no
próprio lugar, o que só dá certo se o espaço logo depois dele estiver livre. Se não estiver, ele
faz uma mudança completa: aloca um bloco novo em outro lugar, copia o conteúdo, libera o bloco
antigo e devolve o **endereço novo** (BACKES, 2013, cap. 11). É como trocar de casa quando a
família cresce: os móveis vão junto, mas o endereço muda. Por isso, depois de um `realloc`, o
endereço antigo pode não valer mais. Todo ponteiro que apontava para dentro do bloco velho vira
um **ponteiro solto**, quer dizer, um ponteiro que aponta para memória devolvida.

O `realloc` também pode falhar. Se faltar memória, ele devolve `NULL` e **não mexe no bloco
antigo**, que continua inteiro e ocupado. Aqui mora um erro fácil de cometer. Se você gravar o
resultado direto no único ponteiro que tinha o endereço do bloco, o `NULL` apaga esse endereço e
você perde o bloco. Para evitar isso, faça em três passos: guarde o resultado num ponteiro
**temporário**, confira se ele não é `NULL` e só então copie para o ponteiro principal (CELES;
RANGEL, 2002).

Falta decidir quanto crescer. Chamar o `realloc` a cada Pix funciona, mas cada mudança de lugar
copia o vetor inteiro. Para evitar tanta cópia, guarde dois números. A **quantidade** diz quantos
elementos você já usou. A **capacidade** diz quantos cabem no bloco. Enquanto a quantidade for
menor que a capacidade, o novo Pix entra sem `realloc`. Quando o bloco encher, **dobre** a
capacidade. Assim os `realloc` ficam raros: para guardar 1000 elementos começando com capacidade
1, bastam 10 dobras (1, 2, 4, até 1024).

> [!WARNING]
> `v = realloc(v, n)` é o erro clássico. Se o `realloc` falhar, `v` vira `NULL` e o bloco
> antigo fica no heap sem dono, com os dados perdidos. Use um temporário. E
> não guarde `&v[3]` antes de um `realloc`: o bloco pode ter mudado de lugar.

{{exemplo}}

Os Pix de uma vaquinha vão chegando: R$ 50, 120, 35, 80 e 15. O vetor começa com capacidade 2.
No terceiro Pix a capacidade dobra para 4, e no quinto dobra para 8:

{{ideia}}

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int chegando[] = {50, 120, 35, 80, 15}; // os Pix do dia, em R$
    int capacidade = 2;                      // cabem 2 por enquanto
    int quantidade = 0;                      // quantos já guardei
    int *pix = malloc(capacidade * sizeof *pix);
    if (pix == NULL) {
        return 1;
    }

    for (int i = 0; i < 5; i++) {
        if (quantidade == capacidade) { // encheu: dobra a capacidade
            int nova = capacidade * 2;
            int *maior = realloc(pix, nova * sizeof *pix); // temporário!
            if (maior == NULL) {
                free(pix); // o bloco antigo continua valendo: libera
                return 1;
            }
            printf("Capacidade: %d -> %d\n", capacidade, nova);
            pix = maior;
            capacidade = nova;
        }
        pix[quantidade] = chegando[i]; // o "push"
        quantidade++;
    }

    int total = 0;
    for (int i = 0; i < quantidade; i++) {
        total += pix[i];
    }
    printf("%d Pix, total R$ %d\n", quantidade, total);
    printf("Sobram %d posições livres\n", capacidade - quantidade);
    free(pix);
    return 0;
}
// Saída:
// Capacidade: 2 -> 4
// Capacidade: 4 -> 8
// 5 Pix, total R$ 300
// Sobram 3 posições livres
```

O programa pergunta "encheu?" a cada Pix, mas só desvia para o `realloc` duas vezes:

{{fluxograma}}

{{confira}}

1. Depois de `int *c = calloc(4, sizeof(int));`, quanto vale `c[3]`? E se o bloco viesse de `malloc(4 * sizeof(int))`?

<details><summary>Resposta</summary>

Com o `calloc`, `c[3]` vale 0. Com o `malloc`, vale lixo, e você precisaria zerar o bloco num laço.

</details>

2. `p = realloc(p, 400);` falha por falta de memória. O que acontece com `p` e com o bloco antigo?

<details><summary>Resposta</summary>

O `realloc` devolve `NULL`, e `p` passa a valer `NULL`. O bloco antigo continua no heap, mas ninguém guarda o endereço dele, e ele vaza. Use um ponteiro temporário e só copie para `p` depois de conferir.

</details>

3. O vetor começa com capacidade 1 e dobra ao encher. Quantos `realloc` são feitos até guardar 9 elementos?

<details><summary>Resposta</summary>

Quatro. A capacidade vai 1, 2, 4, 8 e 16: o 2º, o 3º, o 5º e o 9º elemento acham o bloco cheio e forçam a dobra.

</details>
