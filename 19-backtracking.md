<!-- Gerado por _gerador. Para mudar este arquivo, edite _gerador/modulos/19-backtracking/ e rode: cd _gerador && npm run gerar -->

# Módulo 19 · Enumeração e backtracking

> [!IMPORTANT]
> **Mundo 8 · Técnicas de projeto · Rota do jogo: etapa 25 de 29**
>
> **Missão:** explorar todas as soluções com poda.
>
> **Vem de:** [Módulo 17 · Medindo algoritmos recursivos](17-analise-avancada.md). **Segue para:** [Módulo 20 · Divisão e conquista e algoritmos gulosos](20-dc-e-gulosos.md).
>
> **Checkpoints desta fase:**
> - [ ] Ler os assuntos 0125 a 0130 e refazer os exemplos
> - [ ] Resolver os 4 exercícios de cada assunto, escrevendo o código sozinho
> - [ ] Fechar a lista prática (P1901 a P1930)
> - [ ] Enfrentar os desafios do módulo
> - [ ] Chefão: resolver as questões de prova do módulo sem consultar

Quando um problema não tem fórmula, você precisa **testar as possibilidades**, sem
esquecer nenhuma e sem repetir. Este módulo começa enumerando subconjuntos e permutações
com recursão. Depois chega ao **backtracking**, que volta atrás e **poda** o que não
serve. Os problemas são soma de subconjuntos, N-rainhas, labirinto, flood fill e sudoku.
O módulo depende da recursão (módulos 04 e 13) e da DFS (módulo 16).

## O que você vai aprender

- **subconjuntos**, pela recursão e pelos **bits** de um número
- **permutações** com troca, recursão e desfazer
- o esqueleto do **backtracking**: parada, **poda** e escolha com desfazer
- a **soma de subconjuntos** e o efeito da poda
- as **N-rainhas**, com o ataque testado em O(1)
- **labirinto** em matriz e **flood fill**
- um **resolvedor de sudoku**

## Antes de começar

Revise a recursão (0031 a 0033), as matrizes (0039), os operadores de bits
(0065) e o vetor de `bool` de `<stdbool.h>`.

Em cada função recursiva, ache três lugares: onde ela **para**, onde **poda** e onde
**escolhe e desfaz**. Os programas contam as **chamadas**. Com a poda, a saída é a mesma
e o número de chamadas cai.

Nas árvores de decisão, amarelo é decisão aberta, verde é solução, vermelho é galho
podado e cinza é beco sem saída. Nos tabuleiros, verde é a solução e vermelho é casa
proibida.

