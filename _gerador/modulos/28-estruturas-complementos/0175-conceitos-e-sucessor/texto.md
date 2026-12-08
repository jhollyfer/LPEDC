## 0175 · Conceitos e sucessor

Questão de prova sobre árvore quase sempre começa pelo vocabulário: "qual a altura do nó 7?",
"quantas folhas há no nível 2?". Se você conta altura por nós e o enunciado conta por arestas,
você erra a questão mesmo sabendo a matéria. Por isso aqui vêm primeiro os termos. Depois vem o
sucessor: numa árvore binária de busca, é a chave que vem logo depois de uma chave dada.

O **grau** de um nó é quantos filhos ele tem. Numa árvore binária o grau vai de 0 a 2. Um nó de
grau 0 é uma **folha**, quer dizer, não tem ninguém abaixo. O **grau da árvore** é o maior grau
entre todos os nós (SZWARCFITER; MARKENZON, 2010). Então uma árvore binária com pelo menos um nó
de dois filhos tem grau 2.

Duas medidas dizem onde o nó está. A **profundidade** de um nó é o número de arestas no caminho
dele até a raiz. A raiz tem profundidade 0, os filhos dela têm 1 e os netos têm 2. O **nível**
junta os nós de mesma profundidade, e a raiz fica no nível 0 (CORMEN et al., 2024, cap. 12).
Cuidado: alguns livros contam o nível a partir de 1, com a raiz no nível 1. Antes de responder,
confira qual contagem o enunciado usa.

A **altura** olha para baixo: é o maior número de arestas do nó até uma folha abaixo dele. Uma
folha tem altura 0, porque não tem para onde descer. A altura da árvore é a altura da raiz. A
árvore vazia tem altura -1 por convenção. Com isso a conta `1 + max(altura(esq), altura(dir))`
dá certo até no nó sem filhos (CORMEN et al., 2024, cap. 12). Resumindo: profundidade conta para
cima, altura conta para baixo. O curso segue o Cormen e conta as duas em arestas, como no módulo
14.

Com a altura você calcula o **fator de balanceamento** de um nó: `altura(esq) - altura(dir)`.
Fator positivo quer dizer que a esquerda pesa mais. Fator negativo, que a direita pesa mais. A
AVL do assunto 0101 mantém o fator de todo nó em -1, 0 ou 1. Essa regra garante altura O(log n)
(ADELSON-VELSKY; LANDIS, 1962).

Agora o sucessor. Pense no painel de uma rodoviária com os horários guardados numa BST. Você
quer saber qual ônibus sai logo depois do seu. Com as chaves em ordem crescente, o **sucessor**
de um nó `x` é o nó com a menor chave maior que a de `x`. O **antecessor** é o contrário: o nó
com a maior chave menor que a de `x` (CORMEN et al., 2024, cap. 12). Para achar o sucessor há
dois casos.

No caso 1, `x` tem subárvore direita. Tudo o que é maior que `x` e está abaixo dele fica ali. O
menor desses é o **mínimo** da subárvore direita. Para chegar nele, você desce uma vez à direita
e depois vai sempre à esquerda, até não ter mais filho esquerdo. Exemplo: numa árvore com 8 na
raiz, 10 à direita e 9 à esquerda do 10, o sucessor do 8 é o 9.

No caso 2, `x` não tem subárvore direita, e o sucessor é um ancestral. Para achar esse
ancestral, você sobe. Se você chega a um ancestral vindo de um filho direito, ele é menor que
`x` e não serve. O primeiro ancestral a que você chega vindo de um filho **esquerdo** é a
resposta: `x` está à esquerda dele, então ele é maior. Se a subida passar da raiz sem achar esse
ancestral, `x` é a maior chave da árvore e não tem sucessor (CORMEN et al., 2024, cap. 12).

O caso 2 precisa subir, mas o nó de uma BST comum só aponta para baixo. Por isso cada nó ganha
um ponteiro **`pai`** (o `x.p` do Cormen), que vale `NULL` na raiz. Com ele você sobe sem pilha
e sem recursão. O custo é de 8 bytes a mais por nó numa máquina de 64 bits. Sucessor e
antecessor andam no máximo por um caminho da raiz até uma folha. Por isso custam O(h), em que h
é a altura da árvore (CORMEN et al., 2024, cap. 12).

