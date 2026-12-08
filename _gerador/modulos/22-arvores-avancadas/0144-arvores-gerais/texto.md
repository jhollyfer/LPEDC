## 0144 · Árvores gerais: primeiro filho, próximo irmão

O empreiteiro mandou o orçamento da reforma em tópicos. A reforma tem
cozinha, banheiro e pintura. A cozinha tem piso e pia. O banheiro tem box e
louças, e as louças têm vaso e cuba. O total de cada tópico é a soma do que
está embaixo dele. Você quer guardar isso na memória e calcular os totais.

Esse orçamento é uma árvore, mas não é binária. A reforma tem três filhos, a
cozinha tem dois, e um tópico pode ter dez. Uma **árvore geral**, também
chamada **n-ária**, é uma árvore em que cada nó pode ter qualquer número de
filhos (SZWARCFITER; MARKENZON, 2010). Pastas e arquivos de um disco, o
organograma de uma empresa e o sumário de um livro são árvores gerais.

A primeira ideia é dar a cada nó um vetor de ponteiros para os filhos, como
o `filhos[4]` do A193, no módulo 14. Isso tem dois problemas. O primeiro é o
limite: um tópico com cinco subitens não cabe. O segundo é o desperdício: a
maioria dos nós de uma árvore são folhas, quer dizer, nós sem filhos, e cada
folha carrega quatro ponteiros `NULL` sem uso. Se você aumenta o vetor, o
desperdício cresce. Se diminui, o limite aperta.

A solução é a representação **primeiro filho, próximo irmão** (*left-child,
right-sibling*). Cada nó guarda só dois ponteiros, não importa quantos filhos
tenha. O ponteiro `filho` aponta para o primeiro filho do nó. O ponteiro
`irmao` aponta para o próximo filho do mesmo pai (CORMEN et al., 2024, cap.
10). Na reforma, `filho` aponta para a cozinha. A cozinha aponta, por `irmao`,
para o banheiro, e o banheiro aponta para a pintura. O `irmao` da pintura é
`NULL`, porque ela é o último filho.

Assim, os filhos de um nó formam uma **lista encadeada**. Ela começa em
`filho` e segue pelos `irmao` até o `NULL`. Para visitar todos os filhos, você
passa por essa lista com o laço de sempre:

```c
for (const NoG *p = r->filho; p != NULL; p = p->irmao) { ... }
```

Com dois ponteiros por nó, o que fica na memória é uma **árvore binária**:
`filho` faz o papel do ponteiro esquerdo e `irmao`, do direito (CELES; RANGEL,
2002). Por isso toda árvore geral pode ser guardada como binária. Mas o
significado dos ponteiros muda. Na binária, ir para a direita é descer um
nível. Aqui, seguir o `irmao` é andar para o lado, no mesmo nível.

As funções sobre a árvore seguem o mesmo molde recursivo. Primeiro a função
resolve o próprio nó. Depois passa pela lista de filhos e pede a resposta de
cada um. Por fim, junta tudo. O total de um tópico é o valor dele mais o total
de cada filho. Nessa ordem, os filhos ficam prontos antes do pai, e ela se
chama **pós-ordem** (TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 5). No
banheiro, a função soma o box (900) e as louças (700, que já somaram vaso e
cuba) e devolve 1600.

A economia de memória tem um custo no acesso. Cada nó tem tamanho fixo, 40
bytes no TAD deste assunto, tenha ele um filho ou cem. Mas, para chegar ao
k-ésimo filho, você precisa dar k passos pela lista de irmãos. O vetor
chegava lá direto pelo índice. Para passar por todos os filhos, que é o uso
mais comum, a diferença some.

> [!WARNING]
> O irmão está no **mesmo nível**. A altura escrita como na binária,
> `1 + maior(altura(r->filho), altura(r->irmao))`, conta cada irmão como um
> andar: no orçamento dá 6 em vez de 3. Só `filho` desce um nível.

