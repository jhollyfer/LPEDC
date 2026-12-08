## 0032 · Recursão

Cinco amigos vão ao cinema e querem saber de quantos jeitos podem sentar nas
cinco cadeiras. O primeiro tem 5 escolhas. Depois que ele senta, o problema
fica **igual, mas menor**: contar de quantos jeitos 4 pessoas sentam em 4
cadeiras. O segundo tem 4 escolhas, e o problema diminui de novo, até sobrar 1
pessoa com 1 jeito. A resposta é 5 × 4 × 3 × 2 × 1 = 120, o **fatorial** de 5,
escrito 5!.

O raciocínio foi: "para resolver o de 5, resolvo o de 4 e multiplico por 5".
Você descreveu o problema usando ele mesmo, em tamanho menor. Uma **função
recursiva** faz isso: resolve um problema chamando **a si mesma** com uma
versão menor dele (DEITEL; DEITEL, 2011, cap. 5). Pense numa boneca russa. Para
chegar à menor, você abre uma boneca e encontra outra igual, só que menor.
Repete até a última, que não abre.

Toda função recursiva tem duas partes (FEOFILOFF, 2009, cap. 5). O **caso
base** é o problema pequeno o bastante para responder direto, sem nova
chamada: com 1 pessoa, há 1 jeito. É a boneca que não abre. O **caso
recursivo** troca o problema por um menor e usa a resposta dele: para `n`
pessoas, a resposta é `n * fatorial(n - 1)`. Em C, as duas partes cabem num
`if`: se `n <= 1`, devolva 1; senão, devolva `n * fatorial(n - 1)`.

Uma regra não pode falhar: cada chamada tem de chegar **mais perto** do caso
base (FEOFILOFF, 2009, cap. 5). No fatorial, o `n` diminui 1 a cada chamada e
acaba chegando a 1. Se o problema não diminui, ou diminui sem nunca cair no
caso base, a função chama a si mesma para sempre.

Na hora de escrever, **confie na função** (FEOFILOFF, 2009, cap. 5). Não
tente seguir todas as chamadas de cabeça, porque são muitas, uma dentro da
outra. Faça assim:

1. Suponha que `fatorial(n - 1)` já funciona.
2. Pense em como montar a resposta de `n` com essa resposta na mão.
3. Confira o caso base em separado.

Se os dois estão certos, a função está certa para qualquer `n`. É o mesmo
raciocínio da indução matemática.

Por dentro, a chamada recursiva é uma chamada comum. Cada uma ganha **seu
próprio quadro** na pilha do assunto 0031 (BACKES, 2013, cap. 9). Na **ida**,
`fatorial(5)` chama `fatorial(4)`, que chama `fatorial(3)`, e a pilha cresce
até `fatorial(1)`. Nesse ponto há cinco quadros de `fatorial` ao mesmo tempo,
cada um com o seu `n`. Todos estão parados, menos o do topo. Na **volta**, o
caso base devolve 1. Depois cada quadro recebe a resposta de cima, multiplica
pelo seu `n` e devolve ao de baixo: 1, 2, 6, 24, 120.

Recursão e laço resolvem os mesmos problemas. Todo cálculo recursivo pode ser
reescrito com repetição, e vice-versa (TENENBAUM; LANGSAM; AUGENSTEIN, 1995,
cap. 3). A diferença está no custo e na clareza. A recursão gasta memória
proporcional à **profundidade**, quer dizer, ao número de chamadas abertas ao
mesmo tempo. `fatorial(5)` ocupa 5 quadros de uma vez, e um laço usaria um só.
A recursão compensa quando o problema já é recursivo por natureza, como passar
por uma árvore ou dividir um vetor ao meio. Nesses problemas, a versão com laço
fica bem mais difícil de ler.

O tipo também põe um limite. O fatorial cresce muito depressa: 12! =
479.001.600 cabe num `int` de 32 bits, mas 13! = 6.227.020.800 passa do
máximo de 2.147.483.647 e estoura.

> [!WARNING]
> Caso base que nunca chega. Com `if (n == 1)` no lugar de `if (n <= 1)`,
> `fatorial(0)` chama `fatorial(-1)`, `fatorial(-2)`... e não para. Cada
> chamada empilha um quadro, a pilha acaba e o programa morre com **stack
> overflow** (`Segmentation fault`).

{{exemplo}}

Os 5 amigos podem sentar nas 5 cadeiras de 5 × 4 × 3 × 2 × 1 = 120 jeitos. Na
ida a pilha cresce até `fatorial(1)`. Na volta cada quadro multiplica e
devolve: 1, 2, 6, 24, 120:

{{ideia}}

```c
#include <stdio.h>

int fatorial(int n) {
    if (n <= 1) {
        return 1; // caso base: resolve direto, sem chamar ninguém
    }
    return n * fatorial(n - 1); // caso recursivo: um problema menor
}

int main(void) {
    printf("5 amigos: %d jeitos\n", fatorial(5));
    printf("12 amigos: %d jeitos\n", fatorial(12)); // o maior que cabe num int
    return 0;
}
// Saída:
// 5 amigos: 120 jeitos
// 12 amigos: 479001600 jeitos
```

Não há laço no código, mas o fluxograma tem duas voltas: a ida (empilha com
`n - 1`) e a volta (cada quadro multiplica e sai):

{{fluxograma}}

### Passo a passo

O teste de mesa de `fatorial(5)`. As chamadas descem e os retornos sobem:

| Chamada | n | `n <= 1`? | Espera | Devolve |
| --- | --- | --- | --- | --- |
| `fatorial(5)` | 5 | Não | `5 * fatorial(4)` | 5 × 24 = **120** |
| `fatorial(4)` | 4 | Não | `4 * fatorial(3)` | 4 × 6 = 24 |
| `fatorial(3)` | 3 | Não | `3 * fatorial(2)` | 3 × 2 = 6 |
| `fatorial(2)` | 2 | Não | `2 * fatorial(1)` | 2 × 1 = 2 |
| `fatorial(1)` | 1 | Sim | nada | 1 |

{{confira}}

1. Quantos quadros de `fatorial` existem ao mesmo tempo no ponto mais fundo de `fatorial(4)`?

<details><summary>Resposta</summary>

Quatro, de `fatorial(4)` até `fatorial(1)`. Todos esperam, menos o do topo.

</details>

2. Escreva uma função recursiva `soma(n)` para 1 + 2 + ... + n.

<details><summary>Resposta</summary>

`int soma(int n) { if (n <= 0) return 0; return n + soma(n - 1); }`. O caso base é `n <= 0`, e cada chamada diminui o problema em 1.

</details>

3. Esta função termina com `f(5)`?

```c
int f(int n) {
    if (n == 0) return 0;
    return f(n - 2);
}
```

<details><summary>Resposta</summary>

Não termina. O `n` passa por 5, 3, 1, -1... e nunca vale 0. A pilha acaba, e o programa morre por stack overflow.

</details>
