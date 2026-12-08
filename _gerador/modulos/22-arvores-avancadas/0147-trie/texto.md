## 0147 · Trie: árvore de prefixos e autocompletar

Você digita `bol` no celular e o teclado oferece "bola", "boleto", "bolo" e
"bolsa" na hora. Ele não compara `bol` com cada uma das milhares de palavras
do dicionário. Ele vai direto ao lugar onde ficam as palavras que começam com
`bol`. É como abrir um dicionário de papel na letra B, depois no pedaço "bo",
depois em "bol". Na estrutura que ele usa, **o prefixo é o endereço**.

Essa estrutura é a **trie**, também chamada **árvore de prefixos**. O nome vem
de *retrieval* (recuperação). Na trie, cada aresta da árvore **é** uma letra,
e o caminho da raiz até um nó soletra um prefixo, quer dizer, o começo de uma
palavra. Da raiz, a aresta `b` leva ao nó de "b". Desse nó, a aresta `o` leva
ao nó de "bo". Dele, a `l` leva ao nó de "bol". Todas as palavras que começam
com "bol" ficam na subárvore desse nó (FREDKIN, 1960).

Os nós não guardam palavras inteiras. A palavra fica espalhada no caminho, uma
letra por aresta. Isso cria uma dúvida. O nó de "bol" existe, porque "bolo"
passa por ele, mas "bol" não é uma palavra. Para separar os dois casos, cada
nó guarda um `bool fim`, que é verdadeiro quando alguma palavra **termina**
ali (ZIVIANI, 2010, cap. 5). O nó do `o` depois de "bol" tem `fim` verdadeiro,
porque "bolo" é palavra. O nó de "bol" tem `fim` falso.

Falta saber como achar o filho de uma letra. Com letras minúsculas sem acento,
cada nó tem um vetor de 26 ponteiros, um por letra. O filho da letra `c` fica
em `filho[c - 'a']`. Essa conta transforma `'a'` em 0, `'b'` em 1, e assim até
`'z'` em 25 (CORTÉS, 2015). Um ponteiro `NULL` quer dizer que nenhuma palavra
continua por aquela letra.

Com isso, as operações ficam curtas. Para **inserir** uma palavra, desça letra
por letra, sempre pelo filho da letra da vez. Se o filho não existe, crie. No
fim da palavra, marque `fim = true` no nó onde você parou. Para **buscar**,
desça do mesmo jeito. Se faltar um filho no meio, a palavra não existe. Se
você chegar ao fim do texto, a resposta é o `fim` daquele nó (ZIVIANI, 2010,
cap. 5).

O **autocompletar** junta as duas ideias:

1. Desça até o nó do prefixo digitado.
2. Passe por toda a subárvore dele, filho por filho, de `a` a `z`, montando as
   letras do caminho.
3. Cada vez que encontrar um nó com `fim` verdadeiro, imprima a palavra
   montada.

Como os filhos são visitados em ordem alfabética, as sugestões já saem
ordenadas.

A vantagem da trie é o custo. Inserir e buscar custam **O(L)**, em que L é o
tamanho da palavra, porque você desce um nó por letra. Esse custo **não
depende de quantas palavras** existem: "bolsa" desce 5 nós num dicionário de
10 palavras ou de 100 mil. Uma BST com 100 mil palavras faria umas 17
comparações de strings, e cada comparação pode olhar várias letras
(SEDGEWICK; WAYNE, 2011).

A desvantagem é a memória. Cada nó, com 26 ponteiros e o `fim`, ocupa 216
bytes. Quase todos os ponteiros são `NULL`, porque poucas letras aparecem
depois de cada prefixo. Oito palavras curtas cabem em 45 bytes como strings.
Numa trie, elas ocupam 22 nós, quase 5 KB. Dá para gastar bem menos guardando
os filhos de outro jeito: numa lista, como no primeiro filho, próximo irmão
(assunto 0144), ou numa BST por nó, que é a árvore ternária. Em troca, achar o
filho de uma letra leva mais passos.

