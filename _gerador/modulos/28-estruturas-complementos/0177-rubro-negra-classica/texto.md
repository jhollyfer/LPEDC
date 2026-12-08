## 0177 · Rubro-negra clássica

Uma BST que recebe chaves quase em ordem vira uma corrente. Cada nó novo vai para a direita do
anterior, a altura chega a n - 1 e a busca volta a custar O(n). No assunto 0145 você viu uma
solução, a rubro-negra **esquerdista** (LLRB). A prova cobra a versão **clássica**, a do Cormen.
Ela usa as mesmas duas cores, mas tem outras regras de conserto e um ponteiro para o pai em cada
nó.

A ideia de pintar os nós de duas cores para manter a árvore balanceada é de Guibas e Sedgewick,
e a LLRB é uma variante dela (GUIBAS; SEDGEWICK, 1978). A cor não guarda dado nenhum. Ela é só
uma etiqueta. As regras sobre as cores impedem que um caminho fique muito mais comprido que
outro.

Uma **árvore rubro-negra** é uma BST em que cada nó tem uma cor, vermelho ou preto. Nela valem
cinco propriedades (CORMEN et al., 2024, cap. 13):

1. todo nó é vermelho ou preto;
2. a raiz é preta;
3. toda folha (`T.nil`) é preta;
4. se um nó é vermelho, os dois filhos dele são pretos;
5. para cada nó, todos os caminhos dele até as folhas abaixo passam pelo
   mesmo número de nós pretos.

Na propriedade 3, "folha" tem um sentido próprio. As folhas do Cormen não guardam chave: elas
ficam nos lugares em que a BST comum teria `NULL`. E não são várias. Todas são **um nó só**, a
sentinela `T.nil`, que é preta, como a da lista do assunto 0174. O pai da raiz também é `T.nil`
(CORMEN et al., 2024, cap. 13). A vantagem é a mesma da lista: o código lê a cor de qualquer
vizinho sem testar `NULL` antes, porque o vizinho "vazio" é um nó de verdade.

As propriedades 4 e 5 são as que limitam a altura. A **altura negra** `bh(x)` é o número de nós
pretos no caminho de `x` até uma folha. A conta não inclui o próprio `x` e inclui a folha
`T.nil`. Pela propriedade 5, esse número é o mesmo em qualquer caminho, então `bh(x)` tem um
valor só. Pela propriedade 4, não existem dois vermelhos seguidos. Então, em qualquer caminho da
raiz até uma folha, pelo menos metade dos nós é preta: `bh(raiz) >= h/2`. Além disso, a
subárvore de `x` tem pelo menos `2^bh(x) - 1` nós. Juntando as duas coisas, sai **h ≤ 2 log₂(n +
1)**. Por isso busca, mínimo e sucessor custam O(log n) (CORMEN et al., 2024, cap. 13).

A **inserção** começa como a da BST: você desce até um lugar vazio e coloca o nó novo `z` ali.
Depois pinta `z` de **vermelho**. O motivo: um nó vermelho não muda a contagem de pretos de
nenhum caminho, então a propriedade 5 continua valendo. Só duas podem quebrar: a 2, quando `z` é
a raiz, e a 4, quando o pai de `z` também é vermelho. O conserto (`RB-INSERT-FIXUP`) olha o **tio** de `z`, que é o
irmão do pai dele (CORMEN et al., 2024, cap. 13).

Se o tio é vermelho (caso 1), não há rotação. O pai e o tio viram pretos e o avô vira vermelho.
A contagem de pretos fica igual em todos os caminhos. Mas o avô agora é vermelho e pode ter pai
vermelho. Então o problema **sobe**: `z` passa a ser o avô e o laço continua.

Se o tio é preto, o conserto usa rotação, e o que decide o caso é a posição de `z`. No caso 2,
`z` forma um **triângulo** com o pai e o avô: é filho direito de um filho esquerdo, ou o espelho
disso. Uma rotação no pai desfaz o triângulo e leva ao caso 3. No caso 3, `z` forma uma
**linha**: é filho esquerdo de um filho esquerdo, ou o espelho. Aí você pinta o pai de preto,
pinta o avô de vermelho e gira no avô. Com isso o conserto acaba. A tabela resume os três casos:

| Caso | Situação | O que fazer |
| --- | --- | --- |
| 1 | tio **vermelho** | pinta pai e tio de preto, o avô de vermelho, e **sobe**: `z` vira o avô |
| 2 | tio **preto**, `z` em **triângulo** (filho direito de um filho esquerdo, ou o espelho) | gira no pai e cai no caso 3 |
| 3 | tio **preto**, `z` em **linha** (filho esquerdo de um filho esquerdo, ou o espelho) | pinta o pai de preto e o avô de vermelho, gira no avô. Acabou |

O caso 1 só troca cores e pode subir até a raiz. Os casos 2 e 3 fazem no máximo duas rotações e
encerram o conserto. No fim, a raiz é pintada de preto, para garantir a propriedade 2.

A **remoção** é mais longa. São quatro casos, e o conserto olha o **irmão** do nó que ficou com
um preto a menos no caminho. Para a prova, guarde o custo: O(log n), com no máximo **três
rotações** (SZWARCFITER; MARKENZON, 2010).

> [!WARNING]
> Dois erros comuns: esquecer de **subir** no caso 1 (`z = avo`) e trocar a ordem de cores e
> rotação no caso 3. Na prova, lembre que `bh(x)` **não conta o próprio x** e **conta a folha
> `T.nil`**.

{{exemplo}}

Uma central de entregas recebe os pacotes 50, 30, 70, 20, 25, 40 e 45, quase em ordem. O 20 tem
tio vermelho (caso 1). O 25 forma triângulo (casos 2 e 3). O 45 fica em linha (caso 3, espelho).
O desenho mostra o antes e o depois de cada caso:

