<!-- Gerado por _gerador. Para mudar este arquivo, edite _gerador/modulos/23-grafos-avancados/ e rode: cd _gerador && npm run gerar -->

# Módulo 23 · Grafos: estrutura e caminhos

> [!IMPORTANT]
> **Mundo 7 · Grafos · Rota do jogo: etapa 22 de 29**
>
> **Missão:** ordenar topologicamente, achar árvore geradora mínima e caminhos mínimos.
>
> **Vem de:** [Módulo 16 · Grafos](16-grafos.md). **Segue para:** [Módulo 29 · Grafos: ciclos e cortes; problemas difíceis](29-grafos-e-np.md).
>
> **Checkpoints desta fase:**
> - [ ] Ler os assuntos 0150 a 0156 e refazer os exemplos
> - [ ] Resolver os 4 exercícios de cada assunto, escrevendo o código sozinho
> - [ ] Fechar a lista prática (P2301 a P2330)
> - [ ] Enfrentar os desafios do módulo
> - [ ] Chefão: resolver as questões de prova do módulo sem consultar

Este módulo continua o estudo de grafos depois de BFS, DFS e Dijkstra (módulo
16). Ele trata de componentes, ciclos, ordem das tarefas, árvore geradora
mínima, pesos negativos e caminhos entre todos os pares. Você também vai usar
fila, heap, union-find (0148) e PD (módulo 21).

## O que você vai aprender

- **componentes conexos** e **ciclos**, com a DFS de três cores nos grafos
  dirigidos
- **ordenação topológica**: com o **Kahn** (fila) e com a pós-ordem invertida
  da DFS
- **árvore geradora mínima**: **Kruskal** (ordenação + union-find) e **Prim**
  (heap), e a diferença entre Prim e Dijkstra, que está em uma linha do código
- **pesos negativos** e **ciclo negativo**, com o **Bellman-Ford**
- caminhos entre **todos os pares**, com o **Floyd-Warshall**, e como montar as
  rotas
- como escolher o algoritmo pela pergunta, num programa que planeja semestres e
  rotas

## Antes de começar

Revise o módulo 16 (matriz de adjacência, BFS 0110, DFS 0111 e Dijkstra 0112),
fila (0085), heap (0102), `qsort` (0096), union-find (0148), recursão (0032),
permutações (0126) e PD (módulo 21). Grau, circuitos, grafos eulerianos e
hamiltonianos, pontes e articulações estão nos assuntos 0182 a 0184.

Cada assunto traz o algoritmo inteiro num arquivo, sem TAD. Nos desenhos, a
origem é roxa e as arestas verdes são as escolhidas. Na DFS de três cores, o
amarelo representa o cinza (na pilha) e o verde representa o preto
(terminado).

Três convenções valem para o módulo:

- Os vértices são números de 0 a V-1, e os nomes ficam num vetor de strings à
  parte. Os vizinhos são examinados em **ordem crescente de índice**. Isso
  decide os empates. Se você mudar a numeração, a saída pode mudar e continuar
  certa.
- Na matriz de pesos, **0 quer dizer "sem aresta"**, a não ser que o texto
  avise (o A311 mostra o problema disso).
- Ao somar distâncias, o INFINITO é `1000000000`. Somado a outro INFINITO, ele
  ainda cabe num `int`. Quando o código usa `INT_MAX`, ele testa antes de
  somar.

