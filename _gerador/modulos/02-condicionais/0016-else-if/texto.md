## 0016 · else if, if aninhado e o else pendurado

O `if/else` do assunto 0015 escolhe entre dois caminhos. Mas muita regra tem
mais de duas saídas. Uma nota vira conceito A, B, C ou D. Uma conta de luz
cai numa de várias faixas de tarifa. Você precisa de um jeito de fazer
várias perguntas, uma depois da outra, e ficar com a primeira que der Sim.

Pense no radar de uma avenida com limite de 60 km/h. O Código de Trânsito
divide o excesso em faixas: até 20% acima do limite, infração média; de
20% a 50% acima, grave; acima de 50%, gravíssima. Com o limite de 60, as
faixas terminam em 72 e 90 km/h. O agente olha a velocidade e procura a
primeira faixa em que ela cabe, começando pela menor. São quatro caminhos,
e só um vale.

Com só `if/else`, o radar teria duas saídas: multa ou não. Quem passou a 65 km/h e quem passou a 120 km/h pagariam o mesmo valor, o que não é justo. Faltam saídas, e cada uma precisa da sua pergunta.

Para isso, o C liga uma pergunta na outra com **`else if`**. Cada `else`
traz uma nova pergunta, e só um bloco da cadeia roda (DEITEL; DEITEL, 2011,
cap. 3).

```c
if (velocidade <= 60) {
    // dentro do limite
} else if (velocidade <= 72) {
    // média
} else if (velocidade <= 90) {
    // grave
} else {
    // gravíssima
}
```

O C testa as condições **de cima para baixo** e **para no primeiro Sim**.
Ele roda aquele bloco e pula todo o resto da cadeia, sem fazer os testes que
faltam (BACKES, 2013, cap. 4). Isso ajuda você. Quando o programa chega em
`velocidade <= 72`, a velocidade com certeza passou de 60. Se não tivesse
passado, ele teria parado no primeiro teste. Por isso você não precisa
escrever `velocidade > 60 && velocidade <= 72`: os testes anteriores já
garantem o começo da faixa. Veja com 80 km/h:

1. Primeiro, o C pergunta "80 <= 60?". Não.
2. Depois, pergunta "80 <= 72?". Não.
3. Por fim, pergunta "80 <= 90?". Sim, e ele para ali.

Pela mesma regra, a **ordem importa**. Se o primeiro teste fosse
`velocidade <= 90`, os 65 km/h cairiam nele e virariam "grave", porque 65
também é menor que 90. Teste as faixas sempre num sentido só, da menor
para a maior ou o contrário (DEITEL; DEITEL, 2011, cap. 3). O `else` final
é opcional. Ele pega o que sobrou, quer dizer, o caso em que nenhuma pergunta
deu Sim.

O `else if` é um caso particular de uma coisa mais geral: o **`if`
aninhado**, que é um `if` dentro do bloco de outro `if`. Ele serve quando a
segunda pergunta só faz sentido depois de um Sim na primeira: "o usuário
existe? Se existe, a senha confere?". Não adianta conferir a senha de quem
não existe. E o `else if` nem é uma palavra-chave do C. Ele é um `else` que
tem uma instrução só, e essa instrução é um `if`. Os dois ficam na mesma
linha para o código não virar uma escada de recuos (KERNIGHAN; RITCHIE,
1988, cap. 3).

Quando há `if` dentro de `if` sem chaves, aparece uma dúvida: de qual `if`
é o `else`? A regra do C é fixa e não olha para o recuo. Um `else` pertence
ao `if` **mais próximo**, acima dele, que ainda não tem `else` (BACKES,
2013, cap. 4). Esse caso tem nome: o **else pendurado**. Com chaves em volta
do `if` de dentro, a dúvida some, porque o bloco fecha antes do `else`.

> [!WARNING]
> **O `else` pendurado.** O recuo engana:
>
> ```c
> if (pessoas > 0)
>     if (pessoas == 1)
>         printf("Mesa para um.\n");
> else
>     printf("Restaurante vazio.\n");
> ```
>
> O `else` é do segundo `if`: com 4 pessoas aparece "Restaurante vazio.". O
> `-Wall` avisa. A solução são **chaves** em volta do `if` de dentro.

{{exemplo}}

O radar da avenida tem limite de 60 km/h e você passou a 80. As faixas são
calculadas a partir do limite: 80 <= 60? Não. <= 72? Não. <= 90? Sim, e a
busca para ali:

{{ideia}}

```c
#include <stdio.h>

int main(void) {
    int limite = 60;
    int velocidade = 80;
    int faixa_media = limite + limite / 5; // 72: até 20% acima
    int faixa_grave = limite + limite / 2; // 90: até 50% acima

    if (velocidade <= limite) {
        printf("Dentro do limite. Boa viagem!\n");
    } else if (velocidade <= faixa_media) {
        printf("Infração média: R$ 130.16\n");
    } else if (velocidade <= faixa_grave) {
        printf("Infração grave: R$ 195.23\n");
    } else {
        printf("Infração gravíssima: R$ 880.41\n");
    }
    return 0;
}
// Saída:
// Infração grave: R$ 195.23
```

O fluxograma é uma escada de losangos, cada um no Não do anterior. Os
losangos que ficam abaixo do primeiro Sim não são visitados:

{{fluxograma}}

{{confira}}

1. Com nota 75, qual letra sai?

```c
if (nota >= 90) c = 'A';
else if (nota >= 70) c = 'B';
else if (nota >= 50) c = 'C';
else c = 'D';
```

<details><summary>Resposta</summary>

Sai `B`. O teste `75 >= 90` dá Não e `75 >= 70` dá Sim, então a cadeia para ali.

</details>

2. Se a cadeia começasse por `nota >= 50` (depois `>= 70`, depois `>= 90`), qual letra sairia para 95?

<details><summary>Resposta</summary>

Sairia `C`. O `95 >= 50` dá Sim já no primeiro teste, e os outros nunca rodam. A ordem importa.

</details>

3. Com `a = 5`, o que aparece?

```c
if (a > 0)
    if (a > 10) puts("grande");
else puts("negativo");
```

<details><summary>Resposta</summary>

Aparece `negativo`. O `else` é do `if` mais próximo, `a > 10`, que deu falso. O recuo não conta.

</details>
