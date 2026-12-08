## 0010 · math.h

O C tem operadores para as quatro operações e para o resto, e mais nenhum
de conta. Não há operador de potência, de raiz nem de arredondamento. Mesmo
assim, muita conta do dia a dia precisa deles. A área de um círculo pede o
raio ao quadrado. A distância entre dois pontos pede uma raiz. Saber quantas
latas de tinta comprar pede arredondar para cima.

Pense na pizzaria: a grande, de 35 cm, custa R$ 59,90, e a média, de 25 cm,
R$ 39,90. Parece que duas médias dão menos pizza que uma grande. Mas a área
cresce com o **quadrado** do raio. A conta mostra que duas médias somam
981,75 cm², um pouco mais que os 962,11 cm² da grande. Para fazer essa conta
no C, você usa funções que já vêm prontas.

Essas funções estão na biblioteca de matemática, declarada no cabeçalho
**`<math.h>`**. Quase todas recebem e devolvem `double` (DEITEL; DEITEL,
2011, cap. 5). Uma **função** aqui é uma conta com nome. Você escreve o
nome, passa os valores entre parênteses e recebe o resultado no lugar da
chamada. `pow(2, 10)` vale 1024. Você pode usar essa chamada dentro de
qualquer expressão, como usaria um número.

| Função | Faz | Exemplo | Resultado |
| --- | --- | --- | --- |
| `pow(x, y)` | x elevado a y | `pow(2, 10)` | 1024 |
| `sqrt(x)` | raiz quadrada | `sqrt(144)` | 12 |
| `fabs(x)` | valor absoluto de real | `fabs(-7.5)` | 7.5 |
| `floor(x)` | arredonda para **baixo** | `floor(-2.3)` | -3 |
| `ceil(x)` | arredonda para **cima** | `ceil(2.1)` | 3 |
| `round(x)` | para o mais perto (o meio vai para longe do zero) | `round(2.5)` | 3 |
| `fmod(x, y)` | resto de divisão real | `fmod(7.5, 2)` | 1.5 |
| `sin`, `cos`, `tan` | trigonometria, em **radianos** | `cos(0)` | 1 |

Mas o `math.h` só **declara** as funções: ele diz o nome, o que cada uma
recebe e o que devolve. Por isso `sqrt(144)` funciona mesmo com um `int`: o
compilador lê a declaração e converte o 144 para `double`. O código das
funções fica em outro lugar, na biblioteca `libm`. O ligador (assunto 0001)
só junta a `libm` ao programa se você pedir com `-lm` no fim do comando do
`gcc` (GNU, s.d.). Sem o `-lm`, a compilação para com
`undefined reference to 'pow'`. As flags de estudo do curso já incluem o
`-lm`.

Os três arredondamentos dão o mesmo resultado em muitos números positivos e
resultados diferentes nos negativos. O `floor` sempre desce, em direção ao
menos infinito: `floor(-2.3)` é -3. O `ceil` sempre sobe: `ceil(-2.7)` é -2.
O `round` vai para o inteiro mais perto. Quando o número está bem no meio,
ele vai para longe do zero: `round(2.5)` é 3 e `round(-2.5)` é -3 (DEITEL;
DEITEL, 2011, cap. 5). O cast do assunto 0008 é uma quarta coisa: ele
**corta** a parte depois da vírgula, e `(int) -2.7` dá -2. Para "quantas
latas preciso comprar", o certo é o `ceil`: 2,78 latas viram 3.

Faltam dois detalhes que costumam causar erro. O primeiro: o C padrão não
define o número pi. O `M_PI`, que aparece em muito código, é uma extensão e
não existe com `-std=c17`. Crie o seu com `#define PI 3.14159265358979`
(ISO/IEC, 2018). O segundo: o valor absoluto de inteiros, `abs`, não fica no
`math.h`. Ele fica no `<stdlib.h>`. Para números reais, a função é a `fabs`
(BACKES, 2013). Usar `abs(-2.75)` dá 2, porque o valor é convertido para
`int` antes. O `-Wextra` avisa.

> [!WARNING]
> `pow(27, 1/3)` dá **1**, não 3: `1/3` é divisão inteira e vale 0, e todo
> número elevado a 0 é 1. Escreva `1.0 / 3`. Do mesmo jeito, `ceil(7 / 2)`
> dá 3, não 4: o `ceil` recebe o 3 já cortado.

{{exemplo}}

A dúvida é se duas pizzas médias de 25 cm dão mais pizza que uma grande de
35 cm. A área cresce com o quadrado do raio. Primeiro o diâmetro vira raio,
depois o `pow` eleva ao quadrado e por fim o resultado vezes pi dá a área:

{{ideia}}

```c
#include <stdio.h>
#include <math.h>

#define PI 3.14159265358979 // o C padrão não define o pi

int main(void) {
    double diametro_grande = 35.0, diametro_media = 25.0; // cm
    double preco_grande = 59.90, preco_medias = 2 * 39.90;

    double area_grande = PI * pow(diametro_grande / 2, 2);     // pi * r²
    double area_medias = 2 * PI * pow(diametro_media / 2, 2);

    printf("Grande: %.0f cm² por R$ %.2f\n", round(area_grande), preco_grande);
    printf("Duas médias: %.0f cm² por R$ %.2f\n", round(area_medias), preco_medias);
    printf("Diferença: %.1f cm²\n", fabs(area_grande - area_medias));
    printf("R$ por 100 cm²: grande %.2f, médias %.2f\n",
           preco_grande / area_grande * 100, preco_medias / area_medias * 100);

    // a pizza única com a mesma área das duas médias: r = raiz(área / pi)
    double diametro_igual = 2 * sqrt(area_medias / PI);
    printf("Duas médias = uma pizza de %.1f cm\n", diametro_igual);
    return 0;
}
// Saída:
// Grande: 962 cm² por R$ 59.90
// Duas médias: 982 cm² por R$ 79.80
// Diferença: 19.6 cm²
// R$ por 100 cm²: grande 6.23, médias 8.13
// Duas médias = uma pizza de 35.4 cm
```

Duas médias dão um pouco mais de pizza, mas cada 100 cm² da grande sai quase
R$ 2 mais barato. No fluxograma, `pow(...)` e `sqrt(...)` entram nas contas
como qualquer valor:

{{fluxograma}}

{{confira}}

1. O programa usa `sqrt` e o `gcc` acusa `undefined reference to 'sqrt'`. O que falta?

<details><summary>Resposta</summary>

Falta ligar a biblioteca matemática: `-lm` no fim do comando. O `#include <math.h>` só declara a função; o código dela está na biblioteca.

</details>

2. `printf("%d", pow(2, 10));` mostra 1024?

<details><summary>Resposta</summary>

Não. `pow` devolve `double`, e o `%d` lê os bytes como `int`. Use `%.0f`, ou guarde o resultado num `int` antes.

</details>

3. Qual a diferença entre `floor(-2.5)`, `ceil(-2.5)` e `round(-2.5)`?

<details><summary>Resposta</summary>

`floor` vai para baixo (-3), `ceil` vai para cima (-2) e `round` vai para o inteiro mais perto, afastando do zero no empate (-3).

</details>
