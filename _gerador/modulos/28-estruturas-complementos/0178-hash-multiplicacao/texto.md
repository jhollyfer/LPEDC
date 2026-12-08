## 0178 · Hash: divisão e multiplicação

A tabela de dispersão do assunto 0105 só é rápida se a função hash espalhar as chaves pelos
baldes. Imagine um atacadão que registra fardos de 16 unidades pelo número do último item: 16,
32, 48, até 160. Com 16 baldes e `k % 16`, os dez fardos caem todos no balde 0. A lista desse
balde fica com dez nós e a busca volta a custar O(n). A conta está certa. O erro foi a escolha
do tamanho da tabela. Aqui você aprende a escolher esse tamanho e conhece um método que depende
menos dele.

O **método da divisão** é o que você já usou: **h(k) = k mod m**, em que `m` é o número de
baldes. É uma conta só e roda rápido. Mas o resultado depende muito do valor de `m` (CORMEN et
al., 2024, cap. 11). Alguns valores são ruins, e o motivo aparece quando você olha a chave em
binário.

Se `m = 2^p`, o resto da divisão por `m` é formado só pelos **p bits de baixo** de `k`. Em C,
`k % 16` dá o mesmo que `k & 15`. Os outros bits são ignorados. Os fardos de 16 em 16 têm os 4
bits de baixo sempre zero, e por isso colidem todos. Com `m = 10^d` acontece o mesmo em decimal:
só os d últimos dígitos contam. Com m = 100, todo preço terminado em 00 cai no balde 0. Já
`m = 2^p - 1` é ruim para textos tratados como números: trocar duas letras de lugar não muda o
balde (CORMEN et al., 2024, cap. 11).

A regra do Cormen para o método da divisão é escolher um **primo longe de uma potência de 2**.
Exemplo: você espera umas 2000 chaves e aceita uns 3 por balde. Então precisa de uns 667 baldes.
O 673 é primo e fica longe de 512 e de 1024, então serve (CORMEN et al., 2024, cap. 11).

O **método da multiplicação** depende menos da escolha de `m`. Ele usa uma constante `A`, com
`0 < A < 1`, e tem três passos:

1. Multiplique a chave por `A`.
2. Fique só com a **parte fracionária** do produto, quer dizer, o que vem depois da vírgula
   (escreve-se `k·A mod 1`).
3. Multiplique isso por `m` e jogue fora as casas decimais.

A fórmula é **h(k) = ⌊m · (k·A mod 1)⌋**. A parte fracionária de `k·A` depende de todos os
dígitos de `k`, não só dos últimos. Por isso `m` pode ser qualquer valor, até uma potência de 2
(CORMEN et al., 2024, cap. 11).

Qualquer `A` entre 0 e 1 funciona, mas alguns espalham melhor. Knuth sugere **A ≈ (√5 − 1) / 2 =
0,6180339887...**, o inverso da razão áurea. Com ele, chaves seguidas caem longe umas das outras
e cobrem a tabela inteira (KNUTH, 1998). Veja a chave 10 com m = 16. Primeiro, 10 · A =
6,180339... Depois, a parte fracionária é 0,180339... Por fim, vezes 16 dá 2,88..., e o balde é
2.

Em `double`, essa conta é lenta e pode sofrer arredondamento. Na prática se usa uma versão só
com inteiros. Com palavras de 32 bits e `m = 2^p`, troque `A` pela constante inteira **s = ⌊A ·
2^32⌋ = 2654435769**. O produto `k · s` tem até 64 bits. Os 32 bits de baixo representam, em
binário, a parte fracionária de `k·A`. Os **p bits mais altos** desses 32 são o balde. Em C isso
sai em dois passos. Primeiro, um `uint32_t` já guarda só os 32 bits de baixo do produto. Depois,
um deslocamento à direita de `32 - p` posições deixa só os p bits de cima (KNUTH, 1998):

```c
uint32_t k = 10, s = 2654435769u;
uint32_t produto = k * s;           // a conta é feita mod 2^32
printf("%u\n", produto >> (32 - 4)); // m = 16 = 2^4: os 4 bits de cima
// 2
```

O resultado é o mesmo da conta em `double`: balde 2. Não há nenhuma divisão: só uma
multiplicação e um deslocamento. O processador faz as duas bem mais depressa que uma divisão.

