## 0003 · Tipos e limites

Toda variável tem um tamanho fixo, e tamanho fixo quer dizer que existe um
limite. Se o número que você quer guardar não cabe, o C não aumenta a
variável. Ele guarda só o pedaço que cabe e segue em frente, muitas vezes sem
avisar. Para escolher o tipo certo, você precisa saber como o número fica na
memória e até onde cada tipo vai.

Pense no odômetro de um carro antigo, com cinco rodinhas de 0 a 9. Ele mede
até 99.999 km. No quilômetro seguinte, todas as rodinhas voltam a zero e o
painel mostra 00000. O carro andou, mas o mostrador não tem casa para o
número novo. A memória do computador funciona do mesmo jeito, só que as
rodinhas têm duas posições em vez de dez.

Cada rodinha é um **bit**, uma chave que vale 0 ou 1. Oito bits formam um
**byte**. Com `n` bits cabem 2ⁿ combinações diferentes. Por isso um byte
guarda 256 valores, de 0 a 255 (FEOFILOFF, 2009, ap. C). Dois bytes guardam
65.536 valores. Quatro bytes guardam mais de 4 bilhões.

O inteiro fica na memória em **binário**, a base 2. Na base 10, cada casa
vale dez vezes a casa da direita (unidade, dezena, centena). Na base 2, cada
casa vale o **dobro** da casa da direita: 1, 2, 4, 8, 16, 32, 64, 128. Para
ler um binário, some as casas que têm 1: `00001101` é 8 + 4 + 1 = 13
(FEOFILOFF, 2009, ap. C). Com os oito bits ligados, `11111111`, a soma dá
255, o maior valor de um byte.

| casa | 2⁷ | 2⁶ | 2⁵ | 2⁴ | 2³ | 2² | 2¹ | 2⁰ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| vale | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Escrever em binário cansa, então existe uma forma abreviada: o
**hexadecimal**, a base 16. Os dígitos vão de 0 a 9 e depois de A (10) a
F (15). Cada dígito hexadecimal equivale a exatamente 4 bits. Por isso um byte
cabe em dois dígitos: `1111 1111` é `FF`. No C, um número em hexadecimal
começa com `0x`, e `0xFF` vale 255 (DEITEL; DEITEL, 2011).

Faltam os negativos. O C guarda os inteiros com sinal em **complemento de
dois**. Nesse formato, o bit mais à esquerda vale um número negativo. Num
byte, ele vale -128 em vez de +128. Assim, `10000000` é -128 e `11111111` é
-128 + 127 = -1 (FEOFILOFF, 2009, ap. C). É por isso que a faixa não é igual
dos dois lados: ela vai de -128 a 127, com um negativo a mais. É por isso
também que o mesmo byte `0xFF` vale 255 num `unsigned char` e -1 num `char`.
Os bits são iguais. O tipo decide como ler esses bits.

O tamanho do tipo decide a **faixa** dele, quer dizer, o menor e o maior
valor que ele guarda. Os **modificadores** ajustam o `int`. O `short` usa
menos bytes. O `long` e o `long long` usam mais. O `unsigned` troca os
negativos por mais positivos, quase o dobro (BACKES, 2013). Sem modificador o
tipo tem sinal: `int` e `signed int` são o mesmo tipo. Num PC Linux de 64
bits:

| Tipo (PC Linux 64 bits) | Bytes | Faixa |
| --- | --- | --- |
| `char` | 1 | -128 a 127 |
| `unsigned char` | 1 | 0 a 255 |
| `short` | 2 | -32.768 a 32.767 |
| `unsigned short` | 2 | 0 a 65.535 |
| `int` | 4 | cerca de ±2,1 bilhões |
| `long` / `long long` | 8 | cerca de ±9,2 quintilhões |

Esses números valem para essa máquina, não para todas. O padrão do C só
garante tamanhos **mínimos**: o `int` pode ter 2 bytes num
microcontrolador, e o `long` tem 4 bytes no Windows. Por isso existem dois
cabeçalhos (ISO/IEC, 2018). O **`<limits.h>`** traz os limites reais da
máquina em que o programa é compilado, como `INT_MAX` e `USHRT_MAX`. O
**`<stdint.h>`** traz tipos com o tamanho exato no nome: `int8_t`,
`uint16_t`, `int32_t`, `int64_t`.

Passar do limite do tipo se chama **overflow**, ou estouro. Num tipo
`unsigned`, o C garante o comportamento do odômetro: o valor dá a volta e
recomeça do zero. Um `unsigned short` em 65.535 tem os 16 bits ligados.
Somar 1 pede um 17º bit, que não existe, e o resultado vira 0. Num tipo com
sinal, o padrão não promete nada. O estouro é **comportamento indefinido**,
quer dizer, o programa pode fazer qualquer coisa (ISO/IEC, 2018).

> [!WARNING]
> Estouro em tipo com sinal não dá a volta com garantia:
> `int x = INT_MAX; x = x + 1;` é comportamento indefinido. Costuma virar
> -2147483648, mas não conte com isso. Com as flags de estudo, o gcc acusa
> `signed integer overflow`. Escolha um tipo que caiba.

{{exemplo}}

A catraca de um estádio conta torcedores num `unsigned short` (16 bits). No
65.536º torcedor, o bit de cima não cabe e o painel volta a zero:

{{ideia}}

```c
#include <stdio.h>
#include <limits.h>

int main(void) {
    unsigned short catraca = 65535; // 16 bits, todos ligados
    printf("Maior unsigned short: %d\n", USHRT_MAX);
    printf("Catraca: %d (0x%X)\n", catraca, catraca);

    catraca = catraca + 1; // 65536 não cabe em 16 bits
    printf("Mais um torcedor: %d\n", catraca);

    int publico = 78838; // int tem 32 bits: sobra espaço
    printf("Público: %d (o int vai até %d)\n", publico, INT_MAX);
    return 0;
}
// Saída:
// Maior unsigned short: 65535
// Catraca: 65535 (0xFFFF)
// Mais um torcedor: 0
// Público: 78838 (o int vai até 2147483647)
```

Quem decide "cabe em 16 bits?" é o hardware. Se não cabe, ele guarda só os 16
bits de baixo, sem avisar:

{{fluxograma}}

{{confira}}

1. Um contador de visitas é `int` (32 bits) e está em 2147483647. Alguém soma 1. O que acontece?

<details><summary>Resposta</summary>

É estouro de inteiro com sinal, que o C trata como comportamento indefinido. Na prática quase sempre volta para -2147483648. Se o número pode passar do limite, use `long long`.

</details>

2. Por que `0.1 + 0.2 == 0.3` dá falso com `double`?

<details><summary>Resposta</summary>

Esses números não têm representação exata em binário, então cada um é guardado aproximado. A soma das aproximações difere de 0.3 na última casa. Compare a diferença com uma tolerância pequena.

</details>

3. Que tipo você usaria para guardar a quantidade de alunos de uma turma, o saldo em reais de uma conta e a letra do conceito (A a E)?

<details><summary>Resposta</summary>

`int` para a quantidade, `double` para o saldo (ou `long long` em centavos, para evitar arredondamento) e `char` para a letra.

</details>
