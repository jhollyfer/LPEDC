## 0053 · Pilha e heap

Sexta à noite, restaurante cheio. O garçom anota o pedido da mesa 4 num bloquinho, arranca a
folha e prende a comanda no balcão da cozinha. O bloquinho volta limpo para o bolso. A comanda
fica no balcão até alguém pagar a conta e jogá-la fora. Um programa usa a memória do mesmo jeito.
Existe o rascunho, que só dura enquanto uma função trabalha. E existe o dado que precisa continuar
vivo depois que a função termina. Até aqui você só usou o primeiro tipo. Este módulo trata do
segundo.

A memória de um programa é dividida em partes. Quando o programa começa, o sistema operacional
entrega a ele uma faixa de endereços dividida em **regiões**. Cada região tem um dono e um tempo
de vida próprios (CELES; RANGEL, 2002). A região de **código** guarda as instruções e os literais
de string, como `"bom dia"` (assunto 0048). Ela é só de leitura. A região de **dados** guarda as
variáveis globais e as `static`. As outras duas regiões são a pilha e o heap, e são elas que
importam neste assunto.

A **pilha** (*stack*) você conhece do assunto 0031. A cada chamada de função, ela empilha um
**quadro** (*frame*, em inglês), quer dizer, o espaço com as variáveis locais e os parâmetros
daquela chamada. No `return`, o quadro é desempilhado. É o bloquinho do garçom. A pilha é
automática, porque você não precisa pedir nem devolver nada, e é rápida. Mas tem dois limites.
Primeiro, o quadro some no `return`. Por isso nada que mora nele continua existindo depois da
função. Segundo, a pilha é pequena. No Linux são 8 MiB por padrão: o comando `ulimit -s` mostra
`8192`, em KiB (CELES; RANGEL, 2002). Um vetor local de 20 MB não cabe nela.

O **heap** é o balcão da cozinha. É um depósito do tamanho da memória livre da máquina. Com o
programa já rodando, você pede ao heap um bloco de N bytes. Em troca, recebe o **endereço** desse
bloco. Você guarda o endereço num ponteiro e usa o bloco como vetor. O bloco não pertence a
nenhuma função. Ele fica vivo até você devolvê-lo com `free` (BACKES, 2013, cap. 11). Por isso dá
para criar um dado numa função e usá-lo em outra, mesmo depois que a primeira já retornou. Como
pedir e devolver está no assunto 0054.

Cada um desses três jeitos de conseguir memória tem um nome. A alocação **estática** acontece na
região de dados. O tamanho e o endereço ficam fixos desde a compilação. A alocação **automática**
acontece na pilha, a cada chamada de função. A alocação **dinâmica** acontece no heap, na hora em
que você pede (CELES; RANGEL, 2002). A tabela resume as quatro regiões:

| Região | O que guarda | Quem cria e quem apaga | Dura |
| --- | --- | --- | --- |
| **código** | as instruções e os literais (`"bom dia"`) | o compilador | o programa todo, só leitura |
| **dados** | globais e `static` | o compilador | o programa todo |
| **heap** | blocos pedidos com `malloc` | **você** pede e **você** devolve | até o `free` |
| **pilha** | locais e parâmetros (os quadros) | a chamada e o `return` | enquanto a função roda |

A coluna "Quem cria e quem apaga" traz uma responsabilidade nova para você. O C não tem
**coletor de lixo** (*garbage collector*), quer dizer, um mecanismo que apaga sozinho o que
ninguém mais usa. Tudo o que você tira do heap, você devolve com `free`. O bloco que você esquece
de devolver continua ocupado até o programa acabar (FEOFILOFF, 2009, ap. F).

> [!WARNING]
> Nunca devolva o endereço de uma variável local. Em `char senha[8]; ... return
> senha;`, o endereço aponta para um quadro que deixa de existir no `return`. O gcc avisa
> (`function returns address of local variable`) e devolve `NULL` no lugar.
> Há três saídas: quem chama empresta o vetor, a variável vira `static` ou o bloco
> vem do heap.

{{exemplo}}

A função `abrir_comanda` monta a comanda da mesa 4 com três itens (R$ 18, 25 e 7). A variável
`itens` mora na pilha. Os valores vão para um bloco no heap. O contador `pedidos_do_dia` mora na
região de dados:

{{ideia}}

```c
#include <stdio.h>
#include <stdlib.h>

int pedidos_do_dia = 0; // DADOS: existe do começo ao fim do programa

int *abrir_comanda(int mesa) {
    int itens = 3; // PILHA: some quando a função retorna
    int *comanda = malloc(itens * sizeof(int)); // o bloco fica no HEAP
    if (comanda == NULL) {
        return NULL;
    }
    comanda[0] = 18; // suco
    comanda[1] = 25; // prato feito
    comanda[2] = 7;  // pudim
    pedidos_do_dia++;
    printf("Mesa %d: comanda com %d itens\n", mesa, itens);
    return comanda; // o endereço volta; o bloco continua vivo no heap
}

int main(void) {
    int *comanda = abrir_comanda(4); // PILHA: o ponteiro mora no frame de main
    if (comanda == NULL) {
        printf("Sem memória\n");
        return 1;
    }
    int total = comanda[0] + comanda[1] + comanda[2];
    printf("Total: R$ %d\n", total);
    printf("Pedidos do dia: %d\n", pedidos_do_dia);
    free(comanda); // devolve o bloco ao heap
    return 0;
}
// Saída:
// Mesa 4: comanda com 3 itens
// Total: R$ 50
// Pedidos do dia: 1
```

O quadro de `abrir_comanda` é criado na chamada e some no `return`. O bloco do heap continua
existindo depois do `return` e só acaba no `free`:

{{fluxograma}}

{{confira}}

1. `int *f(void) { int x = 5; return &x; }` e, no `main`, `printf("%d", *f());`. Por que é erro?

<details><summary>Resposta</summary>

O `x` mora no quadro de `f`, que some no `return`, então o endereço devolvido aponta para uma memória que já não é sua. O gcc avisa `function returns address of local variable`. Para o valor sobreviver, peça o bloco ao heap com `malloc`.

</details>

2. Em `int v = 3; int *p = malloc(sizeof *p); *p = v;`, onde mora cada um: `v`, `p` e o bloco apontado por `p`?

<details><summary>Resposta</summary>

`v` e `p` moram na pilha, no quadro da função. O bloco de 4 bytes mora no heap. Só o bloco precisa de `free`, porque o quadro se desfaz sozinho no `return`.

</details>

3. Um programa precisa de um vetor de 3 milhões de `int` (12 MB). Declarar como variável local resolve?

<details><summary>Resposta</summary>

Não. A pilha tem 8 MiB por padrão no Linux, e 12 MB não cabem. Peça os bytes ao heap com `malloc(3000000 * sizeof(int))`.

</details>