| # | Assunto |
| --- | --- |
| [0125](#0125--subconjuntos) | Subconjuntos |
| [0126](#0126--permutações) | Permutações |
| [0127](#0127--backtracking) | Backtracking |
| [0128](#0128--n-rainhas) | N-rainhas |
| [0129](#0129--labirinto) | Labirinto |
| [0130](#0130--juntando-tudo) | Juntando tudo |

---

> [!NOTE]
> Cada assunto tem estas partes: **Conceito** (a explicação), **Exemplo** (um programa que compila sozinho: rode e compare com a saída no fim do código), **Confira** (perguntas para aplicar a ideia num caso novo, com a resposta escondida) e **Exercícios** (cada um é um arquivo em `material/` com o esqueleto e o espaço para a resposta; resoluções em `_respostas/19-backtracking/`).

## 0125 · Subconjuntos

### Conceito

Muitos problemas se resolvem testando todas as possibilidades: todas as combinações de
itens que cabem num orçamento, todas as escalas de plantão, todas as jogadas. Para isso,
você precisa de um jeito de gerar cada possibilidade uma vez, sem esquecer nenhuma e sem
repetir. O caso mais simples é escolher quais itens de uma lista entram.

Pense num copo de açaí com três complementos à escolha: granola, banana e paçoca. Para
cada complemento a resposta é sim ou não, e uma resposta não depende da outra. São dois
jeitos para a granola, vezes dois para a banana, vezes dois para a paçoca: 2 × 2 × 2 = 8
copos. Cada copo é um **subconjunto** do conjunto {granola, banana, paçoca}, quer dizer,
um grupo formado por alguns dos itens, em que a ordem não importa. Com `n` itens há
**2ⁿ** subconjuntos. Essa conta inclui o vazio (o copo puro) e o conjunto inteiro (o
copo com tudo). A coleção de todos os subconjuntos se chama **conjunto das partes**
(FEOFILOFF, 2009).

Gerar todos os casos de um problema, um por um, se chama **enumerar** (FEOFILOFF, 2009).
Para enxergar a enumeração, desenhe uma **árvore de decisões**. Cada nível da árvore
decide um item. De cada nó saem dois ramos: um deixa o item de fora, o outro põe o item
dentro. Depois de `n` níveis, todas as decisões foram tomadas. Cada caminho da raiz até
uma folha é uma sequência completa de decisões. Por isso as folhas são exatamente os 2ⁿ
subconjuntos (ZIVIANI, 2010, cap. 2).

A recursão do assunto 0032 passa por essa árvore inteira. A função `gera(i, k)` cuida do
item `i` e abre os dois ramos. Primeiro, ela chama `gera(i + 1, ...)` sem o item.
Depois, põe o item na cesta e chama de novo, agora com o item dentro. Quando `i` chega a
`n`, todas as decisões foram tomadas, e a função mostra o subconjunto.

Os itens escolhidos ficam num vetor `cesta`, e `k` conta quantas posições dele estão
ocupadas. Como `k` é **parâmetro**, cada chamada recebe a sua própria cópia. Quando uma
chamada termina, a anterior continua com o `k` dela. Por isso a escolha feita lá embaixo
se desfaz sozinha, sem você escrever nada (KERNIGHAN; RITCHIE, 1989).

Há um segundo jeito, sem recursão, que usa os bits de um número inteiro (assunto 0065).
Um número de `n` bits tem exatamente 2ⁿ valores, de 0 a 2ⁿ - 1. Cada bit vale 0 ou 1, do
mesmo jeito que cada item está fora ou dentro. Então conte `m` de 0 a 2ⁿ - 1 e leia o
bit `i` de `m` como "o item `i` entra". Por exemplo, o 5 em binário é `101`. Os bits 0 e
2 estão ligados, então os itens 0 e 2 estão dentro: granola e paçoca (KNUTH, 2011). Para
testar o bit, use `1 << i`, que é um 1 deslocado `i` casas para a esquerda:

```c
for (int m = 0; m < (1 << N); m++)      // 1 << 3 vale 8
    for (int i = 0; i < N; i++)
        if (m & (1 << i)) { /* o item i está no subconjunto m */ }
```

Escreva o teste como `if (m & (1 << i))`, sem comparar com nada. Se você escrever
`m & 1 << i == 1`, o C calcula o `==` antes do `&`, e a conta sai outra.

O custo de enumerar tudo sai da árvore. Ela tem 2ⁿ folhas e 2ⁿ⁺¹ - 1 nós ao todo. A
versão recursiva faz uma chamada por nó, então são 2ⁿ⁺¹ - 1 chamadas: 15 para três
itens. Mostrar cada subconjunto custa até `n` passos, e por isso o total é
**O(n · 2ⁿ)**. O número de subconjuntos dobra a cada item novo. Com 20 itens já passa de
um milhão, e por isso o método só serve para `n` pequeno (FEOFILOFF, 2009). A memória é
bem menor. A pilha guarda só os quadros de um caminho da raiz até a folha. São no máximo
`n + 1` quadros ao mesmo tempo, 4 para três itens.

> [!WARNING]
> Com o bit ligado, `m & (1 << i)` não dá 1: dá o próprio `1 << i`. Se você comparar com
> `== 1`, só o item 0 é reconhecido. Com `int`, `1 << i` vale até `i = 30`. Acima disso,
> use `1ULL << i`.

Aula visual, com mapa, desenhos e perguntas: [0125-aula.html](material/0125-aula.html).

### Exemplo

Na fila do açaí há três complementos: granola (R$ 2), banana (R$ 3) e paçoca
(R$ 4). São 8 copos possíveis, as 8 folhas da árvore, na ordem em que o
programa os mostra:

<p align="center"><img src="material/0125-ideia.svg" alt="Diagrama da ideia: Subconjuntos" width="864"></p>

```c
#include <stdio.h>

#define N 3

const char *nomes[N] = {"granola", "banana", "paçoca"};
const int precos[N] = {2, 3, 4}; // reais

int cesta[N];       // índices dos itens escolhidos até agora
int chamadas = 0;

// decide o item i; os k primeiros lugares da cesta já estão ocupados
void gera(int i, int k) {
    chamadas++;
    if (i == N) {                       // decidiu todos: mostra a cesta
        int total = 0;
        printf("{");
        for (int j = 0; j < k; j++) {
            printf(j == 0 ? "%s" : ", %s", nomes[cesta[j]]);
            total += precos[cesta[j]];
        }
        printf("} R$ %d\n", total);
        return;
    }
    gera(i + 1, k);                     // caminho 1: sem o item i
    cesta[k] = i;                       // caminho 2: com o item i
    gera(i + 1, k + 1);
}

int main(void) {
    gera(0, 0);
    printf("%d chamadas\n", chamadas);
    return 0;
}
// Saída:
// {} R$ 0
// {paçoca} R$ 4
// {banana} R$ 3
// {banana, paçoca} R$ 7
// {granola} R$ 2
// {granola, paçoca} R$ 6
// {granola, banana} R$ 5
// {granola, banana, paçoca} R$ 9
// 15 chamadas
```

A árvore tem 1 + 2 + 4 + 8 = 15 nós, um por chamada, e a pilha nunca passa de 4 quadros.
O fluxograma não tem laço, porque quem repete é a recursão:

<p align="center"><img src="material/0125-fluxograma.svg" alt="Fluxograma: Subconjuntos" width="531"></p>

Mais exemplos para rodar:

- [`A249.c`](material/A249.c): Quem vai na carona: subconjuntos pelos bits
- [`A250.c`](material/A250.c): Dois sabores na casquinha: só os subconjuntos de tamanho k

### Confira

1. Uma pizzaria oferece 5 coberturas, e cada uma entra ou não. Quantas pizzas diferentes existem, e quantas chamadas a versão recursiva faz?

<details><summary>Resposta</summary>

Existem 32 pizzas, que é 2⁵, contando a sem cobertura. A árvore tem 2⁶ - 1 = 63 nós, e a recursão faz uma chamada por nó, então são 63 chamadas.

</details>

2. Com os itens 0 a 3 sendo A, B, C e D, que subconjunto o contador `m = 13` representa?

<details><summary>Resposta</summary>

É {A, C, D}. O 13 em binário é `1101`: os bits 0, 2 e 3 estão ligados, e o bit 1 não.

</details>

3. Um programa tenta enumerar os subconjuntos de 40 itens com `for (int m = 0; m < (1 << 40); m++)`. O que está errado, e a correção resolve o problema?

<details><summary>Resposta</summary>

Um `int` de 32 bits não comporta `1 << 40`, e o resultado é indefinido. Use `1ULL << 40`. Mesmo assim, são mais de um trilhão de subconjuntos, e o método não serve para esse `n`.

</details>

### Exercícios

**Exercício E745** · ★☆☆

O restaurante por quilo do trabalho tem uma marmita fixa (a carne) e três
acompanhamentos opcionais: arroz, feijão e salada. Escreva do zero um
programa que mostre todas as marmitas possíveis contando m de 0 a 7 e lendo
os bits de m (bit 0 = arroz, bit 1 = feijão, bit 2 = salada), sem recursão.

```text
Saída esperada:
0: só a carne
1: arroz
2: feijão
3: arroz feijão
4: salada
5: arroz salada
6: feijão salada
7: arroz feijão salada
```

**Exercício E747** · ★★☆

Você tem R$ 30 de crédito na barraca da feira e quer gastar o valor exato.
Os produtos são:

```text
queijo 12   café 7   carne 18   pão 5   frutas 9   frango 14
```

Escreva um programa que teste TODOS os 64 subconjuntos (pelos bits, com
m de 0 a 63, bit 0 = queijo) e mostre os que somam exatamente 30, um por
linha, e no fim quantos são.

```text
Saída esperada:
queijo carne
café carne pão
café frutas frango
3 combinações de 64
```

**Exercício E748** · ★★☆

Uma tia doou seis brinquedos para os sobrinhos Ana e Beto dividirem:

```text
bicicleta R$ 500   patinete R$ 300   skate R$ 250
patins R$ 200      bola R$ 150       livro R$ 100
```

Escreva um programa que teste TODAS as 64 divisões: cada subconjunto vai
para a Ana e o resto (o complemento) vai para o Beto. Mostre só as divisões
JUSTAS (os dois recebem o mesmo valor) e, no fim, quantas são. Para não
mostrar a mesma divisão duas vezes (com os nomes trocados), mostre só as
que dão a bicicleta para a Ana. Em cada linha, liste os brinquedos de cada
um na ordem acima.

```text
Saída esperada:
Ana: bicicleta skate | Beto: patinete patins bola livro
Ana: bicicleta bola livro | Beto: patinete skate patins
2 divisões justas
```

**Exercício E750** · ★★★

O pisca-pisca da varanda tem 3 lâmpadas, cada uma com seu interruptor, e
você quer testar as 8 combinações de lâmpadas acesas. Contar 000, 001,
010, 011... obriga a mexer em vários interruptores de uma vez (de 011
para 100 são três). Escreva do zero um programa que percorra as 8
combinações mexendo em UM interruptor por vez (o código de Gray), mostre
o estado (lâmpada 2 à esquerda, lâmpada 0 à direita) e diga qual
lâmpada mudou.

```text
Saída esperada:
000 começo, tudo apagado
001 liga a lâmpada 0
011 liga a lâmpada 1
010 desliga a lâmpada 0
110 liga a lâmpada 2
111 liga a lâmpada 0
101 desliga a lâmpada 1
100 desliga a lâmpada 0
```

---

## 0126 · Permutações

### Conceito

No assunto 0125, a pergunta era quais itens entram. Agora todos entram, e a pergunta é
em que ordem. Pense num sarau com três grupos: rap, samba e forró. A organização quer
ver todas as ordens possíveis de apresentação para escolher a melhor. Qualquer um dos 3
pode abrir a noite. Para o segundo lugar sobram 2. Para o último sobra 1. São 3 × 2 × 1
= 6 ordens.

Cada ordem é uma **permutação**, quer dizer, um jeito de pôr os `n` elementos em
sequência usando cada um exatamente uma vez. A conta do sarau vale para qualquer `n`. Há
`n` escolhas para a primeira posição, `n - 1` para a segunda, e assim por diante até 1.
O total é o fatorial, **n!** (FEOFILOFF, 2009).

A recursão gera as permutações decidindo **uma posição por vez**. A função
`permuta(v, i)` parte de uma garantia: as posições `0` até `i - 1` do vetor já estão
decididas. Os candidatos à posição `i` são os elementos que sobraram, guardados em
`v[i..n-1]` (WIRTH, 1989). Quando `i` chega a `n`, não sobra posição para decidir, e a
função mostra a ordem completa.

Para cada candidato `j`, de `i` até `n - 1`, a função faz três passos (FEOFILOFF, 2009):

1. **Escolhe**: troca `v[i]` com `v[j]`. Assim o candidato vai para a posição `i`.
2. **Desce**: chama `permuta(v, i + 1)`, que cuida das posições seguintes.
3. **Desfaz**: troca `v[i]` com `v[j]` de novo. Assim o vetor volta a ser o que era
   antes da escolha.

Veja com o vetor {rap, samba, forró} e `i = 0`. A primeira volta do laço troca o rap com
ele mesmo e gera as ordens que abrem com rap. A segunda troca rap com samba e gera as
que abrem com samba. A terceira gera as que abrem com forró.

O terceiro passo é a diferença para o assunto anterior. Nos subconjuntos, a escolha
ficava num parâmetro e se desfazia sozinha na volta da chamada. Aqui a troca mexe no
**vetor**. O vetor é um só, e todas as chamadas usam o mesmo, porque o C passa vetor
como endereço. Se você não destroca, a próxima volta do laço recebe o vetor bagunçado
pela chamada anterior. Aí os candidatos deixam de ser os que deveriam
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 3).

As trocas têm um efeito colateral: as ordens não saem em ordem de dicionário, que também
se chama **ordem lexicográfica**. Para três elementos a diferença aparece só no fim, mas
cresce com `n`. Se você precisa da ordem lexicográfica, use outro método de geração
(KNUTH, 2011).

O custo cresce mais rápido que o dos subconjuntos. São `n!` folhas, e cada uma gasta `n`
passos para mostrar a ordem. Por isso o total é **O(n · n!)**, pior que O(n · 2ⁿ). Para
ter ideia do tamanho, 13! vale 6.227.020.800 e já não cabe num `int` de 32 bits. E 20!,
cerca de 2,4 · 10¹⁸, fica perto do limite de um `long long` (FEOFILOFF, 2009). Se os
elementos são textos, troque os ponteiros e não os textos. Trocar dois `char *` custa 8
bytes por elemento, seja qual for o tamanho do nome.

> [!WARNING]
> Sem o **desfaz**, o programa ainda mostra n! linhas, mas com ordens repetidas e outras
> faltando. A regra: tudo o que você altera antes da chamada recursiva, você desfaz
> depois dela, na ordem inversa.

Aula visual, com mapa, desenhos e perguntas: [0126-aula.html](material/0126-aula.html).

### Exemplo

Num sarau, três grupos (rap, samba e forró) se apresentam em todas as ordens possíveis.
As 6 folhas da árvore são as 6 ordens, na sequência da saída:

<p align="center"><img src="material/0126-ideia.svg" alt="Diagrama da ideia: Permutações" width="860"></p>

O vetor guarda ponteiros para os nomes (assunto 0048). Trocar dois elementos é trocar
dois ponteiros, e os textos não saem do lugar.

```c
#include <stdio.h>

#define N 3

int ordens = 0;

void troca(const char **a, const char **b) {
    const char *t = *a;   // troca só os ponteiros, não as letras
    *a = *b;
    *b = t;
}

// as posições 0..i-1 já estão decididas; decide a posição i
void permuta(const char *v[], int i) {
    if (i == N) {
        ordens++;
        printf("%d: %s, %s, %s\n", ordens, v[0], v[1], v[2]);
        return;
    }
    for (int j = i; j < N; j++) {
        troca(&v[i], &v[j]);    // escolhe: v[j] vai para a posição i
        permuta(v, i + 1);      // decide o resto
        troca(&v[i], &v[j]);    // desfaz: devolve o vetor como estava
    }
}

int main(void) {
    const char *shows[N] = {"Rap", "Samba", "Forró"};
    permuta(shows, 0);
    printf("%d ordens; no fim: %s, %s, %s\n", ordens, shows[0], shows[1], shows[2]);
    return 0;
}
// Saída:
// 1: Rap, Samba, Forró
// 2: Rap, Forró, Samba
// 3: Samba, Rap, Forró
// 4: Samba, Forró, Rap
// 5: Forró, Samba, Rap
// 6: Forró, Rap, Samba
// 6 ordens; no fim: Rap, Samba, Forró
```

Na última linha, o vetor voltou a ser `Rap, Samba, Forró`, porque cada chamada desfez o
que fez. O laço do `j` abre os ramos, com troca e destroca em volta da chamada
recursiva:

<p align="center"><img src="material/0126-fluxograma.svg" alt="Fluxograma: Permutações" width="520"></p>

Mais exemplos para rodar:

- [`A251.c`](material/A251.c): Os anagramas de AMOR em ordem de dicionário
- [`A252.c`](material/A252.c): ARARA: anagramas sem repetir quando há letras iguais

### Confira

1. Cinco bandas vão se apresentar numa noite. Quantas ordens existem, e quantas existem se a banda de abertura já está decidida?

<details><summary>Resposta</summary>

Existem 120 ordens, que é 5!. Com a abertura fixa, sobram 4 bandas para 4 posições, então são 4! = 24.

</details>

2. O vetor é `{1, 2, 3}` e você chama `permuta(v, 1)`. O que a função mostra?

<details><summary>Resposta</summary>

Mostra `1 2 3` e `1 3 2`. A posição 0 já está decidida, e só os elementos de `v[1..2]` trocam de lugar.

</details>

3. Quantos passos de impressão o programa faz para listar todas as permutações de 10 elementos?

<details><summary>Resposta</summary>

Faz cerca de 36 milhões. São 10! = 3.628.800 folhas, e cada uma gasta 10 passos para mostrar a ordem.

</details>

### Exercícios

**Exercício E751** · ★☆☆

Você esqueceu a senha de 3 dígitos do cadeado da mochila. Lembra só que
ela usa os dígitos 4, 7 e 9, cada um uma vez. Escreva do zero um programa
que gere todas as senhas possíveis com a recursão por trocas do texto
(troca, desce, desfaz), mostre cada uma como um número inteiro e, no fim,
a soma de todas (para conferir que nenhuma faltou nem repetiu).

```text
Saída esperada:
479
497
749
794
974
947
soma: 4440
```

**Exercício E753** · ★★☆

O motoboy sai da pizzaria (local 0), entrega em quatro bairros (1 a 4) e
volta para a pizzaria. A matriz dist (em km, já no programa) diz a
distância entre cada par de locais. Gere todas as 4! = 24 ordens de
entrega, calcule o percurso de cada uma (ida, entregas e volta) e mostre a
menor distância e a PRIMEIRA ordem, na ordem em que a sua recursão gera,
que a atinge.

```text
Saída esperada:
24 rotas testadas
menor: 16 km
rota: Pizzaria -> Lagoa -> Centro -> Jardim -> Vila -> Pizzaria
```

**Exercício E754** · ★★☆

Cinco atletas correm a final: Ana, Bia, Cris, Dani e Edu. Escreva um
programa que conte todas as ordens de chegada (5! = 120) com a recursão
por trocas do texto. Mas a premiação só liga para o PÓDIO: ouro, prata e
bronze, nessa ordem. Conte também os pódios possíveis e quantos deles têm
a Bia (em qualquer dos três lugares). Não gere as 120 ordens e depois
filtre: pare a recursão quando as 3 primeiras posições estiverem
decididas.

```text
Saída esperada:
120 ordens de chegada
60 pódios possíveis
Bia aparece em 36
```

**Exercício E756** · ★★★

Às vezes você não quer TODAS as permutações de uma vez, só a próxima
depois de uma dada, em ordem de dicionário. Escreva do zero a função

```text
bool proxima(int v[], int n)
```

que transforma v na permutação seguinte e devolve true, ou devolve false
se v já é a última (em ordem decrescente). Sem recursão. Depois use-a para
listar as permutações de {1, 2, 3} e teste os dois casos abaixo.

```text
Saída esperada:
1 2 3
1 3 2
2 1 3
2 3 1
3 1 2
3 2 1
depois de 1 3 5 4 2 vem 1 4 2 3 5
5 4 3 2 1 é a última
```

---

## 0127 · Backtracking

### Conceito

A enumeração dos assuntos 0125 e 0126 visita tudo, até os caminhos que já começaram
errados. Imagine um cartão-presente de R$ 35 que não dá troco: ou você gasta o valor
exato, ou o resto se perde. Na vitrine há um atlas de R$ 30, um mangá de R$ 20, um livro
de poesia de R$ 15 e um marcador de R$ 5. Você quer as combinações que fecham R$ 35. Dá
para testar os 2⁴ = 16 subconjuntos. Mas atlas e mangá juntos já somam R$ 50. Mesmo
assim, a enumeração sem critério continua testando todo subconjunto que começa com os
dois, como se ainda houvesse chance.

O **backtracking**, que também se chama retrocesso ou **tentativa e erro**, é a
enumeração que **desiste cedo**. A cada escolha, ele verifica se o começo montado até
ali ainda pode virar uma solução. Se não pode, volta um passo e tenta outra opção. Assim
ele não gasta tempo completando o que já não tem como dar certo (ZIVIANI, 2010, cap. 2).

Na árvore de decisões, desistir cedo economiza muito. Cada nó tem abaixo dele uma
subárvore inteira de possibilidades. Quando você volta daquele nó, descarta todas de uma
vez. Cortar um galho inteiro sem visitar o que há nele se chama **poda** (WIRTH, 1989).
Quanto mais perto da raiz a poda acontece, mais folhas ela elimina.

Todo backtracking segue o mesmo esqueleto, com três partes, nesta ordem
(FEOFILOFF, 2009):

1. O **caso de parada**: a solução está completa? Se está, mostre ou conte e volte.
2. A **poda**: o começo já é inviável, quer dizer, já não tem como virar solução? Se é,
   volte sem descer.
3. A **escolha**: para cada opção disponível, escolha, desça com uma chamada recursiva
   e, na volta, **desfaça** a escolha, como nas permutações.

O problema do cartão é um caso clássico, a **soma de subconjuntos**: achar quais itens
de uma lista somam exatamente um valor-alvo (FEOFILOFF, 2009). A poda vem de uma
propriedade dos dados. Os preços são positivos, então acrescentar um item só aumenta a
soma. Se a soma **passou** de 35, nenhum item a mais conserta, e você pode cortar o
galho. Se a soma deu **exatamente** 35, a solução está pronta, e também não há motivo
para descer. Por exemplo, com atlas e mangá na cesta, a soma de 50 corta de uma vez os
quatro subconjuntos que começam com os dois.

Como nos subconjuntos, a volta precisa deixar o estado como estava. O que é
**parâmetro**, como a soma acumulada, se desfaz sozinho. Cada chamada tem a sua cópia, e
voltar devolve o valor anterior. O que é global, como o vetor `leva[]` que marca os
itens escolhidos, é um só para todas as chamadas. Esse você precisa desfazer à mão:
`leva[i] = false` antes de tentar o caminho sem o item (KERNIGHAN; RITCHIE, 1989).

A poda não muda a garantia de pior caso. Se os dados forem desfavoráveis, ela quase não
corta nada, e o backtracking continua **O(2ⁿ)**. O que muda é quanto da árvore você
visita na prática. Em muitos problemas a diferença é enorme (ROVAI, 2018).

> [!WARNING]
> A poda só pode cortar o que **com certeza** não leva a solução. Se você podar com `>=`
> no lugar de `>`, descarta as somas que batem o alvo, e a saída fica vazia. A ordem dos
> testes também importa: teste "fechou" antes de "acabaram os itens".

Aula visual, com mapa, desenhos e perguntas: [0127-aula.html](material/0127-aula.html).

### Exemplo

Um cartão-presente de R$ 35 não dá troco. Na vitrine: atlas (R$ 30), mangá (R$ 20),
poesia (R$ 15) e marcador (R$ 5). Na árvore, o ramo da esquerda leva o item. As caixas
vermelhas são podas, as verdes são soluções e as cinzas são becos sem saída:

<p align="center"><img src="material/0127-ideia.svg" alt="Diagrama da ideia: Backtracking" width="858"></p>

```c
#include <stdbool.h>
#include <stdio.h>

#define N 4
#define ALVO 35

const char *itens[N] = {"atlas", "mangá", "poesia", "marcador"};
const int precos[N] = {30, 20, 15, 5}; // reais
bool leva[N];
int chamadas = 0;

// já decidiu os itens 0..i-1, que somam soma reais
void tenta(int i, int soma) {
    chamadas++;
    if (soma > ALVO) {
        return;                         // poda: passou, nada abaixo serve
    }
    if (soma == ALVO) {                 // fechou: mostra e não desce mais
        printf("R$ %d:", soma);
        for (int j = 0; j < i; j++) {
            if (leva[j]) {
                printf(" %s", itens[j]);
            }
        }
        printf("\n");
        return;
    }
    if (i == N) {
        return;                         // acabaram os itens sem fechar
    }
    leva[i] = true;                     // tenta com o item i
    tenta(i + 1, soma + precos[i]);
    leva[i] = false;                    // volta e tenta sem ele
    tenta(i + 1, soma);
}

int main(void) {
    tenta(0, 0);
    printf("%d chamadas (sem poda seriam 31)\n", chamadas);
    return 0;
}
// Saída:
// R$ 35: atlas marcador
// R$ 35: mangá poesia
// 21 chamadas (sem poda seriam 31)
```

A árvore completa de 4 itens tem 31 nós, e a poda deixou 21. Com 30 itens e um alvo
pequeno, são alguns milhares de chamadas em vez de um bilhão:

<p align="center"><img src="material/0127-fluxograma.svg" alt="Fluxograma: Backtracking" width="588"></p>

Mais exemplos para rodar:

- [`A253.c`](material/A253.c): Lote de 40 kg: a segunda poda, "o que falta não alcança"
- [`A254.c`](material/A254.c): Playlist de 30 minutos: parar na primeira solução

### Confira

1. Os preços são 10, 8 e 2, e o alvo é 10. Quais subconjuntos o backtracking da soma devolve, e onde ele poda?

<details><summary>Resposta</summary>

Devolve {10} e {8, 2}. A soma 10 + 8 = 18 passa do alvo, então o galho que leva os dois é podado.

</details>

2. Os preços são 4 e 3, e o alvo é 7. A poda foi escrita como `soma >= alvo`. O que o programa mostra?

<details><summary>Resposta</summary>

Não mostra nada. Com `>=`, a soma 7 é cortada antes de ser reconhecida como solução. O certo é podar só com `soma > alvo`.

</details>

3. A lista passa a ter um item de preço -5. A poda `soma > alvo` continua correta?

<details><summary>Resposta</summary>

Não. Com preço negativo, acrescentar um item pode baixar a soma, e um galho que passou do alvo ainda pode voltar a bater nele. A poda só vale quando todos os preços são positivos.

</details>

### Exercícios

**Exercício E757** · ★☆☆

Para a trilha do fim de semana, a mochila tem que pesar exatamente 12 kg
(nem mais, para não cansar, nem menos, para não faltar nada). Os itens
pesam: barraca 7, comida 5, água 4, saco 3 e fogareiro 2. Escreva o
backtracking tenta(i, soma), que decide o item i (leva ou não leva) e
conta as chamadas no começo da função. Volte quando a soma passar de 12
(poda). Quando a soma for 12, mostre os itens levados e volte, sem decidir
os itens que sobram.

```text
Saída esperada:
barraca comida
barraca saco fogareiro
comida água saco
45 chamadas
```

**Exercício E759** · ★★☆

A caminhonete do frete aguenta 100 kg e há cinco caixas para levar, com
47, 39, 28, 23 e 16 kg. Não dá para levar todas. Que caixas levar para
aproveitar ao máximo a carga, sem passar de 100 kg? Agora não existe um
alvo exato: o backtracking precisa guardar a MELHOR solução vista até o
momento. Escreva o programa do zero.

```text
Saída esperada:
melhor carga: 98 kg
caixas: 47 28 23
```

**Exercício E760** · ★★☆

Na banca, os pacotes de figurinhas vêm com quantidades diferentes: 25,
20, 15, 12, 10, 8 e 5 figurinhas (um pacote de cada). Você precisa de
exatamente 60 figurinhas para completar o álbum. Escreva um backtracking
que mostre todas as combinações (tentando levar o pacote antes de não
levar) e, no fim, a combinação com MENOS pacotes (se houver empate, fique
com a primeira encontrada).

```text
Saída esperada:
25 20 15
25 20 10 5
25 15 12 8
25 12 10 8 5
20 15 12 8 5
menos pacotes: 25 20 15 (3 pacotes)
```

**Exercício E762** · ★★★

Desafio da revista de passatempos: coloque um sinal + ou - antes de cada
número de 2 a 7, na sequência 1 _ 2 _ 3 _ 4 _ 5 _ 6 _ 7, para que a conta
dê 10 (o 1 é sempre positivo). Escreva do zero um backtracking que mostre
todas as soluções, tentando sempre + antes de -, e conte as chamadas da
função recursiva. Use esta poda, no começo de cada chamada: se nem
somando nem subtraindo todos os números que faltam dá para chegar a 10,
volte.

```text
Saída esperada:
1+2+3-4-5+6+7 = 10
1+2-3+4+5-6+7 = 10
1-2+3+4+5+6-7 = 10
1-2-3-4+5+6+7 = 10
4 expressões, 83 chamadas
```

---

## 0128 · N-rainhas

### Conceito

Um quebra-cabeça antigo mostra bem o que o backtracking do assunto 0127 consegue fazer.
No xadrez, a rainha ataca qualquer peça na mesma linha, na mesma coluna ou na mesma
diagonal, a qualquer distância. O desafio é pôr `N` rainhas num tabuleiro `N × N` sem
que nenhuma ataque outra. Esse é o **problema das N-rainhas**, o exemplo clássico de
tentativa e erro (WIRTH, 1989).

Comece pelo tamanho do problema. Num tabuleiro 4 × 4, a força bruta, quer dizer, testar
tudo sem critério, escolheria 4 das 16 casas: são 1820 jeitos. Uma observação reduz
isso. Duas rainhas na mesma linha se atacam, e há `N` rainhas para `N` linhas. Então
cada linha tem **exatamente uma** rainha. A pergunta deixa de ser "quais casas" e vira
"em que coluna fica a rainha de cada linha". A resposta cabe num vetor `pos`, em que
`pos[l]` é a coluna da rainha da linha `l`
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 3).

A busca segue o esqueleto do assunto 0127, uma linha por chamada. A função `rainha(l)`
tenta cada coluna `c` da linha `l`. Se a casa `(l, c)` é atacada por alguma rainha já
posta nas linhas de cima, a busca **poda** e passa para a próxima coluna. Se a casa está
livre, a função faz três passos. Primeiro, marca a rainha ali. Depois, desce para
`rainha(l + 1)`. Por fim, na volta, desmarca, para a casa estar limpa quando a próxima
coluna for tentada (FEOFILOFF, 2009). Quando `l` chega a `N`, todas as linhas têm
rainha, e a função mostra a solução.

Falta testar o ataque. O jeito mais direto é um laço pelas rainhas anteriores,
conferindo a coluna e as diagonais de cada uma. Há um jeito mais rápido, que usa uma
propriedade das diagonais. Na diagonal que sobe para a direita, ↗, a soma `l + c` é a
mesma em todas as casas. Isso acontece porque andar uma casa nessa diagonal diminui a
linha em 1 e aumenta a coluna em 1. Essa soma vai de 0 a `2N - 2` e serve direto de
índice de vetor. Na diagonal que desce para a direita, ↘, o que não muda é a diferença
`l - c`, que vai de `-(N - 1)` a `N - 1`. Índice de vetor não pode ser negativo. Por
isso some `N - 1`, e a faixa vira 0 a `2N - 2` (WIRTH, 1989). Por exemplo, num 4 × 4, a
casa da linha 1, coluna 3, está na ↗ de número 4 e na ↘ de número `1 - 3 + 3 = 1`.

Com esses números, três vetores de `bool` guardam o que está ocupado: `coluna[N]`,
`diag1[2N - 1]` para as ↗ e `diag2[2N - 1]` para as ↘. A casa `(l, c)` está livre se
`coluna[c]`, `diag1[l + c]` e `diag2[l - c + N - 1]` estão todos falsos. O laço pelas
rainhas anteriores vira três leituras de vetor, e o teste custa O(1) (WIRTH, 1989). Com
isso, o 8-rainhas acha as 92 soluções com 2057 chamadas.

Para marcar a rainha, o código usa uma **atribuição em cadeia**:
`coluna[c] = diag1[l + c] = diag2[l - c + N - 1] = true`. Ela funciona por dois motivos.
Em C, a atribuição é uma expressão que devolve o valor atribuído. E o operador de
atribuição agrupa da direita para a esquerda. Então a atribuição mais à direita acontece
primeiro, e o valor dela passa para a seguinte (KERNIGHAN; RITCHIE, 1989). Na volta, a
mesma linha com `false` desmarca as três.

> [!WARNING]
> O índice da ↘ é `l - c + N - 1`, não `l - c`. Para (0, 3), `diag2[-3]` escreve
> **fora** do vetor. Outro erro é desmarcar só a coluna e esquecer as diagonais: aí o
> programa acha menos soluções.

Aula visual, com mapa, desenhos e perguntas: [0128-aula.html](material/0128-aula.html).

### Exemplo

Quatro rainhas num tabuleiro 4 × 4. À esquerda do desenho está a primeira solução. No
meio, o valor de `l + c` de cada casa. À direita, o de `l - c + 3`. A rainha da linha 1,
coluna 3, ocupa a ↗ 4 e a ↘ 1:

<p align="center"><img src="material/0128-ideia.svg" alt="Diagrama da ideia: N-rainhas" width="858"></p>

```c
#include <stdbool.h>
#include <stdio.h>

#define N 4

int pos[N];               // pos[l] = coluna da rainha da linha l
bool coluna[N];           // coluna[c]: já tem rainha na coluna c?
bool diag1[2 * N - 1];    // diagonal ↗, índice l + c
bool diag2[2 * N - 1];    // diagonal ↘, índice l - c + N - 1
int solucoes = 0, chamadas = 0;

void mostra(void) {
    printf("Solução %d:\n", solucoes);
    for (int l = 0; l < N; l++) {
        for (int c = 0; c < N; c++) {
            printf(c == 0 ? "%c" : " %c", pos[l] == c ? 'R' : '.');
        }
        printf("\n");
    }
}

// as linhas 0..l-1 já têm rainha; põe a da linha l
void rainha(int l) {
    chamadas++;
    if (l == N) {
        solucoes++;
        mostra();
        return;
    }
    for (int c = 0; c < N; c++) {
        if (coluna[c] || diag1[l + c] || diag2[l - c + N - 1]) {
            continue;                   // poda: a casa (l, c) está atacada
        }
        pos[l] = c;                     // escolhe
        coluna[c] = diag1[l + c] = diag2[l - c + N - 1] = true;
        rainha(l + 1);                  // desce
        coluna[c] = diag1[l + c] = diag2[l - c + N - 1] = false; // desfaz
    }
}

int main(void) {
    rainha(0);
    printf("%d soluções, %d chamadas\n", solucoes, chamadas);
    return 0;
}
// Saída:
// Solução 1:
// . R . .
// . . . R
// R . . .
// . . R .
// Solução 2:
// . . R .
// R . . .
// . . . R
// . R . .
// 2 soluções, 17 chamadas
```

A rainha em (0, 0) nunca dá certo. A busca gasta 4 chamadas para descobrir isso e
abandona o galho. O fluxograma é o do assunto anterior, com um laço pelas colunas:

<p align="center"><img src="material/0128-fluxograma.svg" alt="Fluxograma: N-rainhas" width="757"></p>

#### Passo a passo

O começo da busca, até a primeira solução. "Atacada" quer dizer que a poda
cortou a casa antes de qualquer chamada:

| linha | tenta | o que acontece |
| --- | --- | --- |
| 0 | coluna 0 | livre: marca e desce |
| 1 | colunas 0 e 1 | atacadas (coluna 0; diagonal ↘ da rainha (0, 0)) |
| 1 | coluna 2 | livre: marca e desce |
| 2 | colunas 0 a 3 | todas atacadas: volta, desmarca (1, 2) |
| 1 | coluna 3 | livre: marca e desce |
| 2 | coluna 1 | livre: marca e desce |
| 3 | colunas 0 a 3 | todas atacadas: volta; na linha 2, as colunas 2 e 3 também estão atacadas, e a linha 1 já tentou tudo: volta à linha 0 |
| 0 | coluna 1 | livre: desce, e o caminho 3, 0, 2 fecha a solução 1 |

Mais exemplos para rodar:

- [`A255.c`](material/A255.c): Quantas soluções de 1 a 12 rainhas: o tabuleiro em bits
- [`A256.c`](material/A256.c): A primeira solução do 8-rainhas, sem vetores auxiliares

### Confira

1. Num tabuleiro 5 × 5, em que posições dos vetores `diag1` e `diag2` fica marcada a rainha da casa (2, 4)?

<details><summary>Resposta</summary>

Fica em `diag1[6]` e em `diag2[2]`. A conta é `l + c = 6` e `l - c + N - 1 = 2 - 4 + 4 = 2`. Os dois vetores têm `2N - 1 = 9` posições.

</details>

2. Num tabuleiro 5 × 5, a força bruta escolhe 5 casas entre 25, e a busca por linha escolhe uma coluna em cada linha. Quantas combinações cada uma examina, antes de qualquer poda?

<details><summary>Resposta</summary>

A força bruta examina 53.130 combinações. A busca por linha examina 5⁵ = 3125. A regra "uma rainha por linha" já descarta quase tudo, e a poda corta mais.

</details>

3. Num tabuleiro 3 × 3, a busca acha alguma solução? O que a função mostra no fim?

<details><summary>Resposta</summary>

Não acha. Em 3 × 3 não cabem 3 rainhas sem ataque. A busca esgota todas as tentativas e termina sem mostrar nenhuma solução.

</details>

### Exercícios

**Exercício E763** · ★☆☆

Antes de resolver o tabuleiro inteiro, o clube quer um juiz: uma função

```text
bool ataca(int l1, int c1, int l2, int c2)
```

que diz se duas rainhas, nas casas (l1, c1) e (l2, c2) de um tabuleiro
8 × 8, se atacam (mesma linha, mesma coluna ou mesma diagonal). Escreva a
função do zero e teste com os pares (l1, c1, l2, c2) abaixo:

```text
0 0 3 3    1 2 3 1    2 5 2 0    4 1 1 4    0 3 5 3    6 2 3 0
```

```text
Saída esperada:
(0, 0) e (3, 3): ataca
(1, 2) e (3, 1): não ataca
(2, 5) e (2, 0): ataca
(4, 1) e (1, 4): ataca
(0, 3) e (5, 3): ataca
(6, 2) e (3, 0): não ataca
```

**Exercício E765** · ★★☆

No tabuleiro 8 × 8 do clube, alguém colou a rainha da linha 0 na coluna 3,
e ela não sai mais. Quantas das 92 soluções do 8-rainhas ainda são
possíveis? Escreva o programa (pode partir do código do texto) e mostre a
primeira solução encontrada e o total.

```text
Saída esperada:
primeira: 3 0 4 7 1 6 2 5
18 soluções com a rainha em (0, 3)
```

**Exercício E766** · ★★☆

Na sala de prova, as carteiras formam uma grade n × n e o fiscal senta n
alunos: um em cada fileira e um em cada coluna. Alunos de fileiras
VIZINHAS não podem estar em colunas vizinhas (um enxergaria a prova do
outro na diagonal); em fileiras mais distantes, a diagonal é livre.

Escreva um backtracking, fileira por fileira, que conte as arrumações da
sala de prova para n = 4, 5 e 6 e mostre a primeira de cada n (a coluna
de cada fileira, de cima para baixo).

```text
Saída esperada:
n = 4: 2 arrumações, primeira: 1 3 0 2
n = 5: 14 arrumações, primeira: 0 2 4 1 3
n = 6: 90 arrumações, primeira: 0 2 4 1 3 5
```

**Exercício E767** · ★★★

Escreva o 8-rainhas com três vetores de marcas: colunas, diagonais ↗ e
diagonais ↘ (cada casa tem a sua marca em cada um, e a recursão desfaz
com o MESMO índice com que marcou). Conte as soluções e, no fim, confira
que os três vetores voltaram a ficar limpos (todos false): se algum
desfazer errar o índice, sobra marca e a contagem sai errada.

```text
Saída esperada:
92 soluções
vetores limpos no fim: sim
```

---

## 0129 · Labirinto

### Conceito

Para sair de um labirinto de milho sem mapa, você usa uma estratégia conhecida.
Primeiro, segue por um corredor. Se cair num beco, volta até a última bifurcação e tenta
outro corredor. E vai deixando pedrinhas pelo caminho para não andar em círculos. Isso é
backtracking, e o labirinto é o lugar mais concreto para ver como ele funciona.

No C, o labirinto vira uma **matriz** de caracteres, `char lab[L][C + 1]`. Cada linha da
matriz é uma string, e o `+ 1` guarda lugar para o `'\0'`. O caractere `'#'` é parede,
`'.'` é corredor livre, `'S'` é a entrada e `'F'` é a saída
(TENENBAUM; LANGSAM; AUGENSTEIN, 1995, cap. 3). Cada casa é um par `(l, c)`. Os vizinhos
dela são as quatro casas à direita, abaixo, à esquerda e acima.

A função recursiva `anda(l, c)` responde uma pergunta só: "dá para chegar à saída a
partir desta casa?". Primeiro, ela recusa três casos: casa fora do mapa, parede e casa
que já está marcada. Se a casa é a saída, responde sim. Senão, **marca** a casa com
`'*'`, como uma pedrinha, e tenta os quatro vizinhos. Se algum vizinho responder sim,
ela também responde sim, e as casas com `'*'` formam o caminho. Se nenhum servir, ela
**desfaz** a marca e responde não (DEITEL; DEITEL, 2011).

O desfazer tem um detalhe. A casa não volta a ser `'.'`: ela vira `'x'`, uma marca de
beco. O motivo: se de uma casa não dá para chegar à saída, isso continua valendo na
próxima vez que a busca passar por ela. Então não adianta entrar de novo. Com essa
marca, a busca visita cada casa no máximo uma vez. Por isso o custo fica em
**O(L · C)**, proporcional ao tamanho do mapa (ROVAI, 2018).

Você já viu esse algoritmo. É a busca em profundidade, a DFS do assunto 0111. A matriz
faz o papel do grafo: cada casa livre é um vértice, e os quatro vizinhos são as arestas.
A marca `'*'` ou `'x'` é o `visitado[]` (CORMEN et al., 2024, cap. 20).

O código tenta os quatro vizinhos numa expressão só, ligados por `||`. O operador `||`
do assunto 0013 tem **curto-circuito**: ele avalia da esquerda para a direita e para
assim que um termo dá verdadeiro, sem avaliar os seguintes. Então, quando um vizinho
devolve `true`, os outros nem são chamados (KERNIGHAN; RITCHIE, 1989). Por isso a ordem
das direções no código (direita, baixo, esquerda, cima) decide qual caminho sai.

Como é uma DFS, ela acha **um** caminho, que pode não ser o mais curto. O caminho
depende da ordem das direções e pode dar voltas enormes. Para achar o menor caminho, use
a busca em largura, a BFS do assunto 0110, que explora a matriz em ondas
(CORMEN et al., 2024, cap. 20).

A profundidade da recursão é o tamanho do caminho atual, que pode chegar a `L · C`
casas. Um mapa de 1000 × 1000 pede até um milhão de quadros na pilha. Isso é mais que os
8 MB de pilha que o Linux costuma dar. Para mapas grandes, troque a recursão por uma
pilha explícita de coordenadas, como no assunto 0082.

A mesma recursão tem outro uso conhecido. Tire a saída e tire o desfazer. A função passa
a marcar a casa e a se espalhar para os quatro vizinhos, até preencher toda a região
conectada. Isso é o **flood fill**, ou preenchimento por inundação. É a ferramenta do
balde de tinta dos editores de imagem (CASTILHO; SILVA; WEINGAERTNER, 2020).

> [!WARNING]
> Sem a marca de visitada, a busca anda em círculos: (0, 0) chama (0, 1), que volta para
> (0, 0), e assim segue até a pilha estourar (*stack overflow*). Marque a casa **antes**
> de chamar os vizinhos.

Aula visual, com mapa, desenhos e perguntas: [0129-aula.html](material/0129-aula.html).

### Exemplo

Num labirinto de milho 6 × 7, os números do desenho mostram a ordem dos passos. A busca
tentou primeiro o bolsão da direita e achou só becos (vermelho). Depois voltou e desceu
pela coluna 1:

<p align="center"><img src="material/0129-ideia.svg" alt="Diagrama da ideia: Labirinto" width="858"></p>

```c
#include <stdbool.h>
#include <stdio.h>

#define L 6
#define C 7

char lab[L][C + 1] = {   // + 1 para o '\0' de cada linha
    "S.....#",
    "#..#..#",
    "..#.##.",
    "...##.#",
    ".#.#.##",
    "......F",
};
int chamadas = 0;

// tenta chegar à saída a partir da casa (l, c)
bool anda(int l, int c) {
    chamadas++;
    if (l < 0 || l >= L || c < 0 || c >= C) {
        return false;                   // fora do mapa
    }
    if (lab[l][c] == 'F') {
        return true;                    // achou a saída
    }
    if (lab[l][c] != '.' && lab[l][c] != 'S') {
        return false;                   // parede, caminho atual ou beco
    }
    lab[l][c] = '*';                    // escolhe: estou passando por aqui
    if (anda(l, c + 1) || anda(l + 1, c) || anda(l, c - 1) || anda(l - 1, c)) {
        return true;                    // direita, baixo, esquerda, cima
    }
    lab[l][c] = 'x';                    // desfaz: beco sem saída
    return false;
}

int main(void) {
    if (anda(0, 0)) {
        int passos = 0;
        for (int l = 0; l < L; l++) {
            for (int c = 0; c < C; c++) {
                printf(c == 0 ? "%c" : " %c", lab[l][c]);
                passos += lab[l][c] == '*';
            }
            printf("\n");
        }
        printf("%d passos até a saída, %d chamadas\n", passos, chamadas);
    } else {
        printf("sem saída\n");
    }
    return 0;
}
// Saída:
// * * * x x x #
// # * * # x x #
// . * # . # # .
// . * * # # . #
// . # * # . # #
// . . * * * * F
// 13 passos até a saída, 41 chamadas
```

O caminho tem 13 passos, mas existe um de 11 (descer direto pela coluna 1). No
fluxograma, três perguntas descartam as casas que não servem, e só uma casa nova chega
ao `'*'`:

<p align="center"><img src="material/0129-fluxograma.svg" alt="Fluxograma: Labirinto" width="700"></p>

Mais exemplos para rodar:

- [`A257.c`](material/A257.c): Balde de tinta: o flood fill pinta a sala inteira
- [`A258.c`](material/A258.c): Todos os caminhos da praça: desfazer de verdade para achar o menor

### Confira

1. O mapa é a linha `S.#.F`, e `anda` começa em `S`. A busca acha a saída?

<details><summary>Resposta</summary>

Não. A parede `#` bloqueia o corredor, e `anda(0, 0)` devolve `false`, sem caminho.

</details>

2. Se o desfazer devolvesse `'.'` em vez de `'x'`, o resultado continuaria certo? E o custo?

<details><summary>Resposta</summary>

O resultado continuaria certo, mas o custo explode. Os becos seriam revisitados por cada caminho que chega a eles, e o tempo deixa de ser O(L · C).

</details>

3. Você quer contar quantas casas tem uma mancha de `'.'` ligadas entre si numa imagem. O que muda na `anda`?

<details><summary>Resposta</summary>

Tire a saída e o desfazer, e conte uma casa a cada marca feita. Isso é o flood fill: a recursão se espalha pelos quatro vizinhos e para nas paredes e nas casas já marcadas.

</details>

### Exercícios

**Exercício E769** · ★☆☆

No mapa do sítio, # é cerca e . é grama. A vaca está na casa (2, 3) e
anda livre pela grama, mas não pula cerca. O sitiante quer saber quantas
casas de grama ela alcança (a área do pasto dela). Escreva int pasto(int
l, int c), um flood fill recursivo nas quatro direções (direita, baixo,
esquerda, cima) que marca com 'v' cada casa alcançada e devolve quantas
são. Mostre o mapa e a área.

```text
Saída esperada:
##########
#vvvv#...#
#vvvv#...#
#vv###...#
#vv#.....#
##########
a vaca alcança 12 casas
```

**Exercício E771** · ★★☆

Na foto de satélite da fazenda, ~ é água e . é terra. Duas casas de água
são do mesmo lago quando são vizinhas na horizontal ou na vertical
(diagonal não conta). Escreva um programa que conte os lagos e mostre,
para cada um, a primeira casa encontrada (varrendo linha por linha, da
esquerda para a direita) e o tamanho.

```text
Saída esperada:
lago 1: começa em (0, 0), tamanho 5
lago 2: começa em (1, 6), tamanho 4
lago 3: começa em (2, 10), tamanho 5
lago 4: começa em (3, 1), tamanho 4
lago 5: começa em (5, 6), tamanho 1
5 lagos
```

**Exercício E772** · ★★☆

O robô aspirador precisa ir da base (S) até a tomada (F) na planta abaixo.
Escreva um backtracking que ande pelas casas '.', tentando os vizinhos na
ordem direita, baixo, esquerda, cima. Marque o caminho com '*' (e as casas
sem saída com 'x') e guarde as coordenadas enquanto anda. Mostre a planta
com o caminho, com um espaço entre as casas, depois a lista de casas, da
base até a tomada, e o número de passos.

```text
Saída esperada:
* * # . . .
. * # . # .
. * * * # .
# # # * * *
. . . . # F
caminho: (0,0) (0,1) (1,1) (2,1) (2,2) (2,3) (3,3) (3,4) (3,5) (4,5)
9 passos
```

**Exercício E774** · ★★★

O entregador quer o MENOR caminho da loja (S) até o cliente (F) no mapa
do condomínio. O backtracking do texto acha um caminho qualquer; aqui
você vai testar todos, com o "desfazer" do exemplo A258 (a casa volta a
'.' na volta), e podar com o melhor resultado conhecido: se o caminho
atual já tem tantos passos quanto o menor achado até agora, volte. Escreva
do zero, tentando os vizinhos na ordem direita, baixo, esquerda, cima, e
conte as chamadas da função recursiva.

```text
Saída esperada:
menor caminho: 9 passos
******
.##.#*
.....*
.#.##*
...#.F
177 chamadas
```

---

## 0130 · Juntando tudo

### Conceito

O sudoku usa tudo o que o módulo mostrou, num problema que muita gente resolve no papel.
A grade tem 9 × 9 casas, algumas já preenchidas. O objetivo é completar as vazias com
dígitos de 1 a 9. Nenhum dígito pode se repetir numa linha, numa coluna ou numa das nove
caixas 3 × 3 em que a grade se divide. Um problema assim, em que você procura valores
que respeitem um conjunto de regras, se chama **problema de satisfação de restrições**.
O backtracking é o jeito natural de resolver esse tipo de problema
(DEITEL; DEITEL, 2011).

A grade vira uma matriz `int g[9][9]`, com 0 marcando a casa vazia. Para o backtracking,
cada casa vazia é uma decisão com 9 opções. A árvore de decisões tem um nível por casa
vazia (DEITEL; DEITEL, 2011). Com 51 casas vazias, a força bruta teria 9⁵¹ folhas, um
número grande demais para testar. É a poda que torna o problema viável.

A poda é a própria regra do jogo: um dígito que já aparece na linha, na coluna ou na
caixa da casa não pode entrar. Para testar isso sem passar pela grade toda, o programa
usa **vetores de marcação**, como os das N-rainhas no assunto 0128. São três:
`na_linha[l][d]` diz se o dígito `d` já está na linha `l`, `na_coluna[c][d]` faz o mesmo
para a coluna `c`, e `na_caixa[b][d]`, para a caixa `b`. O teste vira três leituras e
custa O(1) (WIRTH, 1989). Os vetores têm 10 posições por linha, e o índice 0 fica sem
uso. Assim o próprio dígito serve de índice.

Falta numerar as caixas. As linhas 0 a 2 formam a primeira faixa de caixas, as linhas 3
a 5 a segunda e as 6 a 8 a terceira. O mesmo vale para as colunas. A divisão inteira
`l / 3` dá a faixa da linha, e `c / 3` dá a faixa da coluna. Então a casa `(l, c)` fica
na caixa `b = (l / 3) * 3 + c / 3`, um número de 0 a 8. A casa (4, 7), por exemplo, está
na caixa `1 * 3 + 2 = 5`.

A função `resolve(k)` passa pelas casas em ordem de leitura, da esquerda para a direita
e de cima para baixo. A casa número `k`, de 0 a 80, fica na linha `k / 9` e na coluna
`k % 9`. Primeiro, a função pula as casas já preenchidas. Na primeira vazia, tenta cada
dígito que passa pela poda: **escreve e marca**, desce para `resolve(k + 1)` e, se não
deu certo, **apaga e desmarca** (FEOFILOFF, 2009). Quando não sobra casa vazia, a grade
está completa, e o `true` sobe pelas chamadas até o `main`.

A ordem em que você decide as casas pesa muito. Ir em ordem de leitura é simples. Mas
escolher primeiro a casa com **menos** candidatos poda muito mais cedo. Uma casa com uma
opção só não abre ramo nenhum. E uma escolha errada aparece antes de a árvore crescer
(ZIVIANI, 2010, cap. 2).

A grade do exemplo chega como texto, uma string por linha, com `.` para casa vazia. Para
transformar o caractere `'7'` no número 7, o código faz `jogo[l][c] - '0'`. A conta
funciona porque os caracteres de `'0'` a `'9'` ficam um depois do outro na tabela de
caracteres (assunto 0040). Então a distância entre `'7'` e `'0'` é exatamente 7
(KERNIGHAN; RITCHIE, 1989).

> [!WARNING]
> No desfazer, as duas coisas voltam: `g[l][c] = 0` **e** `marca(..., false)`. Sem o
> `g[l][c] = 0`, a casa fica com o último dígito tentado. Aí o `while` passa a tratar a
> casa como **dada**, e a grade sai errada.

Aula visual, com mapa, desenhos e perguntas: [0130-aula.html](material/0130-aula.html).

### Exemplo

Um jogo com 51 casas vazias, escrito como texto (`.` é casa vazia). Na casa (0, 1), a
poda deixa só o 5 e o 7. O programa tenta o 5 primeiro. Só depois de muitos retrocessos
ele descobre que o certo é o 7:

<p align="center"><img src="material/0130-ideia.svg" alt="Diagrama da ideia: Juntando tudo" width="858"></p>

```c
#include <stdbool.h>
#include <stdio.h>

int g[9][9];
bool na_linha[9][10];    // na_linha[l][d]: o dígito d já está na linha l?
bool na_coluna[9][10];
bool na_caixa[9][10];    // caixas 3 × 3 numeradas de 0 a 8
long chamadas = 0;

int caixa(int l, int c) {
    return (l / 3) * 3 + c / 3;
}

void marca(int l, int c, int d, bool valor) {
    na_linha[l][d] = na_coluna[c][d] = na_caixa[caixa(l, c)][d] = valor;
}

// resolve a partir da casa número k (0 a 80, lendo linha por linha)
bool resolve(int k) {
    chamadas++;
    while (k < 81 && g[k / 9][k % 9] != 0) {
        k++;                            // pula as casas já preenchidas
    }
    if (k == 81) {
        return true;                    // nenhuma casa vazia: resolvido
    }
    int l = k / 9, c = k % 9;
    for (int d = 1; d <= 9; d++) {
        if (na_linha[l][d] || na_coluna[c][d] || na_caixa[caixa(l, c)][d]) {
            continue;                   // poda: d já aparece
        }
        g[l][c] = d;                    // escolhe
        marca(l, c, d, true);
        if (resolve(k + 1)) {
            return true;
        }
        marca(l, c, d, false);          // desfaz
        g[l][c] = 0;
    }
    return false;                       // nenhum dígito serve: volta
}

int main(void) {
    const char *jogo[9] = {
        "2.3.8....", "6......7.", ".412.3.86",
        "5........", ".97.28...", "164.9...5",
        ".3...6...", "4.....2..", ".1.832.5.",
    };
    for (int l = 0; l < 9; l++) {
        for (int c = 0; c < 9; c++) {
            if (jogo[l][c] != '.') {
                g[l][c] = jogo[l][c] - '0';
                marca(l, c, g[l][c], true);
            }
        }
    }
    if (resolve(0)) {
        for (int l = 0; l < 9; l++) {
            for (int c = 0; c < 9; c++) {
                printf("%d%s", g[l][c], c == 8 ? "\n" : (c % 3 == 2 ? " | " : " "));
            }
            if (l % 3 == 2 && l < 8) {
                printf("------+-------+------\n");
            }
        }
    }
    printf("%ld chamadas\n", chamadas);
    return 0;
}
// Saída:
// 2 7 3 | 6 8 5 | 1 4 9
// 6 8 5 | 9 4 1 | 3 7 2
// 9 4 1 | 2 7 3 | 5 8 6
// ------+-------+------
// 5 2 8 | 1 6 4 | 7 9 3
// 3 9 7 | 5 2 8 | 4 6 1
// 1 6 4 | 3 9 7 | 8 2 5
// ------+-------+------
// 8 3 2 | 4 5 6 | 9 1 7
// 4 5 6 | 7 1 9 | 2 3 8
// 7 1 9 | 8 3 2 | 6 5 4
// 2999 chamadas
```

São 2999 chamadas. A força bruta testaria até 9⁵¹ preenchimentos. Escolher a casa com
menos candidatos reduz este jogo para 64 chamadas (exemplo A260). O fluxograma é o
esqueleto do módulo, com a regra do jogo no lugar da poda:

<p align="center"><img src="material/0130-fluxograma.svg" alt="Fluxograma: Juntando tudo" width="767"></p>

Mais exemplos para rodar:

- [`A259.c`](material/A259.c): Quantas grades de sudoku 4 × 4 existem?
- [`A260.c`](material/A260.c): Sudoku com heurística: começar pela casa mais apertada

### Confira

1. Em que caixa do sudoku fica a casa (6, 4)?

<details><summary>Resposta</summary>

Na caixa 7. A conta é `b = (6 / 3) * 3 + 4 / 3 = 6 + 1 = 7`.

</details>

2. Em que linha e coluna fica a casa número `k = 50` na ordem de leitura?

<details><summary>Resposta</summary>

Na linha 5 e na coluna 5. A linha é `50 / 9 = 5` e a coluna é `50 % 9 = 5`.

</details>

3. A casa A tem 1 candidato, e a casa B tem 7. Qual decidir primeiro, e por quê?

<details><summary>Resposta</summary>

A casa A. Com um só candidato ela não abre ramo, e um erro aparece antes de a árvore crescer. Decidir B primeiro cria 7 ramos que podem estar errados por causa de A.

</details>

### Exercícios

**Exercício E776** · ★☆☆

Um aplicativo de sudoku mostra, em letra miúda, os candidatos de cada
casa vazia: os dígitos que ainda podem entrar ali. Escreva
void candidatos(int l, int c), que mostra os dígitos de 1 a 9 que não
aparecem na linha l, na coluna c nem na caixa 3 × 3 da casa (l, c). Use
o jogo abaixo (um ponto é casa vazia) e mostre os candidatos das casas
(0, 1), (3, 1), (4, 0), (6, 0), (8, 8) e (3, 8).

```text
2.3.8....
6......7.
.412.3.86
5........
.97.28...
164.9...5
.3...6...
4.....2..
.1.832.5.
```

```text
Saída esperada:
(0, 1): 5 7
(3, 1): 2 8
(4, 0): 3
(6, 0): 7 8 9
(8, 8): 4 7 9
(3, 8): 1 2 3 4 7 8 9
```

**Exercício E777** · ★★☆

O caderno infantil de passatempos traz o sudoku 6 × 6: dígitos de 1 a 6,
sem repetir na linha, na coluna e em cada bloco de 2 linhas por 3 colunas.
Escreva um resolvedor para ele (pode adaptar o do texto) e resolva o jogo
abaixo, contando as chamadas da função recursiva.

```text
..2..3
1..2..
.1....
6..3..
24.6..
.6.5..
```

```text
Saída esperada:
4 5 2 | 1 6 3
1 3 6 | 2 5 4
------+------
5 1 3 | 4 2 6
6 2 4 | 3 1 5
------+------
2 4 5 | 6 3 1
3 6 1 | 5 4 2
73 chamadas
```

**Exercício E778** · ★★☆

Um sudoku bem feito tem UMA solução só. A editora da revista quer
conferir os jogos antes de imprimir. Escreva um resolvedor de sudoku
(pode adaptar o do texto) com a função

```text
int conta(int k, int limite)
```

que conta as soluções a partir da casa k, mas para assim que a contagem
chegar a limite. Com limite 2, ela responde o que a editora quer saber:
1 é solução única, 2 é "mais de uma". Confira dois jogos: o jogo 1
abaixo e o jogo 2, que é o jogo 1 sem o 5 do fim da linha 5 (contando
de 0).

```text
Jogo 1:
2.3.8....
6......7.
.412.3.86
5........
.97.28...
164.9...5
.3...6...
4.....2..
.1.832.5.
```

```text
Saída esperada:
jogo 1: solução única
jogo 2: mais de uma solução
```

**Exercício E780** · ★★★

O sudoku X tem uma regra a mais: as duas diagonais grandes da grade (a
principal, de (0, 0) a (8, 8), e a secundária, de (0, 8) a (8, 0)) também
precisam ter os dígitos de 1 a 9 sem repetir. É a mistura do sudoku com as
diagonais das N-rainhas. Escreva um resolvedor de sudoku X (pode partir do
texto) e resolva o jogo abaixo, contando as chamadas da função recursiva.

```text
24.3..7.5
....7..2.
...54..3.
....8.49.
....9.2.3
8........
...6...5.
675.3.1..
.......68
```

```text
Saída esperada:
249368715
356971824
781542639
512783496
467195283
893426571
928614357
675839142
134257968
diagonais: 251796348 e 526394871
4171 chamadas
```

---

## Lista do módulo

30 exercícios que misturam os assuntos do módulo, no ritmo da prova. Arquivos P1901.c a P1930.c, em `material/`; resoluções em `_respostas/19-backtracking/lista/`.

### ★☆☆ Aquecimento

**Exercício P1901** · ★☆☆ · Três sabores no pote

A sorveteria da praça tem 5 sabores: açaí, cupuaçu, tapioca, graviola e
buriti. O pote médio leva 3 sabores diferentes, e a ordem não importa
(açaí + cupuaçu + tapioca é o mesmo pote que tapioca + açaí + cupuaçu).
Escreva do zero a função recursiva combina(ini, k), que escolhe os
sabores em ordem crescente de índice: cada chamada só olha sabores a
partir de ini. Mostre todos os potes, numerados, e o total.

```text
Saída esperada:
 1: açaí cupuaçu tapioca
 2: açaí cupuaçu graviola
 3: açaí cupuaçu buriti
 4: açaí tapioca graviola
 5: açaí tapioca buriti
 6: açaí graviola buriti
 7: cupuaçu tapioca graviola
 8: cupuaçu tapioca buriti
 9: cupuaçu graviola buriti
10: tapioca graviola buriti
Total: 10 potes
```

**Resposta esperada:** 10 potes, que é C(5, 3) = 5! / (3! 2!).

---

**Exercício P1902** · ★☆☆ · Cara ou coroa quatro vezes

Na pelada de domingo, o juiz tira cara (C) ou coroa (K) quatro vezes
para decidir quem escolhe o lado em cada tempo da prorrogação. Quais são
as sequências possíveis? Aqui pode repetir símbolo: é permutação COM
repetição, 2 opções em cada uma das 4 posições. O programa abaixo já
mostra cada sequência e conta; complete o corpo de sorteia(pos), que
preenche a posição pos com cada símbolo e chama a próxima.

```text
Saída esperada:
CCCC
CCCK
CCKC
CCKK
CKCC
CKCK
CKKC
CKKK
KCCC
KCCK
KCKC
KCKK
KKCC
KKCK
KKKC
KKKK
16 sequências, 6 com duas caras
```

**Resposta esperada:** 16 sequências (2^4), de CCCC até KKKK; 6 delas têm duas caras e duas coroas.

---

**Exercício P1903** · ★☆☆ · Luzes que não ficam lado a lado

Na fachada da loja há 5 lâmpadas em fila. Para economizar energia e não
esquentar o letreiro, a regra é: nunca duas lâmpadas vizinhas acesas ao
mesmo tempo. Escreva do zero um backtracking que monta a fila da
esquerda para a direita, com 0 (apagada) ou 1 (acesa), e CORTA o ramo na
hora em que ia acender uma lâmpada ao lado de outra acesa. Mostre as
configurações válidas e o total.

```text
Saída esperada:
00000
00001
00010
00100
00101
01000
01001
01010
10000
10001
10010
10100
10101
Total: 13 configurações
```

**Resposta esperada:** 13 configurações. Com n lâmpadas, o total segue Fibonacci: 2, 3, 5, 8, 13...

---

**Exercício P1904** · ★☆☆ · Quantas vezes a função foi chamada

O programa abaixo gera os subconjuntos dos 4 ingredientes da tapioca
(queijo, coco, banana, tucumã) com a recursão "leva ou não leva". Ele já
funciona. Instrumente: conte quantas vezes gera() é chamada (contando a
primeira) e quantas chamadas chegam ao fim (as folhas), e mostre os dois
números no fim, sem mudar o resto da saída.

```text
Saída esperada:
{ queijo coco banana tucumã }
{ queijo coco banana }
{ queijo coco tucumã }
{ queijo coco }
{ queijo banana tucumã }
{ queijo banana }
{ queijo tucumã }
{ queijo }
{ coco banana tucumã }
{ coco banana }
{ coco tucumã }
{ coco }
{ banana tucumã }
{ banana }
{ tucumã }
{ }
Chamadas: 31, folhas: 16
```

**Resposta esperada:** 31 chamadas e 16 folhas (2^(n+1) - 1 e 2^n).

---

**Exercício P1905** · ★☆☆ · Os sócios que sumiram da mesa

Este programa tem um erro de propósito. Ana, Bia e Caio vão sentar lado a
lado na mesa do bar, e o programa devia mostrar as 3! = 6 ordens, gerando
as permutações por trocas. Ele compila sem aviso e roda limpo, mas não
mostra ordem nenhuma: "0 ordens". Conserte a linha errada.

```text
Saída esperada:
Ana Bia Caio
Ana Caio Bia
Bia Ana Caio
Bia Caio Ana
Caio Bia Ana
Caio Ana Bia
6 ordens
```

**Resposta esperada:** for (int i = k; i < N; i++). As 6 ordens saem na ordem de cima.

---

**Exercício P1906** · ★☆☆ · Presidente e vice do grêmio

Quatro alunos se candidataram ao grêmio: Davi, Eva, Fábio e Gil. Um vai
ser presidente e outro vice (a ordem importa: Davi presidente com Eva
vice é diferente de Eva presidente com Davi vice). Escreva do zero um
backtracking com vetor usado[] que escolhe 2 dos 4, em ordem, e mostra
cada chapa no formato "presidente / vice", e o total.

```text
Saída esperada:
Davi / Eva
Davi / Fábio
Davi / Gil
Eva / Davi
Eva / Fábio
Eva / Gil
Fábio / Davi
Fábio / Eva
Fábio / Gil
Gil / Davi
Gil / Eva
Gil / Fábio
Total: 12 chapas
```

**Resposta esperada:** 12 chapas, o arranjo A(4, 2) = 4 · 3.

---

**Exercício P1907** · ★☆☆ · A playlist de 30 minutos

O motorista do ônibus de turismo quer uma playlist que dure exatamente 30
minutos até a próxima parada. As músicas duram 7, 12, 5, 9, 11 e 4
minutos. Escreva a função acha(i, soma), que devolve 1 assim que achar UM
subconjunto que soma 30 (e 0 se não houver), marcando em leva[] as
músicas escolhidas. Corte o ramo quando a soma passar de 30. O main já
mostra o resultado.

```text
Saída esperada:
Playlist: 7 12 11 = 30 minutos
```

**Resposta esperada:** 7 + 12 + 11 = 30. É a primeira que a ordem "leva antes de não levar" encontra.

---

**Exercício P1908** · ★☆☆ · O fogo que pula na diagonal

No mapa de uma área de reserva, # é aceiro (faixa sem mato, o fogo não
passa) e . é mato. O fogo começa na casa (0, 0) e, com o vento, pula
também na DIAGONAL: são 8 vizinhos, não 4. Escreva do zero o flood fill
recursivo queima(l, c), que troca por * cada casa de mato alcançada.
Mostre o mapa depois do fogo e quantas casas queimaram.

```text
Saída esperada:
**#****
**#*#**
##*##**
###**#*
..#*#**
Queimadas: 20 casas
```

**Resposta esperada:** 20 casas queimadas. Com só 4 vizinhos, o fogo pararia nas 4 do canto. As 2 casas de mato do canto de baixo à esquerda escapam mesmo com o vento.

---

**Exercício P1909** · ★☆☆ · Rainhas de 1 a 9

O clube de xadrez vai pendurar um cartaz com o número de soluções das
N-rainhas para cada tamanho de tabuleiro, de 1 a 9. O programa abaixo
já tem os vetores de coluna e das duas diagonais e o laço do main. Falta
o corpo de coloca(lin, n): para cada coluna livre, marque, desça para a
próxima linha e desmarque. Monte a tabela.

```text
Saída esperada:
 N  soluções
 1  1
 2  0
 3  0
 4  2
 5  10
 6  4
 7  40
 8  92
 9  352
```

**Resposta esperada:** 1, 0, 0, 2, 10, 4, 40, 92, 352. O 6 tem menos soluções que o 5.

---

**Exercício P1910** · ★☆☆ · Três dígitos que somam 15

No kakuro da revista de passatempos, uma faixa de 3 casas precisa somar
15 com dígitos de 1 a 9, todos diferentes. Que trincas servem? Escreva do
zero um backtracking que escolhe os dígitos em ordem crescente (cada um
maior que o anterior, assim a mesma trinca não aparece duas vezes) e
corta o ramo quando a soma passa de 15. Mostre as trincas e o total.

```text
Saída esperada:
1 5 9
1 6 8
2 4 9
2 5 8
2 6 7
3 4 8
3 5 7
4 5 6
Total: 8 trincas
```

**Resposta esperada:** 8 trincas, de 1 5 9 até 4 5 6.

### ★★☆ Para pensar

**Exercício P1911** · ★★☆ · Pintando o mapa do Norte

O professor de geografia quer pintar os 7 estados da região Norte com
só 3 cores (verde, amarelo e azul) de modo que estados com fronteira
nunca tenham a mesma cor. As fronteiras estão na matriz viz do programa
(sem contar o Mato Grosso e os outros vizinhos de fora da região). Este é
o problema da COLORAÇÃO DE GRAFO. Escreva pinta(e): tente cada cor no
estado e, pule a cor se um vizinho já pintado tem a mesma, desça para
e + 1 e desfaça. Guarde a primeira coloração achada e conte todas.

```text
Saída esperada:
Primeira coloração:
  AC: verde
  AM: amarelo
  RR: verde
  RO: azul
  PA: azul
  AP: verde
  TO: verde
Colorações com 3 cores: 48
```

**Resposta esperada:** a primeira coloração é a de cima e há 48 jeitos de pintar. O 48 é múltiplo de 3! = 6: trocar as cores entre si sempre dá outra coloração válida.

---

**Exercício P1912** · ★★☆ · Quantos horários de prova?

A coordenação do curso vai marcar as provas finais de 6 disciplinas.
Duas disciplinas com algum aluno em comum não podem ter prova no mesmo
horário. Os conflitos são:

```text
Cálculo - Física      Cálculo - Álgebra     Cálculo - Programação
Física - Química      Física - Programação  Álgebra - Programação
Química - Inglês      Programação - Inglês
```

Qual é o MENOR número de horários que resolve? Escreva do zero: para k =
1, 2, 3..., tente colorir o grafo com k cores por backtracking (a cor é o
horário) e pare no primeiro k que dá certo. Mostre cada tentativa e, no
fim, a grade de horários achada.

```text
Saída esperada:
1 horário(s): não dá
2 horário(s): não dá
3 horários: dá
Horário 1: Cálculo Química
Horário 2: Física Álgebra Inglês
Horário 3: Programação
```

**Resposta esperada:** 3 horários (o número cromático do grafo é 3).

---

**Exercício P1913** · ★★☆ · ARARA em pedaços palíndromos

Um palíndromo se lê igual dos dois lados (ARA, ARARA, A). De quantos
jeitos dá para cortar a palavra ARARA em pedaços que sejam todos
palíndromos? Escreva do zero um backtracking: a partir da posição ini,
tente cada pedaço s[ini..fim]; se ele for palíndromo, guarde e continue
a partir de fim + 1. Mostre cada corte com os pedaços separados por | e
o total.

```text
Saída esperada:
A|R|A|R|A
A|R|ARA
A|RAR|A
ARA|R|A
ARARA
Total: 5 jeitos
```

**Resposta esperada:** 5 jeitos, do A|R|A|R|A até o ARARA inteiro.

---

**Exercício P1914** · ★★☆ · Os anagramas de BOLO sem repetir

A permutação com usado[] gera 4! = 24 ordens para as letras de BOLO, mas
como o O aparece duas vezes, cada anagrama sai repetido. Escreva do zero
um gerador que conta quantas vezes cada letra sobra (B: 1, L: 1, O: 2) e,
em cada posição, tenta cada letra DIFERENTE que ainda tem sobra. Assim
cada anagrama sai uma vez só, em ordem alfabética.

```text
Saída esperada:
BLOO
BOLO
BOOL
LBOO
LOBO
LOOB
OBLO
OBOL
OLBO
OLOB
OOBL
OOLB
Total: 12 anagramas
```

**Resposta esperada:** 12 anagramas, que é 4! / 2!.

---

**Exercício P1915** · ★★☆ · Quanto a poda economiza

O caixa da cooperativa precisa achar quais boletos somam exatamente R$
100 entre 12 boletos pendentes. O programa abaixo testa todos os 2^12
subconjuntos, sem poda, e conta as chamadas. Estenda-o: escreva
com_poda(i, soma, resto), igual a sem_poda, mas que corta o ramo em dois
casos: quando soma > ALVO (passou) e quando soma + resto < ALVO (nem
levando tudo o que falta chega lá). resto é a soma dos boletos de i em
diante. Mostre as soluções e as chamadas das duas versões.

```text
Saída esperada:
Sem poda: 50 soluções, 8191 chamadas
Com poda: 50 soluções, 745 chamadas
```

**Resposta esperada:** as duas acham 50 soluções; sem poda são 8191 chamadas (2^13 - 1), com poda só 745.

---

**Exercício P1916** · ★★☆ · Pacotes de pão de queijo

A padaria embala pão de queijo em pacotes de 3, 4 e 5 unidades, e pode
usar quantos pacotes de cada tamanho quiser. Uma encomenda de 15 pães
pode sair como 5 + 5 + 5, como 3 + 3 + 4 + 5 e de outros jeitos. Escreva
do zero um backtracking que lista todos os jeitos, cada um em ordem
crescente de pacote (3 + 4 + 4 + 4 e 4 + 3 + 4 + 4 são o mesmo jeito),
e o total.

```text
Saída esperada:
3 + 3 + 3 + 3 + 3
3 + 3 + 4 + 5
3 + 4 + 4 + 4
5 + 5 + 5
Total: 4 jeitos
```

---

**Exercício P1917** · ★★☆ · Todos os caminhos até a saída

No mapa do shopping, # é parede e . é corredor. Você entra em S, no
canto de cima à esquerda, e quer chegar à saída F, no canto de baixo à
direita, andando nas 4 direções e sem passar duas vezes pela mesma casa.
O labirinto do assunto 0129 para no primeiro caminho; aqui você quer
CONTAR todos e saber o tamanho do mais curto e do mais longo. Complete
anda(l, c, passos).

```text
Saída esperada:
Caminhos: 12
Mais curto: 7 passos
Mais longo: 13 passos
```

**Resposta esperada:** 12 caminhos, o mais curto com 7 passos e o mais longo com 13.

---

**Exercício P1918** · ★★☆ · A ordem das quadrilhas

No arraial da escola, 5 quadrilhas vão se apresentar: Arrasta-Pé (A),
Balancê (B), Caipira (C), Dendê (D) e Estrela (E). A organização tem
duas regras: a Arrasta-Pé vem antes da Balancê (não precisa ser logo
antes), e a Caipira e a Dendê não podem se apresentar uma logo depois da
outra, porque dividem os mesmos sanfoneiros. Escreva do zero um
backtracking que monta a ordem posição por posição e CORTA o ramo assim
que uma regra é quebrada (sem esperar a ordem ficar completa). Mostre as
5 primeiras ordens válidas e o total.

```text
Saída esperada:
ABCED
ABDEC
ACBDE
ACBED
ACEBD
Total: 36 ordens
```

**Resposta esperada:** 36 ordens. Sem regras são 120; a regra 1 deixa 60 e a regra 2 tira mais 24.

---

**Exercício P1919** · ★★☆ · Rainhas no tabuleiro furado

O tabuleiro 6 × 6 do clube tem casas estragadas, marcadas com X, onde não
dá para pôr peça. A rainha ainda ataca POR CIMA das casas estragadas (o
furo não bloqueia o ataque). Quantas soluções das 6-rainhas sobram? O
programa abaixo é o das N-rainhas do assunto 0128, que conta 4 soluções
sem furos. Estenda-o: não coloque rainha numa casa X e mostre cada
solução que sobra como o vetor de colunas, além do total.

```text
Saída esperada:
pos = 2 5 1 4 0 3
pos = 4 2 0 5 3 1
Soluções: 2
```

**Resposta esperada:** sobram 2 soluções.

---

**Exercício P1920** · ★★☆ · O rodízio dos quatro feirantes

Quatro feirantes (1, 2, 3 e 4) dividem quatro barracas e quatro dias da
semana. A escala é uma grade 4 × 4: a linha é o dia, a coluna é a
barraca e o número é o feirante. Cada feirante aparece uma vez em cada
dia e uma vez em cada barraca. Isso é um QUADRADO LATINO, o sudoku sem os
blocos. Escreva do zero um backtracking que preenche a grade casa a casa
e conta quantas escalas existem. Mostre a primeira, o total e quantas
têm o primeiro dia na ordem 1 2 3 4.

```text
Saída esperada:
1 2 3 4
2 1 4 3
3 4 1 2
4 3 2 1
Escalas: 576
Com o primeiro dia 1 2 3 4: 24
```

**Resposta esperada:** 576 escalas e 24 com o primeiro dia 1 2 3 4 (576 / 4! = 24: qualquer escala vira uma dessas trocando os nomes).

### ★★★ Desafio

**Exercício P1921** · ★★★ · O cavalo com a regra de Warnsdorff

No passeio do cavalo, o backtracking puro tenta os 8 saltos sempre na
mesma ordem e, num tabuleiro 6 × 6, pode levar milhões de passos. Em
1823, Warnsdorff propôs uma regra simples: salte primeiro para a casa
que tem MENOS saídas livres (a casa mais "apertada", que ficaria isolada
depois). Escreva o passeio com essa regra, saindo do canto (0, 0) de um
tabuleiro 6 × 6, mantendo o backtracking para o caso de a regra errar.
Mostre o tabuleiro com a ordem de visita (1 a 36) e quantas vezes o
programa precisou voltar atrás. Empate de saídas: vale a ordem dos
saltos em dl[] e dc[].

```text
Saída esperada:
  1 10 19 26  7 12
 20 27  8 11 18 25
  9  2 31 24 13  6
 36 21 28 15 32 17
  3 30 23 34  5 14
 22 35  4 29 16 33
Voltas: 0
```

**Resposta esperada:** o tabuleiro de cima e 0 voltas. A regra acerta de primeira; sem ela (saltos sempre na ordem fixa), o mesmo programa volta atrás 248133 vezes.

---

**Exercício P1922** · ★★★ · Palavras cruzadas 3 × 3

A revistinha de passatempos tem uma cruzadinha 3 × 3 sem casas pretas:
as 3 linhas (horizontais) e as 3 colunas (verticais) são palavras, e as
6 palavras têm que ser DIFERENTES. As palavras permitidas são:

```text
ALA AMO ARO ASA MAL MAR MAU OCA OLA RUA PAU SAL
```

Escreva do zero um backtracking que escolhe a palavra de cada linha e
poda cedo: depois de escolher a linha k, cada coluna tem k + 1 letras, e
esse começo tem que ser começo de alguma palavra da lista (senão nenhuma
escolha das linhas de baixo salva). Mostre cada grade achada (as 3
linhas, separadas por / ) e quantas vezes o programa testou uma palavra
numa linha.

```text
Saída esperada:
AMO / SAL / ALA
ASA / MAL / OLA
Palavras testadas: 120
```

**Resposta esperada:** 2 grades, AMO / SAL / ALA e ASA / MAL / OLA (uma é a outra virada: as linhas de uma são as colunas da outra).

---

**Exercício P1923** · ★★★ · Três programadores, carga igual

Uma software house tem 9 tarefas para a semana, com 9, 8, 7, 6, 5, 4, 3,
2 e 1 horas, e 3 programadores. O gerente quer que cada um pegue
exatamente 15 horas. Escreva do zero o backtracking da PARTIÇÃO EM k
GRUPOS: para cada tarefa, em ordem, tente pô-la no programador 0, 1 ou 2,
sem passar de 15 horas. Use duas podas: (a) a carga não passa de 15; (b)
se dois programadores estão com a mesma carga, pôr a tarefa em um ou em
outro dá na mesma, então tente só o primeiro deles. Mostre a primeira
divisão achada e quantas chamadas a recursão fez.

```text
Saída esperada:
Programador 1: 9 6 (15 h)
Programador 2: 8 7 (15 h)
Programador 3: 5 4 3 2 1 (15 h)
Chamadas: 10
```

**Resposta esperada:** 9 + 6, 8 + 7 e 5 + 4 + 3 + 2 + 1 (veja as chamadas na saída de cima).

---

**Exercício P1924** · ★★★ · SEIS + SEIS = DOZE

Na criptoaritmética, cada letra é um dígito, letras diferentes são
dígitos diferentes e nenhuma palavra começa com 0. Resolva

```text
SEIS + SEIS = DOZE
```

Escreva do zero um backtracking que atribui dígitos às 6 letras (S, E, I,
D, O, Z, nesta ordem), sem repetir dígito (vetor usado[10]), e confere a
conta quando todas têm valor. Mostre todas as soluções no formato da
saída e o total. Conte também quantas atribuições completas foram
conferidas.

```text
Saída esperada:
3643 + 3643 = 7286
4814 + 4814 = 9628
4854 + 4854 = 9708
4864 + 4864 = 9728
Soluções: 4
Atribuições conferidas: 120960
```

**Resposta esperada:** 4 soluções e 120960 atribuições conferidas. Sem o corte do zero seriam 10 · 9 · 8 · 7 · 6 · 5 = 151200.

---

**Exercício P1925** · ★★★ · A poda que corta demais

Este programa tem um erro de propósito. A ONG do bairro recebeu doações
de cestas básicas com 18, 14, 11, 9, 7, 5 e 3 kg e quer montar um lote de
exatamente 30 kg. O backtracking abaixo lista todos os lotes, com as
cestas em ordem decrescente e uma poda "se a cesta i não cabe, pare". Ele
compila sem aviso e roda limpo, mas acha só 1 lote. Conserte a poda sem
tirá-la: ela ainda deve cortar o ramo de LEVAR a cesta que não cabe.

```text
Saída esperada:
Lote 1: 18 9 3
Lote 2: 18 7 5
Lote 3: 14 11 5
Lote 4: 14 9 7
Lote 5: 11 9 7 3
Total: 5 lotes
```

**Resposta esperada:** troque o return da poda por um if em volta do ramo de levar. Saem os 5 lotes de cima.

---

**Exercício P1926** · ★★★ · O roteiro turístico de Manaus

Um guia quer um roteiro a pé que passe por 6 pontos de Manaus, cada um
UMA vez, saindo do Teatro Amazonas. Só há ligação direta entre alguns
pares (a matriz liga[][] do programa). Um caminho que visita todos os
vértices uma vez só é um CAMINHO HAMILTONIANO, e não se conhece jeito
rápido de achá-lo: backtracking é o caminho. Escreva roteiro(v, k), que
já está em v depois de visitar k pontos, e liste todos os roteiros, o
total e quantos terminam num ponto ligado ao Teatro (dá para voltar a pé:
um CICLO hamiltoniano).

```text
Saída esperada:
Teatro > Mercado > Palácio > MUSA > Ponta Negra > Encontro
Teatro > Mercado > Palácio > MUSA > Encontro > Ponta Negra
Teatro > Mercado > Palácio > Ponta Negra > MUSA > Encontro
Teatro > Mercado > Palácio > Ponta Negra > Encontro > MUSA (fecha)
Teatro > Mercado > Encontro > MUSA > Palácio > Ponta Negra
Teatro > Mercado > Encontro > MUSA > Ponta Negra > Palácio (fecha)
Teatro > Mercado > Encontro > Ponta Negra > Palácio > MUSA (fecha)
Teatro > Mercado > Encontro > Ponta Negra > MUSA > Palácio (fecha)
Teatro > Palácio > Mercado > Encontro > MUSA > Ponta Negra
Teatro > Palácio > Mercado > Encontro > Ponta Negra > MUSA (fecha)
Teatro > Palácio > MUSA > Ponta Negra > Encontro > Mercado (fecha)
Teatro > Palácio > Ponta Negra > MUSA > Encontro > Mercado (fecha)
Teatro > MUSA > Palácio > Mercado > Encontro > Ponta Negra
Teatro > MUSA > Palácio > Ponta Negra > Encontro > Mercado (fecha)
Teatro > MUSA > Ponta Negra > Palácio > Mercado > Encontro
Teatro > MUSA > Ponta Negra > Encontro > Mercado > Palácio (fecha)
Teatro > MUSA > Encontro > Mercado > Palácio > Ponta Negra
Teatro > MUSA > Encontro > Ponta Negra > Palácio > Mercado (fecha)
Roteiros: 18, ciclos: 10
```

**Resposta esperada:** 18 roteiros, 10 deles fecham um ciclo.

---

**Exercício P1927** · ★★★ · Futoshiki 4 × 4

O futoshiki é um quadrado latino 4 × 4 (1 a 4 sem repetir na linha nem
na coluna) com sinais de desigualdade entre algumas casas vizinhas, e
nenhum número dado. O jogo de hoje tem 6 sinais (linha, coluna):

```text
(0,1) < (0,0)    (2,2) < (2,3)    (1,2) < (0,2)
(1,3) < (0,3)    (3,2) < (2,2)    (2,3) < (3,3)
```

Escreva do zero o resolvedor: preencha casa a casa, como no sudoku, e,
ao pôr um número, confira só as desigualdades em que as DUAS casas já
estão preenchidas (as de casas anteriores na ordem de preenchimento).
Conte as soluções (um bom jogo tem uma só) e mostre a grade.

```text
Saída esperada:
Soluções: 1
3 1 4 2
4 2 3 1
1 4 2 3
2 3 1 4
```

**Resposta esperada:** 1 solução, a grade de cima.

---

**Exercício P1928** · ★★★ · A próxima trinca pelos bits

O técnico do vôlei de praia escolhe 3 entre 5 jogadoras (Ana, Bia, Cris,
Dani e Eli) para um treino. Cada escolha é uma máscara de 5 bits com
exatamente 3 bits ligados (bit i = jogadora i). Em vez de recursão, use o
truque de Gosper, que salta de uma máscara direto para a PRÓXIMA maior
com o mesmo número de bits:

```text
c = x & -x;               (o bit ligado mais baixo)
r = x + c;                (soma, empurrando o bloco de 1s)
x = (((r ^ x) >> 2) / c) | r;
```

Complete proxima(x) e o laço do main, que começa em 0b00111 (7) e para
quando a máscara passa de 5 bits. Mostre cada máscara em binário (bit 4
à esquerda) e as jogadoras dela.

```text
Saída esperada:
00111: Ana Bia Cris
01011: Ana Bia Dani
01101: Ana Cris Dani
01110: Bia Cris Dani
10011: Ana Bia Eli
10101: Ana Cris Eli
10110: Bia Cris Eli
11001: Ana Dani Eli
11010: Bia Dani Eli
11100: Cris Dani Eli
Total: 10 trincas
```

**Resposta esperada:** 10 trincas (C(5, 3)), de 00111 (Ana Bia Cris) até 11100 (Cris Dani Eli), em ordem crescente de máscara.

---

**Exercício P1929** · ★★★ · A balança de dois pratos

O feirante tem uma balança de dois pratos e só três pesos: 1, 3 e 9 kg.
Cada peso pode ficar no prato oposto ao da mercadoria (soma), no MESMO
prato da mercadoria (subtrai) ou fora da balança. Assim, 2 kg de farinha
se pesam com o 3 de um lado e o 1 junto da farinha: 2 = 3 - 1. Escreva
do zero um gerador de todas as 3^3 = 27 escolhas (permutação com
repetição de -1, 0 e +1 em cada peso) e, para cada peso de 1 a 13 kg,
mostre a primeira escolha que dá certo, no formato da saída.

```text
Saída esperada:
 1 = 1
 2 = 3 - 1
 3 = 3
 4 = 3 + 1
 5 = 9 - 3 - 1
 6 = 9 - 3
 7 = 9 - 3 + 1
 8 = 9 - 1
 9 = 9
10 = 9 + 1
11 = 9 + 3 - 1
12 = 9 + 3
13 = 9 + 3 + 1
```

**Resposta esperada:** todos os pesos de 1 a 13 kg saem (é a base 3 balanceada). Por exemplo, 5 = 9 - 3 - 1 e 13 = 9 + 3 + 1.

---

**Exercício P1930** · ★★★ · Quantos caminhões?

A transportadora precisa levar 9 cargas de 5, 4, 3, 3, 3, 3, 3, 3 e 2
toneladas em caminhões de 10 toneladas. Este é o EMPACOTAMENTO (bin
packing). Escreva do zero duas soluções e compare:

(a) o guloso "primeiro que cabe, em ordem decrescente": cada carga vai

```text
  para o primeiro caminhão em que ainda cabe; se não cabe em nenhum,
  abre um novo;
```

(b) o backtracking com poda: cada carga tenta cada caminhão aberto e um

```text
  caminhão novo; corte o ramo quando o número de caminhões abertos já
  não é menor que o melhor achado.
```

Mostre quantos caminhões cada um usa e a divisão do ótimo.

```text
Saída esperada:
Guloso: 4 caminhões
Ótimo: 3 caminhões
Caminhão 1: 5 3 2 (10 t)
Caminhão 2: 4 3 3 (10 t)
Caminhão 3: 3 3 3 (9 t)
```

**Resposta esperada:** o guloso usa 4 caminhões e o ótimo usa 3 (5 + 3 + 2, 4 + 3 + 3 e 3 + 3 + 3). Guloso rápido não garante o ótimo.

---

## Desafios do módulo

Problemas para resolver no papel e, quando fizer sentido, num arquivo `.c` seu.
Eles misturam os assuntos do módulo.

**1. Amigo secreto.** Quatro amigos sorteiam o amigo secreto e ninguém pode
tirar o próprio nome. Quantos sorteios válidos existem? E com cinco amigos?

<details><summary>Resposta</summary>

São **9** com quatro e **44** com cinco. Cada sorteio é uma permutação em que
`pos[i] != i` para todo `i`. Uma permutação assim se chama **desarranjo**. Caminho: use
a permutação com vetor de usados do exemplo A251 e acrescente uma poda: na posição `i`,
pule o candidato `i`. A conta direta é 4! · (1 - 1 + 1/2 - 1/6 + 1/24) = 9.

</details>

**2. O quadrado mágico.** Quantos jeitos há de escolher três números
diferentes de 1 a 9 que somam 15 (sem importar a ordem)?

<details><summary>Resposta</summary>

São **8**: {1, 5, 9}, {1, 6, 8}, {2, 4, 9}, {2, 5, 8}, {2, 6, 7}, {3, 4, 8}, {3, 5, 7} e
{4, 5, 6}. São exatamente as 3 linhas, as 3 colunas e as 2 diagonais do quadrado mágico
3 × 3. Caminho: gere as combinações de 3 com o `inicio` do exemplo A250 e use a poda
"passou de 15, volte".

</details>

**3. Somando 15.** Quantos subconjuntos de {1, 2, ..., 10} somam exatamente
15? Que poda funciona quando os números estão em ordem crescente?

<details><summary>Resposta</summary>

São **20** subconjuntos. Com os números em ordem crescente, dá para podar mais cedo que
no assunto 0127. Se `soma + v[i]` já passa de 15, nenhum item a partir de `i` cabe,
porque todos são maiores. Então a função pode voltar sem tentar nem o caminho "sem o
item".

</details>

**4. Dois times de mesma soma.** As camisas de 1 a 8 precisam ser divididas
em dois times cuja soma dos números seja igual. De quantas formas?

<details><summary>Resposta</summary>

A soma total é 36, então cada time soma **18**. Há 14 subconjuntos de {1..8} com soma
18. Mas cada divisão aparece duas vezes, uma como o time e outra como o complemento. Por
isso são **7** divisões. Caminho: use o E748 e fixe a camisa 1 num dos times para não
contar em dobro.

</details>

**5. BANANA.** Quantos anagramas diferentes tem a palavra BANANA? Quantas
linhas a recursão por trocas do texto mostraria?

<details><summary>Resposta</summary>

São 6! / (3! · 2!) = 720 / 12 = **60** anagramas diferentes. A recursão por trocas não
sabe que há letras iguais. Ela mostraria as **720** ordens, com cada anagrama repetido
12 vezes. O jeito do exemplo A252, que guarda a contagem de cada letra, gera só os 60.

</details>

**6. Troco de R$ 1,00.** De quantas formas dá para formar R$ 1,00 com moedas
de 5, 10, 25 e 50 centavos, podendo repetir moedas? Como evitar contar
"50 + 25 + 25" e "25 + 50 + 25" como formas diferentes?

<details><summary>Resposta</summary>

São **40** formas. Para não repetir, escolha as moedas em ordem não crescente, quer
dizer, cada moeda é igual ou menor que a anterior. A função recebe o índice da maior
moeda ainda permitida e só desce para moedas iguais ou menores. É a mesma ideia do
`inicio` das combinações (A250). O problema volta no módulo 21.

</details>

**7. Caminhos na praça.** Numa grade vazia 3 × 3, quantos caminhos sem
repetir casa vão de um canto ao canto oposto (andando na horizontal e na
vertical)? E numa 4 × 4?

<details><summary>Resposta</summary>

São **12** na 3 × 3 e **184** na 4 × 4 (numa 5 × 5, 8512). É o exemplo A258 sem paredes.
O número cresce tanto porque a busca desmarca a casa na volta. Com isso ela deixa de ser
O(L · C): passa inteira por cada caminho diferente.

</details>

**8. Rainhas impossíveis.** Mostre, no papel, por que não existe solução das
N-rainhas para N = 2 e N = 3. E das 92 soluções do 8-rainhas, quantas têm uma
rainha em algum canto do tabuleiro?

<details><summary>Resposta</summary>

N = 2: as duas casas da linha 1 estão na coluna ou na diagonal da rainha da linha 0. N =
3: se a rainha da linha 0 fica no canto, sobra uma casa só na linha 1, e as duas rainhas
juntas atacam a linha 2 inteira. Se ela fica no meio, ataca a linha 1 inteira. No
8-rainhas, **16** soluções têm rainha num canto. Caminho: conte as soluções em que
`pos[0]` ou `pos[7]` vale 0 ou 7.

</details>

**9. O décimo estado.** No código de Gray de 4 bits (o pisca-pisca do E750
com quatro lâmpadas), qual é o 10º estado, contando o 0000 como o 1º?

<details><summary>Resposta</summary>

O 10º estado é o de `m = 9`: `9 ^ (9 >> 1)` = `1001 ^ 0100` = **1101**. O anterior (m =
8) é 1100. Então a passagem acende a lâmpada 0.

</details>

**10. Sudoku sem chute.** No jogo do texto (assunto 0130), quantas casas vazias
têm um candidato só logo no começo? Por que preencher essas casas antes da
busca ajuda?

<details><summary>Resposta</summary>

São **2**: a (4, 0), que só aceita o 3, e a (5, 5), que só aceita o 7. Preencher uma
casa de candidato único não abre ramo nenhum na árvore. Além disso, corta candidatos das
casas vizinhas, que às vezes também ficam com um candidato só. A heurística do exemplo
A260, quer dizer, a regra prática de escolher a casa com menos candidatos, já faz isso:
a casa de 1 candidato é sempre a que tem menos opções.

</details>

**11. Quanto tempo?** Um computador faz uns 100 milhões de chamadas
recursivas simples por segundo. Quanto tempo leva enumerar todos os
subconjuntos de 30 itens, sem poda nenhuma? E de 40?

<details><summary>Resposta</summary>

A árvore tem 2ⁿ⁺¹ - 1 nós. Com 30 itens, são uns **2,1 bilhões** de chamadas, cerca de
21 segundos. Com 40, uns **2,2 trilhões**, mais de 6 horas. Cada item a mais dobra o
tempo. Por isso a poda importa. E por isso problemas como a mochila ganham, no módulo
21, um método que não testa tudo.

</details>

## Questões do POSCOMP

Questões reais do POSCOMP (SBC) sobre este módulo. O enunciado está no caderno oficial: abra o link, resolva e confira o gabarito.

| Ano | Questão | Assunto | Gabarito | Prova |
| --- | --- | --- | --- | --- |
| 2025 | 47 | Tentativa e erro, exploração sistemática de soluções | a conferir no gabarito oficial | [caderno](https://www2.uesb.br/curso/cienciadacomputacao/wp-content/uploads/2026/05/caderno_2025.pdf) |

O gabarito oficial de 2025 não estava disponível quando este material foi montado.

## Questões no estilo da prova

Questões objetivas no formato da prova do PPGI. Resolva no papel, marque a
letra e só depois abra o gabarito. Todo código daqui compila: rode para
conferir.

**1.** Quantas vezes a função `gera` é chamada, contando a primeira, quando
`n = 5` e o programa faz `gera(0)`?

```c
void gera(int i) {
    if (i == n) {
        mostra();
        return;
    }
    gera(i + 1);   // o item i fica de fora
    gera(i + 1);   // o item i entra
}
```

- (A) 32
- (B) 31
- (C) 63
- (D) 64
- (E) 120

<details><summary>Gabarito</summary>

**C.** A árvore de decisões é binária e completa, com 6 níveis (i = 0 a 5). São 1 + 2 +
4 + 8 + 16 + 32 = 2⁶ - 1 = 63 chamadas. Dessas, 32 são folhas (os 2⁵ subconjuntos). Veja
0125.

</details>

**2.** A função abaixo gera as permutações de `v[0..n-1]` por trocas. Com
`n = 4`, quantas permutações ela mostra e quantas vezes `permuta` é chamada,
contando a primeira?

```c
void permuta(int v[], int i) {
    if (i == n) {
        mostra(v);
        return;
    }
    for (int j = i; j < n; j++) {
        troca(&v[i], &v[j]);
        permuta(v, i + 1);
        troca(&v[i], &v[j]);
    }
}
```

- (A) 24 permutações e 65 chamadas
- (B) 24 permutações e 24 chamadas
- (C) 16 permutações e 31 chamadas
- (D) 24 permutações e 41 chamadas
- (E) 256 permutações e 341 chamadas

<details><summary>Gabarito</summary>

**A.** O nível `i` tem 4!/(4 - i)! chamadas: 1, 4, 12, 24 e 24. O último nível é o das
folhas, com `i == n`. A soma dá 65. As folhas são as 4! = 24 permutações. Veja 0126.

</details>

**3.** O que o programa mostra?

```c
#include <stdio.h>

void f(int n) {
    if (n == 0) return;
    f(n - 1);
    printf("%d", n);
    f(n - 1);
}

int main(void) {
    f(3);
    printf("\n");
    return 0;
}
```

- (A) 123
- (B) 321
- (C) 3213121
- (D) 1231231
- (E) 1213121

<details><summary>Gabarito</summary>

**E.** `f(1)` mostra `1`. `f(2)` mostra f(1), `2`, f(1): `121`. `f(3)` mostra `121`,
`3`, `121`. São 2³ - 1 = 7 dígitos, o mesmo padrão dos movimentos da Torre de Hanói.
Veja 0033 e 0125.

</details>

**4.** Sobre o problema das N-rainhas resolvido por backtracking (uma rainha
por linha, poda por coluna e diagonais), analise as afirmações.

- I. Para N = 4 existem exatamente 2 soluções.
- II. O número de soluções sempre cresce quando N cresce.
- III. Para N = 3 não há solução: o programa percorre a árvore, volta de todos
  os ramos e termina sem mostrar nada.

Marque a alternativa **CORRETA**.

- (A) I e III, apenas.
- (B) I e II, apenas.
- (C) II e III, apenas.
- (D) I, II e III.
- (E) II, apenas.

<details><summary>Gabarito</summary>

**A.** I é verdadeira (N = 4 dá 2). II é falsa por causa do "sempre": N = 5
dá 10 soluções e N = 6 dá só 4. III é verdadeira: N = 2 e N = 3 não têm
solução. Mesmo com a poda, a árvore continua exponencial no pior caso. Veja
0128.

</details>

**5.** O backtracking abaixo procura subconjuntos dos preços `{7, 5, 4, 3}`
que somem exatamente 12. Quantas vezes `soma` é chamada, contando
`soma(0, 0)`?

```c
int preco[] = {7, 5, 4, 3};

void soma(int i, int s) {
    if (s > 12) return;               // poda: passou do alvo
    if (s == 12) { mostra(); return; }
    if (i == 4) return;               // acabaram os itens
    soma(i + 1, s + preco[i]);        // leva o item i
    soma(i + 1, s);                   // não leva
}
```

- (A) 16
- (B) 31
- (C) 2
- (D) 25
- (E) 15

<details><summary>Gabarito</summary>

**D.** Sem poda, seriam 31 chamadas (a árvore completa de 4 itens). A poda corta, por
exemplo, o ramo 7 + 5 + ..., em que a soma bate 12 e volta, e o ramo 7 + 4 + 3, que
passa de 12. As soluções são {7, 5} e {5, 4, 3}. Contando as chamadas com um contador
global, dá 25. Veja 0127.

</details>

**6.** Um programa gera e **mostra** todos os subconjuntos de `n` itens (cada
subconjunto impresso item a item) e, em outra versão, todas as permutações.
Quais são os custos?

- (A) Θ(2ⁿ) e Θ(n!)
- (B) Θ(n · 2ⁿ) e Θ(n · n!)
- (C) Θ(n²) e Θ(n³)
- (D) Θ(2ⁿ) e Θ(2ⁿ)
- (E) Θ(n log n) e Θ(n!)

<details><summary>Gabarito</summary>

**B.** São 2ⁿ subconjuntos e n! permutações, e mostrar cada um custa até `n` passos. As
chamadas internas da recursão (os nós que não são folhas) não mudam a classe de custo.
Veja 0125 e 0126.

</details>

**7.** No N-rainhas com `N = 8`, a casa da linha 2 e coluna 5 ocupa quais
índices nos vetores `diag1` (↗, índice `l + c`) e `diag2` (↘, índice
`l - c + N - 1`)?

- (A) `diag1[3]` e `diag2[7]`
- (B) `diag1[7]` e `diag2[-3]`
- (C) `diag1[10]` e `diag2[4]`
- (D) `diag1[7]` e `diag2[10]`
- (E) `diag1[7]` e `diag2[4]`

<details><summary>Gabarito</summary>

**E.** `l + c = 2 + 5 = 7` e `l - c + N - 1 = 2 - 5 + 7 = 4`. O `-3` da (B) é o `l - c`
sem somar `N - 1`, e escreveria fora do vetor. Veja 0128.

</details>

**8.** Num labirinto em grade, sem pesos, analise as afirmações.

- I. O backtracking em profundidade (a DFS do labirinto) acha um caminho até a
  saída, mas não garante que seja o mais curto.
- II. A BFS, que explora por distância, acha com certeza o caminho com menor
  número de passos.
- III. Se as casas já visitadas não forem marcadas, a busca termina sempre,
  porque a grade é finita.

Marque a alternativa **CORRETA**.

- (A) I, apenas.
- (B) I e II, apenas.
- (C) II e III, apenas.
- (D) I e III, apenas.
- (E) I, II e III.

<details><summary>Gabarito</summary>

**B.** I e II estão certas. A DFS para no primeiro caminho que dá certo, e a ordem das
direções decide qual é ele. A BFS anda por camadas, então a primeira vez que chega à
saída é pelo menor número de passos. III é falsa: sem a marca, duas casas vizinhas se
chamam uma à outra sem fim (ou a busca anda em círculos) e a pilha estoura. Veja 0129 e
0110.

</details>

**9.** Quantas chamadas a função faz para calcular `fib(6)`, contando a
primeira?

```c
int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
```

- (A) 6
- (B) 13
- (C) 15
- (D) 25
- (E) 64

<details><summary>Gabarito</summary>

**D.** Chame de `C(n)` o número de chamadas: C(0) = C(1) = 1 e C(n) = 1 + C(n - 1) + C(n
- 2). Daí C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15, **C(6) = 25**. Em geral, C(n) = 2 ·
fib(n + 1) - 1, que cresce como φⁿ (φ ≈ 1,618). Cresce assim porque a mesma sub-resposta
é recalculada muitas vezes. A programação dinâmica do módulo 21 resolve isso. Veja 0032.

</details>

## Para ler mais

- FEOFILOFF, P. *Algoritmos em linguagem C*. Rio de Janeiro: Elsevier, 2009. Capítulo sobre enumeração (subsequências, combinações e permutações) e os exercícios de backtracking.
- FEOFILOFF, P. *Projeto de algoritmos em C*: enumeração e backtracking. São Paulo: IME-USP. Disponível em: <https://www.ime.usp.br/~pf/algoritmos/>.
- TENENBAUM, A. M.; LANGSAM, Y.; AUGENSTEIN, M. J. *Estruturas de dados usando C*. São Paulo: Makron Books, 1995. Cap. 3: recursividade (oito rainhas e labirinto com backtracking).
- WIRTH, N. *Algoritmos e estruturas de dados*. Rio de Janeiro: LTC, 1989. Capítulo sobre algoritmos de tentativa e erro (as oito rainhas e o passeio do cavalo).
- ZIVIANI, N. *Projeto de algoritmos com implementações em Pascal e C*. 3. ed. São Paulo: Cengage Learning, 2010. Cap. 2: paradigmas de projeto (recursividade e tentativa e erro).
- DEITEL, P.; DEITEL, H. *C: como programar*. 6. ed. São Paulo: Pearson, 2011. Exercícios do passeio do cavalo, das oito rainhas e do labirinto; apêndice sobre sudoku.
- CASTILHO, M. A.; SILVA, F.; WEINGAERTNER, D. *Algoritmos e estruturas de dados 1*. Curitiba: UFPR, 2020. Capítulos sobre matrizes e o flood fill.
- ROVAI, K. R. *Algoritmos e estrutura de dados*. Londrina: Editora e Distribuidora Educacional, 2018. Pilhas: o labirinto e a memória de decisões.
- KNUTH, D. E. *The art of computer programming*. v. 4A: combinatorial algorithms, part 1. Boston: Addison-Wesley, 2011. Geração de tuplas (código de Gray), permutações e combinações.
- CORMEN, T. H. et al. *Algoritmos: teoria e prática*. 4. ed. Rio de Janeiro: GEN LTC, 2024. Cap. 20: busca em profundidade e busca em largura (a base do labirinto e do flood fill).
- KERNIGHAN, B. W.; RITCHIE, D. M. *C: a linguagem de programação padrão ANSI*. Rio de Janeiro: Campus, 1989. Seção 4.10: recursividade.
