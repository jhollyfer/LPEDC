## 0064 · Union

Um pagamento numa loja é feito por Pix, **ou** por cartão, **ou** por boleto. Nunca pelos três
ao mesmo tempo. Se você guardar isso numa struct com os dados dos três meios, cada pagamento
ocupa dois terços de espaço que nunca vai usar. Há também outro problema, diferente: você quer
pegar os mesmos bytes da memória e ler de dois jeitos, como um número inteiro e como uma
sequência de bytes separados.

Pense numa mesa de coworking. De manhã ela é usada por uma designer. À tarde, por um programador.
O espaço é um só, e quando um chega, o que o outro deixou em cima sai do lugar. A **union**
(união) faz isso com a memória. Você declara a union igual à struct, mas **todos os campos
começam no mesmo endereço** e dividem os mesmos bytes. Por isso só um campo guarda um valor com
sentido por vez (BACKES, 2013, cap. 8).

```c
typedef union {
    uint32_t numero;        // 4 bytes
    unsigned char bytes[4]; // os MESMOS 4 bytes
} Endereco;
```

Compare com a struct. Na struct, cada campo tem o seu pedaço, um depois do outro, e o tamanho é
a soma dos campos (mais o preenchimento). Na union, os campos ficam uns sobre os outros, e o
tamanho é o do **maior campo**, arredondado ao alinhamento (DEITEL; DEITEL, 2011, cap. 10). Em
`Endereco`, os dois campos têm 4 bytes, e `sizeof(Endereco)` dá 4, não 8.

A union tem dois usos (KERNIGHAN; RITCHIE, 1988, cap. 6). O primeiro é **economizar espaço**
quando o dado é uma coisa ou outra, como o pagamento. O segundo é **olhar os mesmos bytes de dois
jeitos**: você grava `numero` e lê `bytes[0]`, `bytes[1]`... sem fazer conta de divisão e resto.
A union não gera código para isso. `ip.numero` e `ip.bytes[0]` estão no mesmo endereço. O que
muda é só o tipo com que o programa lê aqueles bytes.

O primeiro uso tem uma dificuldade: a union não guarda qual campo foi gravado por último. Olhando
só para ela, você não tem como saber. A solução é a **union etiquetada**. Ela é uma struct com
duas partes: um **enum** que diz qual campo vale (a etiqueta) e, ao lado, a union com os dados.
Antes de ler, o programa olha a etiqueta. Quem confere é você: o compilador não verifica nada
(KERNIGHAN; RITCHIE, 1988, cap. 6).

O segundo uso mostra como a máquina guarda um número. O IP 192.168.0.10 é, para o computador, um
número de 32 bits: `0xC0A8000A` (C0 = 192, A8 = 168, 00 = 0, 0A = 10). Grave esse número em
`ip.numero` e leia `ip.bytes` num PC comum. Os bytes saem `0A 00 A8 C0`, de trás para frente. A
ordem em que os bytes de um número ficam na memória se chama **endianness**. No **little-endian**
(Intel, AMD e quase todo ARM), o byte **menos** significativo fica no endereço menor. Por isso o
`0A` do final vem primeiro. No **big-endian**, a ordem é a mesma em que você lê o número,
`C0 A8 00 0A` (LINUX MAN-PAGES PROJECT, s.d.). Nenhuma das duas é a certa: é uma escolha de quem
projetou o processador.

A diferença importa quando dois computadores trocam números. A rede usa big-endian. As funções
`htonl` e `ntohl`, de `<arpa/inet.h>`, convertem um número de 32 bits: a primeira passa da ordem
da máquina para a ordem da rede, e a segunda faz o caminho de volta (LINUX MAN-PAGES PROJECT,
s.d.). Numa máquina big-endian elas não fazem nada. Numa little-endian, invertem os bytes.

> [!WARNING]
> Numa union, escrever num campo **estraga** os outros. Numa union para
> economizar espaço, ler um campo diferente do último gravado dá lixo, e o C
> não avisa: guarde um enum com a etiqueta e confira antes de ler. E ler os
> bytes de um número depende da endianness: a saída muda entre máquinas.

{{exemplo}}

O IP 192.168.0.10 é um número de 32 bits, `0xC0A8000A`. O programa grava esse número em
`ip.numero` e lê por `ip.bytes`. Veja a ordem dos bytes na memória:

{{ideia}}

```c
#include <stdint.h>
#include <stdio.h>

// os dois campos começam no MESMO endereço: são dois jeitos de ler 4 bytes
typedef union {
    uint32_t numero;
    unsigned char bytes[4];
} Endereco;

int main(void) {
    Endereco ip;
    ip.numero = 0xC0A8000A; // 192.168.0.10, escrito como um número só

    printf("sizeof: %zu bytes\n", sizeof ip);
    printf("numero: 0x%08X\n", (unsigned)ip.numero);
    printf("bytes na memória:");
    for (int i = 0; i < 4; i++) {
        printf(" %02X", ip.bytes[i]); // lê os mesmos 4 bytes, um por um
    }
    printf("\n");

    if (ip.bytes[0] == 0x0A) {
        printf("little-endian: o byte menos significativo vem primeiro\n");
    } else {
        printf("big-endian: o byte mais significativo vem primeiro\n");
    }

    ip.bytes[3] = 10; // muda um byte: o número inteiro muda junto
    printf("depois de bytes[3] = 10: 0x%08X\n", (unsigned)ip.numero);
    return 0;
}
// Saída (num PC Intel/AMD ou ARM):
// sizeof: 4 bytes
// numero: 0xC0A8000A
// bytes na memória: 0A 00 A8 C0
// little-endian: o byte menos significativo vem primeiro
// depois de bytes[3] = 10: 0x0AA8000A
```

A pergunta sobre o primeiro byte descobre a endianness da máquina. Numa máquina big-endian, o
mesmo programa seguiria pelo outro caminho:

{{fluxograma}}

{{confira}}

1. Quanto dá `sizeof(union { int i; double d; })` num PC de 64 bits?

<details><summary>Resposta</summary>

Dá 8. O tamanho da union é o do maior campo, e o `int` fica sobre os primeiros 4 bytes do `double`.

</details>

2. Depois de `u.i = 5; u.d = 2.5;`, `u.i` ainda vale 5?

<details><summary>Resposta</summary>

Não. Gravar `u.d` escreveu por cima dos mesmos bytes, e `u.i` passa a ser um pedaço dos bytes do `2.5`, com valor que depende da máquina. A union só guarda um campo por vez.

</details>

3. Num PC little-endian, você grava `numero = 300` (`0x0000012C`) numa `Endereco`. Quanto vale `bytes[0]`?

<details><summary>Resposta</summary>

Vale `0x2C`, que é 44. No little-endian o byte menos significativo fica no endereço menor, e `bytes[1]` vale 1.

</details>
