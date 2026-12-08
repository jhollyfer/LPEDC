<!-- Gerado por _gerador. Para mudar este arquivo, edite _gerador/modulos/13-busca-e-ordenacao/ e rode: cd _gerador && npm run gerar -->

# Módulo 13 · Busca e ordenação

> [!IMPORTANT]
> **Mundo 4 · Buscar e ordenar · Rota do jogo: etapa 15 de 29**
>
> **Missão:** buscar e ordenar com os algoritmos clássicos e comparar seus custos.
>
> **Vem de:** [Módulo 12 · Pilhas e filas](12-pilhas-e-filas.md). **Segue para:** [Módulo 18 · Ordenação além da comparação e seleção](18-ordenacao-linear.md).
>
> **Checkpoints desta fase:**
> - [ ] Ler os assuntos 0089 a 0096 e refazer os exemplos
> - [ ] Resolver os 4 exercícios de cada assunto, escrevendo o código sozinho
> - [ ] Fechar a lista prática (P1301 a P1330)
> - [ ] Enfrentar os desafios do módulo
> - [ ] Chefão: resolver as questões de prova do módulo sem consultar

Este módulo traz a busca sequencial e a busca binária, os três métodos de
ordenação O(n²) e os dois O(n log n), mais `qsort` e `bsearch`. Em cada
algoritmo você **conta comparações e trocas**. Você precisa de vetores,
ponteiros, recursão, `malloc`, structs e do Big-O do módulo 10. O módulo 14
leva a busca binária para a árvore.

## O que você vai aprender

- **busca sequencial**: custo O(n) e sentinela
- **busca binária**: O(log n) em vetor ordenado, invariantes e erros de um
- **bubble**, **selection** e **insertion sort**, O(n²)
- **merge sort** e **quick sort**, O(n log n) por dividir e conquistar
- **estabilidade**, ordenação in-place e como escolher o algoritmo
- **`qsort`** e **`bsearch`**, com funções de comparação corretas

## Antes de começar

Nos diagramas, cada linha de gavetas é um momento do algoritmo. A gaveta
**amarela** é a que está sendo comparada (ou o menor achado). A **roxa** é a
posição ou o pivô da vez. A **verde** já está no lugar e a **cinza** foi
descartada. Faça o **Passo a passo** no papel antes de conferir a tabela.

O contador de comparações não faz parte do algoritmo. Ele só mede o custo, e
esse número é o mesmo em qualquer máquina. Compile com as flags de estudo: o
AddressSanitizer e o UBSan param o programa nos erros de índice e de overflow.

