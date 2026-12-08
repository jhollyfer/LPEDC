## 0071 · Eficiência: contar passos

Até aqui a pergunta sobre um programa era "ele está **certo**?". Agora entra
outra: "ele é **rápido** o bastante?". Dois programas certos podem resolver o
mesmo problema. Um termina em um instante e o outro leva horas. Para escolher
entre eles, você precisa medir o custo de um jeito que não dependa da sorte
nem do computador.

Sexta à noite, padaria cheia. Você entrega a comanda 70 e a atendente procura
no bolo de comandas, uma por uma. Se a sua for a primeira, você sai na hora.
Se for a última, espera o bolo inteiro. Com 8 comandas, tanto faz. Com 800,
faz diferença. O que pesa aqui é quantas comandas ela olha, e não a
velocidade das mãos dela.

Com programas é igual. Medir em segundos não funciona. O mesmo código leva
2 ms num notebook, 9 ms num Raspberry Pi e 40 ms num computador ocupado com
outras tarefas. O que não muda de uma máquina para outra é **quantos passos**
o algoritmo dá. A **eficiência** de um algoritmo, quer dizer, o quanto ele
gasta para resolver o problema, se mede por essa contagem de passos, e não
pelo relógio (FEOFILOFF, 2009).

Contar cada instrução dá muito trabalho e ajuda pouco. Em vez disso, escolha
a **operação dominante**: a operação que mais se repete e que resume o
trabalho do algoritmo. Depois conte quantas vezes ela acontece em função de
n, o tamanho da entrada. Numa busca num vetor, a operação dominante é a
comparação `v[i] == alvo`. O `i++` e o `i < n` acontecem junto com ela, uma
vez por volta. Contar os dois só multiplicaria o total por um número fixo,
sem mudar a ideia de custo (FEOFILOFF, 2009).

A contagem depende do tamanho da entrada e também de qual entrada chega. No
bolo de 8 comandas, procurar a que está em cima custa 1 comparação. Procurar
a de baixo, ou uma que nem está lá, custa 8. Por isso existem três casos
(ZIVIANI, 2010, cap. 1). O **melhor caso** é a entrada que dá menos trabalho,
e custa 1 passo. O **pior caso** é a entrada que dá mais trabalho, e custa n
passos. O **caso médio** é a média sobre todas as posições possíveis. Se a
comanda está no bolo e pode estar em qualquer posição com a mesma chance, a
busca faz em média (n + 1) / 2 comparações.

Quando você escreve a contagem como uma fórmula de n, ela se chama **função
de custo**. O Ziviani usa o nome **função de complexidade**. Para a busca,
f(n) = n no pior caso (ZIVIANI, 2010, cap. 1). Contar passos dá a
**complexidade temporal**, que fala de tempo. Contar quanta memória extra o
algoritmo usa dá a **complexidade espacial**, que fica no assunto 0168
(ZIVIANI, 2010, cap. 1).

Dos três casos, a análise costuma olhar o pior. Só com ele você pode
prometer algo: "esta busca nunca passa de n comparações, com qualquer
entrada". O melhor caso é uma situação particular e não garante nada. É como
dizer que uma avenida nunca tem trânsito porque às 4 da manhã ela estava
livre (CELES; RANGEL, 2002). A tabela mostra como os casos crescem com n:

| comandas (n) | melhor caso | caso médio | pior caso |
| --- | --- | --- | --- |
| 8 | 1 | 4,5 | 8 |
| 800 | 1 | 400,5 | 800 |
| 80.000 | 1 | 40.000,5 | 80.000 |

Quando n foi multiplicado por 100, o pior caso também foi multiplicado por
100. O assunto 0072 parte dessa observação.

Para estudar o custo na prática, use um **contador**: uma variável que você
soma toda vez que a operação dominante roda e mostra no fim. Medir com
`clock()` engana quando a entrada é pequena, porque o ruído do sistema fica
maior que o tempo medido. Além disso, com a otimização `-O2`, o `gcc` pode
apagar um laço se ninguém usa o resultado dele. O contador, impresso no
`printf`, obriga o laço a rodar e dá o mesmo número em qualquer máquina.

> [!WARNING]
> Contar a coisa errada engana. Se o `passos++` fica **depois** do `if` que dá
> `return`, a comparação que acertou não é contada, e achar na primeira
> posição aparece com 0 passos. Se você não zera o contador entre uma busca e
> outra, ele acumula. Confira o caso mais simples à mão: achar na primeira
> posição custa 1.

{{exemplo}}

Na padaria, a moça procura sua comanda no bolo, uma por uma. A comanda 70 está
na posição 6: a busca erra as 6 primeiras e acerta na 7ª comparação. A 41 sai
em 1 passo. A 99, que não está no bolo, custa as 8:

{{ideia}}

O contador é uma variável global. Ela soma 1 a cada comparação e existe só
para você estudar o custo.

```c
#include <stdio.h>

int passos = 0; // conta as comparações: a operação que domina o custo

// Devolve o índice de alvo em v[0..n-1], ou -1 se ele não estiver lá.
int busca(const int v[], int n, int alvo) {
    for (int i = 0; i < n; i++) {
        passos++; // vai comparar v[i] com o alvo
        if (v[i] == alvo) {
            return i;
        }
    }
    return -1;
}

int main(void) {
    int comandas[8] = {41, 17, 88, 23, 56, 9, 70, 35};
    int alvos[3] = {41, 70, 99};

    for (int k = 0; k < 3; k++) {
        passos = 0; // zera antes de cada busca
        int pos = busca(comandas, 8, alvos[k]);
        printf("comanda %d: posição %2d, passos: %d\n", alvos[k], pos, passos);
    }
    return 0;
}
// Saída:
// comanda 41: posição  0, passos: 1
// comanda 70: posição  6, passos: 7
// comanda 99: posição -1, passos: 8
```

O laço tem duas saídas: "achou?" responde Sim, ou as comandas acabam. Cada
volta pelo losango de baixo soma um passo:

{{fluxograma}}

{{confira}}

1. Uma busca linear num vetor de 1000 elementos, com o alvo presente. Quantas comparações no pior caso e no caso médio?

<details><summary>Resposta</summary>

No pior caso, 1000. No caso médio, (1000 + 1) / 2 = 500,5, se o alvo pode estar em qualquer posição com a mesma chance.

</details>

2. O `passos++` de uma busca fica depois do `if (v[i] == alvo) return i;`. Quantos passos aparecem ao achar o alvo na primeira posição?

<details><summary>Resposta</summary>

Aparecem 0, mas o custo real é 1. A comparação que acertou nunca chega ao `passos++`. Ponha o contador antes do `if`.

</details>

3. `for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (v[i] == v[j]) ...`. Quantas comparações acontecem com n = 10?

<details><summary>Resposta</summary>

Cem. A comparação é a operação dominante, e ela roda n vezes n.

</details>