{{exemplo}}

O orçamento de uma reforma em tópicos, com 10 nós. Os tópicos que só agrupam
valem 0. Em cima está a árvore e embaixo, a memória. As setas verdes levam ao
primeiro filho e as roxas, ao irmão:

{{ideia}}

O TAD está em `arvgen.h` e `arvgen.c`. O nó e as funções recursivas:

```c
typedef struct NoG {
    char nome[20];
    int valor;          // o valor do próprio nó (um grupo pode ter 0)
    struct NoG *filho;  // o primeiro filho
    struct NoG *irmao;  // o próximo irmão (mesmo pai)
} NoG;

int ag_total(const NoG *r) {
    int soma = r->valor;
    for (const NoG *p = r->filho; p != NULL; p = p->irmao) {
        soma += ag_total(p); // cada filho traz o total da sua subárvore
    }
    return soma;
}

static void mostra(const NoG *r, int nivel) {
    printf("%*s%s: %d\n", 2 * nivel, "", r->nome, ag_total(r));
    for (const NoG *p = r->filho; p != NULL; p = p->irmao) {
        mostra(p, nivel + 1);
    }
}
```

`ag_adiciona(pai, nome, valor)` põe o filho novo no fim da lista de irmãos e
devolve o ponteiro dele:

```c
#include <stdio.h>
#include "arvgen.h"

int main(void) {
    NoG *reforma = ag_cria("reforma", 0);
    NoG *cozinha = ag_adiciona(reforma, "cozinha", 0);
    ag_adiciona(cozinha, "piso", 1800);
    ag_adiciona(cozinha, "pia", 650);
    NoG *banheiro = ag_adiciona(reforma, "banheiro", 0);
    ag_adiciona(banheiro, "box", 900);
    NoG *loucas = ag_adiciona(banheiro, "loucas", 0);
    ag_adiciona(loucas, "vaso", 420);
    ag_adiciona(loucas, "cuba", 280);
    ag_adiciona(reforma, "pintura", 1200);

    ag_mostra(reforma);
    printf("Itens: %d | altura: %d | grau da raiz: %d\n",
           ag_conta(reforma), ag_altura(reforma), ag_grau(reforma));

    ag_libera(reforma);
    return 0;
}
// Saída:
// reforma: 5250
//   cozinha: 2450
//     piso: 1800
//     pia: 650
//   banheiro: 1600
//     box: 900
//     loucas: 700
//       vaso: 420
//       cuba: 280
//   pintura: 1200
// Itens: 10 | altura: 3 | grau da raiz: 3
```

O fluxograma segue `ag_total` no banheiro. A função soma o box (900) e as
louças (700). Quando `p` chega a `NULL`, ela para e devolve 1600:

{{fluxograma}}

{{confira}}

1. No orçamento da reforma, para onde apontam `filho` e `irmao` do nó banheiro?

<details><summary>Resposta</summary>

O `filho` aponta para o box, o primeiro filho do banheiro. O `irmao` aponta para a pintura, o próximo filho da reforma.

</details>

2. Quantos ponteiros se seguem, a partir de um nó, para chegar ao sétimo filho dele?

<details><summary>Resposta</summary>

São 7: um `filho` e depois 6 `irmao`. O vetor de filhos chegava direto pelo índice, e esse é o custo da lista.

</details>

3. A raiz tem um filho `a`, e `a` tem três filhos folhas, `b`, `c` e `d`. Qual é a altura (em arestas, com a árvore vazia valendo -1), e quanto dá a fórmula errada `1 + maior(altura(filho), altura(irmao))`?

<details><summary>Resposta</summary>

A altura certa é 2 (raiz, `a`, uma folha). A fórmula errada dá 4, porque conta cada irmão como um andar: `d` vale 0, `c` vale 1, `b` vale 2, `a` vale 3 e a raiz vale 4.

</details>
