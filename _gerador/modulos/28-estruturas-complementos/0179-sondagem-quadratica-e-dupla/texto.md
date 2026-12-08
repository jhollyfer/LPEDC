## 0179 · Sondagem quadrática e dupla

No endereçamento aberto do assunto 0107, a tabela não tem listas: cada posição guarda uma chave
ou está livre. Quando a posição calculada já está ocupada, a chave precisa de outro lugar. Você
viu a solução mais simples: tentar a posição seguinte. Ela funciona, mas cria filas de chaves
grudadas que deixam a tabela lenta. Aqui você vê duas outras formas de escolher esse outro
lugar.

Pense num guarda-volumes com 13 armários. O funcionário escolhe o armário pelo resto da divisão
do número do cartão por 13. Se o armário estiver ocupado, ele segue uma regra fixa para escolher
o próximo. A lista de armários que ele tenta, em ordem, é a **sequência de sondagem** da chave:
`h(k, 0)`, `h(k, 1)`, `h(k, 2)` e assim por diante, em que `i` conta as tentativas. A inserção
segue essa sequência e para na primeira posição livre. A busca refaz o mesmo caminho. Ela para
quando acha a chave ou quando encontra uma posição livre, porque a chave teria sido guardada ali
(CORMEN et al., 2024, cap. 11).

A **sondagem linear** é a do assunto 0107: `h(k, i) = (h'(k) + i) mod m`, em que `h'(k)` é a
posição inicial e `m` é o tamanho da tabela. O defeito dela se chama **agrupamento primário**.
As posições ocupadas formam blocos sem buraco. Toda chave que cai em qualquer ponto de um bloco
anda até o fim dele e aumenta o bloco em uma posição. Quanto maior o bloco, mais chaves caem
nele, e ele cresce cada vez mais depressa (CORMEN et al., 2024, cap. 11).

A **sondagem quadrática** espalha os saltos: `h(k, i) = (h'(k) + c₁·i + c₂·i²) mod m`, em que
`c₁` e `c₂` são constantes. Com c₁ = 0 e c₂ = 1, a chave tenta `h'(k)` e depois 1, 4, 9, 16
posições adiante. Uma chave que cai perto de um bloco pula para longe dele em poucas tentativas,
e os blocos se desfazem. Sobra um defeito menor, o **agrupamento secundário**: duas chaves com a
mesma posição inicial seguem exatamente a mesma trilha, quer dizer, a mesma sequência de
sondagem. Com m = 13, os cartões 31, 44 e 57 começam todos no armário 5 e tentam 5, 6, 9, 1, na
mesma ordem (TENENBAUM; LANGSAM; AUGENSTEIN, 1995). Com `m` primo, essa trilha passa só por
metade das posições. Por isso a quadrática só garante achar lugar se a tabela estiver com menos
da metade ocupada.

A **dispersão dupla** (*double hashing*) resolve o agrupamento secundário. Ela usa uma segunda
função hash para calcular o tamanho do passo: `h(k, i) = (h₁(k) + i·h₂(k)) mod m`. Duas chaves
que começam no mesmo lugar quase sempre têm passos diferentes e se separam já na segunda
tentativa. Das três, é a que mais se aproxima do hash uniforme ideal (CORMEN et al., 2024, cap.
11). No guarda-volumes, com `h₂(k) = 1 + (k mod 12)`, o 31 anda de 8 em 8, o 44 de 9 em 9 e o 57
de 10 em 10.

O passo tem duas exigências. Primeira: ele nunca pode ser 0, senão a chave tenta a mesma posição
para sempre. Segunda: ele precisa ser **primo com m**, quer dizer, os dois não têm divisor comum
além de 1. Assim a sequência passa por todas as posições antes de repetir. Com `m` primo, a
receita do Cormen é `h₁(k) = k mod m` e `h₂(k) = 1 + (k mod (m - 1))`, que vai de 1 a m - 1. Com
`m = 2^p`, basta um `h₂` que sempre dê ímpar (CORMEN et al., 2024, cap. 11).

O custo das três depende do **fator de carga** `α = n / m`, que é a fração da tabela que está
ocupada. Supondo hash uniforme, uma busca **sem sucesso** faz em média no máximo `1 / (1 - α)`
sondagens. Uma busca **com sucesso** faz no máximo `(1/α) · ln(1 / (1 - α))`. Com a tabela pela
metade (α = 0,5), isso dá 2 e 1,4. Com 90% ocupada (α = 0,9), dá 10 e 2,6 (CORMEN et al., 2024,
cap. 11). A linear fica bem acima desses números quando a carga sobe, por causa do agrupamento
primário.

