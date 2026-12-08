## 0089 · Busca sequencial

Você passa a carteirinha na catraca da academia e ela responde "liberado" ou
"bloqueado". Para responder, o sistema procurou a sua matrícula numa lista de
alunos ativos. Procurar um valor numa coleção é uma das tarefas mais comuns de
um programa. A busca sequencial é o jeito mais direto de fazer isso.

Pense em achar um nome numa lista de chamada sem ordem nenhuma. Você lê o
primeiro nome, depois o segundo, e segue até encontrar ou chegar ao fim da
folha. A **busca sequencial**, também chamada de **busca linear**, faz o mesmo
num vetor. Ela compara o valor procurado com a posição 0, depois com a 1, e
assim por diante. Ela para quando acha o valor ou quando o vetor acaba. O vetor
não precisa estar em ordem (ZIVIANI, 2010, cap. 5).

O valor procurado se chama **chave**. A função recebe o vetor, o tamanho e a
chave. Ela devolve o **índice**, quer dizer, a posição em que achou a chave.
Se não achou, devolve `-1`. Como `-1` nunca é um índice válido, não dá para
confundir com uma resposta. O tamanho vai como parâmetro porque o vetor do C
não guarda o próprio tamanho. Dentro da função, o vetor chega como um ponteiro
para o primeiro elemento (DEITEL; DEITEL, 2011, cap. 6).

Para medir o custo, você conta quantas **comparações** com a chave a função
faz. Há três casos (ZIVIANI, 2010, cap. 5):

1. **Melhor caso**: a chave está na posição 0. Basta uma comparação.
2. **Pior caso**: a chave está na última posição ou nem está no vetor. A
   função faz `n` comparações.
3. **Caso médio**: a chave está no vetor, numa posição qualquer. A função faz
   `(n + 1) / 2` comparações.

Responder "não tem" é sempre o caso caro. Você só pode dizer que a chave não
está depois de olhar **todos** os elementos.

Na notação do assunto 0072, a busca sequencial é **O(n)**: o pior caso cresce
na mesma proporção do vetor. Se a academia dobra o número de alunos, a
catraca leva o dobro do tempo para dizer "bloqueado" a quem não está na lista
(FEOFILOFF, 2009). Com algumas centenas de alunos, ninguém percebe. Com
milhões de registros consultados a toda hora, isso pesa. O assunto 0090 traz
uma busca mais rápida, que funciona quando o vetor está ordenado.

Mesmo sem ordem, dá para economizar um pouco. O laço comum faz duas perguntas
por volta: "`i` ainda está dentro do vetor?" e "`v[i]` é a chave?". A
**sentinela** tira a primeira pergunta. Você copia a chave para uma gaveta
extra no fim do vetor. Com isso o laço sempre para, no pior caso nessa gaveta,
e você não precisa mais testar `i < n` (ZIVIANI, 2010, cap. 5). Se a busca
parou na gaveta extra, a chave não estava no vetor original. O custo continua
O(n), mas cada volta faz uma pergunta a menos.

> [!WARNING]
> Com `if (v[i] == x) return i; else return -1;` dentro do laço, a função olha
> só o primeiro elemento e desiste. "Não achei" só vale **depois** do laço.

{{exemplo}}

A catraca da academia procura a matrícula 1290 entre 6 alunos ativos. Ela
compara com 4172, 3305 e 8821 (em amarelo) e acha na gaveta de índice 3. As
duas últimas gavetas nem são olhadas:

{{ideia}}

A função conta as comparações e entrega a conta por um ponteiro:

```c
#include <stdio.h>

// devolve o índice de x em v[0..n-1], ou -1 se x não estiver lá
int busca(const int v[], int n, int x, int *comparacoes) {
    *comparacoes = 0;
    for (int i = 0; i < n; i++) {
        (*comparacoes)++;
        if (v[i] == x) {
            return i; // achou: para na hora
        }
    }
    return -1; // olhou todos e não achou
}

int main(void) {
    int matriculas[] = {4172, 3305, 8821, 1290, 5567, 7034};
    int n = sizeof matriculas / sizeof matriculas[0];
    int comparacoes;

    int pos = busca(matriculas, n, 1290, &comparacoes);
    printf("1290: posição %d, %d comparações\n", pos, comparacoes);

    pos = busca(matriculas, n, 9999, &comparacoes);
    printf("9999: posição %d, %d comparações\n", pos, comparacoes);
    return 0;
}
// Saída:
// 1290: posição 3, 4 comparações
// 9999: posição -1, 6 comparações
```

### Passo a passo

Teste de mesa da busca por 1290, uma linha por volta do laço:

| i | v[i] | `v[i] == 1290`? | comparações | estado da gaveta |
| --- | --- | --- | --- | --- |
| 0 | 4172 | não | 1 | amarela (olhada) |
| 1 | 3305 | não | 2 | amarela |
| 2 | 8821 | não | 3 | amarela |
| 3 | 1290 | **sim** | 4 | verde: `return 3` |
| 4 | 5567 | | | cinza (nem olhada) |
| 5 | 7034 | | | cinza |

Para 9999, as 6 linhas seriam "não" e o `-1` só sai depois da última.

O laço faz duas perguntas por volta. `i < n?` protege o vetor e `v[i] == x?`
é a busca. O caminho dá três voltas antes de sair pelo Sim:

{{fluxograma}}

{{confira}}

1. No vetor `{5, 9, 5, 2}`, a busca sequencial procura `x = 5`. Qual índice ela devolve e quantas comparações faz?

<details><summary>Resposta</summary>

Devolve 0, com 1 comparação. A função para no primeiro elemento igual e nunca olha o segundo 5.

</details>

2. Num vetor de 1000 elementos sem o valor procurado, quantas comparações a busca faz? E se o vetor dobrar para 2000?

<details><summary>Resposta</summary>

Faz 1000 comparações, e com 2000 elementos faz 2000. Para dizer "não tem" é preciso olhar todos, e por isso o custo é O(n).

</details>

3. Num laço `for`, o `return -1;` foi escrito logo depois do `if (v[i] == x) return i;`, ainda dentro do laço. O que a função devolve para `v = {3, 8, 1}` e `x = 8`?

<details><summary>Resposta</summary>

Devolve -1, embora o 8 esteja na posição 1. Na primeira volta o 3 não é o 8, e o `return -1` encerra a função antes de olhar o resto.

</details>