{{ideia}}

O conserto no `vermelhopreto.c`, para o pai que é filho esquerdo (o outro lado é o espelho). O
`T->casos` conta quantas vezes cada caso aconteceu:

```c
static void conserta(ArvVP *T, NoVP *z) {
    while (z->pai->cor == VERMELHO) {
        NoVP *avo = z->pai->pai;
        if (z->pai == avo->esq) {
            NoVP *tio = avo->dir;
            if (tio->cor == VERMELHO) { // caso 1: tio vermelho, recolore e sobe
                z->pai->cor = PRETO;
                tio->cor = PRETO;
                avo->cor = VERMELHO;
                z = avo;
                T->casos[1]++;
            } else {
                if (z == z->pai->dir) { // caso 2: tio preto, z em "triângulo"
                    z = z->pai;
                    gira_esquerda(T, z);
                    T->casos[2]++;
                }
                z->pai->cor = PRETO; // caso 3: tio preto, z em "linha"
                z->pai->pai->cor = VERMELHO;
                gira_direita(T, z->pai->pai);
                T->casos[3]++;
            }
        } else {
            // o espelho: troque esq por dir e esquerda por direita
        }
    }
    T->raiz->cor = PRETO; // propriedade 2: a raiz é preta
}
```

O laço nunca testa `NULL`. O tio pode ser a sentinela, que é preta, e aí o código cai nos casos
2 e 3. O programa que usa a árvore:

```c
#include <stdio.h>
#include "vermelhopreto.h"

int main(void) {
    int pacotes[] = {50, 30, 70, 20, 25, 40, 45};
    ArvVP *T = vp_cria();
    if (T == NULL) {
        return 1;
    }
    for (int i = 0; i < 7; i++) {
        int c1 = T->casos[1], c2 = T->casos[2], c3 = T->casos[3];
        vp_insere(T, pacotes[i]);
        printf("Insere %d: pré", pacotes[i]);
        vp_pre_ordem(T);
        printf(" | casos 1/2/3: %d %d %d\n", T->casos[1] - c1, T->casos[2] - c2, T->casos[3] - c3);
    }
    printf("Altura %d, altura negra %d, propriedades: %s\n", vp_altura(T),
           vp_altura_negra(T), vp_confere(T) ? "ok" : "quebradas");
    vp_libera(T);
    return 0;
}
// Saída:
// Insere 50: pré 50 | casos 1/2/3: 0 0 0
// Insere 30: pré 50 30* | casos 1/2/3: 0 0 0
// Insere 70: pré 50 30* 70* | casos 1/2/3: 0 0 0
// Insere 20: pré 50 30 20* 70 | casos 1/2/3: 1 0 0
// Insere 25: pré 50 25 20* 30* 70 | casos 1/2/3: 0 1 1
// Insere 40: pré 50 25* 20 30 40* 70 | casos 1/2/3: 1 0 0
// Insere 45: pré 50 25* 20 40 30* 45* 70 | casos 1/2/3: 0 0 1
// Altura 3, altura negra 2, propriedades: ok
```

O fluxograma mostra o conserto do pacote 25: tio preto (a sentinela) e `z` em triângulo. O caso
2 e o caso 3 acontecem na mesma volta, e o laço termina:

{{fluxograma}}

### Passo a passo

O conserto de três inserções. "Pai" e "avô" são os de `z` no início da linha:

| Inserção | z | Pai | Tio | Caso | O que acontece | Depois |
| --- | --- | --- | --- | --- | --- | --- |
| 20 | 20 | 30 vermelho | 70 vermelho | 1 | 30 e 70 pretos, 50 vermelho; `z = 50` | 50 é a raiz: o laço para e ela volta a preto |
| 25 | 25 | 20 vermelho | nil (preto) | 2 | triângulo: `z = 20`, gira à esquerda no 20 | o 25 fica entre o 30 e o 20 |
| 25 | 20 | 25 vermelho | nil (preto) | 3 | 25 preto, 30 vermelho, gira à direita no 30 | 25 com 20\* e 30\*; o pai de `z` é preto, fim |
| 40 | 40 | 30 vermelho | 20 vermelho | 1 | 30 e 20 pretos, 25 vermelho; `z = 25` | o pai do 25 é o 50, preto: fim |
| 45 | 45 | 40 vermelho | nil (preto) | 3 (espelho) | 40 preto, 30 vermelho, gira à esquerda no 30 | 40 com 30\* e 45\* |

São duas rotações no 25, uma no 45 e nenhuma no 20 e no 40. A altura negra só cresce quando o
caso 1 chega à raiz: a árvore cresce **por cima**.

{{confira}}

1. Numa rubro-negra clássica, você insere 10, 20 e 30 nessa ordem. Como fica a árvore?

<details><summary>Resposta</summary>

O 20 vira a raiz, preto, com o 10 e o 30 vermelhos. Ao inserir o 30, o pai (20) é vermelho e o tio é `T.nil`, que é preto, com `z` em linha. É o caso 3: pinta o 20 de preto, o 10 de vermelho e gira à esquerda no 10.

</details>

2. Uma árvore rubro-negra tem 7 nós. Qual o limite superior da altura?

<details><summary>Resposta</summary>

A altura é no máximo 6, porque `h ≤ 2 log₂(n + 1)` e `2 · log₂ 8 = 6`.

</details>

3. No caso 1 (tio vermelho), por que o laço continua depois de recolorir?

<details><summary>Resposta</summary>

Porque o avô virou vermelho e pode ter um pai vermelho, o que quebraria a propriedade 4. Então `z` passa a ser o avô e o conserto repete lá em cima, sem rotação.

</details>