| # | Assunto |
| --- | --- |
| [0089](#0089--busca-sequencial) | Busca sequencial |
| [0090](#0090--busca-binária) | Busca binária |
| [0091](#0091--bubble-sort) | Bubble sort |
| [0092](#0092--selection-sort) | Selection sort |
| [0093](#0093--insertion-sort) | Insertion sort |
| [0094](#0094--merge-sort) | Merge sort |
| [0095](#0095--quick-sort) | Quick sort |
| [0096](#0096--comparando-estabilidade-custo-e-qsort) | Comparando: estabilidade, custo e qsort |

---

> [!NOTE]
> Cada assunto tem estas partes: **Conceito** (a explicação), **Exemplo** (um programa que compila sozinho: rode e compare com a saída no fim do código), **Confira** (perguntas para aplicar a ideia num caso novo, com a resposta escondida) e **Exercícios** (cada um é um arquivo em `material/` com o esqueleto e o espaço para a resposta; resoluções em `_respostas/13-busca-e-ordenacao/`).

## 0089 · Busca sequencial

### Conceito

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

Aula visual, com mapa, desenhos e perguntas: [0089-aula.html](material/0089-aula.html).

### Exemplo

A catraca da academia procura a matrícula 1290 entre 6 alunos ativos. Ela
compara com 4172, 3305 e 8821 (em amarelo) e acha na gaveta de índice 3. As
duas últimas gavetas nem são olhadas:

<p align="center"><img src="material/0089-ideia.svg" alt="Diagrama da ideia: Busca sequencial" width="858"></p>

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

#### Passo a passo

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

<p align="center"><img src="material/0089-fluxograma.svg" alt="Fluxograma: Busca sequencial" width="670"></p>

Mais exemplos para rodar:

- [`A177.c`](material/A177.c): Quantas vezes o aluno passou na catraca
- [`A178.c`](material/A178.c): A sentinela no fim da fila

### Confira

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

### Exercícios

**Exercício E529** · ★☆☆

O extrato do Pix do mês tem estes valores, em reais, do mais antigo para o
mais recente: 50, 120, 35, 50, 80, 50, 15. Você quer achar a ÚLTIMA
transação de R$ 50 (a mais recente). Escreva a função

```text
int ultima_ocorrencia(const int v[], int n, int x, int *comparacoes)
```

que devolve o índice da última ocorrência de x (ou -1) e conta as
comparações. Procure de um jeito que pare assim que achar. Teste com 50 e
com 200.

```text
Saída esperada:
Última de R$ 50: posição 5 (2 comparações)
Última de R$ 200: posição -1 (7 comparações)
```

**Exercício E531** · ★★☆

A tabela de preços de uma loja está em ordem crescente:
12, 19, 25, 31, 38, 44, 52, 60, 73, 89. Escreva duas funções que devolvem o
índice (ou -1) e contam quantos elementos olharam:

```text
busca: a busca sequencial comum;
busca_ordenada: aproveita a ordem e desiste assim que encontra um preço
MAIOR que o procurado.
```

Teste as duas com R$ 47 (não existe) e R$ 60.

```text
Saída esperada:
R$ 47: comum -1 (10 olhados), ordenada -1 (7 olhados)
R$ 60: comum 7 (8 olhados), ordenada 7 (8 olhados)
```

**Exercício E532** · ★★☆

O estoque do mercadinho é um vetor de structs:

```text
typedef struct { int codigo; char nome[20]; double preco; } Produto;
```

```text
{1010, "Arroz 5kg", 27.50}, {2050, "Café 500g", 18.90},
{3300, "Feijão 1kg", 8.40}, {4120, "Leite 1L", 5.20}
```

Escreva Produto *busca_produto(Produto v[], int n, int codigo), que devolve
o ENDEREÇO do produto dentro do vetor (ou NULL). No main, busque 2050,
mostre o produto e dê um reajuste de 10% pelo ponteiro devolvido. Depois
mostre estoque[1] direto do vetor e busque 9999.

```text
Saída esperada:
2050 Café 500g R$ 18.90
No vetor: Café 500g R$ 20.79
9999: não cadastrado
```

**Exercício E534** · ★★★

Na agenda do celular você liga muito mais para umas pessoas do que para
outras. Uma heurística antiga é o MOVER PARA A FRENTE: toda vez que a busca
acha um contato, ele vai para a posição 0 e os anteriores andam uma casa.

Agenda inicial: "Chefe", "Banco", "Pizzaria", "Ana", "Mãe".
Acessos, nessa ordem: Mãe, Ana, Mãe, Mãe, Pizzaria, Mãe.

Mostre a agenda depois de cada acesso e compare o total de comparações com
uma busca que nunca mexe na agenda.

```text
Saída esperada:
Mãe -> Mãe Chefe Banco Pizzaria Ana
Ana -> Ana Mãe Chefe Banco Pizzaria
Mãe -> Mãe Ana Chefe Banco Pizzaria
Mãe -> Mãe Ana Chefe Banco Pizzaria
Pizzaria -> Pizzaria Mãe Ana Chefe Banco
Mãe -> Mãe Pizzaria Ana Chefe Banco
Sem mover: 27 comparações
Movendo para a frente: 20 comparações
```

---

## 0090 · Busca binária

### Conceito

No jogo "pensei num número de 1 a 100", quem chuta 1, 2, 3 e assim por diante
pode precisar de 100 tentativas. Quem chuta 50, ouve "menor", chuta 25, ouve
"maior", chuta 37, acerta em no máximo 7. Isso acontece porque cada resposta
"maior" ou "menor" descarta metade dos números que ainda eram possíveis. A
busca sequencial do assunto 0089 não aproveita isso, porque olhar um elemento
não diz nada sobre os outros. Num vetor **ordenado**, diz.

A **busca binária** é esse jogo num vetor ordenado. Você olha a gaveta do
meio e decide:

1. Se ela tem a chave, acabou.
2. Se a chave é maior que o valor do meio, ela só pode estar à direita. A
   metade esquerda é descartada.
3. Se a chave é menor, ela só pode estar à esquerda. A metade direita é
   descartada.

Cada comparação joga fora metade do que sobrou (ZIVIANI, 2010, cap. 5).

O código marca o pedaço que ainda pode ter a chave com dois índices, `ini` e
`fim`. As duas pontas fazem parte do pedaço. Daí sai um **invariante**, que é
a afirmação que você mantém verdadeira em toda volta do laço (assunto 0073):
"se `x` está no vetor, está em `v[ini..fim]`". No começo, `ini` vale 0 e `fim`
vale `n - 1`. O invariante vale porque o pedaço é o vetor inteiro. A cada
volta, uma das pontas pula para depois do meio, e o invariante continua
valendo. Quando `ini` passa de `fim`, o pedaço está vazio. Então o invariante
garante que a chave não está no vetor, e a resposta é `-1` (FEOFILOFF, 2009).

```c
while (ini <= fim) {
    int meio = ini + (fim - ini) / 2;
    if (v[meio] == x) return meio;
    if (v[meio] < x) ini = meio + 1; // descarta a esquerda e o meio
    else fim = meio - 1;             // descarta a direita e o meio
}
return -1;
```

O ganho está no custo. Com 15 elementos, o pedaço passa por 15, 7, 3 e 1:
no máximo **4** voltas. Com um milhão de elementos, são 20 voltas. No pior
caso a busca faz ⌊log₂ n⌋ + 1 voltas, porque esse é o número de vezes que dá
para cortar `n` ao meio. Na notação do assunto 0072 isso é **O(log n)**
(ZIVIANI, 2010, cap. 5). Dobrar o vetor custa só uma volta a mais. Na busca
sequencial, dobrar o vetor dobra o trabalho.

O preço é a pré-condição: o vetor tem de estar ordenado. Num vetor bagunçado,
a busca binária não trava nem dá erro. Ela só responde errado, e sem avisar
(FEOFILOFF, 2009). Se o vetor muda o tempo todo, manter a ordem pode custar
mais que a economia na busca. Os assuntos 0091 a 0096 tratam de como ordenar.

Cuidado com a conta do meio. A forma `(ini + fim) / 2` parece natural. Mas em
vetores com mais de um bilhão de elementos a soma pode passar de `INT_MAX`, o
maior `int`. Aí o resultado vira um índice negativo. A forma
`ini + (fim - ini) / 2` dá o mesmo meio sem nunca somar dois índices grandes.
Esse bug ficou anos escondido em bibliotecas usadas no mundo todo (BLOCH,
2006).

> [!WARNING]
> Busca binária é famosa por erros de um. Com o intervalo fechado `[ini, fim]`,
> `while (ini < fim)` deixa de olhar o último candidato e `fim = meio` pode
> nunca encolher. Escolha um estilo (fechado ou semiaberto `[ini, fim)`) e
> siga as regras dele.

Aula visual, com mapa, desenhos e perguntas: [0090-aula.html](material/0090-aula.html).

### Exemplo

O catálogo do atacadão tem 15 códigos em ordem e você procura o 216. O meio
(índice 7) tem 189, que é menor: a esquerda sai. O novo meio (11) tem 245, que
é maior: a direita sai. Na terceira volta, o meio (9) é o 216:

<p align="center"><img src="material/0090-ideia.svg" alt="Diagrama da ideia: Busca binária" width="864"></p>

Um `printf` mostra o intervalo de cada volta:

```c
#include <stdio.h>

// v está em ordem crescente; devolve o índice de x ou -1
int busca_binaria(const int v[], int n, int x, int *voltas) {
    int ini = 0, fim = n - 1;
    *voltas = 0;
    while (ini <= fim) {              // ainda sobra alguém no intervalo
        int meio = ini + (fim - ini) / 2;
        (*voltas)++;
        printf("  ini=%2d fim=%2d meio=%2d v[meio]=%d\n", ini, fim, meio, v[meio]);
        if (v[meio] == x) {
            return meio;
        }
        if (v[meio] < x) {
            ini = meio + 1;           // x só pode estar à direita
        } else {
            fim = meio - 1;           // x só pode estar à esquerda
        }
    }
    return -1;
}

int main(void) {
    int codigos[] = {103, 118, 125, 140, 152, 167, 171, 189,
                     204, 216, 230, 245, 258, 263, 279};
    int n = sizeof codigos / sizeof codigos[0];
    int voltas;

    printf("Procurando 216:\n");
    int pos = busca_binaria(codigos, n, 216, &voltas);
    printf("posição %d em %d voltas\n", pos, voltas);

    printf("Procurando 150:\n");
    pos = busca_binaria(codigos, n, 150, &voltas);
    printf("posição %d em %d voltas\n", pos, voltas);
    return 0;
}
// Saída:
// Procurando 216:
//   ini= 0 fim=14 meio= 7 v[meio]=189
//   ini= 8 fim=14 meio=11 v[meio]=245
//   ini= 8 fim=10 meio= 9 v[meio]=216
// posição 9 em 3 voltas
// Procurando 150:
//   ini= 0 fim=14 meio= 7 v[meio]=189
//   ini= 0 fim= 6 meio= 3 v[meio]=140
//   ini= 4 fim= 6 meio= 5 v[meio]=167
//   ini= 4 fim= 4 meio= 4 v[meio]=152
// posição -1 em 4 voltas
```

#### Passo a passo

A busca por 150, que não está no catálogo:

| volta | ini | fim | meio | v[meio] | decisão |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 14 | 7 | 189 | 189 > 150: `fim = 6` |
| 2 | 0 | 6 | 3 | 140 | 140 < 150: `ini = 4` |
| 3 | 4 | 6 | 5 | 167 | 167 > 150: `fim = 4` |
| 4 | 4 | 4 | 4 | 152 | 152 > 150: `fim = 3` |
| fim | 4 | 3 | | | `ini > fim`: devolve `-1` |

O `ini = 4` final é a posição em que o 150 **deveria** entrar (exemplo A180).

O laço faz três perguntas por volta. Cada volta mexe em `ini` **ou** em `fim`,
nunca nos dois:

<p align="center"><img src="material/0090-fluxograma.svg" alt="Fluxograma: Busca binária" width="944"></p>

Mais exemplos para rodar:

- [`A179.c`](material/A179.c): Um milhão de notas fiscais
- [`A180.c`](material/A180.c): Em qual faixa de frete cai o pacote?

### Confira

1. Num vetor ordenado de 1000 elementos, quantas voltas a busca binária faz no máximo?

<details><summary>Resposta</summary>

Faz no máximo 10 voltas, porque ⌊log₂ 1000⌋ + 1 = 9 + 1. Cada volta descarta metade do que sobrou.

</details>

2. Em `v = {10, 20, 30, 40, 50, 60, 70}`, a busca binária procura `x = 60`. Que valores de `meio` ela visita?

<details><summary>Resposta</summary>

Visita o índice 3 (valor 40) e depois o 5 (valor 60), e devolve 5 em 2 voltas. Como 40 < 60, `ini` vai para 4 e o novo meio é 4 + (6 - 4) / 2 = 5.

</details>

3. Você roda a busca binária de `x = 1` em `{9, 3, 7, 1, 5}`, que não está ordenado. O que ela devolve?

<details><summary>Resposta</summary>

Devolve -1, embora o 1 esteja no vetor. O meio é o 7, que é maior que 1, e a busca descarta a direita, onde o 1 está. Num vetor desordenado a resposta sai errada, sem aviso.

</details>

### Exercícios

**Exercício E535** · ★☆☆

Os armários livres do vestiário estão numa lista ordenada:
4, 9, 13, 21, 30, 38, 47, 55, 62. Escreva void procura(const int v[], int
n, int x), uma busca binária que mostra cada volta (ini, fim, meio e o
valor do meio) e, no fim, a posição achada ou a mensagem de falha, sempre
com o total de voltas. No "não achou", mostre também os valores de ini e
fim que pararam o laço. Procure 47, 5 e 62.

```text
Saída esperada:
Procurando 47
ini=0 fim=8 meio=4 (30)
ini=5 fim=8 meio=6 (47)
achou na posição 6 em 2 voltas
Procurando 5
ini=0 fim=8 meio=4 (30)
ini=0 fim=3 meio=1 (9)
ini=0 fim=0 meio=0 (4)
não achou em 3 voltas (parou com ini=1 fim=0)
Procurando 62
ini=0 fim=8 meio=4 (30)
ini=5 fim=8 meio=6 (47)
ini=7 fim=8 meio=7 (55)
ini=8 fim=8 meio=8 (62)
achou na posição 8 em 4 voltas
```

**Exercício E537** · ★★☆

As avaliações de um app (de 1 a 5 estrelas) já estão ordenadas:

```text
1, 1, 2, 3, 3, 3, 3, 4, 4, 5, 5, 5
```

Para cada nota de 1 a 5, mostre em que posições ela aparece e quantas vezes,
usando DUAS buscas binárias por nota (nada de percorrer o vetor contando):
uma acha a primeira posição com valor >= nota, a outra a primeira posição
com valor > nota.

```text
Saída esperada:
Nota 1: posições 0 a 1, 2 avaliações
Nota 2: posições 2 a 2, 1 avaliação
Nota 3: posições 3 a 6, 4 avaliações
Nota 4: posições 7 a 8, 2 avaliações
Nota 5: posições 9 a 11, 3 avaliações
```

**Exercício E538** · ★★☆

Busca binária também funciona com strings, desde que estejam em ordem.
Escreva int busca_nome(const char *v[], int n, const char *nome, int *voltas)
e teste com as capitais abaixo, procurando "Natal" e "Palmas":

```text
"Aracaju", "Belém", "Boa Vista", "Cuiabá", "Curitiba", "Florianópolis",
"Fortaleza", "Goiânia", "Maceió", "Manaus", "Natal", "Recife",
"Salvador", "São Paulo", "Teresina", "Vitória"
```

```text
Saída esperada:
Natal: posição 10 (4 voltas)
Palmas: posição -1 (4 voltas)
```

**Exercício E540** · ★★★

Busca binária não precisa de vetor: basta uma pergunta de sim ou não que
muda de resposta uma única vez. Um terreno quadrado tem que caber numa área
de A m². Qual o maior lado INTEIRO possível? Ou seja: o maior L com
L * L <= A. Sem sqrt: faça uma busca binária no intervalo de 0 a A e conte
as voltas. Teste com 50, 1000000, 2147395600 e 2147483647.

```text
Saída esperada:
50 m²: lado 7 m (6 voltas)
1000000 m²: lado 1000 m (20 voltas)
2147395600 m²: lado 46340 m (31 voltas)
2147483647 m²: lado 46340 m (31 voltas)
```

---

## 0091 · Bubble sort

### Conceito

No app de delivery, cinco restaurantes prometem entregar em 42, 17, 35, 8 e 23
minutos. Para mostrar do mais rápido ao mais lento, o vetor precisa estar
**ordenado**. Ordenar também é o que deixa você usar a busca binária do assunto
0090, que só funciona em vetor ordenado. O módulo traz vários métodos de
ordenação, e este é o mais simples de entender.

Imagine cinco pessoas numa fila, que devem ficar da mais baixa para a mais
alta. Cada uma só pode trocar de lugar com quem está do lado. Você anda pela
fila comparando cada par de vizinhos. Se o da esquerda for mais alto, você
troca os dois. O **bubble sort** (ordenação por bolha) faz isso: compara
`v[j]` com `v[j + 1]` e troca os dois se o da esquerda for maior. Cada
varredura do começo ao fim do vetor se chama **passada** (CELES; RANGEL,
2002). O nome vem da imagem dos valores grandes subindo como bolhas. No
desenho com o vetor na horizontal, eles vão parar no fim.

O método funciona por causa do que acontece com o maior elemento. Quando a
passada chega nele, ele ganha toda comparação. Então ele é levado, troca a
troca, até a última gaveta livre. Depois da primeira passada, o maior está no
lugar final. Depois da segunda, o segundo maior também, e assim por diante
(DEITEL; DEITEL, 2011, cap. 6). Daí saem duas regras:

1. Bastam `n - 1` passadas. Com os `n - 1` maiores no lugar, o que sobra só
   pode ser o menor, e ele já está na frente.
2. A passada `k` não precisa olhar as últimas `k - 1` gavetas, que já estão
   prontas. Por isso o laço interno vai até `j < n - passada`.

Uma terceira regra vem de uma variável `bool`, a **bandeira** `trocou`. Ela
começa cada passada valendo `false` e vira `true` a cada troca. Se uma passada
inteira termina sem nenhuma troca, todo vizinho já está em ordem. Então o
vetor está ordenado, e o laço pode parar antes das `n - 1` passadas (CELES;
RANGEL, 2002).

No pior caso, o vetor está ao contrário. A primeira passada compara `n - 1`
pares, a segunda `n - 2`, até a última com 1. A soma dá `n(n - 1)/2`
comparações, e todas viram trocas. O custo é **O(n²)**. No melhor caso, o
vetor já está em ordem e a bandeira está ligada. Uma passada de `n - 1`
comparações basta: **O(n)** (TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 6).

Uma forma de medir a bagunça de um vetor é contar **inversões**. Uma inversão
é um par de posições `i < j` com `v[i] > v[j]`, quer dizer, dois valores na
ordem errada. Em `42 17 35`, os pares (42, 17) e (42, 35) são inversões. Cada
troca de vizinhos desfaz exatamente uma inversão, e um vetor aleatório tem
cerca de `n²/4` delas (CORMEN et al., 2024, cap. 2). Por isso o bubble sort
serve para aprender a ideia, mas não para código real. Os métodos dos próximos
assuntos desfazem as mesmas inversões com menos trabalho.

> [!WARNING]
> `v[j] = v[j + 1]; v[j + 1] = v[j];` não troca nada: os dois ficam iguais.
> Use uma variável auxiliar. Com `j < n` no laço interno, a última volta lê
> `v[n]`, fora do vetor.

Aula visual, com mapa, desenhos e perguntas: [0091-aula.html](material/0091-aula.html).

### Exemplo

Cinco restaurantes prometem entregar em 42, 17, 35, 8 e 23 minutos. Na
passada 1, o 42 vai até o fim. Na 2, o 35 acha o seu lugar. Na 3, o 8 chega
à frente. A passada 4 não troca nada, e a bandeira encerra o laço:

<p align="center"><img src="material/0091-ideia.svg" alt="Diagrama da ideia: Bubble sort" width="858"></p>

O código conta comparações e trocas:

```c
#include <stdio.h>
#include <stdbool.h>

void mostra(const int v[], int n) {
    for (int i = 0; i < n; i++) {
        printf("%3d", v[i]);
    }
    printf("\n");
}

void bubble_sort(int v[], int n) {
    int comparacoes = 0, trocas = 0;
    for (int passada = 1; passada < n; passada++) {
        bool trocou = false;
        // os últimos passada-1 já estão no lugar: nem olha
        for (int j = 0; j < n - passada; j++) {
            comparacoes++;
            if (v[j] > v[j + 1]) {      // vizinhos fora de ordem: troca
                int aux = v[j];
                v[j] = v[j + 1];
                v[j + 1] = aux;
                trocas++;
                trocou = true;
            }
        }
        printf("passada %d:", passada);
        mostra(v, n);
        if (!trocou) {
            break;                      // nenhuma troca: já está ordenado
        }
    }
    printf("%d comparações, %d trocas\n", comparacoes, trocas);
}

int main(void) {
    int minutos[] = {42, 17, 35, 8, 23};
    int n = 5;

    printf("início:   ");
    mostra(minutos, n);
    bubble_sort(minutos, n);
    return 0;
}
// Saída:
// início:    42 17 35  8 23
// passada 1: 17 35  8 23 42
// passada 2: 17  8 23 35 42
// passada 3:  8 17 23 35 42
// passada 4:  8 17 23 35 42
// 10 comparações, 7 trocas
```

#### Passo a passo

A passada 1 por dentro. O par comparado está em negrito:

| j | antes | `v[j] > v[j+1]`? | depois |
| --- | --- | --- | --- |
| 0 | **42 17** 35 8 23 | sim, troca | 17 42 35 8 23 |
| 1 | 17 **42 35** 8 23 | sim, troca | 17 35 42 8 23 |
| 2 | 17 35 **42 8** 23 | sim, troca | 17 35 8 42 23 |
| 3 | 17 35 8 **42 23** | sim, troca | 17 35 8 23 42 |

Nas quatro passadas: 4 + 3 + 2 + 1 = **10 comparações** e 4 + 2 + 1 + 0 =
**7 trocas**, o número de inversões do vetor original.

O laço de dentro (`j`) faz uma passada. O de fora repete enquanto a bandeira
indicar troca:

<p align="center"><img src="material/0091-fluxograma.svg" alt="Fluxograma: Bubble sort" width="681"></p>

Mais exemplos para rodar:

- [`A181.c`](material/A181.c): Anagramas: borbulhando as letras
- [`A182.c`](material/A182.c): A bandeirinha que economiza passadas

### Confira

1. Quantas inversões tem `{3, 1, 2}`, e quantas trocas o bubble sort faz nele?

<details><summary>Resposta</summary>

Tem 2 inversões, os pares (3, 1) e (3, 2), e o bubble sort faz 2 trocas. Cada troca de vizinhos desfaz exatamente uma inversão.

</details>

2. O vetor `{1, 2, 3, 4, 5}` já está em ordem. Com a bandeira `trocou`, quantas comparações o bubble sort faz?

<details><summary>Resposta</summary>

Faz 4 comparações. A primeira passada não troca nada, a bandeira continua `false` e o laço para.

</details>

3. Em `{2, 3, 4, 1}`, quantas passadas o bubble sort precisa para colocar o 1 na frente?

<details><summary>Resposta</summary>

Precisa de 3 passadas. O 1 só anda uma casa para a esquerda por passada, enquanto os maiores sobem de uma vez.

</details>

### Exercícios

**Exercício E541** · ★☆☆

No bolão da firma, os pontos de seis participantes são 18, 31, 7, 25, 31 e
12. Ordene com bubble sort (com a bandeira) em ordem DECRESCENTE, do líder
para o lanterna, e mostre o ranking.

```text
Saída esperada:
Ranking: 31 31 25 18 12 7
```

**Exercício E543** · ★★☆

A turma de natação tem as idades 34, 19, 27, 45 e 22. Escreva um bubble
sort em ordem crescente, trocando com uma variável auxiliar. Mostre o
vetor ao fim de cada passada e, no fim, o total de trocas.

```text
Saída esperada:
passada 1: 19 27 34 22 45
passada 2: 19 27 22 34 45
passada 3: 19 22 27 34 45
passada 4: 19 22 27 34 45
5 trocas
```

**Exercício E544** · ★★☆

Monte a tabela do campeonato. Cada time é uma struct:

```text
typedef struct { char nome[16]; int pontos; int vitorias; } Time;
```

```text
{"Fortaleza", 68, 19}, {"Flamengo", 70, 20}, {"Botafogo", 79, 23},
{"Palmeiras", 70, 21}, {"Inter", 65, 18}
```

Ordene com bubble sort: mais pontos primeiro; empatou nos pontos, mais
vitórias primeiro. Escreva uma função bool vem_depois(const Time *a,
const Time *b) com o critério e use-a no lugar do ">" do bubble.

```text
Saída esperada:
1º Botafogo   79 pts 23 vit
2º Palmeiras  70 pts 21 vit
3º Flamengo   70 pts 20 vit
4º Fortaleza  68 pts 19 vit
5º Inter      65 pts 18 vit
```

**Exercício E545** · ★★★

O bubble tem um ponto fraco: elemento pequeno no fim (uma "tartaruga") anda
só UMA casa para a esquerda por passada. No vetor 2, 3, 4, 5, 6, 7, 8, 1, o
1 precisa de 7 passadas para chegar à frente.

O SHAKER SORT (coqueteleira) alterna o sentido: uma passada de ida
(esquerda para a direita, leva o maior para o fim) e uma de volta (direita
para a esquerda, traz o menor para a frente). Implemente o bubble com
bandeira e o shaker, conte passadas (ida e volta contam uma cada) e
comparações, e compare no vetor acima.

```text
Saída esperada:
bubble: 7 passadas, 28 comparações
shaker: 3 passadas, 18 comparações
resultado: 1 2 3 4 5 6 7 8
```

---

## 0092 · Selection sort

### Conceito

Final da bateria de kart: os tempos da melhor volta, em segundos, foram 58, 31,
47, 19 e 26. Para montar o pódio, você não compara vizinhos como no bubble
sort do assunto 0091. Você procura o **menor** tempo, que é o primeiro lugar.
Depois procura o menor entre os que **sobraram**, que é o segundo lugar. E
segue assim até acabarem os pilotos.

Esse é o **selection sort** (ordenação por seleção): escolher o menor, depois
o segundo menor, e assim por diante (FEOFILOFF, 2009). O vetor fica dividido
em duas partes. À esquerda está a parte **pronta**, com os menores já na
posição final. À direita está o resto, ainda fora de ordem. Cada passada
aumenta a parte pronta em uma gaveta.

A passada `i` faz duas coisas. Primeiro procura o **índice** do menor
elemento em `v[i..n-1]`, a parte que ainda não está pronta. Depois troca esse
menor com `v[i]`. A partir daí a gaveta `i` nunca mais muda, porque ela já
tem o valor que deve ter no fim (FEOFILOFF, 2009). Na primeira passada dos
tempos do kart, o menor é o 19, na gaveta 3. Ele troca de lugar com o 58 da
gaveta 0.

A busca guarda o **índice** do menor, e não o valor. É o padrão
"maior/menor" do assunto 0025 com um detalhe a mais: para trocar no fim da
passada, você precisa saber **onde** o menor está. Guardar só o valor 19 diz
qual é o menor, mas não diz qual gaveta trocar.

O número de comparações é o mesmo para qualquer entrada. Para achar o menor,
você precisa olhar todos os que sobraram, porque nada avisa que o menor já
foi visto. Por isso o método faz `n(n - 1)/2` comparações em **todos** os
casos, mesmo com o vetor já em ordem: **O(n²)** (ZIVIANI, 2010, cap. 4). A
vantagem está nas **trocas**. É no máximo uma por passada, `n - 1` no total,
contra até `n(n - 1)/2` do bubble sort. Isso pesa quando mover um elemento
custa caro, como num vetor de `struct` grandes.

Um método de ordenação é **estável** quando elementos com chaves iguais saem
na mesma ordem em que entraram, um em relação ao outro. Se dois pilotos
fizeram 31 segundos e a Ana aparecia antes do Bruno, um método estável mantém
Ana antes de Bruno. O selection sort é **instável**, porque a troca é de longa
distância. O 19 salta da gaveta 3 para a 0 e manda o 58 para a gaveta 3, por
cima de quem estiver no meio. Nessa viagem, um elemento igual a outro pode
pular para trás dele (FEOFILOFF, 2009).

O método também ordena **in-place**, quer dizer, dentro do próprio vetor, sem
precisar de um segundo vetor. Além do vetor, ele só usa algumas variáveis. Por
isso a memória extra é **O(1)** (FEOFILOFF, 2009).

> [!WARNING]
> Trocar **dentro** do laço que procura o menor ordena, mas perde a vantagem
> das poucas trocas. Esquecer de reiniciar `menor = i` a cada passada faz
> `menor` apontar para a parte pronta.

Aula visual, com mapa, desenhos e perguntas: [0092-aula.html](material/0092-aula.html).

### Exemplo

Os tempos da melhor volta numa bateria de kart, em segundos: 58, 31, 47, 19 e
26. Cada linha é uma passada. A gaveta roxa é a posição `i` e a amarela é o
menor achado. Depois da troca, a gaveta vira verde e não muda mais:

<p align="center"><img src="material/0092-ideia.svg" alt="Diagrama da ideia: Selection sort" width="858"></p>

Em C:

```c
#include <stdio.h>

void mostra(const int v[], int n) {
    for (int i = 0; i < n; i++) {
        printf("%3d", v[i]);
    }
    printf("\n");
}

void selection_sort(int v[], int n) {
    int comparacoes = 0, trocas = 0;
    for (int i = 0; i < n - 1; i++) {
        int menor = i;                    // índice do menor de v[i..n-1]
        for (int j = i + 1; j < n; j++) {
            comparacoes++;
            if (v[j] < v[menor]) {
                menor = j;
            }
        }
        if (menor != i) {                 // uma troca só por passada
            int aux = v[i];
            v[i] = v[menor];
            v[menor] = aux;
            trocas++;
        }
        printf("i = %d:  ", i);
        mostra(v, n);
    }
    printf("%d comparações, %d trocas\n", comparacoes, trocas);
}

int main(void) {
    int tempos[] = {58, 31, 47, 19, 26}; // segundos por volta
    int n = 5;

    printf("início: ");
    mostra(tempos, n);
    selection_sort(tempos, n);
    return 0;
}
// Saída:
// início:  58 31 47 19 26
// i = 0:   19 31 47 58 26
// i = 1:   19 26 47 58 31
// i = 2:   19 26 31 58 47
// i = 3:   19 26 31 47 58
// 10 comparações, 4 trocas
```

#### Passo a passo

A passada `i = 0`. O `menor` começa na gaveta 0:

| j | v[j] | v[menor] antes | `v[j] < v[menor]`? | menor |
| --- | --- | --- | --- | --- |
| | | | | 0 (58) |
| 1 | 31 | 58 | sim | 1 (31) |
| 2 | 47 | 31 | não | 1 |
| 3 | 19 | 31 | sim | 3 (19) |
| 4 | 26 | 19 | não | 3 |

Fim da passada: troca `v[0]` (58) com `v[3]` (19). As passadas seguintes
fazem 3, 2 e 1 comparações: 10 no total.

A caixa "acha o menor" esconde um laço inteiro, o da tabela. A troca fica
**fora** dele:

<p align="center"><img src="material/0092-fluxograma.svg" alt="Fluxograma: Selection sort" width="511"></p>

Mais exemplos para rodar:

- [`A183.c`](material/A183.c): Selection não se importa com a ordem de entrada
- [`A184.c`](material/A184.c): A troca que passa por cima

### Confira

1. O selection sort ordena `{2a, 2b, 1}`, em que `2a` e `2b` têm a mesma chave. Em que ordem saem?

<details><summary>Resposta</summary>

Saem `1, 2b, 2a`. Na primeira passada o 1 troca com `2a` e manda `2a` para o fim, depois de `2b`. O selection sort é instável.

</details>

2. Quantas comparações o selection sort faz em 100 elementos já ordenados? E quantas trocas no máximo?

<details><summary>Resposta</summary>

Faz 4950 comparações, porque `100 · 99 / 2` não depende da ordem dos dados, e no máximo 99 trocas, uma por passada.

</details>

3. Depois de duas passadas em `{9, 4, 7, 1, 6}`, como fica o vetor e quantas trocas houve?

<details><summary>Resposta</summary>

Fica `{1, 4, 7, 9, 6}`, com 1 troca. Na primeira passada o 1 troca com o 9. Na segunda, o menor de `{4, 7, 9, 6}` já é o 4, e nada se troca.

</details>

### Exercícios

**Exercício E547** · ★☆☆

Uma variação do selection: em vez de procurar o MENOR e pôr na frente,
procure o MAIOR e ponha no FIM. A parte pronta cresce pela direita. Ordene
os preços 89, 45, 120, 30, 75, 60 e mostre o vetor depois de cada passada
(fim é a gaveta que recebe o maior).

```text
Saída esperada:
fim = 5: 89 45 60 30 75 120
fim = 4: 75 45 60 30 89 120
fim = 3: 30 45 60 75 89 120
fim = 2: 30 45 60 75 89 120
fim = 1: 30 45 60 75 89 120
```

**Exercício E549** · ★★☆

Monte a lista de chamada em ordem alfabética com selection sort. Os nomes
ficam em const char *alunos[] = {"Rafael", "Ana", "Lucas", "Beatriz",
"Diego", "Carla"}. Não copie letras: troque só os PONTEIROS. Mostre a lista
numerada e quantas trocas foram feitas.

```text
Saída esperada:
1. Ana
2. Beatriz
3. Carla
4. Diego
5. Lucas
6. Rafael
5 trocas de ponteiro
```

**Exercício E550** · ★★☆

Um site de passagens achou 8 voos: R$ 420, 315, 689, 298, 512, 350, 275 e
601. A tela só mostra os 3 MAIS BARATOS. Ordenar tudo é desperdício: o
selection coloca um menor no lugar por passada, então bastam 3 passadas.
Escreva int k_menores(int v[], int n, int k), que faz só as k primeiras
passadas e devolve quantas comparações fez.

```text
Saída esperada:
3 mais baratas: R$ 275, R$ 298, R$ 315
18 comparações (ordenar tudo custaria 28)
```

**Exercício E552** · ★★★

Os produtos de uma loja têm uma descrição de 200 bytes, então cada struct
é pesada de mover:

```text
typedef struct { int codigo; double preco; char descricao[200]; } Produto;
```

```text
{11, 249.90, "Fone sem fio"}, {12, 89.90, "Mouse"},
{13, 1299.00, "Monitor 24"}, {14, 159.90, "Teclado"},
{15, 49.90, "Mousepad"}
```

Mostre os produtos do mais barato ao mais caro SEM mexer no vetor loja.
Truque: crie int ordem[5] = {0, 1, 2, 3, 4} e ordene ESSE vetor com
selection sort, comparando loja[ordem[j]].preco. É a ORDENAÇÃO INDIRETA.
(O 216 é o tamanho do Produto numa máquina de 64 bits comum.)

```text
Saída esperada:
Do mais barato ao mais caro:
15 Mousepad      R$   49.90
12 Mouse         R$   89.90
14 Teclado       R$  159.90
11 Fone sem fio  R$  249.90
13 Monitor 24    R$ 1299.00
loja[0] continua sendo: Fone sem fio
3 trocas de 4 bytes, em vez de 216 bytes
```

---

## 0093 · Insertion sort

### Conceito

Numa rodada de buraco, você recebe as cartas uma a uma: 7, 4, 9, 2, 5. Você
não espera a mão inteira para arrumar. Cada carta nova é **encaixada** no
lugar certo entre as que você já segura, que já estão em ordem. O 4 vai antes
do 7. O 9 fica no fim. O 2 atravessa a mão até a ponta esquerda.

Esse é o **insertion sort** (ordenação por inserção): cada elemento novo é
inserido no lugar certo de uma parte que já está ordenada (CORMEN et al.,
2024, cap. 2). Como no selection sort do assunto 0092, o vetor tem uma parte
pronta à esquerda, `v[0..j-1]`. A diferença está no que "pronta" quer dizer. No
selection, a parte pronta já tem os menores do vetor inteiro, no lugar final.
Aqui ela está só **em ordem entre si**. Um valor que ainda não chegou pode
precisar entrar no meio dela (FEOFILOFF, 2009).

Cada passo encaixa `v[j]` na parte pronta, assim (FEOFILOFF, 2009):

1. Você guarda o valor em `x`.
2. Você anda para a esquerda a partir de `j - 1`. Enquanto o elemento olhado
   for **maior** que `x`, você empurra esse elemento uma casa para a direita.
3. Você para quando acha um elemento menor ou igual a `x`, ou quando chega ao
   começo do vetor. A gaveta logo à direita desse ponto, `v[i + 1]`, ficou
   livre, e `x` entra ali.

O movimento de empurrar é um **deslocamento**. Ele é uma única escrita, e não
uma troca de dois valores.

```c
int x = v[j];
int i = j - 1;
while (i >= 0 && v[i] > x) {
    v[i + 1] = v[i]; // desloca uma casa para a direita
    i--;
}
v[i + 1] = x;
```

Você precisa guardar `x` antes do laço. O primeiro deslocamento escreve em
`v[j]`, a gaveta em que `x` estava. Sem a cópia, o valor se perderia.

O custo depende de quanto o vetor está bagunçado. Cada deslocamento desfaz uma
**inversão** (o par fora de ordem do assunto 0091), como a troca do bubble
sort. Mas o deslocamento faz uma escrita, e a troca faz três. No pior caso, o
vetor está ao contrário. Aí cada elemento atravessa toda a parte pronta, e o
total é `n(n - 1)/2` comparações: **O(n²)**. No melhor caso, o vetor já está
ordenado. Aí cada elemento compara uma vez e fica onde está: `n - 1`
comparações, **O(n)** (CORMEN et al., 2024, cap. 2). Por isso o insertion sort
é o melhor dos três métodos simples. As bibliotecas de ordenação usam o
insertion sort para pedaços pequenos, de 16 a 32 posições, dentro de métodos
mais rápidos.

O insertion sort tem mais duas propriedades. Ele é **estável** (a definição
está no assunto 0092). O laço para no primeiro elemento que **não** é maior
que `x`, o que inclui um elemento igual. Então `x` entra depois do igual, e a
ordem de chegada se mantém. Ele também é **online**: consegue ordenar à medida
que os dados chegam, sem conhecer a entrada inteira. É a mão de cartas que
você arruma a cada compra (FEOFILOFF, 2009).

> [!WARNING]
> Escreva `while (i >= 0 && v[i] > x)`. Na ordem inversa, com `i = -1` o
> programa lê `v[-1]`. O curto-circuito do `&&` (assunto 0013) protege o vetor.

Aula visual, com mapa, desenhos e perguntas: [0093-aula.html](material/0093-aula.html).

### Exemplo

Numa rodada de buraco, as cartas chegam uma a uma: 7, 4, 9, 2, 5. Cada linha é
uma carta nova. Verde é a mão arrumada e amarela é a carta que entrou. O 9 não
anda. O 2 atravessa a mão inteira:

<p align="center"><img src="material/0093-ideia.svg" alt="Diagrama da ideia: Insertion sort" width="858"></p>

A função `maior` só conta as comparações:

```c
#include <stdio.h>
#include <stdbool.h>

static int comparacoes = 0;

// a > b, contando a comparação
bool maior(int a, int b) {
    comparacoes++;
    return a > b;
}

void mostra(const int v[], int n) {
    for (int i = 0; i < n; i++) {
        printf("%3d", v[i]);
    }
    printf("\n");
}

void insertion_sort(int v[], int n) {
    int deslocamentos = 0;
    for (int j = 1; j < n; j++) {
        int x = v[j];                   // a carta que vai ser encaixada
        int i = j - 1;
        while (i >= 0 && maior(v[i], x)) {
            v[i + 1] = v[i];            // abre espaço: empurra para a direita
            deslocamentos++;
            i--;
        }
        v[i + 1] = x;                   // encaixa no buraco
        printf("j = %d (x = %d):", j, x);
        mostra(v, n);
    }
    printf("%d comparações, %d deslocamentos\n", comparacoes, deslocamentos);
}

int main(void) {
    int mao[] = {7, 4, 9, 2, 5};
    int n = 5;

    printf("início:       ");
    mostra(mao, n);
    insertion_sort(mao, n);
    return 0;
}
// Saída:
// início:         7  4  9  2  5
// j = 1 (x = 4):  4  7  9  2  5
// j = 2 (x = 9):  4  7  9  2  5
// j = 3 (x = 2):  2  4  7  9  5
// j = 4 (x = 5):  2  4  5  7  9
// 8 comparações, 6 deslocamentos
```

#### Passo a passo

O encaixe do 2 (`j = 3`), o mais caro. A mão antes é `4 7 9 | 2 5`:

| i | v[i] | `v[i] > 2`? | o que acontece | vetor |
| --- | --- | --- | --- | --- |
| 2 | 9 | sim | `v[3] = 9` | 4 7 9 9 5 |
| 1 | 7 | sim | `v[2] = 7` | 4 7 7 9 5 |
| 0 | 4 | sim | `v[1] = 4` | 4 4 7 9 5 |
| -1 | | (`i >= 0` falso: nem compara) | `v[0] = 2` | 2 4 7 9 5 |

Somando todos os encaixes: 1 + 1 + 3 + 3 = **8 comparações** e
1 + 0 + 3 + 2 = **6 deslocamentos**.

O laço de dentro para por um de dois motivos: o vetor acabou ou ele achou
alguém que não é maior:

<p align="center"><img src="material/0093-fluxograma.svg" alt="Fluxograma: Insertion sort" width="692"></p>

Mais exemplos para rodar:

- [`A185.c`](material/A185.c): A triagem que respeita a ordem de chegada
- [`A186.c`](material/A186.c): Quase em ordem custa quase nada

### Confira

1. No insertion sort, a mão `{3, 5, 8}` recebe o 4. Quantos deslocamentos e quantas comparações o encaixe faz?

<details><summary>Resposta</summary>

Faz 2 deslocamentos (8 e 5) e 3 comparações, com 8, 5 e 3. O 3 não é maior que 4, o laço para e o 4 entra na posição 1.

</details>

2. Quantas comparações o insertion sort faz em 1000 elementos já ordenados?

<details><summary>Resposta</summary>

Faz 999, uma por elemento a partir do segundo, e nenhum deslocamento. É o melhor caso, O(n).

</details>

3. No laço de encaixe, trocar `v[i] > x` por `v[i] >= x` muda alguma coisa para dois elementos de chave 4?

<details><summary>Resposta</summary>

Muda: o método deixa de ser estável. O elemento novo empurra o 4 que já estava na mão e entra antes dele, e a ordem de chegada se inverte.

</details>

### Exercícios

**Exercício E553** · ★☆☆

As notas de redação de cinco candidatos foram 650, 720, 580, 810 e 690.
Ordene com insertion sort em ordem DECRESCENTE (a maior primeiro) e mostre a
classificação.

```text
Saída esperada:
Classificação: 810 720 690 650 580
```

**Exercício E555** · ★★☆

O fliperama guarda os 5 maiores recordes, do maior para o menor. Hoje o
ranking tem 4: 9800, 8750, 7200, 6100. Escreva

```text
void novo_recorde(int top[], int *n, int cap, int pontos)
```

que encaixa a nova pontuação no lugar certo, como UM passo do insertion
sort. Se o ranking já está cheio (n == cap), o último sai; se a pontuação
não supera o último de um ranking cheio, ela nem entra. Teste com 7500,
4000 e 9900, nessa ordem, e mostre o ranking depois de cada uma.

```text
Saída esperada:
7500: 9800 8750 7500 7200 6100
4000: não entrou no ranking
9900: 9900 9800 8750 7500 7200
```

**Exercício E556** · ★★☆

Os pedidos de uma lanchonete chegam com o tempo de preparo, em minutos:
6, 3, 8, 3, 1. Escreva

```text
int ordena(int v[], int n, bool maior_ou_igual, bool mostrar)
```

com insertion sort crescente. Ela devolve o total de deslocamentos. Com
maior_ou_igual falso, o while desloca quando v[i] > x; com verdadeiro,
quando v[i] >= x. Com mostrar verdadeiro, imprime uma linha por encaixe.
No main, ordene o vetor com > (mostrando) e uma cópia com >= (sem
mostrar), e imprima os dois totais.

```text
Saída esperada:
j = 1 (x = 3 entrou na posição 0): 3 6 8 3 1 (deslocou 1)
j = 2 (x = 8 entrou na posição 2): 3 6 8 3 1 (deslocou 0)
j = 3 (x = 3 entrou na posição 1): 3 3 6 8 1 (deslocou 2)
j = 4 (x = 1 entrou na posição 0): 1 3 3 6 8 (deslocou 4)
total com >: 7
total com >=: 8
```

**Exercício E557** · ★★★

As idades do grupo de corrida são 31, 12, 45, 27, 8 e 19. Escreva um
insertion sort crescente que mostra o vetor depois de cada encaixe e, no
fim, conta as comparações e os deslocamentos. Cuidado com o limite: teste
i >= 0 ANTES de ler v[i]. Conte uma comparação a cada v[i] <= x testado.

```text
Saída esperada:
j = 1: 12 31 45 27 8 19
j = 2: 12 31 45 27 8 19
j = 3: 12 27 31 45 8 19
j = 4: 8 12 27 31 45 19
j = 5: 8 12 19 27 31 45
13 comparações, 10 deslocamentos
```

---

## 0094 · Merge sort

### Conceito

Os três métodos dos assuntos 0091 a 0093 custam O(n²) no pior caso. Com mil
elementos isso dá meio milhão de comparações. Com um milhão, meio trilhão.
Para ordenar muitos dados, você precisa de outra ideia. Ela parte de um
problema mais fácil que ordenar.

Duas monitoras entregam pilhas de provas, cada uma já em ordem de nota. Para
montar uma pilha só, você olha a prova de cima de cada pilha, pega a de menor
nota e repete. Quando uma pilha acaba, a outra vai inteira para o fim. Juntar
duas sequências ordenadas numa só é a **intercalação** (*merge*). Cada
comparação manda **um** elemento para o resultado, e o último elemento nunca
precisa ser comparado. Por isso intercalar `n` elementos custa no máximo
`n - 1` comparações (FEOFILOFF, 2009). A intercalação é rápida, mas só
funciona se as duas partes já estiverem ordenadas.

O **merge sort** (ordenação por intercalação) resolve isso com recursão, a
técnica do assunto 0032. Ele faz três passos (CORMEN et al., 2024, cap. 2):

1. **Divide** o vetor ao meio.
2. **Ordena** cada metade chamando o próprio merge sort.
3. **Intercala** as duas metades, que agora estão ordenadas.

A recursão para no **caso base**: um pedaço com 0 ou 1 elemento já está
ordenado e volta como está.

Essa forma de resolver tem nome: **dividir e conquistar**. Você quebra o
problema em pedaços menores do mesmo tipo, resolve cada pedaço da mesma
maneira e combina as respostas (CORMEN et al., 2024, cap. 2). No merge sort,
dividir é só achar o meio. Todo o trabalho fica na hora de combinar, que é a
intercalação.

```c
void merge_sort(int v[], int w[], int p, int r) { // ordena v[p..r-1]
    if (r - p < 2) return;       // 0 ou 1 elemento: já ordenado
    int q = p + (r - p) / 2;
    merge_sort(v, w, p, q);      // metade esquerda  [p, q)
    merge_sort(v, w, q, r);      // metade direita   [q, r)
    intercala(v, w, p, q, r);    // junta as duas usando o rascunho w
}
```

O código usa o intervalo **semiaberto** `[p, r)`: ele inclui `p` e exclui `r`.
O pedaço tem `r - p` elementos. A vantagem é que as metades `[p, q)` e
`[q, r)` se encaixam sem repetir nem perder ninguém. O Cormen usa o intervalo
fechado `A[p..r]`, com as duas pontas incluídas. Isso muda as contas dos
índices, mas não muda o algoritmo (FEOFILOFF, 2009).

Para achar o custo, você conta os níveis. Dividir ao meio várias vezes até
chegar a pedaços de 1 dá `log₂ n` níveis: com 8 elementos, 3 níveis (8, 4, 2,
1). Em **cada** nível, as intercalações juntas passam por todos os `n`
elementos uma vez. São `n` de trabalho em `log₂ n` níveis: **O(n log n)**.
Isso vale em **todos** os casos, porque a divisão não depende dos valores
(ZIVIANI, 2010, cap. 4). Para um milhão de elementos, isso dá cerca de 20
milhões de operações, contra meio trilhão do insertion sort no pior caso.

O preço é memória. A intercalação não consegue juntar as metades dentro do
próprio vetor sem escrever por cima de valores que ainda vai usar. Por isso
ela usa um vetor auxiliar do mesmo tamanho, o **rascunho** `w`: **O(n)** de
memória extra (ZIVIANI, 2010, cap. 4). Um milhão de `int` no rascunho são
4 MB. Em troca, o merge sort é **estável** (o assunto 0092 define o termo). No
empate, a intercalação usa `<=` e pega o elemento da metade **esquerda**, que
tinha chegado antes (FEOFILOFF, 2009).

> [!WARNING]
> Com o intervalo semiaberto, o caso base é `r - p < 2`. Com
> `if (p >= r) return;`, um pedaço de 1 elemento passa direto e a chamada
> recebe o mesmo pedaço para sempre: **estouro de pilha**.

Aula visual, com mapa, desenhos e perguntas: [0094-aula.html](material/0094-aula.html).

### Exemplo

Duas monitoras entregam pilhas de provas, cada uma em ordem de nota. No
desenho, as 8 notas descem divididas até pedaços de 1. Depois sobem
intercaladas (em verde):

<p align="center"><img src="material/0094-ideia.svg" alt="Diagrama da ideia: Merge sort" width="858"></p>

O rascunho `w` é alocado **uma vez** no `main` e serve a todas as
intercalações. A recursão termina a metade esquerda antes de começar a direita
(assunto 0031):

```c
#include <stdio.h>
#include <stdlib.h>

static int comparacoes = 0;

// junta v[p..q-1] e v[q..r-1], já ordenados, usando w como rascunho
void intercala(int v[], int w[], int p, int q, int r) {
    int i = p, j = q, k = 0;
    while (i < q && j < r) {            // as duas metades ainda têm cartas
        comparacoes++;
        if (v[i] <= v[j]) {             // <= mantém a ordem dos iguais
            w[k++] = v[i++];
        } else {
            w[k++] = v[j++];
        }
    }
    while (i < q) w[k++] = v[i++];      // sobrou só a esquerda
    while (j < r) w[k++] = v[j++];      // sobrou só a direita
    for (k = 0; k < r - p; k++) {
        v[p + k] = w[k];                // devolve para o lugar
    }
    printf("intercala [%d, %d):", p, r);
    for (k = p; k < r; k++) printf(" %d", v[k]);
    printf("\n");
}

// ordena v[p..r-1] (intervalo semiaberto)
void merge_sort(int v[], int w[], int p, int r) {
    if (r - p < 2) {
        return;                         // 0 ou 1 elemento: já está ordenado
    }
    int q = p + (r - p) / 2;
    merge_sort(v, w, p, q);             // ordena a metade esquerda
    merge_sort(v, w, q, r);             // ordena a metade direita
    intercala(v, w, p, q, r);           // junta as duas
}

int main(void) {
    int notas[] = {52, 18, 33, 7, 41, 26, 60, 12};
    int n = 8;
    int *w = malloc(n * sizeof *w);     // um rascunho só, para todas as intercalações
    if (w == NULL) {
        return 1;
    }

    merge_sort(notas, w, 0, n);
    printf("%d comparações\n", comparacoes);
    free(w);
    return 0;
}
// Saída:
// intercala [0, 2): 18 52
// intercala [2, 4): 7 33
// intercala [0, 4): 7 18 33 52
// intercala [4, 6): 26 41
// intercala [6, 8): 12 60
// intercala [4, 8): 12 26 41 60
// intercala [0, 8): 7 12 18 26 33 41 52 60
// 17 comparações
```

#### Passo a passo

A última intercalação junta `7 18 33 52` com `12 26 41 60`. O `i` anda na
esquerda e o `j` na direita:

| comparação | v[i] | v[j] | vai para o rascunho | rascunho |
| --- | --- | --- | --- | --- |
| 1 | 7 | 12 | 7 (esquerda) | 7 |
| 2 | 18 | 12 | 12 (direita) | 7 12 |
| 3 | 18 | 26 | 18 (esquerda) | 7 12 18 |
| 4 | 33 | 26 | 26 (direita) | 7 12 18 26 |
| 5 | 33 | 41 | 33 (esquerda) | ... 26 33 |
| 6 | 52 | 41 | 41 (direita) | ... 33 41 |
| 7 | 52 | 60 | 52 (esquerda) | ... 41 52 |
| | (esquerda acabou) | 60 | 60, sem comparar | ... 52 60 |

São sete comparações para 8 elementos, o máximo. Somando os níveis:
4 + 6 + 7 = **17 comparações**.

Cada caixa `merge_sort` repete o fluxograma inteiro para uma metade:

<p align="center"><img src="material/0094-fluxograma.svg" alt="Fluxograma: Merge sort" width="351"></p>

Mais exemplos para rodar:

- [`A187.c`](material/A187.c): Merge sort sem recursão, de baixo para cima
- [`A188.c`](material/A188.c): Os pedidos das duas lojas numa fila só

### Confira

1. Intercale `{2, 9}` com `{4, 5, 6}`. Quantas comparações a intercalação faz?

<details><summary>Resposta</summary>

Faz 4 comparações (2×4, 9×4, 9×5, 9×6) e o resultado é `{2, 4, 5, 6, 9}`. O 9 é o último e vai para o fim sem comparação, então o máximo é `n - 1`.

</details>

2. Quantos níveis de divisão tem o merge sort em 16 elementos, e quanto trabalho de intercalação, aproximadamente?

<details><summary>Resposta</summary>

Tem 4 níveis de intercalação, porque log₂ 16 = 4. Cada nível passa pelos 16 elementos, o que dá cerca de 64 operações.

</details>

3. Quanta memória extra o rascunho do merge sort gasta para 2 milhões de `int` de 4 bytes?

<details><summary>Resposta</summary>

Gasta 8 MB, porque o rascunho tem o mesmo tamanho do vetor (2.000.000 × 4 bytes). Esse é o preço do O(n log n) garantido.

</details>

### Exercícios

**Exercício E559** · ★☆☆

Duas turmas fizeram a mesma prova e cada professora mandou as notas em
ordem: turma A = 45, 60, 75, 90 e turma B = 50, 60, 85, 95, 98. Escreva

```text
int intercala(const int a[], int na, const int b[], int nb, int c[])
```

que junta as duas listas, em ordem, no vetor c e devolve quantas
comparações fez. Mostre o resultado.

```text
Saída esperada:
Notas: 45 50 60 60 75 85 90 95 98
7 comparações
```

**Exercício E561** · ★★☆

A academia tem duas listas de presença, cada uma em ordem de matrícula e
sem repetidos dentro dela:

```text
manhã: 1021, 1034, 1050, 1077, 1090
tarde: 1010, 1034, 1066, 1077, 1095, 1102
```

Monte, numa passada só (estilo intercalação), a lista de alunos DIFERENTES
que treinaram no dia, em ordem, e conte quantos foram nos dois turnos.

```text
Saída esperada:
9 alunos diferentes: 1010 1021 1034 1050 1066 1077 1090 1095 1102
foram nos dois turnos: 2
```

**Exercício E562** · ★★☆

A fila de pedidos de uma padaria chegou nesta ordem:

```text
typedef struct { char cliente[8]; int valor; } Pedido;
{"Ana", 50}, {"Bruno", 30}, {"Carla", 50}, {"Davi", 30}, {"Eva", 20}
```

Ordene por valor com merge sort (adapte o código do assunto para Pedido) e
mostre a fila. Quem empatou no valor deve continuar na ordem de chegada
(Bruno antes de Davi, Ana antes de Carla). Para ver o papel do <= da
intercalação, dê à intercala (e ao merge_sort) um parâmetro bool estavel:
verdadeiro compara com <=, falso compara com <. Ordene duas cópias da fila,
uma de cada jeito, e mostre as duas.

```text
Saída esperada:
com <=: Eva 20, Bruno 30, Davi 30, Ana 50, Carla 50
com <:  Eva 20, Davi 30, Bruno 30, Carla 50, Ana 50
```

**Exercício E564** · ★★★

Ana e Bia ranquearam as mesmas 8 séries. Numerando as séries pela ordem da
Bia, o ranking da Ana fica: 3, 1, 7, 2, 8, 4, 6, 5. Quanto mais INVERSÕES
(pares fora de ordem) esse vetor tem, mais os gostos discordam. É assim que
sites de recomendação medem "pessoas parecidas com você".

Contar inversões com dois laços é O(n²). Faça em O(n log n) pegando carona
no merge sort: durante a intercalação, toda vez que um elemento da metade
DIREITA sai antes, ele estava invertido com todos os que ainda restam na
esquerda. Mostre o resultado do jeito rápido e confira com a força bruta.

```text
Saída esperada:
força bruta: 10 discordâncias
merge sort:  10 discordâncias
de 28 pares possíveis
```

---

## 0095 · Quick sort

### Conceito

O merge sort do assunto 0094 garante O(n log n), mas gasta um rascunho do
tamanho do vetor. O quick sort tem a mesma rapidez, na média, e ordena dentro
do próprio vetor. Para isso ele troca o lado em que fica o trabalho. No merge
sort, dividir é fácil e juntar dá trabalho. No quick sort, dividir dá trabalho
e juntar sai de graça.

Black Friday: sete fones custam R$ 35, 12, 48, 7, 29, 51 e 20. Você escolhe o
de R$ 20 e faz dois montes: os que custam até 20 de um lado, os mais caros do
outro. Sem ordenar nenhum monte, você já sabe que o fone de 20 está no lugar
certo. Todo mundo à esquerda dele é mais barato e todo mundo à direita é mais
caro. Agora você só precisa ordenar cada monte da mesma forma.

Esse é o **quick sort**, criado por Tony Hoare em 1960. O elemento escolhido é
o **pivô**. O método separa o pedaço em `menores ou iguais | pivô | maiores` e
ordena cada lado com o próprio quick sort, por recursão (CORMEN et al., 2024,
cap. 7). Quando os dois lados voltam ordenados, o pedaço inteiro está
ordenado, sem nenhuma intercalação. É por isso que juntar sai de graça.

O passo de fazer os montes se chama **separação**, também chamado de
**partição**. Ele rearranja o pedaço `v[p..r]` e devolve a posição `j` em que
o pivô ficou. Essa já é a posição **final** do pivô no vetor ordenado. As
chamadas seguintes trabalham em `v[p..j-1]` e `v[j+1..r]`, e o pivô fica de
fora das duas (FEOFILOFF, 2009). Como os dois montes ficam dentro do próprio
vetor, o quick sort não precisa de rascunho.

Há duas separações clássicas. A de **Lomuto**, que o Cormen chama de
`PARTITION`, escolhe o último elemento, `v[r]`, como pivô. Um índice `k` anda
pelo pedaço, e um índice `j` marca a fronteira: tudo em `v[p..j-1]` é menor ou
igual ao pivô. Ela funciona assim (CORMEN et al., 2024, cap. 7):

1. Quando `k` acha um elemento `<=` pivô, troca esse elemento com `v[j]` e
   avança `j`.
2. No fim, troca o pivô com `v[j]`. Com isso o pivô cai entre os dois montes.

A separação de **Hoare** usa dois índices. Eles partem das pontas e andam um
na direção do outro, trocando os pares que estão do lado errado (ZIVIANI,
2010, cap. 4).

O custo depende do pivô. Se ele cai perto do meio, cada separação corta o
pedaço em duas metades. Aí a conta de níveis do merge sort se repete:
**O(n log n)**. Se ele é sempre o menor ou o maior do pedaço, um monte fica
vazio e o outro fica com `n - 1` elementos. A soma vira
`n + (n - 1) + ... + 1`: **O(n²)**. Com o pivô no fim, esse pior caso acontece
no vetor **já ordenado**, que parece o caso mais fácil. Em dados embaralhados,
o custo médio é O(n log n) (CORMEN et al., 2024, cap. 7). O quick sort não é
estável: as trocas de longa distância da separação podem inverter a ordem de
elementos iguais.

O pior caso traz mais um risco, agora de memória. A recursão desce um nível
por chamada, e no pior caso desce `n` níveis. Cada nível é um quadro na pilha
de chamadas do assunto 0031. Um milhão de quadros estoura a pilha de 8 MB que
o Linux dá a um programa. Há duas defesas (FEOFILOFF, 2009). A primeira é a
**mediana de três**: o pivô é o valor do meio entre o primeiro, o do meio e o
último elemento do pedaço. Isso afasta o pior caso dos vetores quase
ordenados. A segunda é fazer a chamada recursiva só no lado **menor** e tratar
o lado maior com um laço. Isso limita a profundidade a `log₂ n` níveis.

> [!WARNING]
> Com `quick_sort(v, p, j)`, o pivô entra de novo no pedaço da esquerda. Se é
> o maior (`j == r`), a chamada recebe o mesmo pedaço e nunca para: estouro de
> pilha. As chamadas precisam bater com o que a separação promete sobre `j`.

Aula visual, com mapa, desenhos e perguntas: [0095-aula.html](material/0095-aula.html).

### Exemplo

Black Friday: 7 fones de R$ 35, 12, 48, 7, 29, 51 e 20. O 20 (em roxo) é o
pivô. Ele separa o vetor e fica verde, já no lugar. Depois cada lado escolhe
o seu pivô:

<p align="center"><img src="material/0095-ideia.svg" alt="Diagrama da ideia: Quick sort" width="858"></p>

Em C:

```c
#include <stdio.h>

static int comparacoes = 0;

void troca(int *a, int *b) {
    int aux = *a;
    *a = *b;
    *b = aux;
}

// separa v[p..r] em torno do pivô v[r]: menores ou iguais à esquerda,
// maiores à direita. Devolve a posição final do pivô.
int separa(int v[], int p, int r) {
    int pivo = v[r];
    int j = p;                          // v[p..j-1] são os <= pivô
    for (int k = p; k < r; k++) {
        comparacoes++;
        if (v[k] <= pivo) {
            troca(&v[j], &v[k]);
            j++;
        }
    }
    troca(&v[j], &v[r]);                // o pivô vai para o meio deles
    return j;
}

// ordena v[p..r] (intervalo fechado)
void quick_sort(int v[], int p, int r) {
    if (p >= r) {
        return;                         // 0 ou 1 elemento
    }
    int j = separa(v, p, r);
    printf("pivô %d foi para a posição %d:", v[j], j);
    for (int i = p; i <= r; i++) printf(" %d", v[i]);
    printf("\n");
    quick_sort(v, p, j - 1);            // o pivô já está no lugar:
    quick_sort(v, j + 1, r);            // fica fora das duas chamadas
}

int main(void) {
    int precos[] = {35, 12, 48, 7, 29, 51, 20};
    int n = 7;

    quick_sort(precos, 0, n - 1);
    printf("resultado:");
    for (int i = 0; i < n; i++) printf(" %d", precos[i]);
    printf("\n%d comparações\n", comparacoes);
    return 0;
}
// Saída:
// pivô 20 foi para a posição 2: 12 7 20 35 29 51 48
// pivô 7 foi para a posição 0: 7 12
// pivô 48 foi para a posição 5: 35 29 48 51
// pivô 29 foi para a posição 3: 29 35
// resultado: 7 12 20 29 35 48 51
// 11 comparações
```

#### Passo a passo

A primeira separação, com pivô 20. O `k` anda pelo pedaço. O `j` marca onde
entra o próximo "pequeno":

| k | v[k] | `v[k] <= 20`? | ação | vetor | j |
| --- | --- | --- | --- | --- | --- |
| | | | | 35 12 48 7 29 51 **20** | 0 |
| 0 | 35 | não | nada | 35 12 48 7 29 51 20 | 0 |
| 1 | 12 | sim | troca v[0] e v[1] | 12 35 48 7 29 51 20 | 1 |
| 2 | 48 | não | nada | 12 35 48 7 29 51 20 | 1 |
| 3 | 7 | sim | troca v[1] e v[3] | 12 7 48 35 29 51 20 | 2 |
| 4 | 29 | não | nada | 12 7 48 35 29 51 20 | 2 |
| 5 | 51 | não | nada | 12 7 48 35 29 51 20 | 2 |
| fim | | | troca v[2] e o pivô | 12 7 **20** 35 29 51 48 | 2 |

São seis comparações. Depois vêm `[12 7]` (1), `[35 29 51 48]` (3) e `[35 29]`
(1): **11 comparações**.

O pivô fica fora das duas chamadas, e por isso o problema sempre diminui:

<p align="center"><img src="material/0095-fluxograma.svg" alt="Fluxograma: Quick sort" width="398"></p>

Mais exemplos para rodar:

- [`A189.c`](material/A189.c): Duas pontas que se encontram: a separação de Hoare
- [`A190.c`](material/A190.c): O pior caso: vetor que já chega em ordem

### Confira

1. Com pivô no último elemento, a separação de Lomuto rearranja `{9, 3, 7, 5}`. Como fica o vetor e que posição `j` ela devolve?

<details><summary>Resposta</summary>

Fica `{3, 5, 7, 9}` e devolve `j = 1`. Só o 3 é menor ou igual ao pivô 5. Ele vai para a frente, e o pivô troca com o 9 e cai na posição 1.

</details>

2. O quick sort com pivô no fim recebe `{1, 2, 3, 4, 5}`. Que caso é esse e quantas comparações as separações fazem?

<details><summary>Resposta</summary>

É o pior caso, O(n²). Cada pivô é o maior do pedaço, um lado fica vazio, e as comparações são 4 + 3 + 2 + 1 = 10.

</details>

3. O quick sort ordena `{2a, 2b, 1}` com pivô no fim. Em que ordem ficam os dois 2?

<details><summary>Resposta</summary>

Ficam `2b` antes de `2a`. O 1 é o pivô e, na troca final, vai para a posição 0, e o `2a` vai parar no fim. O quick sort é instável.

</details>

### Exercícios

**Exercício E565** · ★☆☆

As senhas de uma fila de exames são 9, 2, 6, 4, 8, 5. Escreva
int separa(int v[], int p, int r), a separação com o pivô no fim (v[r]),
que imprime "troca v[a] e v[b]" a cada troca, conta as comparações
(v[k] <= pivo) numa variável static e devolve a posição final do pivô. No
main, separe o vetor inteiro, mostre o vetor e a posição do pivô; depois
separe só o lado DIREITO do pivô, mostre de novo e, no fim, o total de
comparações.

```text
Saída esperada:
troca v[0] e v[1]
troca v[1] e v[3]
troca v[2] e v[5]
vetor: 2 4 5 9 8 6
pivô na posição 2
troca v[3] e v[5]
vetor: 2 4 5 6 8 9
pivô na posição 3
comparações: 7
```

**Exercício E567** · ★★☆

Ordene a lista do mercado em ordem alfabética com quick sort (pivô no fim,
separação de Lomuto, como no texto do assunto), trocando só os ponteiros:

```text
const char *compras[] = {"leite", "arroz", "tomate", "café", "pão",
                         "banana", "ovos", "feijão"};
```

Conte as comparações de strings.

```text
Saída esperada:
arroz, banana, café, feijão, leite, ovos, pão, tomate
14 comparações
```

**Exercício E568** · ★★☆

Os andares das entregas do prédio são 4, 9, 2, 7, 5 e 1. Escreva
void quick_sort(int v[], int n, int p, int r), recursivo, com separação de
Lomuto (pivô em v[r]). A cada separação, imprima o intervalo, a posição
final do pivô e o vetor. Chame as duas metades SEM o pivô (j - 1 e j + 1).

```text
Saída esperada:
separa [0..5]: pivô na posição 0 -> 1 9 2 7 5 4
separa [1..5]: pivô na posição 2 -> 1 2 4 7 5 9
separa [3..5]: pivô na posição 5 -> 1 2 4 7 5 9
separa [3..4]: pivô na posição 3 -> 1 2 4 5 7 9
Final: 1 2 4 5 7 9
```

**Exercício E569** · ★★★

Os 11 corredores do grupo fizeram 5 km em 45, 22, 38, 31, 50, 27, 24, 41,
29, 35 e 33 minutos. Qual o tempo MEDIANO (o do meio, se a lista estivesse
ordenada)? Não precisa ordenar tudo: depois de um separa, o pivô está na
posição final j. Se j é a posição que você quer (k = n / 2), acabou. Se
k < j, a resposta está só no lado esquerdo; se k > j, só no direito. Isso é
o QUICKSELECT.

Escreva int quickselect(int v[], int n, int k), sem recursão (um while que
encolhe [p, r]), e compare as comparações com um quick sort completo numa
cópia do vetor.

```text
Saída esperada:
mediana: 33 min (quickselect: 10 comparações)
ordenando tudo: 33 min (23 comparações)
```

---

## 0096 · Comparando: estabilidade, custo e qsort

### Conceito

A planilha de pedidos vem em ordem de horário, e a logística pede: "agrupa
por cidade, mas mantém a ordem de chegada dentro de cada cidade". Você já
conhece cinco métodos de ordenação, e nem todos servem para esse pedido. Aqui
você compara os métodos pelos critérios que decidem a escolha. Depois conhece
a ordenação que o C já traz pronta, que é a que você usa num programa de
verdade.

O pedido da logística depende de **estabilidade**, definida no assunto 0092.
Um método é estável quando elementos com chave **igual** saem na mesma ordem
em que entraram, um em relação ao outro (FEOFILOFF, 2009). Se três pedidos de
Recife chegaram como R1, R3 e R6, um método estável que ordena por cidade
devolve R1, R3, R6. Um instável pode devolver R3, R1, R6. Num vetor de `int`
isso não faz diferença, porque não dá para distinguir um 7 de outro 7. Num
vetor de `struct`, a chave é só um dos campos. Aí faz diferença, porque os
outros campos mostram que a ordem mudou.

Além da estabilidade, três critérios pesam (ZIVIANI, 2010, cap. 4). O
primeiro é o **custo** no melhor caso, no caso médio e no pior caso. O pior
caso importa porque é ele que trava um sistema no dia em que a entrada vem
ruim. O segundo é a **memória extra**. Um método **in-place** usa só O(1) além
do vetor, e o merge sort precisa de um rascunho O(n). O terceiro é ser
**adaptativo**, quer dizer, ficar mais rápido quando o vetor já está quase em
ordem. O insertion sort e o bubble sort com bandeira são adaptativos. A tabela
junta os métodos do módulo e o heapsort, que entra no assunto 0103:

| Algoritmo | Melhor | Médio | Pior | Memória extra | Estável |
| --- | --- | --- | --- | --- | --- |
| bubble (com bandeira) | O(n) | O(n²) | O(n²) | O(1) | sim |
| selection | O(n²) | O(n²) | O(n²) | O(1) | não |
| insertion | O(n) | O(n²) | O(n²) | O(1) | sim |
| merge | O(n log n) | O(n log n) | O(n log n) | O(n) | sim |
| quick | O(n log n) | O(n log n) | O(n²) | O(log n) a O(n) de pilha | não |
| heap (assunto 0103) | O(n log n) | O(n log n) | O(n log n) | O(1) | não |

Pela tabela, nenhum método é melhor que todos os outros. O insertion sort
ganha em vetores pequenos ou quase ordenados. O merge sort garante
O(n log n) e estabilidade, e paga com memória. O quick sort é o mais rápido
na média, mas tem pior caso O(n²) e não é estável. O selection sort faz o
mínimo de trocas, o que ajuda quando mover um elemento é caro (FEOFILOFF,
2009). Para a logística, servem o insertion e o merge, que são estáveis.

Num programa real, você não escreve a ordenação: usa o **`qsort`**, da
`stdlib.h`. Ele ordena um vetor de qualquer tipo. Para isso ele usa o
ponteiro para função do assunto 0050 (KERNIGHAN; RITCHIE, 1989):

```text
void qsort(void *base, size_t n, size_t tamanho,
           int (*compara)(const void *, const void *));
```

O `qsort` não sabe o tipo dos elementos. Por isso recebe o vetor como
`void *`, que é só o endereço do primeiro byte. Recebe também o número de
elementos e o `tamanho` de cada um em bytes. Com esses dados ele sabe onde
começa cada elemento e consegue copiar um por um. O que ele não sabe é qual
elemento vem antes. Isso você ensina com a **função de comparação**. Ela
recebe os endereços de dois elementos e devolve um número (CPPREFERENCE,
s.d.):

1. **negativo**, se o primeiro deve vir antes;
2. **zero**, se os dois empatam;
3. **positivo**, se o primeiro deve vir depois.

É a mesma convenção do `strcmp`.

A norma do C não diz qual algoritmo o `qsort` usa. Por isso ele não promete
estabilidade. Se a ordem dos empatados importa, ponha o desempate dentro da
própria função de comparação: compare a cidade e, se empatar, compare o
horário. Essa é uma **chave composta** (assunto 0180) (LINUX MAN-PAGES PROJECT, s.d.). Para
buscar num vetor ordenado, a `stdlib.h` traz a **`bsearch`**. Ela é uma busca
binária genérica e recebe a mesma função de comparação que ordenou o vetor
(CELES; RANGEL, 2002).

> [!WARNING]
> `return *(const int *) a - *(const int *) b;` passa nos testes pequenos,
> mas com sinais opostos e valores grandes (`INT_MAX` e `-5`) a subtração dá
> **overflow**. Escreva `return (x > y) - (x < y);`.

Aula visual, com mapa, desenhos e perguntas: [0096-aula.html](material/0096-aula.html).

### Exemplo

A planilha de pedidos vem em ordem de horário, e a logística quer agrupar por
cidade mantendo a ordem de chegada. Um algoritmo estável mantém R1, R3, R6. O
selection, com as trocas de longa distância, entrega R3 antes de R1:

<p align="center"><img src="material/0096-ideia.svg" alt="Diagrama da ideia: Comparando: estabilidade, custo e qsort" width="858"></p>

O desempate pelo horário vai na `compara`, e o `qsort` resolve:

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    int numero;
    int hora;          // hhmm
    char cidade[16];
} Pedido;

// contrato do qsort: negativo se a vem antes, 0 se empata, positivo se depois
int compara(const void *a, const void *b) {
    const Pedido *p = a;
    const Pedido *q = b;
    int c = strcmp(p->cidade, q->cidade);   // 1º critério: cidade
    if (c != 0) {
        return c;
    }
    return (p->hora > q->hora) - (p->hora < q->hora); // desempate: horário
}

int main(void) {
    Pedido pedidos[] = {           // chegaram nesta ordem (por horário)
        {101, 910, "Recife"},
        {102, 925, "Manaus"},
        {103, 1005, "Recife"},
        {104, 1040, "Natal"},
        {105, 1115, "Manaus"},
        {106, 1150, "Recife"},
    };
    size_t n = sizeof pedidos / sizeof pedidos[0];

    qsort(pedidos, n, sizeof pedidos[0], compara);

    for (size_t i = 0; i < n; i++) {
        printf("%-7s %02d:%02d  #%d\n", pedidos[i].cidade,
               pedidos[i].hora / 100, pedidos[i].hora % 100, pedidos[i].numero);
    }
    return 0;
}
// Saída:
// Manaus  09:25  #102
// Manaus  11:15  #105
// Natal   10:40  #104
// Recife  09:10  #101
// Recife  10:05  #103
// Recife  11:50  #106
```

#### Passo a passo

O exemplo A192 roda os cinco algoritmos com 1000 números:

| n = 1000 | aleatório | ordenado | invertido |
| --- | --- | --- | --- |
| bubble | 499.122 | 999 | 499.500 |
| selection | 499.500 | 499.500 | 499.500 |
| insertion | 241.308 | 999 | 499.500 |
| merge | 8.696 | 4.932 | 5.044 |
| quick (pivô no fim) | 10.972 | 499.500 | 499.500 |

No aleatório, os O(n log n) fazem umas 50 vezes menos trabalho. No ordenado,
bubble e insertion fazem uma passada só. Já o quick com pivô no fim cai no
pior caso.

A ordem de chegada entra como desempate na `compara`. Por isso o caminho
termina no `qsort`:

<p align="center"><img src="material/0096-fluxograma.svg" alt="Fluxograma: Comparando: estabilidade, custo e qsort" width="706"></p>

Mais exemplos para rodar:

- [`A191.c`](material/A191.c): Duas vitrines do mesmo cardápio com qsort
- [`A192.c`](material/A192.c): Cinco algoritmos, a mesma corrida

### Confira

1. Por que `return *(const double *) a - *(const double *) b;` não serve como comparação do `qsort` para `double`?

<details><summary>Resposta</summary>

Porque o `int` devolvido trunca a diferença: 0,5 - 0,2 = 0,3 vira 0, e a função diz que os dois empatam. Escreva `return (x > y) - (x < y);`.

</details>

2. Como é a chamada do `qsort` para `char nomes[20][30]`, com a função `cmp` que usa `strcmp`?

<details><summary>Resposta</summary>

É `qsort(nomes, 20, sizeof nomes[0], cmp);`, com `sizeof nomes[0]` valendo 30. A `cmp` converte os dois ponteiros para `const char *` e devolve `strcmp(a, b)`.

</details>

3. São 20 pedidos quase em ordem de horário, e a ordem de chegada deve ser mantida entre os iguais. Qual método da tabela serve melhor?

<details><summary>Resposta</summary>

O insertion sort. Ele é estável, faz perto de `n - 1` comparações em vetor quase ordenado e usa O(1) de memória extra.

</details>

### Exercícios

**Exercício E571** · ★☆☆

O app de combustível mostra o preço da gasolina em seis postos:
5.89, 6.19, 5.79, 6.05, 5.99 e 6.29. Ordene do MAIS CARO para o mais
barato com qsort e mostre um preço por linha.

```text
Saída esperada:
R$ 6.29
R$ 6.19
R$ 6.05
R$ 5.99
R$ 5.89
R$ 5.79
```

**Exercício E573** · ★★☆

A playlist tem as bandas const char *bandas[] = {"Skank", "Titas",
"Legiao", "Raimundos", "Pitty", "Cazuza"} (sem acentos, para o strcmp não
se perder). Ordene com qsort duas vezes e mostre cada resultado numa linha:

```text
1) em ordem alfabética;
2) do nome mais curto para o mais comprido; empatou no tamanho, ordem
   alfabética.
```

```text
Saída esperada:
Cazuza Legiao Pitty Raimundos Skank Titas
Pitty Skank Titas Cazuza Legiao Raimundos
```

**Exercício E574** · ★★☆

Os saldos (em centavos) de cinco contas de uma corretora são
2000000000, -1500000000, 15, -7 e 1000000000. Ordene do menor para o maior
com qsort e escreva a função de comparação SEM subtração (x - y estoura o
int quando os sinais são opostos). Mostre um saldo por linha.

```text
Saída esperada:
-1500000000
-7
15
1000000000
2000000000
```

**Exercício E575** · ★★★

Uma agenda de contatos:

```text
typedef struct { char nome[16]; char telefone[16]; } Contato;
```

```text
{"Rafael", "81 99876-1234"}, {"Carla", "11 98765-4321"},
{"Bruno", "21 97654-3210"}, {"Marina", "31 96543-2109"},
{"Diego", "85 95432-1098"}
```

Ordene por nome com qsort e depois procure "Carla" e "Zeca" com bsearch:

```text
void *bsearch(const void *chave, const void *base, size_t n,
              size_t tamanho, int (*compara)(const void *, const void *));
```

Ela devolve o endereço do elemento achado ou NULL. Passe como chave a
própria string (const char *), sem montar um Contato.

```text
Saída esperada:
Carla: 11 98765-4321 (posição 1)
Zeca: não está na agenda
```

---

## Lista do módulo

30 exercícios que misturam os assuntos do módulo, no ritmo da prova. Arquivos P1301.c a P1330.c, em `material/`; resoluções em `_respostas/13-busca-e-ordenacao/lista/`.

### ★☆☆ Aquecimento

**Exercício P1301** · ★☆☆ · A placa no estacionamento, com sentinela

A cancela do estacionamento guarda os números das placas que estão lá
dentro, sem ordem: 4821, 1307, 9954, 2210, 6638, 7012, 3389, 5146.

Escreva int busca_sentinela(int v[], int n, int x, int *comparacoes): ela
copia x para v[n] (a sentinela) e anda com um while que só testa
v[i] != x, sem testar i < n. No fim, devolve i se i < n, ou -1. Conte uma
comparação para cada v[i] olhado, inclusive o da sentinela. O vetor tem que
ter uma posição a mais (9 posições) para caber a sentinela.

Procure 2210, 5146 e 1000.

```text
Saída esperada:
Placa 2210: posição 3 (4 comparações)
Placa 5146: posição 7 (8 comparações)
Placa 1000: posição -1 (9 comparações)
```

---

**Exercício P1302** · ★☆☆ · Quantas voltas a busca binária dá

A tabela de preços da papelaria (em reais, em ordem crescente) tem 15
itens. Complete a busca binária (intervalo fechado [ini, fim]) para que ela
conte em *voltas quantas vezes o while rodou, e mostre o resultado para os
preços 33, 28, 3, 89 e 50.

```text
Saída esperada:
R$ 33: posição 7 (voltas: 1)
R$ 28: posição 6 (voltas: 4)
R$ 3: posição 0 (voltas: 4)
R$ 89: posição 14 (voltas: 4)
R$ 50: posição -1 (voltas: 4)
```

---

**Exercício P1303** · ★☆☆ · O bubble passada a passada

Os gols das 6 rodadas do time do bairro foram 3, 0, 5, 1, 4, 2. Escreva um
bubble sort crescente que mostre o vetor depois de CADA passada e pare
assim que uma passada inteira não fizer nenhuma troca (avisando com
"nenhuma troca: parou"). Na passada p, o laço interno vai de j = 0 até
j < n - p, comparando v[j] com v[j + 1].

```text
Saída esperada:
passada 1: 0 3 1 4 2 5
passada 2: 0 1 3 2 4 5
passada 3: 0 1 2 3 4 5
passada 4: 0 1 2 3 4 5
nenhuma troca: parou
```

---

**Exercício P1304** · ★☆☆ · Selection sort das senhas da farmácia

As senhas da fila da farmácia estão bagunçadas: 27, 12, 44, 8, 31, 19.
Complete o selection sort: em cada passada i, ache o menor de
senhas[i..n-1] e troque com senhas[i], mas SÓ troque se o menor não estiver
já em i. Mostre o vetor depois de cada passada e, no fim, quantas trocas
aconteceram de verdade.

```text
Saída esperada:
passada 1: 8 12 44 27 31 19
passada 2: 8 12 44 27 31 19
passada 3: 8 12 19 27 31 44
passada 4: 8 12 19 27 31 44
passada 5: 8 12 19 27 31 44
trocas: 2
```

---

**Exercício P1305** · ★☆☆ · Insertion sort das encomendas

A transportadora carrega as encomendas da mais leve para a mais pesada.
Os pesos, em kg, chegaram nesta ordem: 14, 9, 22, 5, 17, 9. Escreva um
insertion sort que mostre o vetor depois de encaixar cada elemento
(j = 1 até j = 5). Use pesos[i] > x no while, para o algoritmo ser
estável.

```text
Saída esperada:
j = 1: 9 14 22 5 17 9
j = 2: 9 14 22 5 17 9
j = 3: 5 9 14 22 17 9
j = 4: 5 9 14 17 22 9
j = 5: 5 9 9 14 17 22
```

---

**Exercício P1306** · ★☆☆ · Intercalando as filas de embarque

No aeroporto, os passageiros dos portões A e B chegam já em ordem de
assento: A tem 4, 11, 18, 25, 30 e B tem 2, 9, 13. Complete a função
intercala, que junta as duas filas numa só, em ordem, e devolve quantas
comparações a[i] <= b[j] ela fez.

```text
Saída esperada:
fila: 2 4 9 11 13 18 25 30
comparações: 5
```

---

**Exercício P1307** · ★☆☆ · Uma partição de Lomuto

O entregador do prédio tem os andares 12, 3, 17, 8, 21, 5, 10. Escreva a
partição de Lomuto (a PARTITION do Cormen): o pivô é o ÚLTIMO elemento, i
começa em p - 1, j vai de p a r - 1 e, quando v[j] <= pivô, i avança e
v[i] troca com v[j]. No fim, o pivô troca com v[i + 1], que é a posição
devolvida. Faça UMA partição do vetor inteiro e mostre o resultado.

```text
Saída esperada:
depois da partição: 3 8 5 10 21 17 12
pivô 10 na posição 3
```

---

**Exercício P1308** · ★☆☆ · As capitais mais quentes primeiro

As máximas do dia em sete capitais foram 34, 29, 38, 22, 31, 36 e 27 graus.
O programa abaixo já ordena em ordem crescente com qsort. Estenda: escreva
a função decrescente (use a crescente, trocando a ordem dos argumentos),
ordene de novo do maior para o menor e mostre as 3 mais quentes.

```text
Saída esperada:
crescente: 22 27 29 31 34 36 38
decrescente: 38 36 34 31 29 27 22
as 3 mais quentes: 38 36 34
```

---

**Exercício P1309** · ★☆☆ · A busca binária que esquece a ponta

A secretaria procura matrículas num vetor ordenado com a busca binária
abaixo, que tem um erro de propósito: ela não acha algumas matrículas que
estão lá. Rode, veja quais falham e conserte (é uma mudança pequena).

```text
Saída esperada (depois do conserto):
10: 0
47: 3
98: 7
60: -1
```

**Resposta esperada:** a condição do while deve ser ini <= fim; aí a saída fica igual à de cima.

---

**Exercício P1310** · ★☆☆ · Todas as vezes que o ônibus passou

O fiscal anotou as linhas de ônibus que passaram no ponto, na ordem:
302, 115, 302, 640, 115, 302, 88, 640, 302, 115.

Escreva int todas(const int v[], int n, int x, int pos[]), que guarda em
pos[] TODAS as posições onde x aparece e devolve quantas são. No main,
consulte as linhas 302, 640 e 500.

```text
Saída esperada:
linha 302: 4 vez(es), posições 0 2 5 8
linha 640: 2 vez(es), posições 3 7
linha 500: 0 vez(es)
```

### ★★☆ Para pensar

**Exercício P1311** · ★★☆ · O primeiro boleto do dia

O app do banco guarda os dias de vencimento dos boletos do mês, em ordem
crescente e com repetidos:

```text
2, 3, 5, 5, 5, 5, 9, 10, 12, 12, 12, 15, 18, 20, 20, 25
```

Ele quer a PRIMEIRA posição de um dia (o primeiro boleto daquele dia).
Escreva duas funções que devolvem essa posição (ou -1) e contam em *comp
quantas vezes compararam o vetor:

```text
int primeira_binaria(const int v[], int n, int x, int *comp)
int primeira_sequencial(const int v[], int n, int x, int *comp)
```

A binária não pode parar quando acha: ela guarda a posição e continua
procurando na metade da esquerda. Conte 1 comparação por volta do while
(na binária) e 1 por posição olhada (na sequencial). Teste os dias 5, 12,
20 e 7.

```text
Saída esperada:
dia 5: binária 2 (4 comp.), sequencial 2 (3 comp.)
dia 12: binária 8 (4 comp.), sequencial 8 (9 comp.)
dia 20: binária 13 (4 comp.), sequencial 13 (14 comp.)
dia 7: binária -1 (4 comp.), sequencial -1 (16 comp.)
```

---

**Exercício P1312** · ★★☆ · Encaixando consultas na agenda

A agenda da clínica guarda os horários marcados em minutos desde a
meia-noite (480 é 8h00), em ordem crescente: 480, 540, 600, 660, 780, 840.
Chegam novos pedidos de horário: 615, 450, 900 e 600 (este já existe; o
novo entra ANTES do antigo).

Escreva:

```text
int ponto_insercao(const int v[], int n, int x)
  busca binária que devolve a primeira posição com v[i] >= x (de 0 a n)
int insere(int v[], int *n, int x)
  acha o ponto de inserção, desloca o resto uma casa para a direita,
  grava x, aumenta *n e devolve a posição
```

Mostre a agenda depois de cada inserção (o vetor tem capacidade 10).

```text
Saída esperada:
615 entrou na posição 3: 480 540 600 615 660 780 840
450 entrou na posição 0: 450 480 540 600 615 660 780 840
900 entrou na posição 8: 450 480 540 600 615 660 780 840 900
600 entrou na posição 3: 450 480 540 600 600 615 660 780 840 900
```

---

**Exercício P1313** · ★★☆ · O bubble no melhor e no pior dia

Instrumente o bubble sort com parada antecipada (para quando uma passada
não troca nada): escreva

```text
void bubble(int v[], int n, int *comp, int *trocas, int *passadas)
```

que ordena v e devolve quantas comparações v[j] > v[j + 1] fez, quantas
trocas e quantas passadas rodou. Teste com três vetores de 6 senhas:
crescente 1 2 3 4 5 6, invertido 6 5 4 3 2 1 e misturado 4 1 6 2 5 3.
Mostre cada linha com printf("%-10s passadas %d, comparações %2d, trocas %2d\n", ...).

```text
Saída esperada:
crescente  passadas 1, comparações  5, trocas  0
invertido  passadas 5, comparações 15, trocas 15
misturado  passadas 4, comparações 14, trocas  7
```

---

**Exercício P1314** · ★★☆ · Quick sort com a partição de Hoare

Ordene as notas 7, 2, 9, 4, 7, 1, 8, 3 com quick sort usando a partição de
HOARE do Cormen (problema 7-1): o pivô é x = v[p]; i começa em p - 1 e j em
r + 1; repita: "j-- até v[j] <= x", "i++ até v[i] >= x"; se i < j, troca
v[i] com v[j]; senão, devolve j. Depois, a recursão é quick(p, j) e
quick(j + 1, r): o pivô NÃO fica necessariamente na posição j.

O vetor e n são globais (já estão no esqueleto). A cada partição, mostre
o intervalo, o pivô, o j devolvido e o vetor inteiro; no fim, o vetor
ordenado.

```text
Saída esperada:
[0..7] pivô 7, j = 4: 3 2 1 4 7 9 8 7
[0..4] pivô 3, j = 1: 1 2 3 4 7 9 8 7
[0..1] pivô 1, j = 0: 1 2 3 4 7 9 8 7
[2..4] pivô 3, j = 2: 1 2 3 4 7 9 8 7
[3..4] pivô 4, j = 3: 1 2 3 4 7 9 8 7
[5..7] pivô 9, j = 6: 1 2 3 4 7 7 8 9
[5..6] pivô 7, j = 5: 1 2 3 4 7 7 8 9
final: 1 2 3 4 7 7 8 9
```

---

**Exercício P1315** · ★★☆ · Quem ordena sem bagunçar os empates

A lista da escola está em ordem alfabética: Ana (turma 2), Beto (1),
Caio (2), Duda (1), Eva (3), Fabio (2). A secretaria quer por turma,
mantendo a ordem alfabética dentro de cada turma, ou seja, uma ordenação
ESTÁVEL.

Escreva selection(Aluno v[], int n) e insertion(Aluno v[], int n), as duas
ordenando pelo campo turma (o selection troca o menor com v[i]; o insertion
usa > no while). Ordene duas cópias da lista e mostre as duas.

```text
typedef struct { char nome[10]; int turma; } Aluno;
```

```text
Saída esperada:
selection: Beto(1) Duda(1) Caio(2) Ana(2) Fabio(2) Eva(3)
insertion: Beto(1) Duda(1) Ana(2) Caio(2) Fabio(2) Eva(3)
```

---

**Exercício P1316** · ★★☆ · Classificação do concurso com desempate

O edital do concurso da prefeitura diz: classifica primeiro quem tem a
maior nota; no empate, o candidato mais velho; persistindo, a ordem
alfabética do nome. Escreva a função compara para o qsort com essa chave
composta e mostre a classificação.

```text
Candidatos: Paulo 82 (30 anos), Rita 90 (25), Lucas 82 (41), Ana 82 (30),
Bruna 75 (52), Igor 90 (25), Celia 82 (41)
```

```text
Saída esperada:
1º Igor   nota 90, 25 anos
2º Rita   nota 90, 25 anos
3º Celia  nota 82, 41 anos
4º Lucas  nota 82, 41 anos
5º Ana    nota 82, 30 anos
6º Paulo  nota 82, 30 anos
7º Bruna  nota 75, 52 anos
```

---

**Exercício P1317** · ★★☆ · O merge sort mostrando cada intercalação

Ordene os tempos de espera 38, 27, 43, 3, 9, 82, 10 (em minutos) com merge
sort, dividindo em q = (p + r) / 2. Instrumente a intercalação: no fim de
cada intercala(p, q, r), mostre o trecho v[p..r] já intercalado. Use um
vetor auxiliar global int aux[7].

```text
Saída esperada:
intercala [0..1]: 27 38
intercala [2..3]: 3 43
intercala [0..3]: 3 27 38 43
intercala [4..5]: 9 82
intercala [4..6]: 9 10 82
intercala [0..6]: 3 9 10 27 38 43 82
```

---

**Exercício P1318** · ★★☆ · O pior caso do quick sort, medido

O quick sort abaixo usa a partição de Lomuto (pivô no fim). Instrumente:

a) conte numa variável global comparacoes cada v[j] <= pivo;
b) acrescente um parâmetro prof em quick (a raiz chama com 0 e cada

```text
 chamada recursiva passa prof + 1) e guarde em profundidade_max a maior
 profundidade alcançada, contando também as chamadas com p >= r;
```

c) escreva testa(nome, v, n), que zera os contadores, ordena e mostra.

Rode no vetor crescente 1..10 e no misturado 6 3 9 1 8 2 10 5 7 4, e
mostre n(n-1)/2 para comparar.

```text
Saída esperada:
crescente  comparações 45, profundidade 9
misturado  comparações 20, profundidade 4
n(n-1)/2 = 45
```

---

**Exercício P1319** · ★★☆ · Busca binária no ranking decrescente

O ranking do torneio de xadrez da escola está em ordem DECRESCENTE de
pontos: 980, 875, 870, 720, 650, 610, 455, 300. A busca abaixo foi copiada
de um vetor crescente e, aqui, erra quase tudo. Adapte a busca para vetor
decrescente e mostre a colocação (posição + 1) de quem fez 650, 980, 300 e
500 pontos.

```text
Saída esperada:
650 pontos: 5º lugar
980 pontos: 1º lugar
300 pontos: 8º lugar
500 pontos: ninguém
```

---

**Exercício P1320** · ★★☆ · Um selection sort estável

Na lotérica, a fila foi anotada em ordem de chegada com a prioridade de
cada cliente (1 = mais urgente): A3, B2, C3, D1, E2, F1. O selection sort
abaixo ordena por prioridade, mas embaralha a ordem de chegada entre
empatados (o E passa na frente do B).

Escreva selection_estavel: ache o menor de v[i..n-1] como antes, mas em vez
de TROCAR, guarde o menor, empurre v[i..menor-1] uma casa para a direita e
grave o menor em v[i]. Ordene uma cópia com cada versão e mostre as duas.

```text
Saída esperada:
com troca  : D1 F1 E2 B2 C3 A3
deslocando : D1 F1 B2 E2 A3 C3
```

### ★★★ Desafio

**Exercício P1321** · ★★★ · As quedas de mais da metade

O preço de uma ação, em reais, nos últimos 8 pregões foi
40, 15, 22, 90, 10, 35, 8, 50. O analista chama de "queda forte" todo par
de dias i < j em que o preço do dia i é MAIS QUE O DOBRO do preço do dia j
(v[i] > 2 * v[j]). Quantas quedas fortes houve?

Escreva duas versões:

```text
long long forca_bruta(const int v[], int n)                    O(n²)
long long conta(int v[], int aux[], int p, int r)    O(n log n), merge sort
```

Na versão rápida, depois de ordenar as duas metades e ANTES de intercalar,
conte os pares (i na esquerda, j na direita) com v[i] > 2 * v[j]. Como as
duas metades estão ordenadas, o índice j só anda para a frente: um laço
em i com um while em j, os dois juntos em O(n). Depois, intercale normalmente.
Mostre os dois resultados e o vetor ordenado.

```text
Saída esperada:
força bruta: 9 pares
merge sort: 9 pares
ordenado: 8 10 15 22 35 40 50 90
```

**Resposta esperada:** 9 pares (por exemplo, 40 > 2 · 15 e 90 > 2 · 35).

---

**Exercício P1322** · ★★★ · Três filiais, uma fila de pedidos

Três filiais de uma pizzaria mandam os números dos pedidos já em ordem:
Centro 3, 10, 21, 30; Norte 1, 12, 18; Sul 5, 7, 25, 40. A central quer uma
fila só, em ordem. Faça de dois jeitos e conte as comparações entre
elementos (variável global comparacoes):

a) intercala3: olha as três frentes de uma vez e tira a menor. Use uma

```text
 função auxiliar menor(v, i, n, w, j, m) que devolve 1 se a fila v ainda
 tem gente e (a fila w acabou ou v[i] <= w[j]); ela só conta comparação
 quando as DUAS filas têm gente. A frente de a sai se for menor que a de
 b E que a de c; senão sai a de b, se for menor que a de c; senão a de c.
```

b) duas a duas: intercala Centro com Norte num vetor temporário e depois o

```text
 resultado com Sul, com a intercala2 de sempre.
```

```text
Saída esperada:
de uma vez: 1 3 5 7 10 12 18 21 25 30 40
comparações: 19
duas a duas: 1 3 5 7 10 12 18 21 25 30 40
comparações: 15
```

---

**Exercício P1323** · ★★★ · Mediana de três contra o vetor ordenado

O quick sort com pivô no fim cai no pior caso justamente quando a lista
já vem ordenada, o que é comum (planilha exportada, senhas em ordem). A
defesa clássica é a MEDIANA DE TRÊS: antes de cada partição de v[p..r]
(com pelo menos 3 elementos), olhe v[p], v[m] e v[r], com
m = p + (r - p) / 2, ponha os três em ordem com até 3 trocas e leve a
mediana (que ficou em m) para v[r]. A partição de Lomuto não muda.

Escreva void quick(int v[], int p, int r, bool mediana) e conte as
comparações v[j] <= pivo (global comparacoes). Para cada vetor de 15
elementos (crescente 1..15, decrescente 15..1 e o misturado do esqueleto),
ordene uma cópia com cada versão e mostre:
printf("%-11s pivô no fim: %3d   mediana de três: %3d\n", ...).

```text
Saída esperada:
crescente   pivô no fim: 105   mediana de três:  34
decrescente pivô no fim: 105   mediana de três:  38
misturado   pivô no fim:  37   mediana de três:  36
```

---

**Exercício P1324** · ★★★ · O quick sort com dois defeitos

Este quick sort deveria ordenar os tempos de corrida de 9 entregadores,
em minutos: 23, 8, 41, 15, 4, 36, 19, 2, 30. A partição de Lomuto tem DOIS
erros de propósito. O programa não quebra; só ordena errado. Ache os dois,
conserte e rode até sair:

```text
Saída esperada:
 2 4 8 15 19 23 30 36 41
```

**Resposta esperada:** o for deve ser j < r (e não j < r - 1), e falta troca(&v[i + 1], &v[r]); antes do return. Com os dois consertos, a saída fica igual à de cima.

---

**Exercício P1325** · ★★★ · Duas passadas estáveis, uma chave composta

O motoboy quer as entregas agrupadas por bairro (em ordem alfabética) e,
dentro de cada bairro, por hora. Em vez de uma compara com dois critérios,
dá para ordenar DUAS VEZES com um algoritmo estável: primeiro pela chave
secundária (hora), depois pela principal (bairro). A segunda passada não
desfaz a primeira entre os empatados, justamente porque é estável.

Escreva por_hora e por_bairro, dois insertion sorts estáveis (o de bairro
compara com strcmp). Ordene uma cópia na ordem certa (hora, depois bairro)
e outra na ordem trocada (bairro, depois hora) e mostre as duas com
printf("  %-8s %02d:00 pedido %d\n", ...).

```text
typedef struct { char bairro[12]; int hora; int pedido; } Entrega;
```

```text
Entregas: Centro 15h (101), Aleixo 11h (102), Centro 9h (103),
Flores 14h (104), Aleixo 8h (105), Centro 12h (106), Flores 10h (107)
```

```text
Saída esperada:
hora, depois bairro (certo):
  Aleixo   08:00 pedido 105
  Aleixo   11:00 pedido 102
  Centro   09:00 pedido 103
  Centro   12:00 pedido 106
  Centro   15:00 pedido 101
  Flores   10:00 pedido 107
  Flores   14:00 pedido 104
bairro, depois hora (errado):
  Aleixo   08:00 pedido 105
  Centro   09:00 pedido 103
  Flores   10:00 pedido 107
  Aleixo   11:00 pedido 102
  Centro   12:00 pedido 106
  Flores   14:00 pedido 104
  Centro   15:00 pedido 101
```

---

**Exercício P1326** · ★★★ · Busca binária na escala que deu a volta

O painel do pronto-atendimento guarda as senhas na ordem em que foram
chamadas. A contagem vai até 99 e recomeça, então o vetor é crescente mas
"girado":

```text
61, 67, 72, 80, 94, 3, 9, 18, 26, 33, 40, 52
```

Escreva uma busca O(log n) nesse vetor:

a) int ponto_de_giro(const int v[], int n): a posição do menor elemento,

```text
 por busca binária. Enquanto ini < fim: se v[meio] > v[fim], o giro está
 à direita (ini = meio + 1); senão, fim = meio (o meio pode ser o menor).
```

b) int busca(const int v[], int ini, int fim, int x, int *voltas): a

```text
 binária normal num trecho, somando as voltas.
```

c) int busca_girada(const int v[], int n, int x, int *voltas): zera as

```text
 voltas, acha o giro g e faz UMA busca binária no trecho certo: [0, g-1]
 se g > 0 e x >= v[0]; senão, [g, n-1].
```

Mostre o giro e procure 80, 3, 33, 61, 52 e 50.

```text
Saída esperada:
giro na posição 5
80: posição 3 (voltas: 2)
3: posição 5 (voltas: 3)
33: posição 9 (voltas: 3)
61: posição 0 (voltas: 2)
52: posição 11 (voltas: 3)
50: posição -1 (voltas: 3)
```

---

**Exercício P1327** · ★★★ · O relatório dos três quadráticos

Monte um relatório que compara bubble, selection e insertion no mesmo
vetor. Cada um tem a assinatura void f(int v[], int n, int *comp, int *mov)
e conta:

- bubble (com parada antecipada): comp = comparações v[j] > v[j + 1],

```text
mov = trocas;
```

- selection: comp = comparações v[j] < v[menor], mov = trocas feitas (só

```text
quando menor != i);
```

- insertion: comp = cada vez que o while compara v[i] com x (inclusive a

```text
comparação que faz o laço parar), mov = deslocamentos v[i + 1] = v[i].
```

Escreva void relatorio(const char *nome, const int orig[], int n), que roda
os três numa CÓPIA de orig e mostra uma linha por algoritmo com
printf("  %-9s comparações %2d, movimentos %2d\n", ...). Rode com o
vetor misturado 5 2 8 1 9 3 7 4, o crescente 1 2 3 4 5 7 8 9 e o
decrescente 9 8 7 5 4 3 2 1.

```text
Saída esperada:
misturado:
  bubble    comparações 25, movimentos 13
  selection comparações 28, movimentos  5
  insertion comparações 18, movimentos 13
crescente:
  bubble    comparações  7, movimentos  0
  selection comparações 28, movimentos  0
  insertion comparações  7, movimentos  0
decrescente:
  bubble    comparações 28, movimentos 28
  selection comparações 28, movimentos  4
  insertion comparações 28, movimentos 28
```

---

**Exercício P1328** · ★★★ · Merge sort na lista encadeada

Os valores dos pedidos da lanchonete (em reais) estão numa lista
encadeada: 58, 12, 97, 33, 12, 75, 4, 41, 66. Ordene a LISTA com merge
sort, sem vetor auxiliar e sem malloc durante a ordenação:

a) No *divide(No *l): corta a lista no meio com dois ponteiros (lento anda

```text
 1, rápido anda 2, rápido começa em l->prox) e devolve a segunda metade;
```

b) No *intercala(No *a, No *b): junta duas listas ordenadas RELIGANDO os

```text
 nós (use um nó "cabeça" local para não tratar o primeiro à parte);
```

c) No *merge_sort(No *l): lista vazia ou de um nó já está ordenada; senão,

```text
 divide, ordena as duas metades e intercala.
```

Monte a lista com malloc, mostre antes e depois e libere tudo no fim.

```text
Saída esperada:
antes : 58 12 97 33 12 75 4 41 66
depois: 4 12 12 33 41 58 66 75 97
```

**Resposta esperada:** a saída acima, limpa no AddressSanitizer.

---

**Exercício P1329** · ★★★ · Que algoritmo deixou o vetor assim?

Questão típica de prova: "o vetor 31 8 22 15 4 27 12 está sendo ordenado e,
num certo momento, está assim. Qual algoritmo, e em que passo?". Escreva um
programa que responde sozinho.

Escreva três funções que ordenam uma CÓPIA de orig e guardam o vetor depois
de cada passo em estados[k] (k = 0 é o passo 1), devolvendo quantos passos
deram:

```text
int bubble(const int orig[], int estados[][N])     passo = uma passada
                                                   (sem parada antecipada)
int selection(const int orig[], int estados[][N])  passo = uma passada i
int insertion(const int orig[], int estados[][N])  passo = um encaixe j
```

Depois, para cada pista, procure em qual algoritmo e passo ela aparece
(pegue o primeiro passo de cada algoritmo que bate). Se nenhum bater,
escreva "nenhum dos três".

```text
Pistas:
4 8 12 15 31 27 22
8 15 22 31 4 27 12
8 15 4 22 12 27 31
8 22 4 15 27 31 12
```

```text
Saída esperada:
pista 1: selection após o passo 3
pista 2: insertion após o passo 3
pista 3: bubble após o passo 2
pista 4: nenhum dos três
```

---

**Exercício P1330** · ★★★ · A agenda do posto de saúde

O posto guarda as consultas como structs, fora de ordem:

```text
typedef struct { int data; int hora; char paciente[12]; } Consulta;
// data no formato aaaammdd, hora no formato hhmm
```

```text
{20261112, 1030, "Marta"}, {20261110, 900, "Joao"}, {20261112, 800, "Ivo"},
{20261111, 1400, "Sara"}, {20261110, 1500, "Lia"}, {20261112, 1330, "Davi"},
{20261110, 730, "Rosa"}, {20261114, 1000, "Tito"}
```

a) Ordene com qsort pela chave composta (data, depois hora).
b) Escreva int primeira_do_dia(const Consulta v[], int n, int data): busca

```text
 binária que devolve a primeira posição com v[i].data >= data (de 0 a n).
```

c) Escreva void lista_dia(v, n, data), que mostra o dia (dd/mm) e, a partir

```text
 da primeira posição, todas as consultas daquele dia; ou "nenhuma
 consulta".
```

Liste os dias 10, 12, 13 e 14 de novembro de 2026.

```text
Saída esperada:
10/11: 07:30 Rosa; 09:00 Joao; 15:00 Lia;
12/11: 08:00 Ivo; 10:30 Marta; 13:30 Davi;
13/11: nenhuma consulta
14/11: 10:00 Tito;
```

---

## Desafios do módulo

Problemas para fechar o módulo, que misturam os assuntos. Escreva em C e
compile com o gcc e as flags de estudo.

**1. Quantas voltas no pior caso?** Escreva a busca binária com um contador
de voltas do laço, devolvido por um ponteiro `int *voltas`. Num vetor criado
com `malloc` e preenchido só com pares (`v[i] = 2 * i`), busque **todos** os
ímpares de `-1` a `2n - 1` (todas essas buscas falham) e mostre o maior
número de voltas que alguma delas deu. Rode com `n = 5000` e com
`n = 5000000`.

<details><summary>Resposta</summary>

```text
n = 5000: no máximo 13 voltas
n = 5000000: no máximo 23 voltas
```

O intervalo cai pela metade a cada volta. Por isso o máximo é `⌊log₂ n⌋ + 1`.
Para 5.000, 2¹² = 4096 ≤ 5000 < 8192 = 2¹³, então são 13 voltas. Para 5
milhões, 2²² ≤ 5.000.000 < 2²³, então são 23. Com mil vezes mais dados, são só
10 voltas a mais. Como fazer: comece com `ini = 0` e `fim = n - 1` e ponha
`(*voltas)++` logo no começo do `while
(ini <= fim)`. No `main`, use um laço `for (int x = -1; x <= 2 * n - 1; x += 2)`
que guarda o maior número de voltas. Use `meio = ini + (fim - ini) / 2`. Com
5 milhões, a soma `ini + fim` ainda cabe em `int`, mas o hábito evita o
estouro em vetores maiores.

</details>

**2. O par que soma.** Dado um vetor ordenado `3 8 11 15 19 24 30` e um valor
`alvo = 34`, ache dois elementos que somam o alvo em O(n), sem laço dentro de
laço.

<details><summary>Resposta</summary>

Use dois índices: `i = 0` no começo e `j = n - 1` no fim. Se `v[i] + v[j]` é
menor que o alvo, faça `i++`. Se é maior, faça `j--`. Se é igual, achou. Para
34: 3 + 30 = 33 (i++), 8 + 30 = 38 (j--), 8 + 24 = 32 (i++), 11 + 24 = 35
(j--), 11 + 19 = 30 (i++), **15 + 19 = 34**. Isso funciona porque o vetor está
ordenado. Cada passo descarta um elemento que não pode fazer parte de nenhum
par.

</details>

**3. Primeiro ordena, depois busca?** Você tem um vetor desordenado de
`n = 100.000` elementos e precisa responder `k` buscas. Escreva um programa
que calcule o custo dos dois planos em comparações: busca sequencial (uns
`n / 2` por busca) e ordenar (`n · log₂ n`) para depois fazer busca binária
(`log₂ n` por busca). Calcule `log₂ n` arredondado para cima com um laço que
dobra uma variável até passar de `n`. Mostre os dois custos para `k = 1, 10,
34, 35, 1000` e, com um `while`, o primeiro `k` em que ordenar fica mais
barato.

<details><summary>Resposta</summary>

```text
log2(n) arredondado para cima: 17
Ordenar: 1700000 comparações
k =    1: sequencial     50000, ordenar + binária  1700017
k =   10: sequencial    500000, ordenar + binária  1700170
k =   34: sequencial   1700000, ordenar + binária  1700578
k =   35: sequencial   1750000, ordenar + binária  1700595  <- ordenar ganha
k = 1000: sequencial  50000000, ordenar + binária  1717000  <- ordenar ganha
Ordenar compensa a partir de 35 buscas
```

Igualando `50.000 k = 1.700.000 + 17 k`, dá `k ≈ 34`. Com mais de umas 34
buscas, ordenar compensa. Com milhares, a diferença é enorme. Com 1 ou 2,
ordenar é desperdício. Use `long` nas contas, porque com `k` acima de uns 43
mil o produto `k * 50000` passa do `INT_MAX`. O `while (ordenar + k * lg >= k * (n /
2)) k++;` acha o ponto de virada.

</details>

**4. Ordenar 0, 1 e 2.** Um vetor tem só os valores 0, 1 e 2 (por exemplo,
`2 0 1 2 1 0 0 2 1`). Ordene em **uma passada**, in-place, sem contar
quantos há de cada.

<details><summary>Resposta</summary>

É a partição de três vias com pivô 1 (a "bandeira holandesa" de Dijkstra),
com os índices `lt`, `i` e `gt`. O 0 vai para a frente (`troca(v[lt], v[i])`,
`lt++`, `i++`). O 2 vai para o fim (`troca(v[i], v[gt])`, `gt--`). O 1 fica
onde está (`i++`). O resultado é `0 0 0 1 1 1 2 2 2`, com n comparações.

</details>

**5. Ordenar sem comparar.** As notas de 3.000 candidatos são inteiros de 0 a
100. Ordene em O(n) usando um vetor `contagem[101]`.

<details><summary>Resposta</summary>

É o **counting sort**. Primeiro, um laço conta quantas vezes cada nota aparece
(`contagem[nota]++`). Depois, outro laço passa pelas notas de 0 a 100 e
escreve cada uma `contagem[nota]` vezes. São O(n + 101) passos e nenhuma
comparação entre elementos. Isso só funciona porque as chaves são inteiros num
intervalo pequeno. O limite de O(n log n) vale para algoritmos que
**comparam**.

</details>

**6. O merge sort de baixo para cima.** Escreva o merge sort sem recursão:
intercale pedaços de tamanho 1, depois 2, 4, 8... até cobrir o vetor. Teste
com as notas do assunto 0094, `52 18 33 7 41 26 60 12`, e com um vetor de 7
elementos.

<details><summary>Resposta</summary>

O laço de fora é `for (int b = 1; b < n; b *= 2)`. O laço de dentro,
`for (int p = 0; p + b < n; p += 2 * b)`, intercala `[p, p + b)` com
`[p + b, min(p + 2b, n))`. Tome cuidado com o último pedaço: ele pode ser
menor (ou nem existir) quando `n` não é potência de 2. O resultado é
`7 12 18 26 33 41 52 60`.

</details>

**7. Quick sort que não estoura a pilha.** Mude o quick sort do assunto 0095 para
fazer a recursão só no lado **menor** e tratar o maior com um `while`. Meça a
maior profundidade de recursão num vetor já ordenado de 10.000 elementos,
antes e depois.

<details><summary>Resposta</summary>

Antes, com o pivô no fim, a profundidade chega a 9.999. Depois, cada chamada
recursiva recebe no máximo metade do pedaço atual. Por isso a profundidade
fica abaixo de `log₂ 10.000 ≈ 14`. As comparações continuam O(n²) nesse caso,
porque o truque protege a **pilha**, não o tempo. Para melhorar o tempo, mude
o pivô (meio ou mediana de três).

</details>

**8. Quick sort híbrido.** Faça o quick sort chamar o insertion sort quando o
pedaço tiver menos de `L` elementos. Com o contador de comparações do A192,
teste `L = 1, 8, 16, 32` num vetor aleatório de 10.000.

<details><summary>Resposta</summary>

As comparações quase não mudam (às vezes até sobem um pouco). Mas o tempo de
relógio costuma cair, e o melhor valor de `L` fica em geral entre 8 e 32. O
motivo: o insertion não tem recursão nem chamadas de função, e pedaços
pequenos cabem inteiros no cache. As bibliotecas de verdade fazem isso.

</details>

**9. Mediana de duas listas.** Duas lojas têm listas ordenadas de preços, com
5 e 6 itens: `12 30 45 60 88` e `9 25 41 50 70 95`. Ache a mediana dos 11
preços sem criar um vetor novo.

<details><summary>Resposta</summary>

Faça a intercalação **sem gravar**. Avance os dois índices como no merge e
conte quantos elementos já "saíram". Pare no 6º, que é o do meio de 11. A
sequência é 9, 12, 25, 30, 41, **45**. A mediana é **45**, com O(n) passos e
O(1) de memória.

</details>

**10. A compara que mente.** Esta compara foi escrita para ordenar do maior
para o menor: `return *(const int *) a < *(const int *) b;`. Ela compila.
Escreva-a ao lado da versão certa, `certa`, e mostre o que cada uma devolve
para os pares `(3, 7)`, `(7, 3)` e `(5, 5)`, marcando o par em que a errada
devolve 0 com números diferentes. Depois ordene `52 18 33 7 41 26 60 12` com
`qsort` e a `certa`.

<details><summary>Resposta</summary>

```text
(3, 7): errada  1, certa  1
(7, 3): errada  0, certa -1  <- a errada diz que empatam
(5, 5): errada  0, certa  0
60 52 41 33 26 18 12 7
```

A errada devolve só 0 ou 1, nunca negativo. Quando `a > b`, ela diz ao
`qsort` que os dois empatam. Com isso o contrato fica inconsistente: se `a`
empata com `b` e `b` empata com `c`, `a` deveria empatar com `c`. O resultado
passa a depender de como a biblioteca implementa o `qsort`, e pode sair certo
num computador e errado em outro. Por isso o teste olha a **compara**, não só
o vetor ordenado. A certa é `int x = *(const int *) a, y = *(const int *) b; return
(x < y) - (x > y);`, que devolve -1, 0 ou 1 sem risco de estouro.

</details>

## Questões do POSCOMP

Questões reais do POSCOMP (SBC) sobre este módulo. O enunciado está no caderno oficial: abra o link, resolva e confira o gabarito.

| Ano | Questão | Assunto | Gabarito | Prova |
| --- | --- | --- | --- | --- |
| 2025 | 24 | Shellsort e ordenação h-ordenada | a conferir no gabarito oficial | [caderno](https://www2.uesb.br/curso/cienciadacomputacao/wp-content/uploads/2026/05/caderno_2025.pdf) |

O gabarito oficial de 2025 não estava disponível quando este material foi montado.

## Questões de provas do PPGI

Questões reais das provas de conhecimento do PPGI/UFAM, na íntegra e com o gabarito oficial. Resolva no papel, em 3 minutos por questão, e só depois abra o gabarito.

**Edital 032/2016 · Questão 04**

Se você tem que implementar um algoritmo de ordenação que tem um tempo de execução competitivo quando comparado a outros, e que não varia muito seu desempenho em função da entrada de dados fornecida. Qual das opções é melhor?

- a) Ordenação por inserção
- b) Heapsort
- c) Quicksort
- d) Tanto Quicksort quanto Heapsort atendem aos requisitos
- e) Hash

<details><summary>Gabarito</summary>

**B.** O Heapsort faz O(n log n) em qualquer entrada. O Quicksort varia com a entrada, e o pior caso dele é O(n²). Assunto 0096.

</details>

**Edital 032/2016 · Questão 10**

Considere os códigos de funções abaixo, assumindo que os mesmos são usados dentro de um programa e que os todos os cabeçalhos necessários são incluídos:

```c
/*QUADRO I) função que retorna 1 se a chave
de busca chave, passada como parâmetro, ocorre
dentro de um vetor de inteiros ordenado e
retorna 0 caso a chave não ocorra no vetor. O
vetor tem tamanho determinado pelo parâmetro
tm */
int buscaChave(int v[], int chave, int tm) {
  while((tm>= 0) && (v[tm]!= chave)) tm --;
  if (tm >= 0) return 1;
  return 0;
}
```

```c
/* QUADRO II) Conta ocorrências de uma
chave na lista encadeada, retornando o total de
ocorrências , zero caso a chave não ocorra
*/
int ContaOcorrenciasChave(tipoNo *prim, int
chave) {
  tipoNo *aux = prim;
  int cont = 0;
  int x;;
  for (x = 0; aux[x] != NULL; x++){
    if(aux[x]. dado == chave) cont++;
  }
  return cont;
}
```

Marque a alternativa correta dentre as afirmações abaixo:

- a) Os dois códigos executam as tarefas propostas sem gerar qualquer tipo de erro de lógica ou de vazamento de memória
- b) Apenas os código I executa sem erros a tarefa proposta
- c) Apenas o código II executa sem erros a tarefa proposta
- d) Os dois códigos geram erros de vazamento de memória ou de falha de segmentação
- e) Nenhuma das alternativas anteriores

<details><summary>Gabarito</summary>

**B.** É a letra oficial. A banca trata `tm` como o índice do último elemento. Assim o Quadro I passa pelo vetor de trás para a frente e acerta. O Quadro II usa `aux[x]` num ponteiro de nó, como se a lista fosse um vetor, e erra. Se `tm` fosse o tamanho, o Quadro I leria `v[tm]`, fora do vetor, e a resposta seria a D. Assunto 0089.

</details>

**Edital 032/2016 · Questão 16**

Considere um vetor não ordenado utilizado para armazenar chaves únicas (sem repetição). Pode-se afirmar que:

I) O melhor algoritmo para busca no vetor é a busca binária mesmo que o vetor não esteja ordenado, independente do número de elementos do vetor e da quantidade de buscas a serem realizadas\
II) Uma busca binária implementada no vetor não funcionaria adequadamente, fornecendo resultados errados a menos que fosse feita uma ordenação\
III) Um algoritmo de busca sequencial funcionaria e daria resultados comparando a chave com todas as posições do vetor na pior das hipóteses\

Sobre as afirmações, sabe-se que:

- a) Apenas as afirmações I e III estão corretas
- b) Apenas as afirmações II e III estão corretas
- c) Todas as afirmações estão corretas
- d) Todas as afirmações estão erradas
- e) Nenhuma das alternativas anteriores

<details><summary>Gabarito</summary>

**B.** A I é falsa, porque a busca binária só funciona em vetor ordenado. A II e a III são verdadeiras. Assunto 0089.

</details>

**Edital 032/2016 · Questão 18**

Considere que o vetor abaixo será ordenado com o algoritmo de ordenação por seleção

`4 5 2 3 17 2 1 22`

Considerando-se que o vetor tem sua primeira posição contada como 0 (zero), a primeira troca de valores entre posições do vetor ocorrerá entre:

- a) posição 0 e posição 2
- b) posição 0 e posição 7
- c) Posição 0 e posição 6
- d) Posição 1 e posição 6
- e) Posição 3 e posição 5

<details><summary>Gabarito</summary>

**C.** O menor é o 1, que está na posição 6. Ele troca com a posição 0. Assunto 0092.

</details>

**Edital 032/2016 · Questão 19**

Considere os vetores abaixo

VetI: `1 2 3 4 5 6 8 7`
VetII: `7 8 8 5 4 3 2 1`

E considere as afirmações a seguir:

I) A ordenação por inserção é melhor que a ordenação por seleção em VetI se considerarmos o número de comparações entre chaves realizadas pelos dois algoritmos\
II) O RADIX sort executado em base 10 realiza um número menor de operações (instruções) nos dois casos quando comparado ao mergesort\
III) O RADIX sort executado em base 10 realiza um número menor de operações apenas em VetII quando comparado ao mergesort, ocorrendo o oposto em VetI\

Sobre as afirmações, sabe-se que:

- a) Apenas a afirmação I é verdadeira
- b) Apenas a afirmação II é verdadeira
- c) Apenas a afirmação III é verdadeira
- d) Apenas as afirmações I e II são verdadeiras
- e) Apenas as afirmações I e III são verdadeiras

<details><summary>Gabarito</summary>

**D.** A I é verdadeira: num vetor quase ordenado a inserção faz ~n comparações, e a seleção faz sempre n(n-1)/2. A II é verdadeira: o radix com chaves de 1 dígito faz ~n+10 passos, contra ~n log n do mergesort. A III é falsa. Assunto 0093.

</details>

**Edital 053/2016 · Questão 01**

Seja um vetor de inteiros com 400 elementos distintos ordenados em ordem crescente. Qual é o número máximo de iterações necessárias para encontrar um elemento qualquer desse vetor, caso seja utilizado o algoritmo de busca binária?

- a) 9
- b) 8
- c) 7
- d) 200
- e) 400

<details><summary>Gabarito</summary>

**A.** O máximo é ⌊log2 400⌋+1 = 9. Conferido em C: nenhuma busca passa de 9 iterações. Assunto 0090.

</details>

**Edital 053/2016 · Questão 04**

Considere que o vetor abaixo será ordenado com o algoritmo de ordenação por seleção.

`4 5 5 3 17 2 1 22`

Considerando-se que o vetor tem sua primeira posição contada como 0 (zero), a segunda troca de valores entre posições do vetor ocorrerá entre:

- a) Posição 0 e posição 2
- b) Posição 0 e posição 7
- c) Posição 1 e posição 5
- d) Posição 1 e posição 6
- e) Posição 3 e posição 5

<details><summary>Gabarito</summary>

**C.** A 1ª troca é entre as posições 0 e 6, e o vetor vira 1 5 5 3 17 2 4 22. A 2ª troca é entre as posições 1 e 5, onde está o 2. Conferido em C. Assunto 0092.

</details>

**Edital 053/2016 · Questão 15**

Considere as afirmações a seguir sobre os algoritmos de ordenação Quicksort, MergeSort, HeapSort e InsertionSort

I) São algoritmos estáveis: InsertionSort, QuickSort e MergeSorte\
II) Pior caso tem número de operações quadrático (proporcional a uma constante vezes n²): InsertionSort, QuickSort\
III) Utiliza um espaço extra proporcional a n² (proporcional ao quadrado do número de elementos): HeapSort,\
IV) A ordem das entradas é incapaz de influenciar o desempenho do algoritmo: InsertionSort, MergeSort\

Marque a alternativa que indica TODAS as afirmações INCORRETAS feitas:

- a) I e IV
- b) I , III e IV
- c) I, II e III
- d) I, II, III e IV
- e) II e IV

<details><summary>Gabarito</summary>

**B.** Estão incorretas a I (o Quick não é estável), a III (o Heap usa O(1) de espaço extra) e a IV (o Insertion depende da ordem da entrada). Assunto 0096.

</details>

**Edital 053/2016 · Questão 17**

Considere os códigos de funções abaixo, assumindo que os mesmos são usados dentro de um programa e que os todos os cabeçalhos necessários são incluídos:

```c
/*QUADRO I) função que retorna 1 se a chave
de busca chave, passada como parâmetro, ocorre
dentro de um vetor de inteiros ordenado e
retorna 0 caso a chave não ocorra no vetor. O
vetor tem tamanho determinado pelo parâmetro
tm */
int buscaChave(int v[],int chave,int tm) {
  while((tm>= 0) && (v[tm]!= chave)) tm--;
  if (tm >= 0) return 0;
  return 1;
}
```

```c
/* QUADRO II) Conta ocorrências de uma
chave na lista encadeada, retornando o total de
ocorrências , zero caso a chave não ocorra
*/
int ContaOcorrenciasChave(tipoNo *prim, int
chave) {
  tipoNo *aux = prim;
  int cont = 0;
  int x;
  for (x = 0; aux[x] != NULL; x++){
    if(aux[x]. dado == chave) cont++;
  }
  return x;
}
```

Marque a alternativa correta dentre as afirmações abaixo:

- a) Os dois códigos executam as tarefas propostas sem gerar qualquer tipo de erro de lógica ou de vazamento de memória
- b) Apenas o código I executa sem erros a tarefa proposta
- c) Apenas o código II executa sem erros a tarefa proposta
- d) Os dois códigos geram erros de vazamento de memória ou de falha de segmentação
- e) Nenhuma das alternativas anteriores

<details><summary>Gabarito</summary>

**E.** É a letra oficial. O Quadro I devolve 0 quando acha a chave e 1 quando não acha, o contrário do prometido. O Quadro II usa `aux[x]` na lista e devolve `x` no lugar de `cont`. Nenhum dos dois cumpre a tarefa. O erro do Quadro I é de lógica, não de memória, porque a banca trata `tm` como o índice do último elemento. Por isso a D também não serve. Assunto 0089.

</details>

**Edital 024/2017 · Questão 03**

Marque a alternativa CORRETA.
Qual dos algoritmos abaixo apresenta o menor custo (em termos de número movimentações de elementos realizadas) ao considerar-se, para cada algoritmo, a pior disposição possível para os elementos do vetor a ser ordenado. Considere que o vetor a ser ordenado é muito grande, acima de 1 milhão de elementos.

- a) Heapsort
- b) Quicksort
- c) Inserção
- d) Seleção
- e) Mergesort

<details><summary>Gabarito</summary>

**D.** A seleção faz no máximo n-1 trocas. O heap e o merge movem O(n log n) elementos. Assunto 0092.

</details>

**Edital 024/2017 · Questão 12**

Sobre as afirmações abaixo:

I. A busca sequencial só pode ser realizada corretamente em vetores que não estejam ordenados\
II. A busca por uma chave em um vetor ordenado pode ser realizada corretamente com número constante de operações, não dependendo do tamanho do vetor.\
III. Pode-se encontrar o maior elemento de um vetor não ordenado com um algoritmo que realiza um número de operações proporcional ao tamanho do vetor na pior das situação possível para o algoritmo.\

Pode-se dizer que:

- a) Apenas I está correta
- b) Apenas II está correta
- c) Apenas III está correta
- d) Apenas II e III estão corretas
- e) Apenas I e III estão corretas

<details><summary>Gabarito</summary>

**C.** A I é falsa: a busca sequencial também funciona em vetor ordenado. A II é falsa: a busca em vetor ordenado é O(log n), não constante. A III é verdadeira: uma varredura O(n) acha o maior. Assunto 0089.

</details>

**Edital 055/2017 · Questão 08**

Marque a alternativa CORRETA.
Considerando um array R que contém 1.000.000 de chaves ordenadas, assinale o número máximo de acessos a R necessários para encontrar uma determinada chave ao se utilizar o algoritmo de busca binária.

- A) 10
- B) 20
- C) 40
- D) 80
- E) 160

<details><summary>Gabarito</summary>

**B.** O máximo é ⌊log2 1.000.000⌋+1 = 20. Assunto 0090.

</details>

**Edital 055/2017 · Questão 12**

Qual dos algoritmos abaixo apresenta o menor custo (em termos de número comparações entre elementos) ao considerar-se que o vetor passado está previamente ordenado, a menos da ocorrência de duas chaves consecutivas que estão com posições trocadas. Considere que o vetor a ser ordenado é muito grande, com mais de 1 milhão de elementos.

- A) Heapsort.
- B) Quicksort.
- C) Inserção.
- D) Seleção.
- E) Nenhuma das anteriores, pois todos apresentam custo igual.

<details><summary>Gabarito</summary>

**C.** A inserção faz cerca de n comparações nesse vetor. O heap e o quick fazem n log n ou pior. A seleção faz n². Assunto 0093.

</details>

**Edital 055/2017 · Questão 14**

Sobre as afirmações abaixo:

I. Pode-se implementar uma busca em um vetor não ordenado a custo máximo inferior a n/2 operações, onde n é o número de elementos do vetor, desde que a chave buscada ocorra no vetor, não importando qual a posição em que a mesma ocorre.\
II. A busca por uma chave em um vetor ordenado pode ser realizada corretamente com um número de operações proporcional a log2 n, onde n é o número de elementos do vetor.\
III. O número de comparações realizadas para determinar se uma chave de busca está ou não em um vetor não ordenado é sempre menor do que o número de comparações envolvendo a mesma chave de busca em uma lista encadeada dinâmica, desde que a quantidade e a ordem dos elementos inseridos nas duas estruturas seja a mesma.\

Marque a alternativa CORRETA:

- A) Apenas a afirmativa I está correta.
- B) Apenas a afirmativa II está correta.
- C) Apenas a afirmativa III está correta.
- D) Todas as afirmativas estão corretas.
- E) Nenhuma das afirmativas está corretas.

<details><summary>Gabarito</summary>

**B.** A I é falsa: no pior caso a busca faz n operações. A II é verdadeira. A III é falsa: nas duas estruturas a contagem é a mesma. Assunto 0089.

</details>

**Edital 055/2017 · Questão 19**

Suponha que você recebeu a tarefa de depurar uma implementação de Quicksort, cujo objetivo é classificar um vetor em ordem decrescente. Após a primeira etapa da partição ser concluída, o conteúdo do vetor está na seguinte ordem:

`20 22 24 18 13 9 3 10`

Qual das seguintes afirmações está CORRETA sobre a fase de partição?

- A) O pivô que gerou a partição pode ter o valor 13 ou 18.
- B) O pivô que gerou a partição pode ter o valor 13, mas não pode ter o valor 18.
- C) O pivô que gerou a partição pode ter o valor 18, mas não pode ter o valor 13.
- D) O pivô que gerou a partição não pode ter o valor 13 nem 18.
- E) O conteúdo do vetor não pode representar o resultado da etapa partição.

<details><summary>Gabarito</summary>

**A.** Tanto o 18 (índice 3) quanto o 13 (índice 4) têm só maiores à esquerda e só menores à direita. Qualquer um dos dois pode ter sido o pivô. Assunto 0095.

</details>

**Edital 023/2018 · Questão 01**

Dois vetores ordenados, contendo, cada um deles, N números inteiros, precisam ser unidos em outro vetor maior, que conterá os 2N números, que também serão armazenados de forma ordenada. A complexidade de tempo de melhor caso desse processo será, então,

- a) O(1), pois se precisa fazer apenas uma cópia simples de cada um dos elementos originais.
- b) O(log N), pois se usa a busca binária para determinar qual será o próximo elemento copiado para o vetor de destino.
- c) O(N), pois se precisa fazer uma cópia de cada um dos elementos originais, o que implica uma varredura completa de cada vetor de origem.
- d) O(Nlog N), pois se precisa fazer uma busca de cada elemento para depois inseri-lo no vetor de destino.
- e) O(N²), pois, como há dois vetores, precisa-se fazer dois laços de forma aninhada (um dentro do outro), gerando uma multiplicação das quantidades de elementos.

<details><summary>Gabarito</summary>

**C.** Intercalar dois vetores ordenados copia 2N elementos. Por isso o custo é O(N) mesmo no melhor caso. Assunto 0094.

</details>

**Edital 023/2018 · Questão 12**

Considere o vetor ordenado abaixo e indique quais os valores serão comparados com a chave de busca de valor 20 se for realizada uma busca binária no vetor. Considere que a primeira posição do vetor é a posição 0.

`32 | 8 | 12 | 16 | 20 | 24 | 28 | 16 | 36`

- a) Chaves 20, 12, 8 e 4, nessa ordem
- b) Chaves 20, 28,32 e 36, nessa ordem
- c) Chaves 4, 8, 12, 16 e 20, nessa ordem
- d) Chaves 36, 32, 28 e 24, nessa ordem
- e) Apenas a chave 20

<details><summary>Gabarito</summary>

**E.** A posição do meio (índice 4) já tem o 20. A busca faz uma única comparação. Assunto 0090.

</details>

**Edital 023/2018 · Questão 14**

Considere as afirmações sobre busca binária:

I) é utilizada apenas sobre vetores ordenados\
II) pode determinar se uma chave está ou não com um número de comparações de chave inferior a 2log2 n passos, onde n é o tamanho do vetor.\
III) Supera a busca sequencial quando o vetor é grande, por exemplo com mais que mil elementos, e está ordenado.\

- a) Apenas as afirmações II e III estão corretas
- b) Apenas as afirmações I e II estão corretas
- c) Apenas as afirmações I e III estão corretas
- d) Todas as afirmações estão corretas
- e) Nenhuma das alternativas anteriores

<details><summary>Gabarito</summary>

**D.** As três são verdadeiras: a busca binária só vale em vetor ordenado, faz no máximo log2 n + 1 comparações e ganha da sequencial quando n é grande. Assunto 0090.

</details>

**Edital 023/2018 · Questão 17**

Considerando os algoritmos de ordenação Quicksort, MergeSort, HeapSort e InsertionSort

I. São algoritmos estáveis: HeapSort, QuickSort e MergeSort\
II. A complexidade de uso de espaço é O(n²): HeapSort,\
III. A ordem das entradas é incapaz de influenciar o desempenho do algoritmo: InsertionSort, MergeSort\
IV. Melhor caso da complexidade de tempo em Ω(n) : InsertionSort\
V. A complexidade de uso de espaço é O(n): MergeSort\

Marque a alternativa que indica SOMENTE afirmações INCORRETAS feitas:

- a) I IV e V
- b) I , III e IV
- c) I, II, III e IV
- d) I, II e III
- e) II e V

<details><summary>Gabarito</summary>

**D.** I, II e III são falsas; IV e V são verdadeiras. A alternativa D lista só as incorretas. Assunto 0096.

</details>

**Edital 061/2018 · Questão 06**

Marque a alternativa CORRETA. O método de ordenação QuickSort (ordenação rápida) é um método sofisticado de ordenação de vetores que:

- a) Considera em cada passo somente um único elemento sucessor na sequência fonte e todos os elementos do vetor destino para encontrar o ponto correto da inserção.
- b) Ordena todos os elementos que estiverem a intervalos de 4 posições entre si na sequência corrente.
- c) É baseado nos princípios de ordenação por inserção direta através de incrementos decrescentes.
- d) O Quicksort é um algoritmo que pode usar espaço extra linear no pior caso.
- e) É baseado nos princípios de ordenação por seleção direta que consiste na seleção repetitiva da menor dentre as chaves de n elementos, e depois dentre os n-1 elementos restantes, e assim por diante.

<details><summary>Gabarito</summary>

**D.** No pior caso, a pilha de recursão do quicksort chega a O(n). Assunto 0095.

</details>

**Edital 033/2019 · Questão 01**

Sabendo que o algoritmo Quick Sort classifica os elementos em ordem crescente usando o primeiro elemento como pivô, qual das seguintes sequências de entrada irá requerer o maior número de comparações quando o algoritmo for aplicado?

- a) 22 25 33 42 56 67 89
- b) 63 70 47 42 36 38 73
- c) 42 25 22 33 67 56 89
- d) 13 52 25 58 10 22 17
- e) 23 25 33 42 11 22 30

<details><summary>Gabarito</summary>

**A.** Com o pivô no primeiro elemento, a entrada já ordenada é o pior caso. Ela faz 21 comparações, contra 11 a 12 nas outras (rodado em C). Assunto 0095.

</details>

**Edital 033/2019 · Questão 14**

Dada a seguinte entrada (34, 8, 64, 51, 32, 21) e empregando o algoritmo Insertion Sort, qual será a aparência do array de elementos após a segunda rodada de ordenação?

- a) 8, 21, 32, 34, 51, 64
- b) 8, 32, 34, 51, 64, 21
- c) 8, 34, 51, 64, 32, 21
- d) 8, 34, 64, 51, 32, 21
- e) 8, 51, 64, 34, 32, 21

<details><summary>Gabarito</summary>

**D.** Depois da 1ª rodada o vetor é 8 34 64 51 32 21. A 2ª rodada insere o 64 sem mover nada. Assunto 0093.

</details>

**Edital 033/2019 · Questão 18**

Qual das afirmações abaixo sobre Insertion Sort está CORRETA?

- a) Existem arrays de tamanhos variados N tais que o Insertion Sort é executado em Θ(N).
- b) Existem arrays de tamanhos variados N tais que o Insertion Sort é executado em Θ(1).
- c) Existem arrays de tamanhos variados N tais que o Insertion Sort é executado em Θ(N³).
- d) Existem arrays de tamanhos variados N tais que o Insertion Sort é executado em Θ(2^N).
- e) Nenhuma das sentenças anteriores está correta.

<details><summary>Gabarito</summary>

**A.** Num vetor já ordenado, o insertion sort roda em Θ(N). Assunto 0093.

</details>

**Edital 060/2019 · Questão 04**

Considere um vetor com 25 elementos (posição 0 até a posição 24) que representam os números primos entre 1 a 100, em ordem crescente (Ex: [2, 3, 5, 7, 11, 13, ..., 89, 97]). Empregando pesquisa binária, quantos itens do vetor precisam ser examinados antes de se concluir que o número 52 não está no vetor e, portanto, não é primo?

- a) 12
- b) 7
- c) 5
- d) 1
- e) 4

<details><summary>Gabarito</summary>

**C.** A busca examina as posições 12, 18, 15, 13 e 14. São 5 itens. Assunto 0090.

</details>

**Edital 060/2019 · Questão 08**

Qual dos seguintes algoritmos apresenta tempo O(n) quando ordenando um vetor com n elementos idênticos de texto?

- a) Heapsort
- b) Insertion sort
- c) Mergesort
- d) Quicksort
- e) Nenhum dos algoritmos apresenta tempo O(n) para essa entrada

<details><summary>Gabarito</summary>

**B.** O insertion sort faz n-1 comparações quando a entrada já está ordenada ou tem todos os elementos iguais. Assunto 0093.

</details>

**Edital 060/2019 · Questão 17**

Suponha que, no pior caso, um algoritmo Merge Sort leve 30 segundos para ordenar uma entrada de tamanho 64. Qual das opções a seguir se aproxima mais do tamanho máximo de entrada de um problema que pode ser resolvido em 6 minutos?

- a) 256
- b) 1024
- c) 512
- d) 2048
- e) 4096

<details><summary>Gabarito</summary>

**C.** O tempo é c·n·log n. Para n = 64, n·log n = 64 x 6 = 384, e isso leva 30 s. Em 360 s cabe n·log n = 4608, que é 512 x 9. Assunto 0094.

</details>

**Edital 060/2019 · Questão 18**

Considere que os seguintes elementos {5,4,3,2,1} foram inseridos nesta ordem em um vetor. Em seguida, você aplicou o algoritmo Insertion Sort nele. Qual é a sequência de passos feitos durante o uso do Insertion Sort neste vetor?

- a) 4 5 3 2 1 / 3 4 5 2 1 / 2 3 4 5 1 / 1 2 3 4 5
- b) 5 4 3 1 2 / 5 4 1 2 3 / 5 1 2 3 4 / 1 2 3 4 5
- c) 4 3 2 1 5 / 3 2 1 5 4 / 2 1 5 4 3 / 1 5 4 3 2
- d) 4 5 3 2 1 / 2 3 4 5 1 / 3 4 5 2 1 / 1 2 3 4 5
- e) 4 5 3 1 2 / 2 3 4 5 1 / 3 4 5 2 1 / 1 2 3 4 5

<details><summary>Gabarito</summary>

**A.** Cada rodada insere o próximo elemento no lugar: 4 5 3 2 1, 3 4 5 2 1, 2 3 4 5 1, 1 2 3 4 5. Assunto 0093.

</details>

## Para ler mais

- CORMEN, T. H.; LEISERSON, C. E.; RIVEST, R. L.; STEIN, C. *Algoritmos: teoria e prática*. 4. ed. Rio de Janeiro: GEN LTC, 2024. Caps. 2 (insertion sort e merge sort), 7 (quicksort) e 8 (estabilidade e ordenação em tempo linear).
- ZIVIANI, N. *Projeto de algoritmos: com implementações em Pascal e C*. 3. ed. São Paulo: Cengage Learning, 2010. Caps. 4 (ordenação) e 5 (pesquisa sequencial e binária).
- CELES, W.; CERQUEIRA, R.; RANGEL, J. L. *Introdução a estruturas de dados: com técnicas de programação em C*. 2. ed. Rio de Janeiro: Elsevier, 2016.
- FEOFILOFF, P. *Algoritmos em linguagem C*. Rio de Janeiro: Elsevier, 2009. Caps. de busca em vetor ordenado, ordenação elementar, mergesort e quicksort.
- TENENBAUM, A. M.; LANGSAM, Y.; AUGENSTEIN, M. J. *Estruturas de dados usando C*. São Paulo: Makron Books, 1995. Cap. 6 (classificação) e cap. 7 (busca).
- CELES, W.; RANGEL, J. L. *Apostila de estruturas de dados*. Rio de Janeiro: PUC-Rio, 2002. Parte III: ordenação e busca.
- LAUREANO, M. *Estrutura de dados com algoritmos e C*. Rio de Janeiro: Brasport, 2008. Caps. de busca e ordenação.
- ROCHA, A. M. A.; BORGES, A. R. O. S. *Programação, estruturas de dados e algoritmos em C*. Aveiro: Universidade de Aveiro. Cap. de pesquisa e ordenação.
- DEITEL, P.; DEITEL, H. *C: como programar*. 6. ed. São Paulo: Pearson Prentice Hall, 2011. Cap. 6 (classificação e pesquisa em arrays).
- KERNIGHAN, B. W.; RITCHIE, D. M. *C: a linguagem de programação padrão ANSI*. Rio de Janeiro: Campus, 1989. Seções 4.10 (recursão e quicksort) e 5.11 (ponteiros para funções).
- BLOCH, J. Extra, extra: read all about it: nearly all binary searches and mergesorts are broken. *Google Research Blog*, 2006. Disponível em: <https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/>.
- CPPREFERENCE. *qsort, qsort_s* e *bsearch, bsearch_s*. Disponível em: <https://en.cppreference.com/w/c/algorithm>.
- LINUX MAN-PAGES PROJECT. *qsort(3)* e *bsearch(3)*. Disponível em: <https://man7.org/linux/man-pages/man3/qsort.3.html>.