> [!WARNING]
> O produto **tem que ser `uint32_t`**. A constante 2654435769 não cabe em `int`. Sem o `u`, ela
> é `long`: `k * 2654435769` sai com 64 bits e, com `k = 10`, o `>> (32 - 4)` devolve 98, não 2.
> Guardada num `int`, ela vira -1640531527 (o gcc avisa). Se `k` também for `int`, o produto estoura já
> com `k = 2`, e isso é comportamento indefinido. Outra coisa: pegue os bits **de cima** (`>> (32 - p)`), não
> os de baixo (`& (m - 1)`). Os de baixo repetem o problema da divisão por 2^p.

{{exemplo}}

Um atacadão registra fardos de 16 unidades pelo número do último item: 16, 32, 48 até 160. Com
`k % 16`, os dez caem no balde 0. O programa passa os fardos por três contas: divisão por 16,
divisão por 13 e multiplicação com m = 16. O desenho mostra a conta do fardo 48:

{{ideia}}

No `espalha.c`, as duas multiplicações:

```c
int esp_multiplicacao(uint32_t k, int m) {
    double produto = k * ESP_A;
    double fracao = produto - floor(produto); // k*A mod 1: só a parte depois da vírgula
    return (int)(m * fracao);
}

int esp_mult_desloca(uint32_t k, int p) {
    uint32_t produto = k * ESP_S; // unsigned: a conta é feita mod 2^32, sem estouro
    return (int)(produto >> (32 - p));
}
```

O programa do atacadão:

```c
#include <stdio.h>
#include "espalha.h"

int main(void) {
    int div16[16] = {0}, div13[13] = {0}, mult16[16] = {0};
    printf("fardo | k %% 16 | k %% 13 | multiplicação (m = 16)\n");
    for (uint32_t k = 16; k <= 160; k += 16) {
        int a = esp_divisao(k, 16), b = esp_divisao(k, 13), c = esp_mult_desloca(k, 4);
        div16[a]++;
        div13[b]++;
        mult16[c]++;
        printf("%5u | %6d | %6d | %d\n", k, a, b, c);
    }
    printf("Balde mais cheio: %d | %d | %d\n", esp_maior_balde(div16, 16),
           esp_maior_balde(div13, 13), esp_maior_balde(mult16, 16));
    return 0;
}
// Saída:
// fardo | k % 16 | k % 13 | multiplicação (m = 16)
//    16 |      0 |      3 | 14
//    32 |      0 |      6 | 12
//    48 |      0 |      9 | 10
//    64 |      0 |     12 | 8
//    80 |      0 |      2 | 7
//    96 |      0 |      5 | 5
//   112 |      0 |      8 | 3
//   128 |      0 |     11 | 1
//   144 |      0 |      1 | 15
//   160 |      0 |      4 | 14
// Balde mais cheio: 10 | 1 | 2
```

Com 16, os dez fardos caem num balde só. Com 13, não há colisão. Com a multiplicação, há uma (16
e 160). O fluxograma segue a função em ordem: confere o `p` (deslocar 32 bits ou mais é
indefinido), multiplica, deixa o `uint32_t` cortar o produto e desloca:

{{fluxograma}}

{{confira}}

1. Com `k % 8`, onde caem as chaves 8, 16, 24 e 32? Que tamanho de tabela resolve?

<details><summary>Resposta</summary>

Todas caem no balde 0, porque `k % 8` guarda só os 3 bits de baixo, e esses números têm esses bits zerados. Com `m = 7`, que é primo, elas caem nos baldes 1, 2, 3 e 4.

</details>

2. Com `s = 2654435769u`, `k = 1` e `m = 16`, em que balde cai a chave? Confira com a conta em `double`.

<details><summary>Resposta</summary>

No balde 9. O produto `1 * s` cabe em 32 bits, e `s >> 28` dá 9. Em `double`, `0,618... * 16 = 9,88...`, e a parte inteira também é 9.

</details>

3. Por que o produto da multiplicação precisa ser `uint32_t`, e não `int`?

<details><summary>Resposta</summary>

Porque a conta tem que dar a volta módulo 2³², e isso só é definido para tipos sem sinal. Com `int`, o produto estoura, e estouro de inteiro com sinal é comportamento indefinido.

</details>