> [!WARNING]
> Achar o nó não é achar a palavra: a busca olha o `fim`
> (`return n != NULL && n->fim;`). E o índice só vale de `'a'` a `'z'`:
> `'B' - 'a'` dá -31 e `'ã'` não é um `char` só em UTF-8.

{{exemplo}}

Um teclado guarda bolo, bola, bolsa, boleto, bom, bombom, pão e pastel (sem
acento: `pao`). No ramo do `b`, o caminho verde é o prefixo "bol". Os nós
verdes marcam o fim de uma palavra:

{{ideia}}

O nó e a inserção, em `trie.c` (o `calloc` deixa os ponteiros `NULL` e `fim`
falso):

```c
typedef struct NoTrie {
    struct NoTrie *filho[TRIE_LETRAS]; // filho['c' - 'a'] segue a letra c
    bool fim;                          // uma palavra termina aqui?
} NoTrie;

bool trie_insere(NoTrie *r, const char *palavra) {
    for (const char *p = palavra; *p != '\0'; p++) { // confere antes de mexer
        if (*p < 'a' || *p > 'z') {
            return false;
        }
    }
    for (; *palavra != '\0'; palavra++) {
        int i = *palavra - 'a';
        if (r->filho[i] == NULL) {
            r->filho[i] = trie_cria(); // o caminho ainda não existe: cria
        }
        r = r->filho[i];
    }
    r->fim = true; // marca o fim da palavra
    return true;
}
```

O cliente monta o dicionário e testa três textos:

```c
#include <stdio.h>
#include "trie.h"

int main(void) {
    const char *dicionario[] = {"bolo", "bola", "bolsa", "boleto", "bom", "bombom", "pao", "pastel"};
    NoTrie *teclado = trie_cria();
    for (int i = 0; i < 8; i++) {
        trie_insere(teclado, dicionario[i]);
    }

    const char *testes[] = {"bol", "bom", "pa"};
    for (int i = 0; i < 3; i++) {
        printf("\"%s\": palavra? %s | sugestões:", testes[i],
               trie_busca(teclado, testes[i]) ? "sim" : "não");
        trie_autocompleta(teclado, testes[i], 4);
        printf("\n");
    }
    printf("Nós: %d (%zu bytes cada)\n", trie_nos(teclado), sizeof(NoTrie));

    trie_libera(teclado);
    return 0;
}
// Saída:
// "bol": palavra? não | sugestões: bola boleto bolo bolsa
// "bom": palavra? sim | sugestões: bom bombom
// "pa": palavra? não | sugestões: pao pastel
// Nós: 22 (216 bytes cada)
```

O fluxograma mostra a inserção de "bom". O `b` e o `o` já existem. O `m` é
novo e recebe `fim = true`:

{{fluxograma}}

{{confira}}

1. A trie guarda `sol` e `solar`. A busca por `sola` devolve verdadeiro ou falso?

<details><summary>Resposta</summary>

Devolve falso. O nó de `sola` existe, porque `solar` passa por ele, mas o `fim` dele é falso.

</details>

2. A trie guarda `sol`, `solar`, `soldado` e `sapo`. O que o autocompletar imprime para o prefixo `sol`, e em que ordem?

<details><summary>Resposta</summary>

Imprime `sol`, `solar` e `soldado`, nessa ordem. Os filhos são visitados de `a` a `z`, e o `sapo` fica fora da subárvore de `sol`.

</details>

3. O que acontece ao inserir `Sol`, com `S` maiúsculo, numa trie com `filho[c - 'a']`?

<details><summary>Resposta</summary>

O índice é `'S' - 'a'`, que vale -14. Isso lê e escreve fora do vetor `filho`. A trie só aceita letras de `'a'` a `'z'`.

</details>