> [!WARNING]
> Se você trocar o lado na subida (`x == y->esq` no lugar de `x == y->dir`), o resultado é um
> "sucessor" **menor** que `x`. E toda inserção, remoção ou rotação precisa acertar também o
> `pai` (o da raiz fica `NULL`).

{{exemplo}}

Os horários de ônibus de uma rodoviária entram numa BST na ordem 8h00, 6h15, 10h30, 7h00, 6h50,
9h20, 12h00, 7h30. O sucessor das 8h00 é caso 1: desce para 10h30 e depois à esquerda, até 9h20.
O das 7h30 é caso 2: sobe até o 8h00. Ao lado de cada nó estão a profundidade e a altura:

{{ideia}}

O sucessor no `arvpai.c`:

```c
NoP *ap_sucessor(NoP *x) {
    if (x->dir != NULL) {
        return ap_minimo(x->dir); // caso 1: o menor da subárvore direita
    }
    NoP *y = x->pai; // caso 2: sobe até chegar por um filho esquerdo
    while (y != NULL && x == y->dir) {
        x = y;
        y = y->pai;
    }
    return y;
}
```

O painel mostra os conceitos de três nós e responde às perguntas de horário:

```c
#include <stdio.h>
#include "arvpai.h"

void hora(const NoP *x) {
    if (x == NULL) {
        printf("nenhum");
    } else {
        printf("%dh%02d", x->chave / 100, x->chave % 100);
    }
}

int main(void) {
    int saidas[] = {800, 615, 1030, 700, 650, 920, 1200, 730};
    NoP *raiz = NULL;
    for (int i = 0; i < 8; i++) {
        raiz = ap_insere(raiz, saidas[i]);
    }
    int olhar[] = {800, 615, 730};
    for (int i = 0; i < 3; i++) {
        NoP *x = ap_busca(raiz, olhar[i]);
        printf("%4d: grau %d | nível %d | altura %d | fator %2d\n", x->chave,
               ap_grau(x), ap_profundidade(x), ap_altura(x), ap_fator(x));
    }
    printf("Altura da árvore: %d\n", ap_altura(raiz));

    int perguntas[] = {730, 800};
    for (int i = 0; i < 2; i++) {
        NoP *x = ap_busca(raiz, perguntas[i]);
        printf("Depois das ");
        hora(x);
        printf(" sai o das ");
        hora(ap_sucessor(x));
        printf("; antes, o das ");
        hora(ap_antecessor(x));
        printf("\n");
    }
    raiz = ap_libera(raiz);
    return 0;
}
// Saída:
//  800: grau 2 | nível 0 | altura 3 | fator  1
//  615: grau 1 | nível 1 | altura 2 | fator -2
//  730: grau 0 | nível 3 | altura 0 | fator  0
// Altura da árvore: 3
// Depois das 7h30 sai o das 8h00; antes, o das 7h00
// Depois das 8h00 sai o das 9h20; antes, o das 7h30
```

O fluxograma segue o sucessor das 7h30. O laço sobe duas vezes vindo da direita. Na terceira, o
6h15 é filho esquerdo do 8h00, e o laço para:

{{fluxograma}}

{{confira}}

1. Uma BST tem raiz 5, filhos 3 e 8, e o 3 tem um filho esquerdo 1. Quanto valem a altura da raiz, a profundidade do 1 e o fator de balanceamento da raiz?

<details><summary>Resposta</summary>

A altura da raiz é 2, a profundidade do 1 é 2 e o fator da raiz é 1. A esquerda tem altura 1 (a subárvore do 3) e a direita tem altura 0 (o 8), e `1 - 0` dá 1.

</details>

2. Na mesma árvore, qual o sucessor do 1 e qual o do 8?

<details><summary>Resposta</summary>

O sucessor do 1 é o 3, e o do 8 não existe. O 1 não tem filho direito e é filho esquerdo do 3, então o 3 é o primeiro ancestral a que se chega vindo da esquerda. O 8 é a maior chave: a subida só passa por filhos direitos e acaba em `NULL`.

</details>

3. Qual a altura de uma árvore vazia e a de uma folha?

<details><summary>Resposta</summary>

Vazia vale -1 e folha vale 0, pela convenção do Cormen que conta em arestas. Assim a conta `1 + max(altura(esq), altura(dir))` dá certo também no nó sem filhos.

</details>