Falta a remoção, que vale para as três. Se você apaga uma chave e marca a posição como livre, a
busca de outras chaves quebra. O motivo: uma chave que encontrou essa posição ocupada foi
guardada mais adiante. Com a posição livre, a busca dessa chave para ali e não a encontra. Por
isso a remoção deixa uma **lápide** (*tombstone*), que é uma marca de "removido". A busca passa
direto pela lápide. A inserção pode reaproveitar a posição (TENENBAUM; LANGSAM; AUGENSTEIN,
1995).

> [!WARNING]
> O passo `h₂(k)` **não pode ser 0** nem ter fator comum com `m`. Com `m = 12` e passo 4, a
> chave visita só 3 posições. Na quadrática com carga acima de 1/2, a inserção pode falhar **com
> posições livres**.

{{exemplo}}

Um guarda-volumes de 13 armários usa `cartão % 13`. Os cartões 18, 31, 44, 20 e 57 entram nas
três tabelas, e quatro deles começam no armário 5. O desenho mostra as posições que a busca do
57 olha:

{{ideia}}

A sequência de sondagem do `sondagem.c` (modo escolhido na criação):

```c
int sd_posicao(const Sondagem *t, int chave, int i) {
    int m = t->m;
    int h1 = chave % m;
    switch (t->modo) {
    case SD_LINEAR:
        return (h1 + i) % m;
    case SD_QUADRATICA:
        return (int)((h1 + (long)i * i) % m);
    default: { // dupla: o passo h2 depende da chave e nunca é 0
        int h2 = 1 + chave % (m - 1);
        return (int)((h1 + (long)i * h2) % m);
    }
    }
}
```

Inserção, busca e remoção chamam `sd_posicao(t, chave, i)`. O programa do guarda-volumes:

```c
#include <stdio.h>
#include "sondagem.h"

int main(void) {
    const char *nomes[] = {"linear:    ", "quadrática:", "dupla:     "};
    int cartoes[] = {18, 31, 44, 20, 57};
    printf("           ");
    for (int j = 0; j < 13; j++) {
        printf(" %3d", j);
    }
    printf("\n");
    for (int modo = 0; modo < 3; modo++) {
        Sondagem *t = sd_cria(13, (ModoSondagem)modo);
        if (t == NULL) {
            return 1;
        }
        int total = 0;
        for (int i = 0; i < 5; i++) {
            int s;
            sd_insere(t, cartoes[i], &s);
            total += s;
        }
        printf("%s", nomes[modo]);
        sd_mostra(t);
        int s;
        sd_busca(t, 57, &s);
        printf("            sondagens para guardar: %d | para achar o 57: %d\n", total, s);
        sd_libera(t);
    }
    return 0;
}
// Saída:
//               0   1   2   3   4   5   6   7   8   9  10  11  12
// linear:       .   .   .   .   .  18  31  44  20  57   .   .   .
//             sondagens para guardar: 13 | para achar o 57: 5
// quadrática:   .  57   .   .   .  18  31  20   .  44   .   .   .
//             sondagens para guardar: 11 | para achar o 57: 4
// dupla:       31  44  57   .   .  18   .  20   .   .   .   .   .
//             sondagens para guardar: 8 | para achar o 57: 2
```

Na linear, o 20 cai no meio do bloco e vai para o 8. Na quadrática, 31, 44 e 57 repetem a trilha
5, 6, 9, 1. Na dupla, cada um sai do 5 com um passo diferente. O fluxograma mostra a inserção do
57 na dupla: `(5 + 10) % 13 = 2` está livre:

{{fluxograma}}

{{confira}}

1. Com `m = 13` e posição inicial 3, quais as quatro primeiras posições da sondagem quadrática com `c₁ = 0` e `c₂ = 1`?

<details><summary>Resposta</summary>

São 3, 4, 7 e 12. As somas são `3 + 0`, `3 + 1`, `3 + 4` e `3 + 9`, todas módulo 13.

</details>

2. Com `m = 13`, `h₁(k) = k % 13` e `h₂(k) = 1 + k % 12`, quais as três primeiras posições da chave 18 na dispersão dupla?

<details><summary>Resposta</summary>

São 5, 12 e 6. A posição inicial é `18 % 13 = 5` e o passo é `1 + 18 % 12 = 7`. A terceira vale `(5 + 14) % 13 = 6`.

</details>

3. Por que remover uma chave marcando a posição como livre quebra a busca?

<details><summary>Resposta</summary>

Porque outra chave pode ter passado por essa posição ocupada e ido para mais adiante. A busca dela pararia na posição livre e diria que a chave não existe. A lápide faz a busca seguir em frente.

</details>