| # | Assunto |
| --- | --- |
| [0150](#0150--componentes-e-ciclos) | Componentes e ciclos |
| [0151](#0151--ordenação-topológica) | Ordenação topológica |
| [0152](#0152--kruskal-árvore-geradora-mínima) | Kruskal: árvore geradora mínima |
| [0153](#0153--prim-a-árvore-que-cresce) | Prim: a árvore que cresce |
| [0154](#0154--bellman-ford-pesos-negativos) | Bellman-Ford: pesos negativos |
| [0155](#0155--floyd-warshall-todos-os-pares) | Floyd-Warshall: todos os pares |
| [0156](#0156--juntando-tudo-o-assistente-do-calouro) | Juntando tudo: o assistente do calouro |

---

> [!NOTE]
> Cada assunto tem estas partes: **Conceito** (a explicação), **Exemplo** (um programa que compila sozinho: rode e compare com a saída no fim do código), **Confira** (perguntas para aplicar a ideia num caso novo, com a resposta escondida) e **Exercícios** (cada um é um arquivo em `material/` com o esqueleto e o espaço para a resposta; resoluções em `_respostas/23-grafos-avancados/`).

## 0150 · Componentes e ciclos

### Conceito

Na planilha da reforma, a célula Total soma Obra e Frete. A Obra soma Tinta e
Piso, e o Piso inclui o Frete. Em outra aba, os Juros usam o Saldo, o Saldo
usa a Parcela, e alguém fez a Parcela usar os Juros. A planilha reclama:
**referência circular**. Para chegar a essa mensagem, ela precisou responder
duas perguntas sobre as fórmulas. As duas se resolvem com a busca em
profundidade (DFS) do assunto 0111.

Primeiro, veja a planilha como um **grafo dirigido**. Cada célula é um
vértice, e a seta `a -> b` diz "a fórmula de `a` usa o valor de `b`". A
primeira pergunta é quais pedaços da planilha são independentes, sem nenhuma
ligação entre si. A segunda é se existe uma sequência de fórmulas que volta ao
ponto de partida.

Os pedaços independentes são os **componentes conexos**. Um componente conexo
é um grupo em que todo vértice se liga a todo outro por algum caminho, sem
olhar a direção das setas (ZIVIANI, 2010, cap. 7). Na planilha, Total, Obra,
Tinta, Piso e Frete formam um componente. Juros, Saldo e Parcela formam
outro. Mudar uma célula de um grupo nunca afeta o outro.

Para achar os componentes, use este fato: uma DFS que parte de um vértice
marca tudo o que ele alcança, e isso é exatamente o componente dele. Então
você só precisa de um **laço externo** que passa pelos vértices em ordem.
Cada vez que o laço encontra um vértice ainda sem grupo, ele começa uma DFS
nova, com um número de grupo novo. Com lista de adjacência, o custo é
O(V + E), em que V é o número de vértices e E o de arestas, porque cada
vértice e cada aresta são tratados uma vez só (CORMEN et al., 2024, cap. 20).

A segunda pergunta é sobre **ciclos**. Num grafo dirigido, um ciclo é um
caminho que, seguindo as setas, volta ao vértice de onde saiu. A primeira
ideia é marcar os vértices visitados e avisar que há ciclo quando a DFS chega
a um vértice já visitado. Essa ideia erra. O Total chega ao Frete direto e
também por Obra e Piso. Na segunda vez, o Frete já foi visitado. Mas isso são
dois caminhos que se encontram, não um ciclo.

Existe ciclo quando a DFS volta a um vértice cuja chamada **ainda não
terminou**, quer dizer, que ainda está na pilha da recursão. Para saber
isso, a DFS usa **três cores**. **Branco** é o vértice que ela nunca viu.
**Cinza** é o vértice cuja chamada começou e não terminou: ele está na pilha,
e a DFS está explorando o que vem abaixo dele. **Preto** é o vértice
terminado, com tudo abaixo dele já explorado (CORMEN et al., 2024, cap. 20).

Com as cores, a regra fica exata. Uma seta para um vértice **cinza** fecha um
ciclo: você saiu dele, andou pelas setas e voltou antes de ele terminar. Uma
seta para um **preto** leva a algo já resolvido, sem ciclo. Para mostrar o
ciclo, a DFS guarda em `pai[]` de onde veio cada vértice e sobe por esse vetor
até o cinza. O Cormen chama a seta para um cinza de **aresta de retorno**
(*back edge*). Ele prova que um grafo dirigido é acíclico, quer dizer, não tem
ciclo, se e só se a DFS não encontra nenhuma aresta de retorno (CORMEN et al.,
2024, cap. 20).

Cada jeito de ser conexo tem um nome. Um grupo é **fracamente conexo** quando
está ligado se você ignora a direção das setas. Num **componente fortemente
conexo**, cada vértice alcança cada outro **seguindo** as setas. Juros, Saldo
e Parcela formam um, porque o ciclo leva de qualquer um a qualquer outro. Para
achar os componentes fortemente conexos, você roda duas DFS, a segunda no
grafo com as setas invertidas. O custo também é O(V + E) (SEDGEWICK; WAYNE,
2011). Pontes e vértices de articulação ficam para o assunto 0184.

> [!WARNING]
> Só com `visitado[]`, o ciclo dá **alarme falso**: dois caminhos que se
> encontram não são ciclo. Pergunte "ainda está na pilha?", não "já vi?". No
> grafo **não dirigido**, o pai sempre parece ciclo: ignore-o.

Aula visual, com mapa, desenhos e perguntas: [0150-aula.html](material/0150-aula.html).

### Exemplo

Uma planilha de reforma vira um grafo. A seta `a -> b` diz "a fórmula de `a`
usa `b`". Os números mostram a ordem em que a DFS descobre as células. As
células da obra terminam pretas (em verde no desenho). As do financiamento
ficam cinza (em amarelo). A seta de Parcela para Juros aponta para um cinza:

<p align="center"><img src="material/0150-ideia.svg" alt="Diagrama da ideia: Componentes e ciclos" width="858"></p>

A função dos grupos ignora a direção das setas. A do ciclo segue a direção e
usa as cores:

```c
#include <stdbool.h>
#include <stdio.h>

#define V 8
enum { BRANCO, CINZA, PRETO }; // nunca visto, na pilha, terminado

const char *nomes[V] = {"Total", "Obra", "Tinta", "Piso", "Frete", "Juros", "Parcela", "Saldo"};
int usa[V][V]; // usa[a][b] = 1: a fórmula de a usa o valor de b
int grupo[V];  // número do componente de cada célula (0 = sem grupo ainda)
int cor[V], pai[V];

// componentes: a direção não importa, só se as células estão ligadas
void marca_grupo(int u, int g) {
    grupo[u] = g;
    for (int v = 0; v < V; v++)
        if ((usa[u][v] || usa[v][u]) && grupo[v] == 0) marca_grupo(v, g);
}

// ciclo: DFS com três cores; devolve true se achar uma aresta para um CINZA
bool acha_ciclo(int u) {
    cor[u] = CINZA;
    for (int v = 0; v < V; v++) {
        if (!usa[u][v]) continue;
        if (cor[v] == CINZA) { // v ainda está na pilha: voltamos a ele
            int volta[V], n = 0; // sobe pelos pais de u até v
            for (int w = u; w != v; w = pai[w]) volta[n++] = w;
            printf("Referência circular: %s", nomes[v]);
            for (int i = n - 1; i >= 0; i--) printf(" -> %s", nomes[volta[i]]);
            printf(" -> %s\n", nomes[v]);
            return true;
        }
        if (cor[v] == BRANCO) {
            pai[v] = u;
            if (acha_ciclo(v)) return true;
        }
    }
    cor[u] = PRETO; // tudo abaixo de u já foi explorado
    return false;
}

int main(void) {
    int formulas[][2] = {{0, 1}, {0, 4}, {1, 2}, {1, 3}, {3, 4},  // orçamento da obra
                         {5, 7}, {7, 6}, {6, 5}};                 // financiamento
    for (int k = 0; k < 8; k++) usa[formulas[k][0]][formulas[k][1]] = 1;

    int grupos = 0;
    for (int u = 0; u < V; u++)
        if (grupo[u] == 0) marca_grupo(u, ++grupos); // cada recomeço é um grupo novo
    printf("Grupos independentes: %d\n", grupos);
    for (int g = 1; g <= grupos; g++) {
        printf("  grupo %d:", g);
        for (int v = 0; v < V; v++)
            if (grupo[v] == g) printf(" %s", nomes[v]);
        printf("\n");
    }

    bool ciclo = false;
    for (int u = 0; u < V && !ciclo; u++) {
        pai[u] = -1;
        if (cor[u] == BRANCO) ciclo = acha_ciclo(u);
    }
    if (!ciclo) printf("Nenhuma referência circular\n");
    return 0;
}
// Saída:
// Grupos independentes: 2
//   grupo 1: Total Obra Tinta Piso Frete
//   grupo 2: Juros Parcela Saldo
// Referência circular: Juros -> Saldo -> Parcela -> Juros
```

No fluxograma, cada vizinho de `u` cai em um de três casos. Se é cinza, há
ciclo. Se é branco, a DFS desce nele. Se é preto, ela ignora. Quando acabam os
vizinhos, `u` fica preto:

<p align="center"><img src="material/0150-fluxograma.svg" alt="Fluxograma: Componentes e ciclos" width="817"></p>

#### Passo a passo

Quando o Total olha o Frete, ele já está preto. Por isso não há alarme.

| Evento | Cinza (na pilha) | Preto |
| --- | --- | --- |
| entra em Total, Obra, Tinta | Total, Obra, Tinta | |
| Tinta não usa ninguém | Total, Obra | Tinta |
| entra em Piso, Frete | Total, Obra, Piso, Frete | Tinta |
| Frete, Piso e Obra terminam | Total | Tinta, Frete, Piso, Obra |
| Total olha Frete: **preto**, segue | Total | (igual) |
| Total termina | | os 5 da obra |
| entra em Juros, Saldo, Parcela | Juros, Saldo, Parcela | os 5 da obra |
| Parcela olha Juros: **cinza**, ciclo | | |

O A299 faz o mesmo num grafo não dirigido. O A300 conta os grupos com o
union-find (assunto 0148).

Mais exemplos para rodar:

- [`A299.c`](material/A299.c): O laço de cabos na rede do escritório
- [`A300.c`](material/A300.c): Grupos de corrida que se juntam

### Confira

1. O grafo dirigido tem as setas `a -> b`, `b -> c` e `a -> c`. A DFS a partir de `a` acusa ciclo?

<details><summary>Resposta</summary>

Não. Quando `a` olha `c` pela segunda vez, `c` já está preto, e uma seta para um preto leva a algo resolvido. Dois caminhos que se encontram não são ciclo.

</details>

2. As setas são `1 -> 2`, `2 -> 3` e `3 -> 1`. Em que momento a DFS a partir do 1 acusa o ciclo?

<details><summary>Resposta</summary>

Quando o 3 olha a seta para o 1. Nesse momento o 1 está cinza, ainda na pilha, e uma seta para um cinza é uma aresta de retorno.

</details>

3. Um grafo não dirigido tem 6 vértices (0 a 5) e as arestas 0-1, 1-2 e 3-4. Quantos componentes conexos ele tem?

<details><summary>Resposta</summary>

Tem 3: `{0, 1, 2}`, `{3, 4}` e `{5}`. O laço externo começa uma DFS nova em 0, em 3 e em 5.

</details>

### Exercícios

**Exercício E895** · ★☆☆

Um arquipélago tem sete ilhas: Norte, Sul, Leste, Oeste, Coral, Farol e
Gaivota (índices 0 a 6). As pontes, todas de mão dupla, são:

```text
Norte-Farol, Farol-Coral, Sul-Leste, Oeste-Sul
```

Escreva o programa do zero: monte a matriz de adjacência, descubra os
grupos de ilhas ligadas por ponte (os componentes) com uma DFS e um laço
externo, mostre cada grupo e quantas pontes novas, no mínimo, ligariam o
arquipélago inteiro.

```text
Saída esperada:
Grupos de ilhas: 3
  grupo 1: Norte Coral Farol
  grupo 2: Sul Leste Oeste
  grupo 3: Gaivota
Pontes novas para ligar tudo: 2
```

**Exercício E897** · ★★☆

A prefeitura mapeou as ciclovias entre nove bairros (índices 0 a 8):
Centro, Prainha, Jardim, Lagoa, Industrial, Vila Nova, Alto, Porto e
Mangue. As ciclovias, de mão dupla, são:

```text
Centro-Prainha, Prainha-Jardim, Jardim-Centro, Lagoa-Alto,
Centro-Porto, Alto-Vila Nova
```

Escreva o programa do zero. Ele mostra o maior grupo de bairros ligados
por ciclovia (quantos e quais), os bairros sem nenhuma ciclovia e quantas
ciclovias novas, no mínimo, ligariam a cidade toda.

```text
Saída esperada:
Maior grupo: 4 bairros (Centro, Prainha, Jardim, Porto)
Sem ciclovia: Industrial Mangue
Ciclovias novas para ligar tudo: 3
```

**Exercício E898** · ★★☆

Um parque nacional tem três parques menores, e o mapa de trilhas (mão dupla)
liga 11 pontos, numerados de 0 a 10: Portaria, Mirante, Cachoeira, Lago,
Bosque, Pico, Gruta, Rio, Ponte, Ninho e Toca. As trilhas são:

```text
0-1 1-2 2-0 | 3-4 4-5 4-6 | 7-8 8-9 9-7 7-10
```

Escreva o programa do zero: separe os pontos em grupos (os parques) com uma
DFS e mostre, para cada parque, seus pontos em ordem de índice, quantos
pontos e quantas trilhas ele tem e se existe um circuito (dá para sair de um
ponto e voltar a ele sem repetir trilha), sem escrever outra DFS.

```text
Saída esperada:
Parque 1: Portaria Mirante Cachoeira | 3 pontos, 3 trilhas, tem circuito
Parque 2: Lago Bosque Pico Gruta | 4 pontos, 3 trilhas, sem circuito
Parque 3: Rio Ponte Ninho Toca | 4 pontos, 4 trilhas, tem circuito
```

**Exercício E900** · ★★★

O restaurante tem dois turnos, A e B, e oito funcionários: Ana, Bia, Caio,
Duda, Enzo, Flor, Gui e Hana (índices 0 a 7). Alguns pares não podem
trabalhar juntos (conflito, de mão dupla): 0-1, 1-2, 2-3, 3-0, 4-5, 6-7 e
5-6.

Escreva divide(): ela põe cada pessoa num turno, com todo par em conflito
em turnos diferentes, e mostra os dois turnos; se for impossível, mostra o
primeiro par que cairia junto. Use uma DFS que pinta: quem começa uma DFS
nova vai para o turno A e cada vizinho recebe o turno oposto (vizinhos em
ordem de índice). Chame divide() e de novo após acrescentar Ana-Caio.

```text
Saída esperada:
Turno A: Ana Caio Enzo Gui
Turno B: Bia Duda Flor Hana
Impossível: Caio e Ana cairiam no mesmo turno
```

---

## 0151 · Ordenação topológica

### Conceito

O mestre de obras tem oito serviços para encaixar no cronograma. Não dá para
levantar parede sem fundação, nem pintar com o reboco molhado, nem pôr o piso
antes da hidráulica. Ele precisa de uma lista em que **todo serviço apareça
depois dos que ele espera**. O mesmo problema aparece na ordem das disciplinas
de um curso com pré-requisitos. Aparece também na ordem em que um compilador
processa arquivos que dependem uns dos outros.

Cada regra "a vem antes de b" vira uma seta `a -> b` num grafo dirigido. A
lista que o mestre de obras quer é uma **ordenação topológica**: uma ordem dos
vértices em que toda seta aponta para a frente, de um vértice para outro que
aparece depois dele (CORMEN et al., 2024, cap. 20). Ela só existe se o grafo
não tem ciclo. Se a Parede espera o Reboco e o Reboco espera a Parede, nenhum
dos dois pode vir primeiro. Um grafo dirigido sem ciclos se chama **DAG**
(*directed acyclic graph*).

O jeito mais natural de montar a lista é o que o mestre de obras faria no
papel: começar pelo que não espera ninguém. Para isso, conte, para cada
serviço, quantas setas chegam nele. Esse número é o **grau de entrada**, e diz
quantos serviços ele ainda espera. A Fundação tem grau de entrada 0. A
Pintura, que espera Piso e Reboco, tem 2.

O **algoritmo de Kahn** usa uma fila (assunto 0085) e segue estes passos
(KAHN, 1962):

1. Ponha na fila todos os serviços com grau de entrada 0. São os que podem
   começar já.
2. Tire um serviço da fila e escreva na lista.
3. Esse serviço está feito. Então cada serviço que esperava por ele passa a
   esperar **um a menos**: diminua o grau dele (`grau[v]--`).
4. Quem chegar a grau 0 ficou livre e entra na fila.
5. Repita os passos 2 a 4. Quando a fila esvaziar, a lista está pronta.

O Kahn também detecta ciclo, sem código a mais. Num ciclo, cada vértice espera
outro do mesmo ciclo. Então nenhum deles chega a grau 0, e nenhum entra na
fila. Se a lista terminar com menos de V vértices, os que sobraram estão num
ciclo ou dependem de algum. Cada vértice entra na fila uma vez, e cada seta
diminui um grau uma vez. Por isso o custo é O(V + E) com lista de adjacência.
Com matriz, o custo é O(V²), porque achar os vizinhos de um vértice custa uma
linha inteira (SZWARCFITER; MARKENZON, 2010).

A ordenação topológica **não é única**. Depois das Paredes, Elétrica,
Hidráulica e Telhado ficam livres juntos, e qualquer ordem entre os três
respeita as regras. O que decide é a ordem em que eles entram na fila. No
programa, essa ordem segue o índice dos vértices.

Dá para fazer a mesma coisa com a DFS do assunto 0111. Quando `dfs(u)`
termina, tudo o que `u` alcança já terminou antes. E o que `u` alcança é tudo
o que depende de `u`. A ordem em que os vértices terminam se chama
**pós-ordem**. Lida de trás para a frente, ela põe cada vértice antes de tudo
o que depende dele. Então você empilha `u` no fim de `dfs(u)` e, no final,
desempilha tudo. Essa é a versão do Cormen, que ordena pelo tempo de término
decrescente. O exemplo A301 mostra essa versão em C (CORMEN et al., 2024, cap.
20).

> [!WARNING]
> O grau que importa é o de **entrada**: `grau[b] += antes[a][b]`, somando pela
> coluna. Pela linha dá o de saída e acusa ciclo que não existe. Sem
> `feitas < V`, um ciclo gera uma lista incompleta que parece certa.

Aula visual, com mapa, desenhos e perguntas: [0151-aula.html](material/0151-aula.html).

### Exemplo

Uma obra tem oito serviços. Não dá para levantar parede sem fundação nem
pintar com o reboco molhado. O número em cada serviço é a posição dele na
lista:

<p align="center"><img src="material/0151-ideia.svg" alt="Diagrama da ideia: Ordenação topológica" width="864"></p>

A fila é um vetor. Cada vértice entra uma vez, então V posições bastam.

```c
#include <stdio.h>

#define V 8

int main(void) {
    const char *tarefas[V] = {"Elétrica", "Fundação", "Hidráulica", "Paredes",
                              "Piso", "Pintura", "Reboco", "Telhado"};
    int antes[V][V] = {0}; // antes[a][b] = 1: a precisa terminar antes de b
    int regras[][2] = {{1, 3}, {3, 7}, {3, 0}, {3, 2}, {7, 6},
                       {0, 6}, {2, 6}, {2, 4}, {6, 5}, {4, 5}};
    for (int k = 0; k < 10; k++) antes[regras[k][0]][regras[k][1]] = 1;

    int grau[V] = {0}; // quantas tarefas cada uma ainda espera
    for (int a = 0; a < V; a++)
        for (int b = 0; b < V; b++) grau[b] += antes[a][b];

    int fila[V], inicio = 0, fim = 0;
    for (int v = 0; v < V; v++)
        if (grau[v] == 0) fila[fim++] = v; // quem não espera ninguém começa

    int feitas = 0;
    while (inicio < fim) {
        int u = fila[inicio++];
        printf("%d. %s\n", ++feitas, tarefas[u]);
        for (int v = 0; v < V; v++) {
            if (!antes[u][v]) continue;
            grau[v]--;                          // u terminou: v espera uma a menos
            if (grau[v] == 0) fila[fim++] = v;  // v ficou livre
        }
    }
    if (feitas < V) printf("Ciclo: %d tarefas nunca ficaram livres\n", V - feitas);
    return 0;
}
// Saída:
// 1. Fundação
// 2. Paredes
// 3. Elétrica
// 4. Hidráulica
// 5. Telhado
// 6. Piso
// 7. Reboco
// 8. Pintura
```

O laço do fluxograma só pergunta "a fila tem alguém?". O teste de ciclo vem no
fim: ele compara quantos serviços saíram da fila com V.

<p align="center"><img src="material/0151-fluxograma.svg" alt="Fluxograma: Ordenação topológica" width="647"></p>

#### Passo a passo

| Sai | Graus que caem | Entram na fila | Fila depois |
| --- | --- | --- | --- |
| (início) | | Fundação | Fundação |
| Fundação | Paredes 1 → 0 | Paredes | Paredes |
| Paredes | Elétrica, Hidráulica e Telhado 1 → 0 | os três | Elétrica, Hidráulica, Telhado |
| Elétrica | Reboco 3 → 2 | | Hidráulica, Telhado |
| Hidráulica | Piso 1 → 0, Reboco 2 → 1 | Piso | Telhado, Piso |
| Telhado | Reboco 1 → 0 | Reboco | Piso, Reboco |
| Piso | Pintura 2 → 1 | | Reboco |
| Reboco | Pintura 1 → 0 | Pintura | Pintura |
| Pintura | | | (vazia) |

O A302 usa o Kahn para contar o mínimo de semestres de um curso.

Mais exemplos para rodar:

- [`A301.c`](material/A301.c): Ordem de compilação pela DFS
- [`A302.c`](material/A302.c): Quantos semestres até o TCC

### Confira

1. As regras são `a -> b`, `a -> c`, `b -> d` e `c -> d`. Qual ordem o Kahn produz, se quem tem grau 0 entra na fila pelo índice?

<details><summary>Resposta</summary>

Produz `a, b, c, d`. Só o `a` tem grau 0. Quando ele sai, `b` e `c` ficam livres, e o `d` só fica livre depois dos dois. A ordem `a, c, b, d` também seria correta.

</details>

2. As regras são `x -> y`, `y -> z` e `z -> y`. O que o Kahn faz, e como ele avisa o problema?

<details><summary>Resposta</summary>

Ele escreve só o `x`. O `y` espera o `z` e o `z` espera o `y`, então nenhum chega a grau 0. A lista fica com 1 vértice, menos que V = 3, e isso indica ciclo.

</details>

3. Com as regras `a -> b` e `a -> c`, a DFS termina os vértices na ordem `b`, `c`, `a`. Qual é a ordenação topológica?

<details><summary>Resposta</summary>

É `a, c, b`. Basta ler a ordem de término de trás para a frente, e o `a` vem antes de tudo o que depende dele.

</details>

### Exercícios

**Exercício E901** · ★☆☆

A receita de bolo tem oito passos (índices 0 a 7): bater os ovos,
desenformar, despejar na forma, misturar os secos, juntar tudo,
preaquecer o forno, untar a forma e assar. As regras "a antes de b" são:

```text
bater os ovos -> juntar tudo       misturar os secos -> juntar tudo
juntar tudo -> despejar na forma   untar a forma -> despejar na forma
despejar na forma -> assar         preaquecer o forno -> assar
assar -> desenformar
```

Escreva do zero o algoritmo de Kahn (matriz, grau de entrada, fila) e
mostre os passos numerados. Examine os vizinhos em ordem de índice.

```text
Saída esperada:
1. bater os ovos
2. misturar os secos
3. preaquecer o forno
4. untar a forma
5. juntar tudo
6. despejar na forma
7. assar
8. desenformar
```

**Exercício E903** · ★★☆

A equipe de suporte tem sete chamados, #101 a #107 (índices 0 a 6), e alguns
só podem ser resolvidos depois de outros:

```text
#105 -> #101   #105 -> #102   #106 -> #102   #102 -> #103
#107 -> #104   #101 -> #104
```

O Kahn com fila atende na ordem em que os chamados ficam livres. A chefe quer
outra regra: entre os livres, sempre o de MENOR número. Escreva kahn_fila()
(o Kahn com fila) e kahn_menor() (a cada passo, procura o menor índice ainda
não feito com grau de entrada 0). Mostre as duas ordens.

```text
Saída esperada:
Fila:   #105 #106 #107 #101 #102 #104 #103
Menor:  #105 #101 #106 #102 #103 #107 #104
```

**Exercício E904** · ★★☆

Uma obra tem oito serviços (índices 0 a 7, com a duração em dias): Elétrica
5, Fundação 10, Hidráulica 6, Paredes 15, Piso 4, Pintura 6, Reboco 8 e
Telhado 7. As regras "a antes de b" são:

```text
Fundação -> Paredes    Paredes -> Telhado     Paredes -> Elétrica
Paredes -> Hidráulica  Telhado -> Reboco      Elétrica -> Reboco
Hidráulica -> Reboco   Hidráulica -> Piso     Reboco -> Pintura
Piso -> Pintura
```

Com equipes em paralelo, um serviço começa no dia em que o ÚLTIMO dos que ele
espera termina. Escreva o Kahn com fila (vizinhos em ordem de índice) e
mostre, na ordem em que os serviços saem da fila, o dia de início e o de fim
de cada um, o prazo total e o caminho crítico (a corrente de serviços que, se
atrasar um dia, atrasa a obra).

```text
Saída esperada:
Fundação: dia 0 ao 10
Paredes: dia 10 ao 25
Elétrica: dia 25 ao 30
Hidráulica: dia 25 ao 31
Telhado: dia 25 ao 32
Piso: dia 31 ao 35
Reboco: dia 32 ao 40
Pintura: dia 40 ao 46
Obra pronta em 46 dias
Caminho crítico: Fundação -> Paredes -> Telhado -> Reboco -> Pintura
```

**Exercício E906** · ★★★

Quantas ordens diferentes existem para a rotina da manhã? As tarefas são
café, banho, vestir, escovar e sair (índices 0 a 4), com as regras:

```text
banho -> vestir   café -> escovar   vestir -> sair   escovar -> sair
```

Escreva conta(): ela gera TODAS as ordenações topológicas com backtracking
(assunto 0127), mostra cada uma quando mostrar é true e devolve quantas são.
Depois acrescente uma sexta tarefa, ler as mensagens (antes de sair), e peça
só o total.

```text
Saída esperada:
café, banho, vestir, escovar, sair
café, banho, escovar, vestir, sair
café, escovar, banho, vestir, sair
banho, café, vestir, escovar, sair
banho, café, escovar, vestir, sair
banho, vestir, café, escovar, sair
Total com 5 tarefas: 6
Total com 6 tarefas: 30
```

---

## 0152 · Kruskal: árvore geradora mínima

### Conceito

A prefeitura quer asfaltar estradas entre seis vilas: Sede, Ponte, Brejo,
Serra, Lagoa e Vale. A engenharia orçou nove trechos possíveis, de R$ 2 mil a
R$ 9 mil cada. Depois da obra, deve dar para ir de qualquer vila a qualquer
outra pelo asfalto, e a prefeitura quer gastar o mínimo. O que ela pede não é
o caminho mais curto entre duas vilas. É um conjunto de estradas que **ligue
todo mundo** com a **menor soma**.

Esse conjunto nunca tem ciclo. Imagine três estradas formando um triângulo.
Você pode tirar a mais cara, e as vilas continuam ligadas pelas outras duas,
com um gasto menor. Um grafo conexo e sem ciclo se chama **árvore**. Uma
árvore com V vértices tem sempre **V - 1 arestas**: com menos, alguma vila
fica de fora, e com mais, fecha um ciclo. Então as seis vilas ficam ligadas
com exatamente cinco estradas.

O problema tem nome. Uma **árvore geradora** de um grafo é uma árvore que usa
arestas do grafo e toca todos os vértices dele. A **árvore geradora mínima**
(MST, de *minimum spanning tree*) é a árvore geradora de menor soma de pesos.
Ela é definida num grafo **não dirigido** e ponderado, quer dizer, em que cada
aresta tem um peso (CORMEN et al., 2024, cap. 21). Redes elétricas, de água e
de cabos são planejadas assim.

O **algoritmo de Kruskal** é um guloso (assunto 0133) com uma regra só
(KRUSKAL, 1956):

1. Ordene as arestas da mais barata para a mais cara.
2. Passe pela lista. **Aceite** cada aresta que **não feche ciclo** com as já
   aceitas, e recuse as que fecham.
3. Pare quando tiver V - 1 arestas.

Nas vilas, a Serra-Lagoa (2) entra, a Ponte-Brejo (3) entra, e assim por
diante. Quando chega a vez da Sede-Ponte (6), Sede e Ponte já estão ligadas
pelo Brejo. Por isso ela é recusada.

A parte difícil é saber se uma aresta fecha ciclo. Ela fecha quando as duas
pontas já estão ligadas por arestas aceitas, quer dizer, já estão no mesmo
grupo. Grupos que se juntam e nunca se separam são o caso exato do
**union-find** (assunto 0148). Cada grupo de vilas já ligadas é um conjunto.
Para a aresta `a-b`, compare `acha(a)` com `acha(b)`. Se dão o mesmo
representante, a aresta fecharia um ciclo. Se não, ela entra, e `une` junta os
dois grupos (SEDGEWICK; WAYNE, 2011).

A parte mais cara do algoritmo é ordenar as arestas, O(E log E). Um grafo
simples tem E < V², então log E < 2 log V. Por isso o custo também se escreve
O(E log V). As operações do union-find, com as duas técnicas do assunto 0148,
custam quase O(1) cada (CORMEN et al., 2024, cap. 21).

O guloso acerta por causa da propriedade a seguir. Divida os vértices em dois
grupos quaisquer. Essa divisão se chama **corte**. Toda árvore que liga tudo
precisa de pelo menos uma aresta que cruza de um grupo ao outro. A aresta mais
barata que cruza o corte se chama **leve**. A **propriedade do corte** garante
que ela é **segura**: sempre existe uma MST que a contém, então aceitá-la
nunca leva a um resultado pior (CORMEN et al., 2024, cap. 21). Quando o
Kruskal aceita uma aresta, ela é a mais barata que liga o grupo de uma ponta
ao resto, porque todas as mais baratas já foram vistas antes.

Com pesos repetidos, pode haver mais de uma MST. Nas vilas, a Lagoa-Vale
também custa 7. Se ela viesse antes da Serra-Vale na lista ordenada, entraria
no lugar dela. A árvore muda, mas o custo mínimo, R$ 21 mil, é o mesmo.

> [!WARNING]
> Testar `pai[a] != pai[b]` no lugar de `acha(a) != acha(b)` é o erro clássico:
> `pai` não é o representante. E no `qsort`, `x->custo - y->custo` estoura perto
> de `INT_MAX`; use `(x->custo > y->custo) - (x->custo < y->custo)`.

Aula visual, com mapa, desenhos e perguntas: [0152-aula.html](material/0152-aula.html).

### Exemplo

A prefeitura quer asfaltar estradas entre seis vilas com o menor custo, e tem
nove trechos orçados. No desenho, a aresta verde entrou e a vermelha fecharia
ciclo. As cinza nem foram olhadas, porque as 5 arestas já estavam escolhidas:

<p align="center"><img src="material/0152-ideia.svg" alt="Diagrama da ideia: Kruskal: árvore geradora mínima" width="858"></p>

O programa ordena a lista de arestas com o `qsort` (assunto 0096). O
union-find usa compressão de caminho e união por tamanho:

```c
#include <stdio.h>
#include <stdlib.h>

#define V 6
#define E 9

typedef struct {
    int a, b, custo; // estrada entre a e b, em R$ mil
} Aresta;

const char *vilas[V] = {"Sede", "Ponte", "Brejo", "Serra", "Lagoa", "Vale"};
int pai[V], tamanho[V];

int acha(int x) { // representante do grupo de x, com compressão de caminho
    if (pai[x] != x) pai[x] = acha(pai[x]);
    return pai[x];
}

void une(int ra, int rb) { // junta dois grupos: o menor pendura no maior
    if (tamanho[ra] < tamanho[rb]) {
        int t = ra;
        ra = rb;
        rb = t;
    }
    pai[rb] = ra;
    tamanho[ra] += tamanho[rb];
}

int compara(const void *p, const void *q) {
    const Aresta *x = p, *y = q;
    if (x->custo != y->custo) return x->custo - y->custo;
    return x->a - y->a; // empate: decide pelo primeiro vértice
}

int main(void) {
    Aresta estradas[E] = {{0, 2, 4}, {1, 2, 3}, {0, 1, 6}, {2, 3, 8}, {1, 3, 5},
                          {1, 4, 9}, {3, 4, 2}, {3, 5, 7}, {4, 5, 7}};
    qsort(estradas, E, sizeof(Aresta), compara); // 1) da mais barata à mais cara

    for (int v = 0; v < V; v++) { // 2) cada vila começa sozinha
        pai[v] = v;
        tamanho[v] = 1;
    }

    int total = 0, aceitas = 0;
    for (int k = 0; k < E && aceitas < V - 1; k++) { // 3) uma árvore tem V - 1 arestas
        Aresta e = estradas[k];
        int ra = acha(e.a), rb = acha(e.b);
        printf("%s-%s (%d): ", vilas[e.a], vilas[e.b], e.custo);
        if (ra == rb) {
            printf("fecha ciclo\n"); // as duas pontas já estão ligadas
            continue;
        }
        une(ra, rb);
        total += e.custo;
        aceitas++;
        printf("aceita\n");
    }
    printf("Total: R$ %d mil em %d estradas\n", total, aceitas);
    return 0;
}
// Saída:
// Serra-Lagoa (2): aceita
// Ponte-Brejo (3): aceita
// Sede-Brejo (4): aceita
// Ponte-Serra (5): aceita
// Sede-Ponte (6): fecha ciclo
// Serra-Vale (7): aceita
// Total: R$ 21 mil em 5 estradas
```

O laço do fluxograma termina quando a lista acaba ou quando há V - 1 arestas
aceitas. O union-find decide cada aresta:

<p align="center"><img src="material/0152-fluxograma.svg" alt="Fluxograma: Kruskal: árvore geradora mínima" width="568"></p>

#### Passo a passo

A Sede-Ponte chega quando as duas já estão no mesmo grupo, ligadas pelo
Brejo:

| Aresta | `acha` das pontas | Decisão | Grupos depois |
| --- | --- | --- | --- |
| (início) | | | {Sede} {Ponte} {Brejo} {Serra} {Lagoa} {Vale} |
| Serra-Lagoa 2 | diferentes | aceita | {Serra, Lagoa}, os outros sozinhos |
| Ponte-Brejo 3 | diferentes | aceita | {Ponte, Brejo} {Serra, Lagoa} {Sede} {Vale} |
| Sede-Brejo 4 | diferentes | aceita | {Sede, Ponte, Brejo} {Serra, Lagoa} {Vale} |
| Ponte-Serra 5 | diferentes | aceita | {Sede, Ponte, Brejo, Serra, Lagoa} {Vale} |
| Sede-Ponte 6 | **iguais** | ciclo | (igual) |
| Serra-Vale 7 | diferentes | aceita | todas juntas: 5 arestas, para |

A Lagoa-Vale também custa 7. Se viesse antes, entraria no lugar da Serra-Vale,
com o **mesmo total**.

Mais exemplos para rodar:

- [`A303.c`](material/A303.c): Kruskal parado no meio: três regiões de entrega
- [`A304.c`](material/A304.c): A árvore de MAIOR soma: o melhor sinal do Wi-Fi mesh

### Confira

1. As arestas são A-B (1), B-C (2), A-C (3), C-D (4) e B-D (5). Quais o Kruskal aceita, e qual é o custo total?

<details><summary>Resposta</summary>

Aceita A-B, B-C e C-D, com custo 1 + 2 + 4 = 7. A-C é recusada, porque A e C já estão ligados por B. Com 3 arestas para 4 vértices, ele para.

</details>

2. Um grafo completo tem 10 vértices. Quantas arestas ele tem, e quantas tem a árvore geradora?

<details><summary>Resposta</summary>

O grafo tem 45 arestas, que é 10 · 9 / 2. A árvore tem V - 1 = 9.

</details>

3. Duas arestas custam 2.000.000.000 e -2.000.000.000. O que dá errado se a comparação do `qsort` devolve `x->custo - y->custo`?

<details><summary>Resposta</summary>

A diferença é 4.000.000.000, que estoura o `int`. O sinal sai trocado, e a ordem fica errada. Use `(x->custo > y->custo) - (x->custo < y->custo)`.

</details>

### Exercícios

**Exercício E907** · ★☆☆

A horta comunitária vai levar água a cinco canteiros com mangueira. Os
trechos possíveis já vêm em ordem crescente de metros:

```text
Alface-Couve 2, Tomate-Ervas 3, Alface-Tomate 4, Couve-Tomate 5,
Cenoura-Ervas 6, Couve-Cenoura 8, Alface-Ervas 9
```

Escreva o Kruskal do zero, sem union-find: guarde em grupo[v] o número
do grupo de cada canteiro (começa com grupo[v] = v). Uma aresta entre
grupos iguais fecharia ciclo; entre grupos diferentes, aceite e passe
todo o grupo de b para o grupo de a.

```text
Saída esperada:
Alface-Couve (2 m)
Tomate-Ervas (3 m)
Alface-Tomate (4 m)
Cenoura-Ervas (6 m)
Mangueira total: 15 m
```

**Exercício E909** · ★★☆

Seis vilas (Sede, Ponte, Brejo, Serra, Lagoa e Vale, índices 0 a 5) podem ser
ligadas por estas estradas, com o custo em R$ mil:

```text
Sede-Brejo 4   Ponte-Brejo 3   Sede-Ponte 6   Brejo-Serra 8
Ponte-Serra 5  Ponte-Lagoa 9   Serra-Lagoa 2  Serra-Vale 7
Lagoa-Vale 7
```

O prefeito prometeu asfaltar a estrada Sede-Ponte, que o Kruskal descartaria.
Escreva o Kruskal que monte a árvore mais barata que CONTENHA essa estrada
(no empate de custo, vale a ordem da lista) e mostre quanto a promessa custou
a mais que a árvore mínima sem a exigência.

```text
Saída esperada:
Sede-Ponte (6) obrigatória
Serra-Lagoa (2)
Ponte-Brejo (3)
Ponte-Serra (5)
Serra-Vale (7)
Total: R$ 23 mil
Custo extra da exigência: R$ 2 mil
```

**Exercício E910** · ★★☆

Oito sítios (índices 0 a 7: Ipê, Buriti, Jatobá, Pequi, Aroeira, Babaçu,
Cedro e Juçara) querem dividir o custo de puxar cabo de energia. Os trechos
possíveis, em km, são:

```text
Ipê-Jatobá 3   Jatobá-Aroeira 4  Ipê-Aroeira 6    Aroeira-Cedro 2
Jatobá-Cedro 5 Buriti-Pequi 7    Pequi-Babaçu 1   Babaçu-Juçara 3
Buriti-Juçara 4  Pequi-Juçara 2
```

Um rio sem ponte separa os dois grupos de quatro sítios, então não existe
árvore que ligue todos: o resultado é uma FLORESTA, uma árvore mínima por
margem. Escreva o Kruskal que funciona nesse caso e mostre cada rede (os
sítios em ordem de índice e o total de km dela), listando as redes pela ordem
do primeiro sítio de cada uma.

```text
Saída esperada:
Rede 1 (Ipê Jatobá Aroeira Cedro): 9 km
Rede 2 (Buriti Pequi Babaçu Juçara): 7 km
Sem travessia: 2 redes separadas, 6 cabos, 16 km
```

**Exercício E911** · ★★★

O parque de diversões vai ligar seis atrações com os trilhos de um trenzinho,
gastando o mínimo. As atrações (índices 0 a 5) são Entrada, Carrossel, Roda,
Lago, Castelo e Montanha. Os trilhos possíveis, com o custo em R$ mil, na
ordem em que foram levantados:

```text
Entrada-Carrossel 4  Roda-Lago 5        Carrossel-Lago 6
Entrada-Roda 7       Lago-Castelo 8     Castelo-Montanha 9
Roda-Montanha 10     Carrossel-Castelo 11  Entrada-Montanha 12
```

Escreva o Kruskal: ordene as arestas por custo com qsort, use union-find
(vetor pai[] e função acha com compressão de caminho) e ligue as RAÍZES dos
dois grupos a cada aresta aceita. Pare quando houver V - 1 trilhos e mostre
cada um, na ordem em que entra, e o total.

```text
Saída esperada:
Entrada-Carrossel (4)
Roda-Lago (5)
Carrossel-Lago (6)
Lago-Castelo (8)
Castelo-Montanha (9)
Total: R$ 32 mil
```

---

## 0153 · Prim: a árvore que cresce

### Conceito

Cinco chácaras vão dividir a água de um poço artesiano. O encanador mediu os
trechos por onde dá para passar cano: do Poço à chácara da Ana são 4 m, da Ana
ao Beto 3 m, do Poço ao Beto 6 m, e assim por diante. O objetivo é o mesmo do
Kruskal (assunto 0152): ligar todo mundo com o **mínimo de cano**. O que muda
é o jeito de trabalhar.

O encanador não compra o cano mais barato da lista inteira. Ele começa no Poço
e vai **esticando a rede**. A cada passo, ele olha os canos que ligam uma casa
que já tem água a uma que ainda não tem, e instala o **mais curto**. A casa
nova passa a ter água, e o passo se repete. Esse é o **algoritmo de Prim**:
ele parte de um vértice e, a cada passo, escolhe a aresta mais leve entre um
vértice da árvore e um de fora (PRIM, 1957).

A diferença para o Kruskal está na forma da solução enquanto ela é montada. O
Kruskal junta pedaços espalhados: uma floresta de grupos que vão se unindo. O
Prim mantém **uma árvore só**, que cresce a partir da origem e nunca se
separa. No fim, os dois chegam a uma árvore geradora mínima.

O Prim também é guloso, e acerta pelo mesmo motivo do Kruskal, a propriedade
do corte (assunto 0152). Em cada passo, o corte separa as casas com água das
casas sem água. O cano mais curto que cruza esse corte é uma aresta leve, e
uma aresta leve sempre faz parte de alguma árvore mínima (CORMEN et al., 2024,
cap. 21).

O trabalho de cada passo é achar o cano mais curto que sai da rede. Para não
procurar na lista toda, o Prim guarda os candidatos num **heap de mínimo**
(assunto 0102), que entrega o menor item sem procurar. Cada item do heap diz
"dá para ligar `v` com `chave` metros a partir de `de`". Quando uma casa entra
na rede, os canos que saem dela para casas de fora entram no heap.

Um item do heap pode ficar velho. O Beto entra no heap com 6 m, pelo Poço, e
depois com 3 m, pela Ana. Quando o item de 3 m sai, o Beto entra na rede. O
item de 6 m continua no heap, sem utilidade. Na **versão preguiçosa**, ninguém
atualiza nada dentro do heap. Quando um item sai e a casa dele já está na
rede, ele é **descartado** (SEDGEWICK; WAYNE, 2011).

A versão do Cormen, `MST-PRIM`, faz diferente. Primeiro ela põe todos os
vértices no heap, com chave infinita. Depois, quando acha um cano mais curto
para um vértice, ela diminui a chave dele dentro do heap, com a operação
`DECREASE-KEY`. Assim não sobram itens velhos. Com heap binário, as duas
versões custam O(E log V) (CORMEN et al., 2024, cap. 21).

O código é parecido com o do Dijkstra (assunto 0112) porque o laço é o mesmo.
Só muda a chave com que um vizinho entra no heap. No Prim, a chave é o cano
que liga o vizinho à rede. No Dijkstra, é a distância somada desde a origem.
Por isso as árvores saem diferentes: no exemplo, o Prim gasta 18 m de cano, e
a árvore do Dijkstra gasta 21 m. A tabela resume:

| | chave de `w` ao sair de `v` | o que a árvore minimiza |
| --- | --- | --- |
| Prim | `cano[v][w]` | a soma de **todos** os canos |
| Dijkstra | `dist[v] + cano[v][w]` | a distância de **cada** casa até o Poço |

> [!WARNING]
> Sem `if (na_rede[it.v]) continue;`, o total soma cano que ninguém instala
> (aqui, 49 m). Sem `!na_rede[w]`, o heap enche de itens inúteis e `CAP` pode
> estourar. Prim e Kruskal só valem para grafo **não dirigido**.

Aula visual, com mapa, desenhos e perguntas: [0153-aula.html](material/0153-aula.html).

### Exemplo

Cinco chácaras vão dividir a água de um poço com o mínimo de cano. Os números
mostram a ordem em que as casas entram na rede. As arestas verdes são os canos
escolhidos. À direita está o heap logo depois que a Ana entra:

<p align="center"><img src="material/0153-ideia.svg" alt="Diagrama da ideia: Prim: a árvore que cresce" width="864"></p>

O heap guarda structs e compara pela `chave`. Ele usa o `sobe` e o `desce` do
assunto 0102, com os sinais das comparações trocados:

```c
#include <stdbool.h>
#include <stdio.h>

#define V 6
#define CAP 32 // cada aresta entra no heap no máximo duas vezes

typedef struct {
    int chave, v, de; // "dá para ligar v à rede com chave metros, a partir de de"
} Item;

Item heap[CAP];
int n = 0;

void troca(int i, int j) {
    Item t = heap[i];
    heap[i] = heap[j];
    heap[j] = t;
}

void insere(Item x) { // heap de MÍNIMO: sobe enquanto for menor que o pai
    int i = n++;
    heap[i] = x;
    while (i > 0 && heap[(i - 1) / 2].chave > heap[i].chave) {
        troca(i, (i - 1) / 2);
        i = (i - 1) / 2;
    }
}

Item tira(void) { // tira o menor e desce o último pelo menor filho
    Item menor = heap[0];
    heap[0] = heap[--n];
    int i = 0;
    while (2 * i + 1 < n) {
        int f = 2 * i + 1;
        if (f + 1 < n && heap[f + 1].chave < heap[f].chave) f++;
        if (heap[i].chave <= heap[f].chave) break;
        troca(i, f);
        i = f;
    }
    return menor;
}

int main(void) {
    const char *nomes[V] = {"Poço", "Ana", "Beto", "Cida", "Davi", "Elza"};
    int cano[V][V] = {0}; // metros; 0 = sem caminho para cano
    int trechos[][3] = {{0, 1, 4}, {0, 2, 6}, {1, 2, 3}, {1, 3, 8}, {2, 3, 5},
                        {2, 4, 8}, {3, 4, 2}, {3, 5, 9}, {4, 5, 4}};
    for (int k = 0; k < 9; k++) {
        cano[trechos[k][0]][trechos[k][1]] = trechos[k][2];
        cano[trechos[k][1]][trechos[k][0]] = trechos[k][2];
    }

    bool na_rede[V] = {false};
    int total = 0;
    insere((Item){0, 0, -1}); // começa pelo Poço, de graça
    while (n > 0) {
        Item it = tira();
        if (na_rede[it.v]) { // já entrou por um cano mais curto
            printf("  descarta %s (%d)\n", nomes[it.v], it.chave);
            continue;
        }
        na_rede[it.v] = true;
        total += it.chave;
        if (it.de >= 0) printf("%s <- %s (%d m)\n", nomes[it.v], nomes[it.de], it.chave);
        for (int w = 0; w < V; w++) // candidatos novos: canos que saem de v
            if (cano[it.v][w] && !na_rede[w]) insere((Item){cano[it.v][w], w, it.v});
    }
    printf("Total: %d m de cano\n", total);
    return 0;
}
// Saída:
// Ana <- Poço (4 m)
// Beto <- Ana (3 m)
// Cida <- Beto (5 m)
// Davi <- Cida (2 m)
// Elza <- Davi (4 m)
//   descarta Beto (6)
//   descarta Cida (8)
//   descarta Davi (8)
//   descarta Elza (9)
// Total: 18 m de cano
```

O fluxograma é o laço do Dijkstra com heap. O teste "Já está na rede?"
descarta os itens velhos:

<p align="center"><img src="material/0153-fluxograma.svg" alt="Fluxograma: Prim: a árvore que cresce" width="602"></p>

#### Passo a passo

| Entra | Itens que entram no heap | Heap depois (do menor) |
| --- | --- | --- |
| Poço (0) | Ana 4, Beto 6 | Ana 4, Beto 6 |
| Ana (4) | Beto 3, Cida 8 | Beto 3, Beto 6, Cida 8 |
| Beto (3) | Cida 5, Davi 8 | Cida 5, Beto 6, Cida 8, Davi 8 |
| Cida (5) | Davi 2, Elza 9 | Davi 2, Beto 6, Cida 8, Davi 8, Elza 9 |
| Davi (2) | Elza 4 | Elza 4, Beto 6, Cida 8, Davi 8, Elza 9 |
| Elza (4) | | sobram 4 itens velhos, todos descartados |

O Dijkstra a partir do Poço ligaria o Beto direto ao Poço (6 m, contra 7 pela
Ana) e gastaria **21 m**. O Prim gasta **18 m**. As árvores são diferentes
porque as perguntas são diferentes.

Mais exemplos para rodar:

- [`A305.c`](material/A305.c): Prim sem heap: fiação dos postes de um loteamento
- [`A306.c`](material/A306.c): Prim e Dijkstra: a mesma função, uma linha diferente

### Confira

1. As ruas são A-B (4), A-C (1) e B-C (2). O Prim parte de A. Em que ordem as casas entram, e qual é o total?

<details><summary>Resposta</summary>

Entram A, C e B, e o total é 3. De A, o cano de 1 até C é o menor. Depois, o de 2 de C até B ganha do de 4 de A até B.

</details>

2. Na tabela do Prim, o item de 4 do B continua no heap depois de o B entrar pela rota de 2. O que acontece quando ele sai?

<details><summary>Resposta</summary>

Ele é descartado. O B já está na rede, e o teste `na_rede` joga o item velho fora sem somar nada ao total.

</details>

3. Ao tirar `v` do heap, com `dist[v] = 10`, o Prim e o Dijkstra olham um vizinho `w` ligado por um cano de 3. Que chave cada um põe no heap?

<details><summary>Resposta</summary>

O Prim põe 3, só o cano. O Dijkstra põe 13, a distância até `v` mais o cano.

</details>

### Exercícios

**Exercício E913** · ★☆☆

Na orla, um gerador vai alimentar quatro quiosques: Coco, Pastel, Açaí e
Milho. A matriz tem os metros de cabo de cada trecho possível (0 quer dizer
"não dá para passar cabo"):

```text
            Gerador  Coco  Pastel  Açaí  Milho
Gerador        0      12     20     25     0
Coco          12       0      9      0    30
Pastel        20       9      0      6    15
Açaí          25       0      6      0    11
Milho          0      30     15     11     0
```

Escreva o Prim sem heap, em O(V²), a partir do Gerador: vetores chave[],
pai[] e na_rede[]; a cada passo, entra o vértice fora da rede com a menor
chave. Mostre cada cabo na ordem em que entra e o total.

```text
Saída esperada:
Gerador - Coco: 12 m
Coco - Pastel: 9 m
Pastel - Açaí: 6 m
Açaí - Milho: 11 m
Total: 38 m
```

**Exercício E915** · ★★☆

Seis estações de bicicleta (índices 0 a 5: Rodoviária, Praça, Museu, Orla,
Feira e Estádio) podem ser ligadas por ciclovias de mão dupla, com a
distância em km:

```text
Rodoviária-Praça 5   Rodoviária-Feira 3   Praça-Museu 4   Praça-Feira 6
Museu-Orla 2         Feira-Orla 7         Orla-Estádio 8  Museu-Estádio 9
Feira-Estádio 10
```

Começar o Prim por outra estação muda alguma coisa? Escreva prim(origem), na
versão sem heap (O(V²)), que mostra a origem, a ordem em que as estações
entram na rede e o total, e chame-a para cada uma das seis origens.

```text
Saída esperada:
Rodoviária: Rodoviária Feira Praça Museu Orla Estádio | 22
Praça: Praça Museu Orla Rodoviária Feira Estádio | 22
Museu: Museu Orla Praça Rodoviária Feira Estádio | 22
Orla: Orla Museu Praça Rodoviária Feira Estádio | 22
Feira: Feira Rodoviária Praça Museu Orla Estádio | 22
Estádio: Estádio Orla Museu Praça Rodoviária Feira | 22
```

**Exercício E916** · ★★☆

A operadora de internet vai levar fibra da Central a sete pontos do bairro.
Os pontos (índices 0 a 7) são Central, Padaria, Escola, Igreja, Farmácia,
Praça, Posto e Clínica. Os trechos possíveis, em km:

```text
Central-Padaria 2   Central-Escola 4   Padaria-Escola 3   Padaria-Igreja 5
Escola-Farmácia 2   Igreja-Praça 1     Farmácia-Praça 6   Escola-Posto 7
Farmácia-Clínica 3  Posto-Clínica 2    Central-Posto 9
```

Escreva o Prim a partir da Central, guardando o pai de cada ponto em pai[].
Depois escreva a função recursiva mostra(v, nivel), que imprime a árvore como
um organograma: cada ponto com 2 espaços de recuo por nível e, entre
parênteses, os km da fibra que o liga ao pai. Os filhos de um ponto aparecem
em ordem de índice, logo abaixo dele. Termine com o total.

```text
Saída esperada:
Central
  Padaria (2)
    Escola (3)
      Farmácia (2)
        Clínica (3)
          Posto (2)
    Igreja (5)
      Praça (1)
Total: 18 km
```

**Exercício E917** · ★★★

Quatro casas de um sítio precisam de água. Cada casa pode cavar o próprio
poço (Ana R$ 8 mil, Beto 5, Cida 9, Davi 7) ou receber cano de uma casa
vizinha que já tem água. Os canos possíveis (R$ mil):

```text
Ana-Beto 2, Beto-Cida 3, Cida-Davi 9, Ana-Davi 10, Ana-Cida 10
```

Qual a solução mais barata? Crie um vértice imaginário, a "Água" (índice 0),
ligado a cada casa por uma aresta com o custo do poço dela: cavar um poço
vira "ligar a casa na Água", e o problema vira uma árvore geradora mínima
comum. Escreva o programa com Prim a partir da Água e mostre a decisão de
cada casa, na ordem em que entram.

```text
Saída esperada:
Beto: cava poço (R$ 5 mil)
Ana: cano de Beto (R$ 2 mil)
Cida: cano de Beto (R$ 3 mil)
Davi: cava poço (R$ 7 mil)
Total: R$ 17 mil (2 poços)
```

---

## 0154 · Bellman-Ford: pesos negativos

### Conceito

O motoboy sai da Base e quer chegar em Casa gastando o mínimo. Em alguns
trechos ele aproveita uma corrida que paga mais do que a gasolina custa. Do
Shopping ao Centro, por exemplo, ele gasta R$ 2 e recebe R$ 6 de uma entrega.
O **custo líquido** desse trecho é **R$ -4**. O mapa vira um grafo dirigido
com **pesos negativos**, e nesse tipo de grafo o Dijkstra passa a errar.

O Dijkstra (assunto 0112) fixa a cada passo o vértice mais perto da origem e
nunca mais mexe nele. Isso só é seguro se somar pesos nunca diminui um custo.
Nesse caso, nenhum caminho que passa por um vértice mais distante pode chegar
mais barato (CORMEN et al., 2024, cap. 22). Com peso negativo, isso deixa de
valer. No mapa do motoboy, o Dijkstra fixa o Centro com R$ 4, direto da Base,
antes de olhar o Shopping. Mas o caminho Base, Shopping, Centro custa
6 - 4 = **R$ 2**. O erro passa para os vértices seguintes, e o Dijkstra diz
que Casa custa R$ 12, quando custa R$ 10.

A correção usa uma operação que o Dijkstra já fazia, e que tem nome.
**Relaxar** a aresta `u -> v` de custo `c` é perguntar: chegar a `v` passando
por `u` é melhor do que o que eu já sei? A resposta é sim quando
`dist[u] + c < dist[v]`. Nesse caso, você atualiza `dist[v]` com o valor novo
e anota em `anterior[v]` que o melhor caminho chega por `u`. No Cormen, esse
teste se chama `RELAX`, e os dois vetores são os atributos `v.d` e `v.π`
(CORMEN et al., 2024, cap. 22).

O **algoritmo de Bellman-Ford** não fixa nenhum vértice cedo. Primeiro ele põe
`dist[origem] = 0` e INFINITO para todos os outros. Depois faz **V - 1
rodadas**. Em cada rodada, ele relaxa **todas** as arestas do grafo, uma por
uma, sem escolher a menor e sem ordem especial (BELLMAN, 1958). Um valor
errado pode aparecer numa rodada e ser corrigido na seguinte. No mapa, a Casa
aparece com 12 na rodada 3 e cai para 10 na rodada 4.

V - 1 rodadas bastam pelo seguinte motivo. Um caminho mínimo nunca repete
vértice, então tem no máximo V vértices e V - 1 arestas. Depois da primeira
rodada, a primeira aresta desse caminho já foi relaxada na ordem certa. Depois
da segunda rodada, a segunda aresta. E assim por diante. Na rodada V - 1, o
caminho inteiro está certo. Se uma rodada passa sem mudar nada, as seguintes
também não mudariam nada, e você pode parar antes.

Há um caso sem resposta. Um **ciclo negativo** é um ciclo cuja soma de pesos é
menor que zero. Se dá para chegar nele a partir da origem, dar uma volta nele
diminui o custo, dar duas diminui mais, e o caminho mínimo deixa de existir
(CORMEN et al., 2024, cap. 22). O Bellman-Ford detecta isso com uma **rodada
extra**. Depois das V - 1 rodadas, todos os caminhos mínimos já deveriam estar
certos. Se alguma aresta ainda melhora um valor, é porque há um ciclo negativo
no caminho.

Aceitar peso negativo custa tempo. São V - 1 rodadas, e cada uma olha as E
arestas. Isso dá **O(V · E)**, contra O((V + E) log V) do Dijkstra com heap.
Na prática, a regra é: com peso negativo, use Bellman-Ford; sem peso negativo,
use Dijkstra. Há um caso especial mais barato. Num DAG (assunto 0151), você só
precisa relaxar cada aresta uma vez, na ordem topológica. Isso funciona porque,
quando um vértice é processado, tudo o que chega nele já foi processado. Assim
os caminhos mínimos saem em O(V + E), mesmo com pesos negativos (CORMEN et
al., 2024, cap. 22).

> [!WARNING]
> O teste `dist[u] != INFINITO` é obrigatório: `INT_MAX + (-4)` **não** estoura,
> e um vértice inalcançável "melhora" outro com distância falsa. Em grafo **não
> dirigido**, uma aresta negativa já é um ciclo negativo (ir e voltar).

Aula visual, com mapa, desenhos e perguntas: [0154-aula.html](material/0154-aula.html).

### Exemplo

Um motoboy vai da Base para Casa, e alguns trechos pagam mais que a gasolina.
Do Shopping ao Centro, o **custo líquido** é R$ -4. O Dijkstra diria R$ 12 até
Casa, mas o certo é R$ 10. No desenho, as setas mostram o custo e cada lugar
mostra a `dist` final. Embaixo está o vetor `dist` a cada rodada:

<p align="center"><img src="material/0154-ideia.svg" alt="Diagrama da ideia: Bellman-Ford: pesos negativos" width="858"></p>

A lista de arestas começa de propósito pelas que chegam em Casa. Nessa ordem,
o programa precisa de várias rodadas, e dá para ver cada uma.

```c
#include <stdbool.h>
#include <stdio.h>

#define V 6
#define E 9
#define INFINITO 1000000000 // folgado: INFINITO + peso ainda cabe num int

typedef struct {
    int de, para, custo; // custo líquido em R$: gasolina menos o que a corrida paga
} Trecho;

const char *lugares[V] = {"Base", "Shopping", "Centro", "Faculdade", "Hospital", "Casa"};

int main(void) {
    Trecho t[E] = {{4, 5, 3}, {3, 5, 6}, {3, 4, -2}, {2, 3, 9}, {2, 4, 5},
                   {1, 3, 7}, {1, 2, -4}, {0, 2, 4}, {0, 1, 6}};
    int dist[V], anterior[V];
    for (int v = 0; v < V; v++) {
        dist[v] = INFINITO;
        anterior[v] = -1;
    }
    dist[0] = 0;

    for (int rodada = 1; rodada <= V - 1; rodada++) { // no máximo V - 1 rodadas
        bool mudou = false;
        for (int k = 0; k < E; k++) { // relaxa TODAS as arestas, em qualquer ordem
            int u = t[k].de, v = t[k].para;
            if (dist[u] != INFINITO && dist[u] + t[k].custo < dist[v]) {
                dist[v] = dist[u] + t[k].custo;
                anterior[v] = u;
                mudou = true;
            }
        }
        printf("rodada %d:", rodada);
        for (int v = 0; v < V; v++) {
            if (dist[v] == INFINITO) printf(" ∞");
            else printf(" %d", dist[v]);
        }
        printf("\n");
        if (!mudou) break; // nada mudou: as próximas rodadas também não mudariam
    }

    for (int k = 0; k < E; k++) // rodada extra: se ainda melhora, há ciclo negativo
        if (dist[t[k].de] != INFINITO && dist[t[k].de] + t[k].custo < dist[t[k].para]) {
            printf("Ciclo negativo: dá para lucrar sem fim\n");
            return 0;
        }

    int rota[V], n = 0;
    for (int v = 5; v != -1; v = anterior[v]) rota[n++] = v;
    printf("Até Casa (R$ %d):", dist[5]);
    for (int i = n - 1; i >= 0; i--) printf(" %s%s", lugares[rota[i]], i > 0 ? " ->" : "");
    printf("\n");
    return 0;
}
// Saída:
// rodada 1: 0 6 4 ∞ ∞ ∞
// rodada 2: 0 6 2 13 9 ∞
// rodada 3: 0 6 2 11 7 12
// rodada 4: 0 6 2 11 7 10
// rodada 5: 0 6 2 11 7 10
// Até Casa (R$ 10): Base -> Shopping -> Centro -> Hospital -> Casa
```

O fluxograma não escolhe o menor. O laço de fora conta as rodadas e o de
dentro passa pelas arestas. Ele termina quando uma rodada não muda nada ou
depois de V - 1 rodadas. Depois vem a rodada extra:

<p align="center"><img src="material/0154-fluxograma.svg" alt="Fluxograma: Bellman-Ford: pesos negativos" width="621"></p>

#### Passo a passo

A Casa aparece com 12 na rodada 3, que é o valor errado do Dijkstra. Na rodada
4 ela cai para 10, quando a melhora do Centro chega até ela:

| Rodada | O que muda | Base | Shopping | Centro | Faculdade | Hospital | Casa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| início | | 0 | ∞ | ∞ | ∞ | ∞ | ∞ |
| 1 | só as arestas que saem da Base | 0 | 6 | 4 | ∞ | ∞ | ∞ |
| 2 | Centro cai para 6 - 4 = 2 | 0 | 6 | 2 | 13 | 9 | ∞ |
| 3 | o 2 do Centro chega em Faculdade e Hospital | 0 | 6 | 2 | 11 | 7 | 12 |
| 4 | Casa via Hospital: 7 + 3 | 0 | 6 | 2 | 11 | 7 | 10 |
| 5 | nada muda: para | 0 | 6 | 2 | 11 | 7 | 10 |

Se as arestas da Base viessem primeiro na lista, uma rodada já bastaria (A308).

Mais exemplos para rodar:

- [`A307.c`](material/A307.c): Ciclo negativo no câmbio: dinheiro que se multiplica
- [`A308.c`](material/A308.c): A ordem da lista muda o número de rodadas

### Confira

1. Ao relaxar `u -> v` de custo -3, com `dist[u] = 5` e `dist[v] = 4`, o que acontece?

<details><summary>Resposta</summary>

O `dist[v]` passa a 2, porque 5 + (-3) = 2 é menor que 4. O `anterior[v]` passa a ser `u`.

</details>

2. As arestas são `a -> b` (1), `b -> c` (-2) e `c -> a` (0), com origem em `a`. O que o Bellman-Ford informa?

<details><summary>Resposta</summary>

Informa um ciclo negativo. A volta custa 1 - 2 + 0 = -1, e cada volta nova baixa as distâncias. A rodada extra ainda encontra uma aresta que melhora um valor.

</details>

3. Um grafo tem 100 vértices e 300 arestas. Quantos relaxamentos o Bellman-Ford faz, no máximo, antes da rodada extra?

<details><summary>Resposta</summary>

Faz no máximo 29.700. São V - 1 = 99 rodadas de 300 arestas. A rodada extra soma mais 300.

</details>

### Exercícios

**Exercício E919** · ★☆☆

Viagem de carro da Garagem até o Sítio. Cada trecho tem um custo em R$
(gasolina e pedágio), mas o aplicativo do Posto A dá cashback para quem
abastece lá e segue para o Posto B: esse trecho custa R$ -10. Os trechos são
de mão única (lugares de 0 a 4: Garagem, Posto A, Posto B, Pedágio, Sítio):

```text
Garagem -> Posto A 30    Garagem -> Posto B 45    Posto A -> Posto B -10
Posto A -> Pedágio 25    Posto B -> Pedágio 12    Pedágio -> Sítio 8
Posto B -> Sítio 40
```

Escreva o Bellman-Ford do zero, com os trechos numa lista de arestas, e
mostre o menor custo da Garagem até cada lugar.

```text
Saída esperada:
Garagem: R$ 0
Posto A: R$ 30
Posto B: R$ 20
Pedágio: R$ 32
Sítio: R$ 40
```

**Exercício E921** · ★★☆

Um drone de entregas sai da Base. Cada voo gasta uma porcentagem da bateria;
o voo da Torre até a Praia é uma descida planando com o painel solar ligado e
RECARREGA 5% (gasto -5). Os pontos (índices 0 a 6) são Base, Ponte, Torre,
Praia, Farol, Ilha e Mata. Os voos, de mão única, são:

```text
Base -> Ponte 10   Base -> Torre 25   Ponte -> Torre 8   Torre -> Praia -5
Ponte -> Praia 20  Praia -> Farol 7   Farol -> Ilha 12   Torre -> Ilha 30
Mata -> Farol 3    Ilha -> Praia 4
```

Escreva o Bellman-Ford com o vetor anterior[] e mostre, para cada ponto, o
gasto mínimo e a rota completa, ou "inalcançável" se nenhum voo chega lá (é o
caso da Mata, que só tem voo de saída).

```text
Saída esperada:
Ponte (10%): Base -> Ponte
Torre (18%): Base -> Ponte -> Torre
Praia (13%): Base -> Ponte -> Torre -> Praia
Farol (20%): Base -> Ponte -> Torre -> Praia -> Farol
Ilha (32%): Base -> Ponte -> Torre -> Praia -> Farol -> Ilha
Mata: inalcançável
```

**Exercício E922** · ★★☆

Num jogo, passar por um portal custa créditos, mas o portal da Caverna para a
Floresta DEVOLVE 4 créditos (custo -4). As salas (índices 0 a 4) são Início,
Floresta, Caverna, Castelo e Saída, e os portais, de mão única:

```text
Início -> Floresta 2   Início -> Caverna 5   Caverna -> Floresta -4
Floresta -> Castelo 6  Castelo -> Saída 1    Caverna -> Castelo 9
```

Guarde os custos numa matriz custo[][] (0 = sem portal) e escreva dijkstra (o
do assunto 0112, O(V²), que nunca reabre um vértice já fixo) e bellman_ford,
ambos a partir do Início. Compare as duas respostas para cada sala e marque
as que o Dijkstra erra.

```text
Saída esperada:
Floresta: Dijkstra 2, Bellman-Ford 1 (Dijkstra errou)
Caverna: Dijkstra 5, Bellman-Ford 5
Castelo: Dijkstra 8, Bellman-Ford 7 (Dijkstra errou)
Saída: Dijkstra 9, Bellman-Ford 8 (Dijkstra errou)
```

**Exercício E924** · ★★★

Você quer voar de Recife a Curitiba, mas odeia conexões. As cidades (índices
0 a 4) são Recife, Salvador, Brasília, São Paulo e Curitiba. Os voos (mão
única, preço em R$):

```text
Recife -> Curitiba 900      Recife -> Salvador 200
Salvador -> Brasília 250    Brasília -> Curitiba 300
Recife -> Brasília 500      Salvador -> São Paulo 350
São Paulo -> Curitiba 150   Brasília -> São Paulo 120
```

Escreva mais_barato(origem, destino, k): o menor preço usando NO MÁXIMO k
voos. Use o Bellman-Ford com k rodadas, mas em cada rodada relaxe lendo uma
CÓPIA da dist da rodada anterior: assim a rodada r acrescenta no máximo um
voo a cada caminho. Mostre o resultado para k de 1 a 3.

```text
Saída esperada:
Até 1 trecho: R$ 900
Até 2 trechos: R$ 800
Até 3 trechos: R$ 700
```

---

## 0155 · Floyd-Warshall: todos os pares

### Conceito

Um aplicativo de corrida precisa do tempo de viagem de cada bairro para cada
outro, para estimar o preço antes de chamar o motorista. A cidade tem cinco
bairros ligados por ruas de **mão única**: Centro, Porto, Vila, Alto e Feira.
No Dijkstra (assunto 0112), a pergunta era "da origem para todo mundo". Agora
é "**de todo mundo para todo mundo**".

Esse é o problema dos **caminhos mínimos entre todos os pares**. Você precisa
achar a menor distância de cada vértice a cada outro e guardar tudo numa
matriz `d`, em que `d[i][j]` é a distância de `i` até `j` (CORMEN et al.,
2024, cap. 23). Uma solução é rodar o Dijkstra uma vez a partir de cada
bairro. O **algoritmo de Floyd-Warshall** faz de outro jeito: monta a matriz
inteira com três laços, um dentro do outro, em poucas linhas de código (FLOYD,
1962).

A ideia vem da programação dinâmica (módulo 21). O ponto principal é a escolha
do subproblema. Em vez de pensar em caminhos inteiros, pense nos bairros que
um caminho pode usar **como passagem**. Passagem é um bairro por onde o
caminho passa no meio, sem ser origem nem destino. No começo, nenhum bairro
pode ser passagem. Então `d[i][j]` é só o tempo da rua direta de `i` para `j`.
Se a rua não existe, o valor é INFINITO. Na diagonal o valor é 0, porque ir de
um bairro a ele mesmo não custa nada (FLOYD, 1962).

Depois libere o Centro como passagem. Para cada par `i`, `j`, pergunte: ir de
`i` ao Centro e do Centro a `j` sai mais barato que o melhor que eu conhecia?
Se sim, atualize. Depois libere o Porto e faça a mesma pergunta com o Porto no
meio. Depois a Vila, o Alto e a Feira. Cada bairro liberado é uma rodada:

```text
para cada k:            (o bairro que passa a valer como passagem)
    para cada i, j:
        d[i][j] = mínimo(d[i][j], d[i][k] + d[k][j])
```

Isso funciona por causa de uma afirmação que vale depois de cada rodada.
Terminada a rodada `k`, `d[i][j]` é o melhor tempo de `i` a `j` que usa como
passagem só os bairros de 0 a `k`. Na rodada seguinte, o bairro `k + 1` fica
liberado, e o melhor caminho tem duas opções. Ou ele não passa por esse
bairro, e o valor já está em `d[i][j]`. Ou ele passa uma vez, e o valor é a
soma do trecho até o bairro com o trecho a partir dele, dois valores que já
estão prontos. Por isso o `k` **tem** de ser o laço de fora. Ele é a rodada, e
os laços de `i` e `j` só dão o resultado certo com a rodada anterior completa.

Acompanhe a posição `d[Centro][Alto]`. Não há rua direta, então ela começa em
INFINITO. Com o Porto liberado, vira 10 (Centro, Porto, Alto). Com a Vila, cai
para 9, porque Centro, Vila, Porto custa menos que Centro, Porto. Com a Feira,
cai para 8.

O custo sai direto dos laços. São três laços de V voltas cada, então o tempo é
**O(V³)**. A matriz tem V × V posições, então a memória é O(V²). São 125
passos para 5 bairros e 64 milhões para 400. Um grafo grande e esparso, quer
dizer, com poucas arestas por vértice, é outro caso. Num mapa com 100 mil
esquinas e poucas ruas por esquina, rodar o Dijkstra com heap a partir de cada
origem sai muito mais barato (CORMEN et al., 2024, cap. 23).

O Floyd-Warshall aceita pesos negativos, desde que não haja ciclo negativo. Se
houver, o próprio resultado mostra: no fim, algum `d[i][i]` fica menor que
zero. Isso acontece porque sair de `i` e voltar a `i` pelo ciclo "custa" menos
que ficar parado.

Os mesmos três laços respondem outra pergunta. Troque os números por
verdadeiro ou falso, o `+` por `&&` e o `mínimo` por `||`. Agora `d[i][j]` diz
se **existe caminho** de `i` a `j`. Essa matriz é o **fecho transitivo** do
grafo, e essa versão é o algoritmo de Warshall (TENENBAUM; LANGSAM;
AUGENSTEIN, 1995, cap. 8).

> [!WARNING]
> Pôr o `k` no laço de **dentro** compila, roda e erra sem aviso: `d[i][k]` e
> `d[k][j]` ainda não estão prontos. E `d[i][k] + d[k][j]` precisa do teste de
> INFINITO: com `INT_MAX`, estoura.

Aula visual, com mapa, desenhos e perguntas: [0155-aula.html](material/0155-aula.html).

### Exemplo

Um aplicativo de corrida quer o tempo de cada bairro a cada outro, com ruas de
**mão única**. As setas são as ruas, com o tempo em minutos. O melhor caminho
de Centro até Alto, em verde, passa por três bairros. Embaixo está a tabela
final:

<p align="center"><img src="material/0155-ideia.svg" alt="Diagrama da ideia: Floyd-Warshall: todos os pares" width="876"></p>

```c
#include <stdio.h>

#define V 5
#define INFINITO 1000000000

int main(void) {
    const char *bairros[V] = {"Centro", "Porto", "Vila", "Alto", "Feira"};
    int d[V][V];
    for (int i = 0; i < V; i++)
        for (int j = 0; j < V; j++) d[i][j] = (i == j) ? 0 : INFINITO; // sem rua: infinito

    int ruas[][3] = {{0, 2, 2}, {2, 1, 3}, {0, 1, 6}, {1, 3, 4},
                     {3, 0, 5}, {2, 4, 7}, {4, 3, 1}, {1, 4, 2}};
    for (int r = 0; r < 8; r++) d[ruas[r][0]][ruas[r][1]] = ruas[r][2]; // mão única

    for (int k = 0; k < V; k++)         // k: o bairro que pode servir de passagem
        for (int i = 0; i < V; i++)     // de i
            for (int j = 0; j < V; j++) // para j
                if (d[i][k] != INFINITO && d[k][j] != INFINITO && d[i][k] + d[k][j] < d[i][j])
                    d[i][j] = d[i][k] + d[k][j]; // passar por k é mais rápido

    printf("%-8s", "de\\para");
    for (int j = 0; j < V; j++) printf("%7s", bairros[j]);
    printf("\n");
    for (int i = 0; i < V; i++) {
        printf("%-8s", bairros[i]);
        for (int j = 0; j < V; j++) printf("%7d", d[i][j]);
        printf("\n");
    }
    return 0;
}
// Saída:
// de\para  Centro  Porto   Vila   Alto  Feira
// Centro        0      5      2      8      7
// Porto         8      0     10      3      2
// Vila         11      3      0      6      5
// Alto          5     10      7      0     12
// Feira         6     11      8      1      0
```

O fluxograma tem três contadores e, dentro deles, uma comparação que se repete
V³ vezes:

<p align="center"><img src="material/0155-fluxograma.svg" alt="Fluxograma: Floyd-Warshall: todos os pares" width="633"></p>

#### Passo a passo

A tabela acompanha a posição `d[Centro][Alto]`, rodada a rodada:

| Rodada (passagem liberada) | `d[Centro][Alto]` | Caminho por trás do número |
| --- | --- | --- |
| início | ∞ | (nenhuma rua direta) |
| k = Centro | ∞ | ninguém chega ao Alto pelo Centro ainda |
| k = Porto | 10 | Centro → Porto → Alto: 6 + 4 |
| k = Vila | 9 | Centro → Vila → Porto → Alto: 2 + 3 + 4 |
| k = Alto | 9 | passar pelo próprio destino não ajuda |
| k = Feira | 8 | Centro → Vila → Porto → Feira → Alto: 2 + 3 + 2 + 1 |

Cada rodada aproveita as anteriores. Na rodada da Vila, `d[Vila][Alto]` já
vale 7, calculado na rodada do Porto.

Mais exemplos para rodar:

- [`A309.c`](material/A309.c): Floyd-Warshall com rota: o mapa do metrô
- [`A310.c`](material/A310.c): Fecho transitivo: de qual terminal dá para chegar em qual

### Confira

1. As ruas são A -> B (3), B -> C (4) e A -> C (10). Quanto vale `d[A][C]` depois de liberar o B como passagem?

<details><summary>Resposta</summary>

Vale 7. O caminho por B custa 3 + 4 = 7, menos que a rua direta de 10.

</details>

2. Quantos passos tem o Floyd-Warshall para 200 bairros?

<details><summary>Resposta</summary>

Tem 200³ = 8.000.000 de passos. O custo é O(V³), e dobrar V multiplica o tempo por 8.

</details>

3. O grafo tem só as ruas 0 -> 1 e 1 -> 2. Na versão booleana, com `&&` e `||`, `d[0][2]` fica verdadeiro ou falso?

<details><summary>Resposta</summary>

Fica verdadeiro. Na rodada do vértice 1, `d[0][1] && d[1][2]` é verdadeiro, e o vértice 2 passa a ser alcançável a partir do 0.

</details>

### Exercícios

**Exercício E925** · ★☆☆

Uma cooperativa tem quatro galpões: Milho, Leite, Frutas e Mel (índices
0 a 3). As estradas internas são de mão única, em km:

```text
Milho -> Leite 8     Leite -> Frutas 3    Frutas -> Milho 4
Milho -> Mel 15      Frutas -> Mel 5      Mel -> Leite 2
```

Escreva o Floyd-Warshall do zero e mostre a tabela de distâncias, uma
linha por galpão de origem (nome com %-7s e cada número com %4d).

```text
Saída esperada:
Milho     0   8  11  15
Leite     7   0   3   8
Frutas    4   7   0   5
Mel       9   2   5   0
```

**Exercício E927** · ★★☆

A prefeitura vai construir um posto de saúde num dos seis bairros (índices 0
a 5: Vila Rica, Jardim, Centro, Lagoa, Bosque e Porto). O morador que fica
mais longe do posto deve ficar o mais perto possível. As ruas são de mão
dupla (km):

```text
Vila Rica-Jardim 4, Jardim-Centro 3, Centro-Lagoa 5, Lagoa-Bosque 2,
Centro-Bosque 6, Bosque-Porto 7, Jardim-Lagoa 9, Vila Rica-Porto 20
```

Rode o Floyd-Warshall e, para cada bairro, mostre qual bairro fica mais longe
dele e a que distância (o primeiro com a maior, em ordem de índice). No fim,
mostre o bairro em que essa pior distância é a menor.

```text
Saída esperada:
Vila Rica: o mais longe é Porto, a 20 km
Jardim: o mais longe é Porto, a 16 km
Centro: o mais longe é Porto, a 13 km
Lagoa: o mais longe é Vila Rica, a 12 km
Bosque: o mais longe é Vila Rica, a 13 km
Porto: o mais longe é Vila Rica, a 20 km
Melhor bairro para o posto: Lagoa (ninguém fica a mais de 12 km)
```

**Exercício E928** · ★★☆

Uma casa de câmbio cobra uma taxa fixa (em centavos) por conversão entre
Real, Dólar, Euro e Cripto (índices 0 a 3). As conversões de uma semana, de
mão única, são:

```text
Real -> Dólar 30     Dólar -> Euro 20      Euro -> Real 25
Real -> Cripto 50    Cripto -> Dólar -10   Dólar -> Real 35
Euro -> Cripto 15
```

Na semana 2 de promoção, Cripto -> Dólar dá um bônus maior (-40 em vez de
-10). Escreva analisa(semana, ...), que roda o Floyd-Warshall e, olhando a
diagonal, diz se existe um ciclo negativo (trocar em roda e sair ganhando) e
por quais moedas ele passa. Analise as duas semanas.

```text
Saída esperada:
Semana 1: sem ciclo negativo
Semana 2: ciclo negativo passando por Dólar Euro Cripto
```

**Exercício E930** · ★★★

Cinco bairros (índices 0 a 4: Centro, Porto, Vila, Alto e Feira) têm estas
ruas de mão única, em minutos:

```text
Centro -> Vila 2   Vila -> Porto 3   Centro -> Porto 6   Porto -> Alto 4
Alto -> Centro 5   Vila -> Feira 7   Feira -> Alto 1     Porto -> Feira 2
```

Calcule a tabela com o Floyd-Warshall. Depois a prefeitura abre a rua Feira
-> Vila, de 1 minuto. Refazer o Floyd custa O(V³): escreva nova_rua(d, a, b,
w), que atualiza a tabela em O(V²). Qualquer caminho que melhora com a rua
nova passa por ela uma vez só: "de i até a", mais w, mais "de b até j".
Confira o resultado contra um Floyd completo refeito do zero, mostrando a
tabela (nome com %-7s e cada número com %4d).

```text
Saída esperada:
Centro    0   5   2   8   7
Porto     8   0   3   3   2
Vila     11   3   0   6   5
Alto      5  10   7   0  12
Feira     6   4   1   1   0
Confere com o Floyd completo: sim
```

---

## 0156 · Juntando tudo: o assistente do calouro

### Conceito

O calouro tem duas dúvidas. A primeira é de calendário: com os pré-requisitos
do curso, em quantos semestres ele se forma, e o que cursa em cada um? A
segunda é de geografia: qual é o caminho mais rápido a pé entre os prédios do
campus? As duas viram grafos, mas grafos diferentes. Cada uma pede um
algoritmo diferente do módulo.

Para resolver um problema de grafo, você primeiro reconhece qual técnica ele
pede. A escolha depende de duas coisas. Uma é o tipo do grafo: dirigido ou
não, com peso nas arestas ou sem. A outra é a pergunta: ligar, ordenar, achar
ciclo, achar caminho de uma origem ou entre todos os pares (ZIVIANI, 2010,
cap. 7). A tabela no fim desta seção organiza o módulo desse jeito.

A grade de disciplinas é um grafo **dirigido**: cada seta `a -> b` diz "a vem
antes de b". As arestas não têm peso, porque um pré-requisito não custa mais
que outro. E o grafo não pode ter ciclo, porque nenhuma disciplina do ciclo
poderia ser cursada. Então a grade é um **DAG**, e a pergunta "em que ordem
cursar" é a ordenação topológica do assunto 0151 (CORMEN et al., 2024, cap.
20).

A pergunta "quantos semestres" pede uma variação: o Kahn **por rodadas**, do
exemplo A302. Em vez de tirar um vértice por vez da fila, cada rodada tira
todos os que estão livres naquele momento. Isso representa o calouro, que
cursa ao mesmo tempo tudo o que já foi liberado. Cada rodada é um semestre. Se
sobrarem disciplinas que nunca ficam livres, há um pré-requisito circular.
Nesse caso o programa avisa, em vez de montar uma grade errada.

O campus é outro tipo de grafo. Ele é **não dirigido**, porque a trilha entre
dois prédios serve nos dois sentidos. E é **ponderado**, com o tempo a pé em
minutos como peso. A pergunta é de caminho mínimo, e o calouro vai pedir
várias rotas diferentes ao longo do semestre. Por isso compensa rodar uma vez
o Floyd-Warshall (assunto 0155), que calcula a tabela de todos os pares, e
depois só consultar a matriz (CORMEN et al., 2024, cap. 23).

A matriz de distâncias diz quantos minutos, mas não diz por onde ir. Para
montar a rota, o programa guarda uma segunda matriz, a do **próximo passo**:
`prox[i][j]` é o primeiro prédio depois de `i` no melhor caminho até `j`. Toda
vez que o Floyd-Warshall melhora `d[i][j]` passando por `k`, o próximo passo
de `i` para `j` passa a ser o mesmo de `i` para `k`. Para imprimir a rota,
você segue `prox` a partir da origem até chegar ao destino, como no exemplo
A309.

Um único tipo `Grafo` serve para os dois mapas. Ele guarda o número de
vértices, os nomes e a matriz de pesos. Na grade, o peso 1 só marca que a seta
existe. No campus, o peso é o tempo em minutos. A struct inteira passa de 300
bytes. Por isso as funções a recebem como `const Grafo *`: o ponteiro evita
copiar tudo a cada chamada, e o `const` garante que a função só lê.

| Pergunta | Algoritmo | Custo |
| --- | --- | --- |
| Quais pedaços são independentes? | componentes (DFS + laço externo) | O(V + E) |
| Tem ciclo num grafo dirigido? | DFS com três cores | O(V + E) |
| Em que ordem fazer, respeitando as setas? | ordenação topológica (Kahn ou DFS) | O(V + E) |
| Ligar todos pelo menor custo total | Kruskal ou Prim (árvore geradora mínima) | O(E log E) ou O(E log V) |
| Menor caminho de uma origem, pesos >= 0 | Dijkstra (assunto 0112) | O((V + E) log V) |
| Menor caminho de uma origem, com pesos negativos | Bellman-Ford | O(V · E) |
| Menor caminho entre todos os pares | Floyd-Warshall | O(V³) |

> [!WARNING]
> Na matriz com "0 = sem aresta", uma aresta de peso **zero** some. Não misture
> as perguntas: Floyd-Warshall com 100 mil vértices é inviável (10¹⁵ passos), e
> a árvore mínima não dá caminho mínimo (21 m contra 18 m no 0153).

Aula visual, com mapa, desenhos e perguntas: [0156-aula.html](material/0156-aula.html).

### Exemplo

O calouro quer saber em quantos semestres se forma e qual é o caminho mais
rápido entre os prédios do campus. O desenho mostra a grade, com o semestre de
cada disciplina. Mostra também o campus, com as duas rotas em verde:

<p align="center"><img src="material/0156-ideia.svg" alt="Diagrama da ideia: Juntando tudo: o assistente do calouro" width="858"></p>

```c
#include <stdio.h>

#define MAX 8
#define INFINITO 1000000000

typedef struct {
    int n;
    const char *nomes[MAX];
    int peso[MAX][MAX]; // 0 = sem aresta
} Grafo;

void liga(Grafo *g, int a, int b, int peso, int mao_dupla) {
    g->peso[a][b] = peso;
    if (mao_dupla) g->peso[b][a] = peso;
}

// pré-requisitos: Kahn por rodadas; devolve quantos semestres (ou -1 se houver ciclo)
int semestres(const Grafo *g) {
    int grau[MAX] = {0}, atual[MAX], n_atual = 0, feitas = 0, s = 0;
    for (int a = 0; a < g->n; a++)
        for (int b = 0; b < g->n; b++) grau[b] += g->peso[a][b] != 0;
    for (int v = 0; v < g->n; v++)
        if (grau[v] == 0) atual[n_atual++] = v;
    while (n_atual > 0) {
        int prox[MAX], n_prox = 0;
        printf("  %dº semestre:", ++s);
        for (int i = 0; i < n_atual; i++) {
            int u = atual[i];
            printf(" %s", g->nomes[u]);
            feitas++;
            for (int v = 0; v < g->n; v++)
                if (g->peso[u][v] && --grau[v] == 0) prox[n_prox++] = v;
        }
        printf("\n");
        for (int i = 0; i < n_prox; i++) atual[i] = prox[i];
        n_atual = n_prox;
    }
    return feitas == g->n ? s : -1;
}

// rotas: Floyd-Warshall com a matriz de próximo passo
void todas_as_rotas(const Grafo *g, int d[][MAX], int prox[][MAX]) {
    for (int i = 0; i < g->n; i++)
        for (int j = 0; j < g->n; j++) {
            d[i][j] = (i == j) ? 0 : (g->peso[i][j] ? g->peso[i][j] : INFINITO);
            prox[i][j] = (i == j || g->peso[i][j]) ? j : -1;
        }
    for (int k = 0; k < g->n; k++)
        for (int i = 0; i < g->n; i++)
            for (int j = 0; j < g->n; j++)
                if (d[i][k] + d[k][j] < d[i][j]) {
                    d[i][j] = d[i][k] + d[k][j];
                    prox[i][j] = prox[i][k];
                }
}

void mostra_rota(const Grafo *g, int d[][MAX], int prox[][MAX], int a, int b) {
    printf("  %d min: %s", d[a][b], g->nomes[a]);
    for (int v = a; v != b;) {
        v = prox[v][b]; // um passo rumo a b
        printf(" -> %s", g->nomes[v]);
    }
    printf("\n");
}

int main(void) {
    Grafo grade = {.n = 7, .nomes = {"Lógica", "Cálculo", "C", "Estruturas", "Arquivos", "Grafos", "Projeto"}};
    liga(&grade, 0, 2, 1, 0); // Lógica antes de C (dirigido; o peso só marca a seta)
    liga(&grade, 2, 3, 1, 0);
    liga(&grade, 2, 4, 1, 0);
    liga(&grade, 1, 5, 1, 0);
    liga(&grade, 3, 5, 1, 0);
    liga(&grade, 4, 6, 1, 0);
    liga(&grade, 5, 6, 1, 0);
    printf("Grade:\n");
    int s = semestres(&grade);
    if (s < 0) printf("  pré-requisito circular!\n");
    else printf("  formatura em %d semestres\n", s);

    Grafo campus = {.n = 6, .nomes = {"Portaria", "Biblioteca", "Lab", "Bandejão", "Ginásio", "Reitoria"}};
    liga(&campus, 0, 1, 4, 1); // minutos a pé, mão dupla
    liga(&campus, 0, 3, 7, 1);
    liga(&campus, 1, 2, 3, 1);
    liga(&campus, 1, 3, 2, 1);
    liga(&campus, 3, 4, 5, 1);
    liga(&campus, 2, 5, 6, 1);
    liga(&campus, 4, 5, 2, 1);
    int d[MAX][MAX], prox[MAX][MAX];
    todas_as_rotas(&campus, d, prox);
    printf("Campus:\n");
    mostra_rota(&campus, d, prox, 0, 2); // da Portaria até o Lab
    mostra_rota(&campus, d, prox, 2, 4); // do Lab até o Ginásio
    return 0;
}
// Saída:
// Grade:
//   1º semestre: Lógica Cálculo
//   2º semestre: C
//   3º semestre: Estruturas Arquivos
//   4º semestre: Grafos
//   5º semestre: Projeto
//   formatura em 5 semestres
// Campus:
//   7 min: Portaria -> Biblioteca -> Lab
//   8 min: Lab -> Reitoria -> Ginásio
```

O fluxograma é o `main`. A grade passa pelo Kahn. O campus passa uma vez pelo
Floyd-Warshall, e depois o programa só consulta a tabela:

<p align="center"><img src="material/0156-fluxograma.svg" alt="Fluxograma: Juntando tudo: o assistente do calouro" width="587"></p>

Mais exemplos para rodar:

- [`A311.c`](material/A311.c): O planejador escolhe: Dijkstra ou Bellman-Ford
- [`A312.c`](material/A312.c): Instalar só o necessário, na ordem certa

### Confira

1. A grade tem os pré-requisitos A -> C, B -> C e C -> D. Em quantos semestres o calouro se forma, e o que cursa em cada um?

<details><summary>Resposta</summary>

Em 3 semestres: A e B no primeiro, C no segundo e D no terceiro. O Kahn por rodadas tira, em cada rodada, todas as disciplinas livres.

</details>

2. Uma empresa quer ligar 8 prédios com o menor total de cabo, e os trechos possíveis têm custos diferentes. Que algoritmo serve, e quantos trechos ele escolhe?

<details><summary>Resposta</summary>

Kruskal ou Prim, que montam a árvore geradora mínima. Eles escolhem V - 1 = 7 trechos. Não é um problema de caminho mínimo.

</details>

3. O Floyd-Warshall melhora `d[i][j]` passando por `k`. Quanto passa a valer `prox[i][j]`?

<details><summary>Resposta</summary>

Passa a valer `prox[i][k]`. O primeiro passo de `i` até `j` é o mesmo de `i` até `k`, porque o caminho novo passa por `k`.

</details>

### Exercícios

**Exercício E931** · ★☆☆

O campus tem seis prédios (índices 0 a 5: Portaria, Biblioteca, Lab,
Bandejão, Ginásio e Reitoria), ligados por caminhos de mão dupla, em minutos:

```text
Portaria-Biblioteca 4  Portaria-Bandejão 7   Biblioteca-Lab 3
Biblioteca-Bandejão 2  Bandejão-Ginásio 5    Lab-Reitoria 6
Ginásio-Reitoria 2
```

Escreva o programa: guarde o grafo numa matriz, rode o Floyd-Warshall e
mostre a tabela (uma linha por prédio, com o índice e cada número em %3d) e o
par de prédios mais distante um do outro, o "diâmetro" do campus (o primeiro
par com a maior distância, percorrendo a tabela linha por linha).

```text
Saída esperada:
0:  0  4  7  6 11 13
1:  4  0  3  2  7  9
2:  7  3  0  5  8  6
3:  6  2  5  0  5  7
4: 11  7  8  5  0  2
5: 13  9  6  7  2  0
Mais longe: Portaria e Reitoria, 13 min
```

**Exercício E933** · ★★☆

O governo do estado vai asfaltar o mínimo de estradas que ligue as cinco
regiões (árvore geradora mínima). Um deputado reclama: "da Capital até a
Serra, a viagem vai ficar bem mais longa". As regiões (índices 0 a 4) são
Capital, Agreste, Sertão, Litoral e Serra. As estradas possíveis (km, mão
dupla), na ordem da lista:

```text
Capital-Litoral 3, Capital-Agreste 7, Litoral-Agreste 5,
Agreste-Sertão 6, Litoral-Serra 9, Serra-Sertão 4, Capital-Serra 10
```

Escreva o programa: monte a árvore mínima com Kruskal (mostre as estradas na
ordem em que entram e o total), guarde as estradas da árvore numa segunda
matriz e rode o Floyd-Warshall nas duas matrizes para comparar a viagem
Capital -> Serra.

```text
Saída esperada:
Rede mínima: Capital-Litoral, Serra-Sertão, Litoral-Agreste, Agreste-Sertão (18 km)
Capital -> Serra pela rede mínima: 18 km
Capital -> Serra pelo melhor caminho: 10 km
```

**Exercício E934** · ★★☆

A faculdade tem oito disciplinas (índices 0 a 7: Algoritmos, Cálculo I,
Inglês, Física, Cálculo II, Estruturas, Redes e TCC), com estes
pré-requisitos:

```text
Algoritmos -> Estruturas   Cálculo I -> Cálculo II   Cálculo I -> Física
Estruturas -> Redes        Cálculo II -> TCC         Redes -> TCC
```

Só dá para cursar DUAS por semestre. Escreva planeja(limite, mostrar): a cada
semestre, escolhe até "limite" disciplinas liberadas (grau de entrada 0 e
ainda não feitas), as de menor índice primeiro, e só depois do semestre
desconta os graus das que dependem delas. Devolve o número de semestres (ou
-1 se travar) e mostra os semestres quando mostrar for true. Compare sem
limite e com limite 2.

```text
Saída esperada:
Sem limite: 4 semestres
Com no máximo 2 por semestre:
  1º: Algoritmos Cálculo I
  2º: Inglês Física
  3º: Cálculo II Estruturas
  4º: Redes
  5º: TCC
  total: 5 semestres
```

**Exercício E936** · ★★★

O entregador sai da Loja, visita os três clientes do dia (Ana, Bruno e Carla)
em alguma ordem e volta para a Loja. Os pontos (índices 0 a 5) são Loja, Ana,
Bruno, Carla, Praça e Ponte; Praça e Ponte servem só de passagem. As ruas, de
mão dupla, em minutos:

```text
Loja-Praça 4, Loja-Ponte 6, Praça-Ana 3, Praça-Bruno 5, Ponte-Carla 2,
Ana-Bruno 4, Bruno-Carla 3, Ana-Ponte 7, Loja-Carla 12
```

Rode o Floyd-Warshall para ter o tempo entre quaisquer dois pontos e depois
teste TODAS as ordens de visita (as permutações por troca do assunto 0126),
mostrando cada roteiro com o tempo total e, no fim, o melhor (o primeiro de
menor tempo).

```text
Saída esperada:
Loja -> Ana -> Bruno -> Carla -> Loja: 22 min
Loja -> Ana -> Carla -> Bruno -> Loja: 26 min
Loja -> Bruno -> Ana -> Carla -> Loja: 28 min
Loja -> Bruno -> Carla -> Ana -> Loja: 26 min
Loja -> Carla -> Bruno -> Ana -> Loja: 22 min
Loja -> Carla -> Ana -> Bruno -> Loja: 28 min
Melhor roteiro (22 min): Loja -> Ana -> Bruno -> Carla -> Loja
```

---

## Lista do módulo

30 exercícios que misturam os assuntos do módulo, no ritmo da prova. Arquivos P2301.c a P2330.c, em `material/`; resoluções em `_respostas/23-grafos-avancados/lista/`.

### ★☆☆ Aquecimento

**Exercício P2301** · ★☆☆ · Grupos do condomínio

No condomínio, nove moradores (índices 0 a 8) estão em grupos de conversa:
Ana, Bia, Caio, Duda, Edu, Fabi, Gil, Hugo e Iara. As amizades, de mão
dupla, são:

```text
Ana-Caio, Caio-Gil, Bia-Duda, Duda-Hugo, Edu-Fabi
```

Escreva o programa do zero. Uma DFS dá a cada morador o número do seu
componente (grupo[u], começando em 1, na ordem do primeiro morador de
cada grupo). Mostre os grupos e depois responda, em O(1) cada, se estes
pares estão no mesmo grupo: Ana e Gil, Bia e Edu, Hugo e Bia, Iara e Ana.

```text
Saída esperada:
Grupo 1: Ana Caio Gil
Grupo 2: Bia Duda Hugo
Grupo 3: Edu Fabi
Grupo 4: Iara
Ana e Gil: mesmo grupo
Bia e Edu: grupos diferentes
Hugo e Bia: mesmo grupo
Iara e Ana: grupos diferentes
```

**Resposta esperada:** 4 grupos (Iara fica sozinha); a consulta é só grupo[a] == grupo[b].

---

**Exercício P2302** · ★☆☆ · O cano que fecha o circuito

Na vila, os canos de água (mão dupla) ligam o Poço e cinco casas
(índices 0 a 5: Poço, Ana, Beto, Cida, Davi, Elza):

```text
Poço-Ana, Ana-Beto, Beto-Cida, Cida-Davi, Ana-Davi, Davi-Elza
```

Num grafo NÃO dirigido não precisa de três cores: basta lembrar o pai de
cada vértice na DFS. Um vizinho já visitado que não é o pai fecha um
circuito. Escreva o programa do zero: mostre o cano que fecha o circuito
e o circuito inteiro, subindo de pai em pai. Depois a vila tira o cano
Ana-Davi; analise de novo. Examine os vizinhos em ordem de índice.

```text
Saída esperada:
Rede atual: o cano Davi-Ana fecha o circuito Ana - Beto - Cida - Davi - Ana
Rede nova: sem circuito
```

**Resposta esperada:** o cano Davi-Ana fecha Ana - Beto - Cida - Davi - Ana; sem o cano Ana-Davi, a rede vira árvore e não tem circuito.

---

**Exercício P2303** · ★☆☆ · Referência circular na planilha

Na planilha do orçamento, a fórmula de uma célula usa o valor de outras
(seta a -> b: a fórmula de a usa b). Na planilha de maio:

```text
A1 -> B1, B1 -> C1, C1 -> B2, B2 -> D1, D1 -> B1, A2 -> C2
```

O programa abaixo já tem a DFS de três cores pela metade. Complete a
função visita(u): além de achar a seta que chega num CINZA, ela guarda
em pai[] quem descobriu cada célula e, ao achar o ciclo, guarda ini (a
célula cinza) e fim (quem apontou para ela). A função confere já usa
ini, fim e pai[] para mostrar o ciclo.

```text
Saída esperada:
Planilha de maio: referência circular B1 -> C1 -> B2 -> D1 -> B1
Planilha de junho: sem referência circular
```

**Resposta esperada:** B1 -> C1 -> B2 -> D1 -> B1 em maio; em junho, sem a seta D1 -> B1, nenhum ciclo.

---

**Exercício P2304** · ★☆☆ · O manual do guarda-roupa

Montar o guarda-roupa tem sete passos (índices 0 a 6): separar, base,
laterais, prateleiras, portas, puxadores e fixar. As regras "a antes de
b" do manual são:

```text
separar -> base, base -> laterais, laterais -> prateleiras,
laterais -> portas, portas -> puxadores, prateleiras -> fixar,
portas -> fixar
```

Escreva kahn(rotulo) do zero: o Kahn com fila mostra a ordem de montagem.
Quando a fila esvazia antes de sair todo mundo, o manual tem ciclo: mostre
também os passos que ficaram travados (grau de entrada ainda maior que 0).
Chame para o manual certo e para a reimpressão com erro, que acrescentou a
regra puxadores -> laterais.

```text
Saída esperada:
Manual certo: separar base laterais prateleiras portas puxadores fixar
Manual com erro: separar base
  travados: laterais prateleiras portas puxadores fixar
```

**Resposta esperada:** com o erro só saem separar e base; os outros cinco ficam travados (laterais, portas e puxadores formam o ciclo, e prateleiras e fixar esperam por eles).

---

**Exercício P2305** · ★☆☆ · Os relógios da DFS

O programa abaixo monta, com a DFS, a ordem das etapas de publicar um
sistema (seta a -> b: a etapa a vem antes de b):

```text
lint -> testes, testes -> build, build -> deploy, banco -> deploy,
deploy -> aviso
```

Hoje ele não mostra nada. Instrumente-o como no Cormen: um relógio global
que avança 1 quando a DFS DESCOBRE um vértice (guarde em d[u]) e 1 quando
ela TERMINA o vértice (guarde em f[u]). Mostre d e f de cada etapa e a
ordem, com o f de cada uma entre parênteses: ela sai em ordem decrescente
de término.

```text
Saída esperada:
lint      d =  1  f = 10
testes    d =  2  f =  9
build     d =  3  f =  8
banco     d = 11  f = 12
deploy    d =  4  f =  7
aviso     d =  5  f =  6
Ordem: banco(12) lint(10) testes(9) build(8) deploy(7) aviso(6)
```

**Resposta esperada:** lint vai de 1 a 10; banco, que ninguém alcança, só é descoberto no 11 e termina no 12, por isso abre a ordem.

---

**Exercício P2306** · ★☆☆ · Fibra nas escolas rurais

A secretaria de educação vai ligar seis escolas rurais com fibra óptica:
Sede, Vila Amazônia, Caburi, Mocambo, Tracajá e Zé Açu (índices 0 a 5).
Os trechos possíveis (mão dupla, em km):

```text
Sede-Vila Amazônia 7, Sede-Caburi 12, Vila Amazônia-Caburi 2,
Vila Amazônia-Mocambo 9, Caburi-Mocambo 6, Caburi-Tracajá 10,
Mocambo-Tracajá 3, Mocambo-Zé Açu 4, Tracajá-Zé Açu 5, Sede-Zé Açu 15
```

Escreva o Kruskal do zero: um vetor de struct {a, b, km}, qsort do mais
curto para o mais longo e union-find com pai[] (sem compressão mesmo).
Mostre cada trecho aceito e cada trecho recusado, na ordem em que o
algoritmo os examina, e pare quando tiver V - 1 trechos.

```text
Saída esperada:
aceita Vila Amazônia-Caburi (2 km)
aceita Mocambo-Tracajá (3 km)
aceita Mocambo-Zé Açu (4 km)
recusa Tracajá-Zé Açu (5 km): fecharia ciclo
aceita Caburi-Mocambo (6 km)
aceita Sede-Vila Amazônia (7 km)
Total: 22 km
```

**Resposta esperada:** só Tracajá-Zé Açu é recusado; total 22 km.

---

**Exercício P2307** · ★☆☆ · As chaves do Prim

Uma usina vai levar energia a quatro comunidades ribeirinhas. O Prim
abaixo, em O(V²), já monta a rede a partir da Usina e mostra cada linha
que entra. Instrumente-o: depois de cada vértice entrar e atualizar os
vizinhos, mostre o vetor chave[] inteiro, com "-" para infinito e um "*"
colado em quem já está na rede. Use "%3d" para cada número, com um
espaço antes, e "   -" para infinito.

```text
Saída esperada:
entra Usina
  chave:   0*   6    3    -    9
entra Bom Jesus: Usina - Bom Jesus, 3 km
  chave:   0*   4    3*   7    8
entra Boa Vista: Bom Jesus - Boa Vista, 4 km
  chave:   0*   4*   3*   2    8
entra Santa Luzia: Boa Vista - Santa Luzia, 2 km
  chave:   0*   4*   3*   2*   5
entra São José: Santa Luzia - São José, 5 km
  chave:   0*   4*   3*   2*   5*
Total: 14 km
```

**Resposta esperada:** total de 14 km; a última linha de chaves é 0* 4* 3* 2* 5*.

---

**Exercício P2308** · ★☆☆ · Bellman-Ford rodada a rodada

O app de corrida dá um cupom no trecho Terminal -> Shopping (custo
R$ -2). Os trechos, de mão única, estão na lista do main numa ordem ruim
de propósito para o algoritmo: os trechos que saem da Casa vêm por último.

```text
Casa -> Shopping 8, Casa -> Terminal 5, Terminal -> Shopping -2,
Shopping -> Faculdade 4, Terminal -> Faculdade 9,
Faculdade -> Estágio 3, Shopping -> Estágio 10
```

Complete o laço das rodadas: em cada uma, relaxe os trechos na ordem da
lista; se nada mudou, mostre que parou e saia; se mudou, mostre o vetor
dist com a função mostra (já pronta). Faça no máximo V - 1 rodadas.

```text
Saída esperada:
rodada 0:   0   -   -   -   -
rodada 1:   0   8   5   -   -
rodada 2:   0   3   5  12  18
rodada 3:   0   3   5   7  13
rodada 4:   0   3   5   7  10
```

**Resposta esperada:** no fim, Shopping R$ 3, Terminal 5, Faculdade 7 e Estágio 10; o Estágio só chega no valor certo na rodada 4.

---

**Exercício P2309** · ★☆☆ · Floyd-Warshall quadro a quadro

Os tempos de ônibus (minutos, mão única) entre quatro bairros:

```text
Centro -> Adrianópolis 10, Adrianópolis -> Ponta Negra 25,
Centro -> Ponta Negra 40, Ponta Negra -> Cidade Nova 15,
Cidade Nova -> Centro 20, Adrianópolis -> Cidade Nova 30
```

Complete floyd(d): o Floyd-Warshall com o k no laço de fora e, depois de
cada k, a linha "Depois de k = SIGLA:" e a matriz (a função mostra está
pronta). É assim que a prova cobra: a matriz D(k) de cada rodada.

```text
Saída esperada:
Início:
       CEN  ADR  PNE  CNO
CEN      0   10   40    -
ADR      -    0   25   30
PNE      -    -    0   15
CNO     20    -    -    0
Depois de k = CEN:
       CEN  ADR  PNE  CNO
CEN      0   10   40    -
ADR      -    0   25   30
PNE      -    -    0   15
CNO     20   30   60    0
Depois de k = ADR:
       CEN  ADR  PNE  CNO
CEN      0   10   35   40
ADR      -    0   25   30
PNE      -    -    0   15
CNO     20   30   55    0
Depois de k = PNE:
       CEN  ADR  PNE  CNO
CEN      0   10   35   40
ADR      -    0   25   30
PNE      -    -    0   15
CNO     20   30   55    0
Depois de k = CNO:
       CEN  ADR  PNE  CNO
CEN      0   10   35   40
ADR     50    0   25   30
PNE     35   45    0   15
CNO     20   30   55    0
```

**Resposta esperada:** k = PNE não muda nada; na rodada CNO, Ponta Negra chega no Centro em 35 (15 + 20).

---

**Exercício P2310** · ★☆☆ · Quem recebe o recado

Na família, cada um repassa o recado só para algumas pessoas (mão
única): Ana -> Bia, Bia -> Caio, Caio -> Ana, Caio -> Davi, Edu -> Davi.
Escreva do zero o fecho transitivo pelo algoritmo de Warshall: o Floyd-
Warshall com 0 e 1 no lugar de números, em que alcanca[i][j] vira 1
quando alcanca[i][k] e alcanca[k][j] são 1. Mostre a matriz e, para cada
pessoa, quantas OUTRAS pessoas recebem o recado dela.

```text
Saída esperada:
      Ana Bia Caio Davi Edu
Ana     1   1    1    1   0   chega em 3
Bia     1   1    1    1   0   chega em 3
Caio    1   1    1    1   0   chega em 3
Davi    0   0    0    0   0   chega em 0
Edu     0   0    0    1   0   chega em 1
```

**Resposta esperada:** Ana, Bia e Caio chegam em 3 pessoas cada; Davi em nenhuma; Edu só em Davi.

### ★★☆ Para pensar

**Exercício P2311** · ★★☆ · Kosaraju nas rotas de barco

Oito portos do Amazonas têm barcos de mão única entre eles (seta a -> b:
tem barco de a para b). Um grupo de portos é FORTEMENTE CONEXO quando
dá para ir de qualquer um deles a qualquer outro, e voltar, só de barco.
O algoritmo de Kosaraju acha esses grupos com duas DFS:

```text
1. uma DFS no grafo original anota a ordem de TÉRMINO dos vértices;
2. uma DFS no grafo com as setas INVERTIDAS, começando pelos vértices
   do último a terminar para o primeiro: cada DFS nova pinta um grupo.
```

O programa já faz o passo 1 e monta a matriz inversa. Complete o passo
2: escreva dfs2(u, g) e o laço que a chama, e mostre os grupos (os
portos de cada um em ordem de índice).

```text
Saída esperada:
Término da 1ª DFS: Autazes Silves Itacoatiara Careiro Novo Airão Manacapuru Iranduba Manaus
Grupo 1: Manaus Iranduba Manacapuru
Grupo 2: Novo Airão Careiro
Grupo 3: Autazes Itacoatiara Silves
```

**Resposta esperada:** 3 grupos: Manaus, Iranduba e Manacapuru; Novo Airão e Careiro; Autazes, Itacoatiara e Silves.

---

**Exercício P2312** · ★★☆ · O alfabeto do idioma inventado

Num jogo, os elfos escrevem com as letras de sempre, mas a ordem do
alfabeto deles é outra. Você recebe listas de palavras JÁ em ordem
alfabética élfica. Comparando duas palavras vizinhas, a primeira letra
diferente diz quem vem antes ("cab" < "cad": b antes de d). Se uma é
prefixo da outra, não há informação.

```text
Lista 1: cab, cad, ae, aed, eb, bd
Lista 2: ba, bc, ca, ab
```

Escreva descobre(rotulo, palavras, n) do zero: mostre cada regra que a
lista dá e, com o Kahn sobre as 26 letras (só as que aparecem nas
palavras), o alfabeto élfico. Se o Kahn não consegue tirar todas as
letras, a lista é inconsistente. Escolha da fila: letras livres entram
em ordem de 'a' a 'z'.

```text
Saída esperada:
Lista 1
  cab < cad: b antes de d
  cad < ae: c antes de a
  aed < eb: a antes de e
  eb < bd: e antes de b
  alfabeto: caebd
Lista 2
  ba < bc: a antes de c
  bc < ca: b antes de c
  ca < ab: c antes de a
  lista inconsistente: as regras formam um ciclo
```

**Resposta esperada:** Lista 1 dá o alfabeto caebd; a Lista 2 tem o ciclo a antes de c e c antes de a.

---

**Exercício P2313** · ★★☆ · A trilha que vale mais pontos

No jogo de plataforma, você sai do Início e chega ao Chefão passando por
fases; cada passagem (só para a frente) dá pontos:

```text
Início -> Floresta 5, Início -> Caverna 3, Floresta -> Rio 6,
Caverna -> Rio 9, Floresta -> Castelo 2, Rio -> Castelo 4,
Rio -> Chefão 7, Castelo -> Chefão 8
```

Num grafo qualquer, o caminho MAIS LONGO é um problema difícil. Num DAG
ele é fácil: a mesma ideia do caminho mínimo em DAG, relaxando na ordem
topológica, mas guardando o MAIOR total. Escreva o programa do zero:
ordem topológica pelo Kahn, o maior total até cada fase e a trilha
campeã (refeita por pai[]).

```text
Saída esperada:
Ordem: Início Floresta Caverna Rio Castelo Chefão
Início: 0 pontos
Floresta: 5 pontos
Caverna: 3 pontos
Rio: 12 pontos
Castelo: 16 pontos
Chefão: 24 pontos
Melhor trilha: Início -> Caverna -> Rio -> Castelo -> Chefão
```

**Resposta esperada:** 24 pontos, pela Caverna (3 + 9 + 4 + 8), contra 23 pela Floresta.

---

**Exercício P2314** · ★★☆ · A descida do rio

Descendo o rio de caiaque, cada trecho gasta energia, mas as corredeiras
a favor EMPURRAM o caiaque e devolvem energia (custo negativo). Como o
rio só desce, o grafo é um DAG. O programa já calcula o gasto mínimo
com Bellman-Ford e conta quantas relaxações ele tenta.

Estenda: escreva dag(dist), que faz a ordem topológica (Kahn) e relaxa
as arestas que saem de cada vértice uma vez só, na ordem topológica,
contando as tentativas. Mostre as duas respostas lado a lado e as duas
contagens.

```text
Saída esperada:
Ponto        BF  DAG
Cabeceira     0    0
Pedral        4    4
Remanso       1    1
Cachoeira    -1   -1
Praia         0    0
Foz          -4   -4
Relaxações tentadas: Bellman-Ford 45, DAG 9
```

**Resposta esperada:** as duas colunas iguais (a Foz fica em -4) e 9 tentativas contra 45 do Bellman-Ford.

---

**Exercício P2315** · ★★☆ · O union-find que solta galhos

Ache o bug. O parque estadual vai ligar seis pontos com passarelas
(custo em R$ mil, mão dupla), gastando o mínimo. O Kruskal abaixo
compila e roda, mas a saída tem um ciclo (Portão-Lago, Portão-Mirante e
Lago-Mirante) e o Camping ficou de fora:

```text
Saída que aparece:
Portão-Lago (1)
Portão-Mirante (2)
Lago-Mirante (3)
Mirante-Gruta (4)
Gruta-Cachoeira (5)
Total: R$ 15 mil
```

O erro está numa linha só, na hora de juntar dois grupos. Conserte.

```text
Saída esperada:
Portão-Lago (1)
Portão-Mirante (2)
Mirante-Gruta (4)
Gruta-Cachoeira (5)
Cachoeira-Camping (6)
Total: R$ 18 mil
```

**Resposta esperada:** troque a linha por pai[ra] = rb; total R$ 18 mil, com Lago-Mirante recusada e Cachoeira-Camping aceita.

---

**Exercício P2316** · ★★☆ · O Prim preguiçoso e as sobras do heap

A prefeitura vai ligar cinco praças com cabo de Wi-Fi público (metros,
mão dupla). O heap de mínimo já está pronto: poe(item) e tira(). Escreva
o laço do Prim preguiçoso a partir da Matriz: o heap guarda arestas
(peso, de, para); ao tirar uma, se o "para" já está na rede, ela é uma
SOBRA (o vértice entrou por um caminho mais barato depois que ela foi
posta) e é descartada. Mostre cada item tirado e pare quando os cinco
estiverem na rede.

```text
Saída esperada:
tira Matriz-Porto (1): entra Porto
tira Porto-Feira (2): entra Feira
tira Matriz-Feira (4): descartada, Feira já está na rede
tira Feira-Escola (5): entra Escola
tira Escola-Ginásio (3): entra Ginásio
Total: 11 metros; sobraram 2 itens no heap
```

**Resposta esperada:** só Matriz-Feira (4) é descartada; total 11 metros e 2 itens ainda no heap no fim (Porto-Escola e Porto-Ginásio).

---

**Exercício P2317** · ★★☆ · A rota do BRT

O BRT liga cinco estações (minutos, mão dupla). O programa já calcula a
tabela de distâncias com Floyd-Warshall, mas o passageiro quer saber POR
ONDE ir. Estenda: acrescente a matriz prox[i][j], a primeira estação
depois de i no melhor caminho até j, atualize-a dentro do Floyd e
escreva rota(a, b), que mostra o tempo e o caminho. Mostre as rotas
Terminal -> Aeroporto, Universidade -> Rodoviária, Aeroporto -> Terminal
e Rodoviária -> Universidade.

```text
Saída esperada:
Terminal -> Aeroporto (17 min): Terminal -> Centro -> Rodoviária -> Aeroporto
Universidade -> Rodoviária (9 min): Universidade -> Aeroporto -> Rodoviária
Aeroporto -> Terminal (17 min): Aeroporto -> Rodoviária -> Centro -> Terminal
Rodoviária -> Universidade (9 min): Rodoviária -> Aeroporto -> Universidade
```

**Resposta esperada:** Terminal -> Aeroporto em 17 min pelo Centro e pela Rodoviária; a linha direta Terminal-Universidade (20) nunca é usada.

---

**Exercício P2318** · ★★☆ · Dijkstra e Bellman-Ford na mesma balança

Seis cidades do Pará (siglas BEL, CAS, BRA, CAP, SAL, ABA) estão ligadas
por estradas de mão única, todas com km positivos. O programa tem o
Dijkstra em O(V²) e conta quantas arestas ele olha. Estenda: escreva
bellman_ford(origem, dist), que varre a matriz inteira em cada rodada
(u de 0 a V - 1, v de 0 a V - 1), para cedo quando nada muda e soma em
olhadas_bf cada aresta que olha. Rode os dois a partir de CADA cidade,
mostre a tabela do Dijkstra, confira se as duas tabelas são iguais e
mostre as contagens.

```text
Saída esperada:
     BEL  CAS  BRA  CAP  SAL  ABA
BEL    0   70  190  160  220   60
CAS  370    0  120   90  150  430
BRA  270  340    0  430   50  330
CAP  280  350   30    0   60  340
SAL  220  290  410  380    0  280
ABA  420   50  170  140  200    0
As duas tabelas conferem
Arestas olhadas: Dijkstra 60, Bellman-Ford 170
```

**Resposta esperada:** as tabelas conferem; Dijkstra 60 arestas olhadas (6 origens × 10), Bellman-Ford 170.

---

**Exercício P2319** · ★★☆ · A cerca que fecha o curral

O vaqueiro estica arame entre sete mourões (M0 a M6), uma cerca por vez,
nesta ordem:

```text
M0-M1, M1-M2, M3-M4, M2-M3, M4-M0, M5-M6, M2-M5, M6-M1, M3-M0
```

Cada cerca que liga dois mourões JÁ ligados por arame fecha um curral
(um ciclo). Escreva do zero, com union-find (acha com compressão de
caminho), um programa que diz, a cada cerca, se ela fecha um curral ou
só estende o arame, e o total de currais. Sem DFS: o grafo cresce aresta
por aresta e o union-find responde cada uma em tempo quase constante.

```text
Saída esperada:
cerca 1 (M0-M1): só estende o arame
cerca 2 (M1-M2): só estende o arame
cerca 3 (M3-M4): só estende o arame
cerca 4 (M2-M3): só estende o arame
cerca 5 (M4-M0): fecha o curral 1
cerca 6 (M5-M6): só estende o arame
cerca 7 (M2-M5): só estende o arame
cerca 8 (M6-M1): fecha o curral 2
cerca 9 (M3-M0): fecha o curral 3
Currais fechados: 3
```

**Resposta esperada:** as cercas 5, 8 e 9 fecham currais; 3 no total (9 cercas - 6 que bastam para ligar 7 mourões).

---

**Exercício P2320** · ★★☆ · Quantos jeitos de descer a ladeira

Em Olinda, um bloco de carnaval quer descer do Alto da Sé até a Praia
sem subir nunca. As ladeiras (só de descida) ligam:

```text
Alto da Sé -> Amparo, Alto da Sé -> Misericórdia, Amparo -> Bonsucesso,
Misericórdia -> Bonsucesso, Misericórdia -> Carmo, Bonsucesso -> Varadouro,
Carmo -> Varadouro, Bonsucesso -> Praia, Varadouro -> Praia,
Carmo -> Praia, Amparo -> Carmo
```

Quantos trajetos diferentes chegam em cada ponto? Escreva do zero: ordem
topológica pelo Kahn e, nessa ordem, jeitos[v] += jeitos[u] para cada
ladeira u -> v, com jeitos[Alto da Sé] = 1. Mostre cada ponto na ordem
topológica com a sua contagem.

```text
Saída esperada:
Alto da Sé: 1
Amparo: 1
Misericórdia: 1
Bonsucesso: 2
Carmo: 2
Varadouro: 4
Praia: 8
```

**Resposta esperada:** 8 trajetos chegam à Praia.

### ★★★ Desafio

**Exercício P2321** · ★★★ · A segunda melhor rede

Cinco aldeias vão ser ligadas por rádio-internet (custo em R$ mil, mão
dupla). A árvore mínima é a primeira escolha, mas o órgão de controle
exige um plano B: a SEGUNDA MELHOR árvore geradora, a mais barata que
seja diferente da mínima. As ligações possíveis:

```text
Aldeia Nova-Boa Esperança 4, Aldeia Nova-Cajual 6,
Boa Esperança-Cajual 5, Boa Esperança-Daracuí 3, Cajual-Daracuí 7,
Cajual-Extrema 8, Daracuí-Extrema 9
```

Para grafo pequeno há um jeito direto: a segunda melhor árvore difere
da mínima em UMA aresta. Então, para cada aresta da árvore mínima, rode
o Kruskal de novo proibindo só ela e fique com o menor total. Escreva o
programa do zero: mostre a árvore mínima, o total de cada tentativa e a
troca que dá a segunda melhor (a primeira tentativa com o menor total).

```text
Saída esperada:
Árvore mínima: 20
  Boa Esperança-Daracuí (3)
  Aldeia Nova-Boa Esperança (4)
  Boa Esperança-Cajual (5)
  Cajual-Extrema (8)
sem Boa Esperança-Daracuí (3): 24
sem Aldeia Nova-Boa Esperança (4): 22
sem Boa Esperança-Cajual (5): 21
sem Cajual-Extrema (8): 21
Segunda melhor: 21, trocando Boa Esperança-Cajual (5) por Aldeia Nova-Cajual (6)
```

**Resposta esperada:** mínima 20; segunda melhor 21, trocando Boa Esperança-Cajual (5) por Aldeia Nova-Cajual (6). Tirar Cajual-Extrema também dá 21: o plano B nem sempre é único.

---

**Exercício P2322** · ★★★ · Arbitragem na casa de câmbio

A casa de câmbio publica quanto se recebe de cada moeda por 1 unidade de
outra (Real, Dólar, Euro, Libra, Peso). ARBITRAGEM é uma volta de trocas
que termina com mais dinheiro do que começou: o produto das taxas da
volta passa de 1. O truque do Cormen: com peso -log(taxa), produto maior
que 1 vira soma negativa, e arbitragem vira CICLO NEGATIVO.

O main já tem as 20 taxas. Escreva analisa(rotulo, t, n) do zero:
- Bellman-Ford com todas as distâncias começando em 0 (é como ter uma
origem imaginária ligada a todas as moedas) e um vetor ant[];
- se a M-ésima rodada (a extra) ainda melhora alguém, guarde essa moeda
x, ande M passos por ant[] (assim você cai dentro do ciclo) e recolha
o ciclo seguindo ant[] até voltar em x;
- mostre o ciclo na ordem das trocas e o fator (produto das taxas).
Na terça a casa corrigiu Euro -> Real de 5.50 para 5.40.

```text
Saída esperada:
Segunda-feira: arbitragem Dólar -> Euro -> Real -> Dólar
  fator do ciclo: 1.0120 (lucro de 1.20%)
Terça-feira: sem arbitragem
```

**Resposta esperada:** na segunda, Dólar -> Euro -> Real -> Dólar com fator 1.0120 (0,92 × 5,50 × 0,20); na terça, sem arbitragem.

```bash
gcc ~/LPEDC/material/P2322.c -o ~/LPEDC/material/P2322 -lm && ~/LPEDC/material/P2322
```

---

**Exercício P2323** · ★★★ · Kosaraju de mão trocada

Ache o bug. Uma rede social quer achar as "bolhas": grupos em que todo
mundo alcança todo mundo seguindo a relação "segue". Este Kosaraju
compila e roda, mas junta a rede inteira numa bolha só, e @dani nem
chega de volta em @ana:

```text
Saída que aparece:
Bolha 1: @ana @beto @caio @dani @enzo @fe @gabi
```

O erro está numa linha só. Conserte.

```text
Saída esperada:
Bolha 1: @ana @beto @caio
Bolha 2: @dani @enzo
Bolha 3: @fe @gabi
```

**Resposta esperada:** em dfs2, troque segue[u][v] por inversa[u][v]; saem 3 bolhas: @ana @beto @caio, @dani @enzo e @fe @gabi.

---

**Exercício P2324** · ★★★ · A carreta mais pesada

Cada estrada entre seis cidades tem um limite de peso (toneladas, mão
dupla). Uma carreta passa por um caminho se aguentar o trecho MAIS
FRACO dele. Para cada par de cidades, qual a carreta mais pesada que
consegue ir de uma à outra? As estradas:

```text
Manaus-Itacoatiara 40, Manaus-Humaitá 18, Itacoatiara-Humaitá 25,
Humaitá-Porto Velho 30, Itacoatiara-Porto Velho 12, Humaitá-Lábrea 22,
Porto Velho-Lábrea 35, Manaus-Tefé 15, Tefé-Lábrea 28
```

Escreva do zero uma variação do Floyd-Warshall (o caminho de GARGALO
máximo): passar por k vale min(cap[i][k], cap[k][j]), e fica o maior.
Use 0 para "sem estrada" e ignore a diagonal. Mostre a tabela com as
siglas MAO ITA HUM PVH LAB TEF e as duas perguntas do fim.

```text
Saída esperada:
     MAO ITA HUM PVH LAB TEF
MAO    -  40  25  25  25  25
ITA   40   -  25  25  25  25
HUM   25  25   -  30  30  28
PVH   25  25  30   -  35  28
LAB   25  25  30  35   -  28
TEF   25  25  28  28  28   -
Manaus -> Porto Velho: até 25 t
Tefé -> Lábrea: até 28 t
```

**Resposta esperada:** Manaus -> Porto Velho até 25 t (por Itacoatiara e Humaitá; a estrada Manaus-Humaitá aguenta só 18) e Tefé -> Lábrea até 28 t, a estrada direta.

---

**Exercício P2325** · ★★★ · Quantas ordens tem a reforma

Contar as ordenações topológicas com backtracking (assunto 0127) gasta
um passo por ORDEM: sem regra nenhuma, 12 tarefas teriam 12! = 479
milhões de ordens. A programação dinâmica conta sem listar: jeitos[S] é
quantas ordens existem para fazer PRIMEIRO exatamente o conjunto S de
tarefas (S guardado como bits de um int). Começa com jeitos[0] = 1 e,
para cada S e cada tarefa v fora de S cujos pré-requisitos estão todos
em S, soma jeitos[S] em jeitos[S | 1 << v].

Escreva do zero enumera(feitas) (o backtracking) e conta_pd(), com
pred[v] = bits dos pré-requisitos de v. Teste os três casos:

```text
Banheiro, 6 tarefas: 0->1, 0->2, 1->3, 3->4, 2->4, 4->5
Casa, 12 tarefas: 0->1, 0->2, 0->3, 1->4, 2->4, 3->5, 4->6, 5->6,
                  6->7, 6->8, 7->9, 8->10, 9->11, 10->11
Sem regras, 12 tarefas: só a PD (o backtracking demoraria demais)
```

```text
Saída esperada:
Banheiro (6 tarefas): backtracking 3, PD 3
Casa (12 tarefas): backtracking 120, PD 120
Sem regras (12 tarefas): PD 479001600
```

**Resposta esperada:** 3 ordens no banheiro, 120 na casa e 479001600 sem regras.

---

**Exercício P2326** · ★★★ · Onde o ciclo negativo contamina

Num jogo, atravessar portais (mão única) custa energia; alguns devolvem
energia (custo negativo). A volta Ponte -> Torre -> Mina -> Ponte custa
3 - 4 - 1 = -2: quem entra nela fica girando e a energia "mínima" de
tudo o que vem depois é -infinito. O programa abaixo já faz as V - 1
rodadas do Bellman-Ford e só mostra números. Estenda-o:
- na rodada extra, cada aresta que ainda melhora marca o destino;
- a partir de cada marcado, uma DFS espalha a marca por tudo o que ele
alcança (essas salas ficam em -infinito);
- mostre "-infinito", "inalcançável" ou o número de cada sala.

```text
Saída esperada:
Base   0
Ponte  -infinito
Torre  -infinito
Mina   -infinito
Vale   -infinito
Lago   6
Bosque 7
Ilha   inalcançável
```

**Resposta esperada:** Ponte, Torre, Mina e Vale em -infinito; Lago 6, Bosque 7, Ilha inalcançável.

---

**Exercício P2327** · ★★★ · O Prim que virou Dijkstra

Ache o bug. A operadora vai ligar cinco torres com o mínimo de cabo
(km, mão dupla). O código abaixo parece um Prim, mas a rede sai cara e
toda pendurada na Central:

```text
Saída que aparece:
Central - Morro: 5 km
Central - Vila: 6 km
Vila - Usina: 3 km
Central - Sítio: 9 km
Total: 23 km
```

Isso é a árvore de caminhos mínimos do Dijkstra, não a árvore geradora
mínima. O erro está no bloco que atualiza a chave dos vizinhos (duas
linhas). Conserte.

```text
Saída esperada:
Central - Morro: 5 km
Morro - Vila: 2 km
Vila - Usina: 3 km
Usina - Sítio: 1 km
Total: 11 km
```

**Resposta esperada:** compare e guarde só km[u][v]; total 11 km.

---

**Exercício P2328** · ★★★ · Três zonas de entrega

Uma rede de farmácias vai dividir nove bairros em 3 zonas de entrega,
com bairros parecidos juntos e zonas o mais separadas possível. As
coordenadas (km) estão no main; a distância é a de quarteirão,
|x1 - x2| + |y1 - y2|.

O Kruskal resolve: ordene todos os pares pela distância e vá juntando
grupos, mas PARE quando sobrarem 3. A próxima aresta que ligaria dois
grupos diferentes é o ESPAÇAMENTO, a menor distância entre zonas, e
esse corte é o que deixa o espaçamento máximo. Escreva do zero: monte as
36 arestas, ordene (empate: menor a, depois menor b), mostre as zonas
(na ordem do primeiro bairro de cada uma) e o espaçamento.

```text
Saída esperada:
Zona 1: Aleixo Flores Parque 10
Zona 2: Compensa Glória Santo Antônio
Zona 3: Japiim Coroado Distrito
Espaçamento: 4 km (Aleixo-Japiim)
```

**Resposta esperada:** Aleixo, Flores e Parque 10; Compensa, Glória e Santo Antônio; Japiim, Coroado e Distrito; espaçamento 4 km (Aleixo-Japiim).

---

**Exercício P2329** · ★★★ · Johnson em miniatura

O Dijkstra não aceita peso negativo, e rodar Bellman-Ford de cada origem
custa O(V² E). O algoritmo de Johnson faz um Bellman-Ford só e depois
V Dijkstras:

```text
1. calcule h[v], a menor distância de uma origem imaginária q (ligada
   a todos com peso 0) até v: é o Bellman-Ford com h[] começando em 0;
2. troque cada peso por w'(u, v) = w(u, v) + h[u] - h[v], que nunca é
   negativo;
3. rode o Dijkstra com w' de cada origem e desfaça a troca:
   d(u, v) = d'(u, v) - h[u] + h[v].
```

O programa já tem dijkstra(o, peso, dist) e floyd(d) para conferir.
Complete o main com os três passos: mostre h, os pesos novos (na ordem
u, v de 0 a 4), a tabela final e se ela bate com a do Floyd-Warshall.

```text
Saída esperada:
h: A=0 B=0 C=-2 D=0 E=-1
Pesos novos: AB=3 AC=6 AE=6 BC=0 CD=0 DB=1 DE=0 EC=4
      A   B   C   D   E
A     0   3   1   3   2
B     -   0  -2   0  -1
C     -   3   0   2   1
D     -   1  -1   0  -1
E     -   6   3   5   0
Floyd-Warshall confere
```

**Resposta esperada:** h = 0, 0, -2, 0, -1; a linha de A fica 0 3 1 3 2 e o Floyd-Warshall confere.

---

**Exercício P2330** · ★★★ · Quantas ruas novas no centro histórico

No centro histórico, todas as ruas são de mão única. Hoje não dá para
ir de qualquer largo a qualquer outro. A prefeitura quer abrir o MÍNIMO
de ruas novas (também de mão única) para que dê. As ruas:

```text
Sé -> Carmo, Carmo -> Rosário, Rosário -> Sé, Rosário -> Mercado,
Mercado -> Teatro, Teatro -> Mercado, Carmo -> Matriz,
Cais -> Matriz, Estação -> Feira, Feira -> Estação, Estação -> Sé
```

O resultado clássico: encolha cada componente fortemente conexo num
ponto só (o grafo vira um DAG). Conte as FONTES (grupos onde nenhuma
rua chega de fora) e os SUMIDOUROS (de onde nenhuma rua sai para
fora). Se houver mais de um grupo, a resposta é max(fontes,
sumidouros); com um grupo só, 0. Escreva do zero: Kosaraju, a marcação
de quem entra e quem sai de cada grupo, e a resposta.

```text
Saída esperada:
Grupo 1: Estação Feira (ninguém chega)
Grupo 2: Cais (ninguém chega)
Grupo 3: Sé Carmo Rosário
Grupo 4: Matriz (não sai)
Grupo 5: Mercado Teatro (não sai)
Fontes: 2, sumidouros: 2
Ruas novas, no mínimo: 2
```

**Resposta esperada:** 5 grupos, 2 fontes ({Estação, Feira} e {Cais}), 2 sumidouros ({Matriz} e {Mercado, Teatro}): 2 ruas novas.

---

## Desafios do módulo

Resolva estes problemas no papel. Quando fizer sentido, confira num arquivo
`.c` seu. Os problemas misturam os assuntos do módulo.

**1. Três cores à mão.** Grafo dirigido: A → B, A → C, B → C, C → D, D → B.
Rode a DFS de três cores a partir de A, examinando os vizinhos em ordem
alfabética. Existe ciclo? Qual é a seta que o denuncia, e quem está cinza
nesse momento?

<details><summary>Resposta</summary>

Existe. A DFS entra em A, B, C e D, e os quatro ficam cinza. D olha B, que
está **cinza**. Então a seta **D → B** fecha o ciclo **B → C → D → B**. A seta
A → C seria examinada depois, e a DFS nem chega a olhar para ela. Aqui um
`visitado[]` simples também acharia o ciclo, mas só por coincidência. Troque
D → B por A → D: o `visitado[]` avisaria "ciclo" sem haver nenhum.

</details>

**2. Quantas ordens?** DAG: 0 → 2, 1 → 2, 2 → 3, 2 → 4. Quantas ordenações
topológicas existem? Qual o Kahn com fila mostra?

<details><summary>Resposta</summary>

**4**. O 0 e o 1 vêm antes do 2, em qualquer ordem (2 jeitos). O 3 e o 4 vêm
depois, em qualquer ordem (2 jeitos). Isso dá 2 × 2. O Kahn mostra
**0 1 2 3 4**. O vértice 2 é um "gargalo": todos os outros vêm antes dele ou
depois dele.

</details>

**3. Kruskal na rede do poço.** Refaça a rede de canos do assunto 0153 com
Kruskal. Em que ordem os canos entram? O total muda?

<details><summary>Resposta</summary>

A ordem é: Cida-Davi 2, Ana-Beto 3, Poço-Ana 4, Davi-Elza 4, Beto-Cida 5.
Depois disso já são 5 canos. O total é **18 m**, o mesmo do Prim, com os mesmos
canos. Só a ordem muda. O Kruskal começa pelo cano mais curto do mapa inteiro,
longe do Poço. O Prim cresce a partir do Poço.

</details>

**4. Quantas árvores mínimas?** Triângulo A-B (1), B-C (2), A-C (2), mais
C-D (3). Quantas árvores geradoras mínimas existem e qual o custo?

<details><summary>Resposta</summary>

**Duas**, as duas com custo **6**: {A-B, B-C, C-D} e {A-B, A-C, C-D}. B-C e
A-C empatam, então qualquer uma das duas pode entrar. Com todos os pesos
diferentes, a árvore mínima seria única.

</details>

**5. Somar uma constante resolve?** Alguém propõe: "para usar Dijkstra com
pesos negativos, some 10 em todos os pesos". Teste no grafo S → A (-2),
A → T (3), S → T (2).

<details><summary>Resposta</summary>

**Não resolve.** O certo é S → A → T, com custo **1**. Somando 10, S → A vira 8
e A → T vira 13, total 21. Já S → T vira 12, e o Dijkstra escolhe S → T. Somar
uma constante aumenta mais o custo dos caminhos com mais arestas, e por isso a
ordem entre os caminhos muda. Para pesos negativos existe o Bellman-Ford. Para
todos os pares existe o algoritmo de Johnson, que recalcula os pesos com uma
rodada de Bellman-Ford.

</details>

**6. Rodadas no pior caso.** Um caminho 0 → 1 → 2 → 3 → 4 → 5, todas as
arestas com peso 1. Quantas rodadas o Bellman-Ford com parada antecipada faz
com a lista na ordem do caminho? E com a lista invertida?

<details><summary>Resposta</summary>

Na ordem do caminho: **2**. A primeira rodada já acerta tudo, e a segunda
confirma que nada mudou. Com a lista invertida: **5**. Cada rodada acerta uma
aresta do caminho, e a quinta já é a última permitida (V - 1). É o que o A308
mede.

</details>

**7. Floyd-Warshall à mão.** Grafo dirigido: A → B 5, B → C 2, A → C 9, C → A 3.
Dê a matriz depois de cada rodada (k = A, B, C).

<details><summary>Resposta</summary>

Com k = A, C → B passa a valer 3 + 5 = **8**. Com k = B, A → C cai de 9 para
5 + 2 = **7**. Com k = C, B → A passa a valer 2 + 3 = **5**. Matriz final,
linhas A, B, C: **(0, 5, 7)**, **(5, 0, 2)**, **(3, 8, 0)**.

</details>

**8. Qual algoritmo?** Para cada pergunta, diga o algoritmo: (a) ligar 500
casas com o mínimo de cabo; (b) a ordem de compilar os módulos de um
projeto; (c) achar uma sequência de trocas de moeda que dá lucro; (d) a
tabela de distâncias entre 50 cidades; (e) quantos grupos de amigos existem,
com amizades chegando a toda hora; (f) o GPS de uma cidade, sem pesos
negativos.

<details><summary>Resposta</summary>

- (a) **Kruskal ou Prim**.
- (b) **Ordenação topológica** (Kahn ou DFS).
- (c) **Bellman-Ford** com pesos -log(taxa), procurando ciclo negativo (A307).
- (d) **Floyd-Warshall** (50³ = 125 mil passos).
- (e) **Union-find** (A300).
- (f) **Dijkstra** com heap.

</details>

**9. Caminho crítico.** Tarefas com duração em dias: A (3); B (2), depois de A;
C (4), depois de A; D (1), depois de B e de C. Qual o prazo mínimo com
equipes em paralelo? Qual o caminho crítico? Quantos dias a tarefa B pode
atrasar sem atrasar a obra?

<details><summary>Resposta</summary>

O prazo é de **8 dias**. A termina no dia 3 e C termina no dia 7. D começa no
dia 7 e termina no 8. O caminho crítico é **A → C → D**. B pode começar no dia
3 e precisa terminar até o dia 7, quando D começa. Como B dura 2 dias, tem **2
dias de folga**. É o E904 com uma conta a mais, a do "mais tarde possível",
feita de trás para a frente.

</details>

**10. Semestres com prioridade.** No E934, escolher as disciplinas pelo índice
deu 5 semestres. Calcule, para cada disciplina, a "altura": o tamanho da
maior corrente de pré-requisitos que ainda vem depois dela. Escolhendo
sempre as de maior altura, quantos semestres são necessários?

<details><summary>Resposta</summary>

As alturas são: Algoritmos 3 (Estruturas, Redes, TCC), Cálculo I 2, Estruturas
2, Cálculo II 1, Redes 1, Física 0, Inglês 0, TCC 0. Os semestres, com o empate
decidido pelo índice, ficam: {Algoritmos, Cálculo I}, {Estruturas, Cálculo II},
{Redes, Inglês}, {TCC, Física}. São **4**. A altura sai de uma DFS que guarda
os resultados já calculados: altura(u) = 1 + maior altura dos sucessores (0 se
não tem nenhum).

</details>

**11. Floresta pelo Kruskal.** Você roda o Kruskal até o fim da lista num grafo
com 10 vértices e ele aceita 7 arestas. Quantos componentes o grafo tem? E
se o grafo tivesse 15 arestas no total, quantas formariam ciclo?

<details><summary>Resposta</summary>

Cada aresta aceita junta dois grupos, então sobram 10 - 7 = **3 componentes**.
Das 15 arestas, 7 entraram e **8** foram recusadas porque fechavam ciclo.
Quando roda até o fim da lista, o Kruskal também conta componentes, como o
union-find do A300.

</details>

## Questões do POSCOMP

Questões reais do POSCOMP (SBC) sobre este módulo. O enunciado está no caderno oficial: abra o link, resolva e confira o gabarito.

| Ano | Questão | Assunto | Gabarito | Prova |
| --- | --- | --- | --- | --- |
| 2019 | 36 | Modelagem de mapa rodoviário, caminho mínimo | C | [caderno](https://www.sbc.org.br/wp-content/uploads/2025/02/0518.002_Exame_POSCOMP_2019.pdf) |
| 2025 | 49 | Ordenação topológica de grafo acíclico dirigido | a conferir no gabarito oficial | [caderno](https://www2.uesb.br/curso/cienciadacomputacao/wp-content/uploads/2026/05/caderno_2025.pdf) |

O gabarito oficial de 2025 não estava disponível quando este material foi montado.

## Questões no estilo da prova

Questões objetivas no formato da Prova de Conhecimentos do PPGI, com uma
alternativa certa cada. As questões 1 e 2 usam o mesmo grafo **não dirigido**,
com estas arestas e pesos:

```text
A-B 4   A-C 1   B-C 2   B-D 5   C-D 8
C-E 10  D-E 2   D-F 6   E-F 3
```

**1.** Rodando o Kruskal nesse grafo, qual é a **primeira** aresta
rejeitada e qual o peso total da árvore geradora mínima?

- (A) C-D, total 13
- (B) A-B, total 12
- (C) D-F, total 14
- (D) A-B, total 13
- (E) B-D, total 13

<details><summary>Gabarito</summary>

**(D).** Na ordem dos pesos, A-C 1, B-C 2, D-E 2 e E-F 3 entram. A-B 4
fecharia o ciclo A-C-B, porque A e B já estão no mesmo conjunto. Ela é a
primeira rejeitada. Depois B-D 5 entra e completa as V - 1 = 5 arestas. O
total é 1 + 2 + 2 + 3 + 5 = 13. B-D não pode ser rejeitada, porque é a ligação
mais barata entre {A, B, C} e {D, E, F}. Veja 0152.

</details>

**2.** No mesmo grafo, o Prim a partir de A acrescenta as arestas em que
ordem?

- (A) A-C, C-B, B-D, D-E, E-F
- (B) A-C, B-C, D-E, E-F, B-D
- (C) A-C, C-B, A-B, B-D, D-E
- (D) A-B, B-C, B-D, D-E, E-F
- (E) A-C, C-B, C-D, D-E, E-F

<details><summary>Gabarito</summary>

**(A).** O Prim mantém uma árvore só e sempre pega a aresta mais leve que sai
dela. De {A}, pega A-C 1. De {A, C}, pega C-B 2. De {A, B, C}, a mais leve
para fora é B-D 5, porque C-D custa 8 e C-E custa 10. Depois vêm D-E 2 e
E-F 3. O total é o mesmo do Kruskal (13), em outra ordem. A alternativa B é a
ordem do **Kruskal**. Veja 0153.

</details>

**3.** No grafo dirigido com as arestas A→B, A→C, B→D, C→D, D→E, C→F e
F→E, qual sequência **não** é uma ordenação topológica?

- (A) A, B, C, D, F, E
- (B) A, C, F, B, D, E
- (C) A, C, B, F, D, E
- (D) A, C, B, D, F, E
- (E) A, B, C, F, E, D

<details><summary>Gabarito</summary>

**(E).** A aresta D→E exige D antes de E, e em (E) o E vem antes do D. As
outras sequências respeitam todas as setas, o que mostra que a ordenação
topológica raramente é única. No Cormen, ela sai da DFS em ordem decrescente
do tempo de término. O Kahn dá outra ordem válida. Veja 0151.

</details>

**4.** O Bellman-Ford roda a partir de `s` no grafo dirigido com as arestas
s→a (2), a→b (3), c→d (-3) e d→c (1). O que ele devolve?

- (A) FALSO, porque há um ciclo de peso negativo (c, d, c).
- (B) VERDADEIRO, com `a.d = 2`, `b.d = 5` e `c.d = d.d = ∞`.
- (C) VERDADEIRO, com `c.d = -∞` e `d.d = -∞`.
- (D) Ele não termina, porque as distâncias de c e d caem sem parar.
- (E) FALSO, porque há uma aresta de peso negativo.

<details><summary>Gabarito</summary>

**(B).** O ciclo c→d→c pesa -2, mas não é **alcançável** a partir de `s`. Por
isso `c.d` e `d.d` continuam ∞, nenhuma aresta melhora na rodada extra, e o
algoritmo devolve VERDADEIRO. Ele sempre termina, porque faz V - 1 rodadas
fixas, e aceita pesos negativos. Só devolve FALSO quando há ciclo negativo
alcançável. Acrescente b→c (1) e a resposta vira FALSO. Veja 0154.

</details>

**5.** Sobre caminhos mínimos, analise as afirmações.

- I. O Dijkstra funciona com pesos negativos, desde que não haja ciclo
  negativo.
- II. O Floyd-Warshall custa Θ(V³) de tempo e Θ(V²) de memória.
- III. Num DAG com pesos negativos, relaxar as arestas na ordem topológica dá
  os caminhos mínimos em O(V + E).

Marque a alternativa **CORRETA**.

- (A) I, apenas.
- (B) I e II, apenas.
- (C) II e III, apenas.
- (D) I e III, apenas.
- (E) I, II e III.

<details><summary>Gabarito</summary>

**(C).** A I é falsa: o Dijkstra pode errar com qualquer peso negativo, mesmo
sem ciclo negativo (veja o exemplo do motoboy no 0154). O algoritmo que aceita
pesos negativos sem ciclo negativo é o Bellman-Ford, em O(V · E). A II vale:
são três laços de V voltas e uma matriz V × V. A III vale: no DAG não há
ciclo, e cada vértice é relaxado depois de todos os seus antecessores. Veja
0151, 0154 e 0155.

</details>

**6.** O Floyd-Warshall roda no grafo dirigido com os vértices 1 a 4 e as
arestas 1→2 (3), 1→3 (8), 2→3 (2), 2→4 (7), 3→4 (1) e 4→1 (2). Seja
`d14^(k)` a distância de 1 a 4 usando como passagem só os vértices 1..k.
Quanto valem `d14^(2)` e `d14^(4)`?

- (A) ∞ e 6
- (B) 10 e 10
- (C) 7 e 6
- (D) 9 e 6
- (E) 10 e 6

<details><summary>Gabarito</summary>

**(E).** Não há aresta 1→4, então `d14^(0) = d14^(1) = ∞`. Com o 2 liberado,
1→2→4 = 3 + 7 = 10. Com o 3 liberado, 1→2→3→4 = 3 + 2 + 1 = 6. Liberar o 4 não
melhora. Veja 0155.

</details>

**7.** O programa roda uma DFS com cores (0 branco, 1 cinza, 2 preto) no
grafo dirigido com as arestas 0→1, 1→2, 2→0, 0→3, 3→4, 4→3 e 2→4, e conta as
arestas que chegam a um vértice **cinza**. O que ele mostra?

```c
#include <stdio.h>

int g[5][5], cor[5], voltas = 0;

void dfs(int u) {
    cor[u] = 1;
    for (int v = 0; v < 5; v++) {
        if (!g[u][v]) continue;
        if (cor[v] == 1) voltas++;
        else if (cor[v] == 0) dfs(v);
    }
    cor[u] = 2;
}

int main(void) {
    int e[][2] = {{0, 1}, {1, 2}, {2, 0}, {0, 3}, {3, 4}, {4, 3}, {2, 4}};
    for (int k = 0; k < 7; k++) g[e[k][0]][e[k][1]] = 1;
    for (int u = 0; u < 5; u++)
        if (cor[u] == 0) dfs(u);
    printf("%d\n", voltas);
    return 0;
}
```

- (A) 0
- (B) 1
- (C) 2
- (D) 3
- (E) 4

<details><summary>Gabarito</summary>

**(C).** A DFS desce por 0, 1 e 2. Do 2, a aresta 2→0 chega a um vértice
cinza. É a primeira aresta de retorno, e ela fecha o ciclo 0, 1, 2. A aresta
2→4 é de árvore: o 4 ainda é branco, e a DFS desce por ele. Do 4, ela vai para
o 3, que é branco. Do 3, a aresta 3→4 chega ao 4, que está cinza. É a segunda
aresta de retorno, e ela fecha o ciclo 3, 4. A aresta 4→3 já foi tratada como
aresta da árvore, e 0→3 chega depois ao 3, já preto. Uma seta para um vértice
cinza, que ainda está na pilha, significa ciclo. Veja 0150.

</details>

**8.** Quantos componentes **fortemente conexos** tem o grafo dirigido com
os vértices 1 a 8 e as arestas 1→2, 2→3, 3→1, 3→4, 4→5, 5→4, 5→6, 6→7,
7→8 e 8→6?

- (A) 1
- (B) 2
- (C) 4
- (D) 3
- (E) 8

<details><summary>Gabarito</summary>

**(D).** Os componentes são {1, 2, 3}, {4, 5} e {6, 7, 8}. Dentro de cada
grupo, todo vértice alcança todos os outros seguindo as setas. As setas 3→4 e
5→6 só vão para a frente, então os grupos não se juntam. Se você ignora a
direção, o grafo é um componente só (A). Essa é a conectividade **fraca**.
Veja 0150.

</details>

**9.** Sobre árvores geradoras mínimas (MST) de um grafo conexo e não
dirigido, analise as afirmações.

- I. Se todos os pesos forem distintos, a MST é única.
- II. Com pesos repetidos, o Kruskal e o Prim podem devolver árvores
  diferentes, mas sempre com o mesmo peso total.
- III. A MST sempre dá o caminho mínimo entre quaisquer dois vértices.
- IV. A MST sempre contém a aresta de maior peso do grafo.

Marque a alternativa **CORRETA**.

- (A) I e II, apenas.
- (B) II e III, apenas.
- (C) III e IV, apenas.
- (D) I, II e IV, apenas.
- (E) I, II, III e IV.

<details><summary>Gabarito</summary>

**(A).** I e II vêm da propriedade do corte: a aresta leve que cruza um corte
é segura, e com empates há mais de uma MST com o mesmo total. A III é falsa:
no 0153, a árvore do Dijkstra gasta 21 m e a do Prim, 18 m. A IV é falsa: a
aresta mais pesada de um ciclo, se for a única com aquele peso, não entra em
MST nenhuma. Veja 0152 e 0153.

</details>

**10.** Qual a complexidade do Kruskal (com union-find por posto e
compressão de caminho) e do Prim com heap binário, num grafo com `V`
vértices e `E` arestas?

- (A) O(V²) e O(E²)
- (B) O(E log V) e O(E log V)
- (C) O(V · E) e O(V³)
- (D) O(E) e O(V)
- (E) O(E log E) e O(V²) obrigatoriamente

<details><summary>Gabarito</summary>

**(B).** No Kruskal, a parte mais cara é a ordenação: O(E log E), que é igual
a O(E log V) porque E < V². O Prim faz até E operações no heap, e cada uma
custa O(log V). O Prim que custa O(V²) é o que usa vetor em vez de heap, bom
para grafo denso (o A305). Com um heap de Fibonacci, o Prim chega a
O(E + V log V). Veja 0152 e 0153.

</details>

## Para ler mais

- CORMEN, T. H.; LEISERSON, C. E.; RIVEST, R. L.; STEIN, C. *Algoritmos: teoria e prática*. 4. ed. Rio de Janeiro: GEN LTC, 2024. Cap. 20 (busca em profundidade, ordenação topológica e componentes fortemente conexos), cap. 21 (árvores geradoras mínimas: Kruskal e Prim), cap. 22 (caminhos mínimos de fonte única: Bellman-Ford, DAG e Dijkstra) e cap. 23 (caminhos mínimos entre todos os pares: Floyd-Warshall).
- ZIVIANI, N. *Projeto de algoritmos: com implementações em Pascal e C*. 3. ed. rev. e ampl. São Paulo: Cengage Learning, 2010. Cap. 7 (algoritmos em grafos: busca em profundidade e em largura, ordenação topológica, componentes fortemente conectados, árvore geradora mínima e caminhos mais curtos).
- LINTZMAYER, C. N.; MOTA, G. O. *Análise de algoritmos e de estruturas de dados*. Santo André: UFABC; São Paulo: IME-USP, 2023. Rascunho. Capítulos sobre grafos, árvores geradoras mínimas e caminhos mínimos.
- SZWARCFITER, J. L.; MARKENZON, L. *Estruturas de dados e seus algoritmos*. 3. ed. Rio de Janeiro: LTC, 2010. Seção sobre ordenação topológica.
- TENENBAUM, A. M.; LANGSAM, Y.; AUGENSTEIN, M. J. *Estruturas de dados usando C*. São Paulo: Makron Books, 1995. Cap. 8: grafos e suas aplicações (fecho transitivo, Warshall, árvore geradora mínima, escalonamento por contagem).
- FEOFILOFF, P. *Algoritmos para grafos*. São Paulo: IME-USP. Disponível em: <https://www.ime.usp.br/~pf/algoritmos_para_grafos/>.
- FEOFILOFF, P. *Algoritmos em linguagem C*. Rio de Janeiro: Elsevier, 2009.
- SEDGEWICK, R.; WAYNE, K. *Algorithms*. 4. ed. Boston: Addison-Wesley, 2011. Seções 4.2 (grafos dirigidos), 4.3 (árvores geradoras mínimas) e 4.4 (caminhos mínimos). Disponível em: <https://algs4.cs.princeton.edu/>.
- KRUSKAL, J. B. On the shortest spanning subtree of a graph and the traveling salesman problem. *Proceedings of the American Mathematical Society*, v. 7, n. 1, p. 48-50, 1956.
- PRIM, R. C. Shortest connection networks and some generalizations. *Bell System Technical Journal*, v. 36, n. 6, p. 1389-1401, 1957.
- BELLMAN, R. On a routing problem. *Quarterly of Applied Mathematics*, v. 16, n. 1, p. 87-90, 1958.
- FLOYD, R. W. Algorithm 97: shortest path. *Communications of the ACM*, v. 5, n. 6, p. 345, 1962.
- KAHN, A. B. Topological sorting of large networks. *Communications of the ACM*, v. 5, n. 11, p. 558-562, 1962.
- CPPREFERENCE. *qsort, qsort_s* e *INFINITY*. Disponível em: <https://en.cppreference.com/w/c/algorithm/qsort>.
