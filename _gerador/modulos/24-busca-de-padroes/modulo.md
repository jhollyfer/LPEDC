# Módulo 24 · Busca de padrões em texto

Este módulo ensina a achar um **padrão** de `m` letras num **texto** de `n`
letras. São quatro algoritmos: força bruta, KMP, Horspool e Rabin-Karp. No
fim, um **mini-grep** compara os quatro. Você vai usar strings (0041), hashing
(0105) e ponteiros para função (0050). O módulo é um complemento: o conteúdo
não cai direto na prova do PPGI.

## O que você vai aprender

- a **força bruta** e o `strstr`: ocorrências sobrepostas e a armadilha do
  `size_t`
- o **KMP**: bordas, tabela π e busca em O(n + m), sem voltar no texto
- o **Horspool**: como comparar da direita para a esquerda e saltar com uma
  tabela de 256 posições
- o **Rabin-Karp**: hash rolante, contas com resto (aritmética modular) e
  falsos positivos
- como comparar algoritmos por **comparações de letra** e por `clock()`

## Antes de começar

Revise strings (0041), ponteiros (0047), `size_t` (0003), análise de custo
(0072), invariantes (0073), hashing (0105) e ponteiros para função (0050).

Nos diagramas, o texto é uma fileira de gavetas com o padrão embaixo. As cores
querem dizer o seguinte:

- **verde**: letra que bateu ou ocorrência achada;
- **vermelha**: letra que falhou, ou falso positivo;
- **amarela**: letra que decide o próximo passo;
- **roxa**: o padrão;
- **azul**: texto ainda não comparado;
- **cinza**: texto que não precisou ser olhado.

Os exemplos contam **comparações de letra**, que dão o mesmo número em qualquer
máquina. O tempo de relógio só aparece no A321. No 0161, os algoritmos passam
para o TAD `padroes.h`, que você compila junto com os exemplos da pasta. Todos
os algoritmos trabalham com **bytes**. Por isso uma letra acentuada em UTF-8
não pode ser usada direto como índice (0159).

{{indice}}

---

{{assuntos}}

---

## Desafios do módulo

Estes problemas fecham o módulo e misturam os assuntos. Escreva em C e rode
com as flags de estudo.

**1. O curinga.** Adapte a força bruta para aceitar `?` no padrão, valendo
qualquer letra. Procure `c?sa` em `"casa cosa cesta case"`.

<details><summary>Resposta</summary>

A única mudança é a comparação do laço de dentro. A letra casa se
`padrao[j] == '?' || padrao[j] == texto[i + j]`. As ocorrências ficam em **0**
("casa") e **5** ("cosa"). "cesta" falha no `t` e "case" falha no `e`. O KMP e
o Horspool não se adaptam com essa facilidade, porque a tabela π e a de saltos
supõem que cada letra do padrão é uma letra só.

</details>

**2. Quantas, afinal?** Num texto com mil letras `a`, quantas ocorrências de
`aa` existem contando as sobrepostas? E sem contar? Quantas comparações a força
bruta faz?

<details><summary>Resposta</summary>

Contando as sobrepostas: **999**, uma para cada `i` de 0 a 998. Sem contar as
sobrepostas, quer dizer, recomeçando em `i + m` depois de achar: **500**. A
força bruta testa os 999 alinhamentos e compara as 2 letras em todos. São
**1998** comparações. Aqui ela faz o máximo possível, porque todo alinhamento é
uma ocorrência.

</details>

**3. A tabela π de um nome.** Calcule a tabela π de `paraparapa` e diga qual é
a maior borda da palavra inteira.

<details><summary>Resposta</summary>

`pi = 0 0 0 0 1 2 3 4 5 6`. A maior borda tem **6** letras: `parapa`, que é o
começo e também o fim de `paraparapa`. A borda seguinte sai da própria tabela:
`pi[5] = 2`, que é `pa`. O menor período é `10 - 6 = 4` ("para"). Mas 4 não
divide 10, então a palavra não é uma repetição exata: sobra um "pa".

</details>

**4. O salto perfeito.** Um texto de 3000 letras não tem nenhum `x`, `y` ou `z`.
Quantos alinhamentos e quantas comparações o Horspool faz para procurar `xyz`?
E a força bruta?

<details><summary>Resposta</summary>

Toda letra sob a última posição do padrão está fora do padrão, então todo
salto é 3. Os alinhamentos são `i = 0, 3, ..., 2997`, **1000** ao todo. Cada um
faz 1 comparação, o que dá **1000** comparações. A força bruta testa os 2998
alinhamentos, com uma comparação cada, porque o `x` nunca bate. São **2998**.
Esse é o melhor caso do Horspool, `n / m`.

</details>

**5. Rotação.** Escreva `bool eh_rotacao(const char *a, const char *b)`, que diz
se `b` é `a` "girada" (como `drape` é `pedra` girada). Use uma busca de padrão,
em O(n).

<details><summary>Resposta</summary>

Se os tamanhos são diferentes, não é rotação. Se são iguais, monte `a + a`
(por exemplo, `pedrapedra`) e procure `b` nela com o KMP. Isso funciona porque
toda rotação de `a` aparece dentro de `a + a`. `drape` aparece na posição 2,
então **é** rotação. `perda` não aparece, então **não é**. Com o KMP o custo é
O(n). Com a força bruta, pode chegar a O(n²).

</details>

**6. Quase igual.** Procure `casa` em `"a cosa e a caza na casa"` aceitando
**até uma letra diferente** (o mesmo tamanho, sem inserir nem apagar).

<details><summary>Resposta</summary>

Use uma força bruta que conta as diferenças de cada alinhamento e desiste
quando passa de 1. Aparecem `cosa` na posição **2**, `caza` na **11** e `casa`
(exata) na **19**. O KMP, o Horspool e o Rabin-Karp supõem casamento exato. A
busca aproximada é outra família de algoritmos, que começa na distância de
edição do assunto 0142.

</details>

**7. Vários tamanhos.** O filtro de spoiler do A320 só funciona com palavras do
mesmo tamanho. Como estender o Rabin-Karp para `{"final", "morre", "vilao",
"mata", "beijo"}`?

<details><summary>Resposta</summary>

Agrupe os padrões por tamanho. Aqui são 5 letras (`final`, `morre`, `vilao`,
`beijo`) e 4 letras (`mata`). Passe pelo texto uma vez com janela rolante de 5
e outra vez com janela de 4. Você também pode fazer as duas no mesmo laço, com
dois hashes rolando juntos. Com `k` tamanhos diferentes, o custo é O(k·n) mais
as conferências. Para dezenas de tamanhos, a estrutura certa é uma trie com
ligações de falha. Esse é o algoritmo de Aho-Corasick, um "KMP para vários
padrões".

</details>

**8. O pior caso do Rabin-Karp.** Mostre um texto e um padrão em que o
Rabin-Karp faz `(n - m + 1) · m` comparações de letra, por maior que seja o
`q`.

<details><summary>Resposta</summary>

Texto `aaaa...a` e padrão `aaa`. Todas as janelas são iguais ao padrão, então
todos os hashes batem. E **não são** falsos positivos: cada conferência é
necessária e compara `m` letras. Nenhuma escolha de `q` evita isso. O mesmo
texto também leva a força bruta e o Horspool ao máximo. Só o KMP fica em O(n),
porque depois de achar uma ocorrência ele reaproveita a borda.

</details>

**9. A palavra inteira, com `strstr`.** Conte quantas vezes a palavra `de`
aparece **sozinha** em `"desde cedo, de dia e de noite, ele decide"`, usando
`strstr` e `isalpha`.

<details><summary>Resposta</summary>

Chame `strstr` a partir de `p + 1` depois de cada achado. Para cada `p`,
confira se a letra antes (se existir) e a letra em `p + 2` não são letras. Os
`de` de "desde" (dois) e de "decide" (dois, no começo e no fim) ficam de fora.
Sobram **2**: "de dia" e "de noite". Tome cuidado para não ler `p[-1]` quando
`p` é o começo do texto.

</details>

**10. O grep com contexto.** Estenda o A322 com a opção `-C 1`: além da linha
que tem o padrão, mostre a anterior e a seguinte, sem repetir linhas quando
duas ocorrências estão perto.

<details><summary>Resposta</summary>

Você precisa de três coisas a mais. A primeira é um segundo buffer com a linha
anterior, que você copia com `strcpy` antes de ler a próxima. A segunda é um
contador "faltam mostrar depois". A terceira é uma variável com o número da
última linha impressa, para não repetir linhas. O laço fica assim:

1. Se a linha tem o padrão, mostre a anterior, se ela ainda não saiu. Depois
   mostre a atual e ponha o contador em 1.
2. Se a linha não tem o padrão e o contador é positivo, mostre a linha e
   diminua o contador.

É um exercício de máquina de estados com `fgets`, e a busca continua sendo uma
chamada só.

</details>

## Questões no estilo da prova

Questões no formato da prova do PPGI, com uma alternativa certa em cada. O
assunto é complemento, mas o jeito de resolver é o que a prova cobra: contar
passos, reconhecer a complexidade e seguir uma tabela à mão.

**1.** Qual é a tabela π (função prefixo do KMP, `pi[j]` = tamanho da maior
borda de `p[0..j]`) do padrão `aabaaab`?

- (A) 0 1 0 1 2 3 3
- (B) 0 0 0 1 2 2 3
- (C) 0 1 0 1 2 2 3
- (D) 0 1 2 0 1 2 3
- (E) 0 1 0 0 1 2 3

<details><summary>Gabarito</summary>

**(C).** Pedaço por pedaço: `a` (0), `aa` (borda `a`, 1), `aab` (0), `aaba`
(`a`, 1), `aabaa` (`aa`, 2), `aabaaa` (`aa`, 2) e `aabaaab` (`aab`, 3). No
`aabaaa`, a borda `aab` não serve. Então o recuo vai para `pi[1] = 1`, e o `a`
casa. Veja 0158.

</details>

**2.** O programa abaixo procura `aaab` em `aaaaaaaa` por força bruta, com
comparação letra a letra, e para no primeiro erro de cada alinhamento. O que
ele mostra (comparações e posição achada, com -1 se não achar)?

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *t = "aaaaaaaa", *p = "aaab";
    int n = strlen(t), m = strlen(p), cmp = 0, achou = -1;
    for (int i = 0; i + m <= n && achou < 0; i++) {
        int j = 0;
        while (j < m) {
            cmp++;
            if (t[i + j] != p[j]) break;
            j++;
        }
        if (j == m) achou = i;
    }
    printf("%d %d\n", cmp, achou);
    return 0;
}
```

- (A) 20 -1
- (B) 8 -1
- (C) 32 -1
- (D) 20 4
- (E) 5 -1

<details><summary>Gabarito</summary>

**(A).** Há `n - m + 1 = 5` alinhamentos. Em cada um, os três `a` casam e o
`b` falha, o que dá 4 comparações. São 5 × 4 = 20, o pior caso
`(n - m + 1) · m`, que é O(n·m). Nenhum alinhamento casa, então a posição é
-1. O KMP faria no máximo `2n = 16`. Veja 0157.

</details>

**3.** Sobre o custo dos algoritmos de busca de padrão, com texto de tamanho
`n` e padrão de tamanho `m`, analise as afirmações.

- I. O KMP faz, no pior caso, Θ(n·m) comparações, como a força bruta.
- II. O KMP gasta O(m) para montar a tabela π e O(n) na busca.
- III. O Horspool costuma pular letras do texto e comparar menos que o KMP em
  textos comuns, mas o pior caso dele continua O(n·m).

Marque a alternativa **CORRETA**.

- (A) I, apenas.
- (B) I e II, apenas.
- (C) II e III, apenas.
- (D) I e III, apenas.
- (E) I, II e III.

<details><summary>Gabarito</summary>

**(C).** A II é verdadeira. Na busca, `k` sobe no máximo uma vez por letra do
texto, e cada recuo diminui o `k`. Então avanços e recuos somam no máximo
`2n`. O mesmo argumento vale para montar a tabela. Por isso a I é falsa. A III
é verdadeira: o salto do Horspool ajuda na média, não na pior entrada. Veja
0158 e 0159.

</details>

**4.** O Rabin-Karp procura `26` em `31415926535`, com os dígitos lidos como
números na base 10 e hash módulo `q = 11`. Quantos **falsos positivos**
(janelas com o mesmo hash do padrão, mas diferentes dele) aparecem?

- (A) 0
- (B) 3
- (C) 1
- (D) 4
- (E) 10

<details><summary>Gabarito</summary>

**(B).** O hash do padrão é 26 mod 11 = 4. As janelas 15, 59 e 92 também
deixam resto 4, e a conferência letra a letra delas não acha nada. A 26 é a
única ocorrência de verdade. Quatro janelas têm o hash igual ao do padrão (D),
mas uma delas é ocorrência. Veja 0160.

</details>

**5.** No Horspool, o salto de cada letra `c` é `m - 1 - j`, com `j` a
última posição de `c` em `p[0..m-2]`, ou `m` se `c` não aparece ali. Para o
padrão `banana`, quais os saltos de `a`, `n`, `b` e `x`?

- (A) 1, 2, 5, 6
- (B) 0, 1, 5, 6
- (C) 2, 1, 5, 5
- (D) 2, 1, 5, 6
- (E) 1, 2, 6, 6

<details><summary>Gabarito</summary>

**(D).** Em `banan` (sem a última letra), o último `a` está na posição 3
(salto 2), o último `n` está na 4 (salto 1) e o `b` está na 0 (salto 5). O `x`
não aparece, então o salto é `m = 6`. A última letra do padrão fica de fora
para que nenhum salto seja 0 (alternativa B). Veja 0159.

</details>

**6.** Sobre o Rabin-Karp com módulo primo `q`, analise as afirmações.

- I. Hashes iguais garantem janelas iguais, então ele nunca precisa comparar
  letra a letra.
- II. O pior caso da busca é Θ((n - m + 1) · m), quando quase toda janela
  colide.
- III. O hash rolante atualiza o hash da janela seguinte em O(1).
- IV. O pré-processamento (hash do padrão e da primeira janela) é Θ(m).

Marque a alternativa **CORRETA**.

- (A) I e II, apenas.
- (B) I e III, apenas.
- (C) III e IV, apenas.
- (D) II, III e IV, apenas.
- (E) I, II, III e IV.

<details><summary>Gabarito</summary>

**(D).** A I é falsa: hash igual pode ser colisão (falso positivo), então a
conferência letra a letra é obrigatória. II, III e IV são verdadeiras. Com `q`
grande e poucas ocorrências, o tempo esperado é O(n + m). Veja 0160.

</details>

**7.** Quantas ocorrências de `aba` existem em `abababa`, contando as que se
sobrepõem?

- (A) 2
- (B) 1
- (C) 4
- (D) 5
- (E) 3

<details><summary>Gabarito</summary>

**(E).** As ocorrências ficam nas posições 0, 2 e 4. Para achar as
sobrepostas, o KMP recua para `pi[m - 1]` depois de cada ocorrência, em vez de
zerar o `k`. Se zerasse, acharia só 2 (A). Veja 0158.

</details>

**8.** No hash rolante na base 10 com módulo 13, a janela `271` tem hash
271 mod 13 = 11. Usando `h' = ((h - 2 · (100 mod 13)) · 10 + 8) mod 13`
(tirando o resultado negativo para o intervalo 0..12), qual o hash da
janela seguinte, `718`?

- (A) 3
- (B) 8
- (C) 11
- (D) 5
- (E) 0

<details><summary>Gabarito</summary>

**(A).** Primeiro, 100 mod 13 = 9. Depois, 11 - 2 · 9 = -7, que vira 6 no
intervalo 0..12. Por fim, 6 · 10 + 8 = 68, e 68 mod 13 = 3. Para conferir:
718 = 13 · 55 + 3. Em C, o `%` de número negativo dá resultado negativo. Por
isso o código soma `q` antes. Veja 0160.

</details>

## Para ler mais

- FEOFILOFF, P. *Algoritmos em linguagem C*. Rio de Janeiro: Elsevier, 2009. Cap. 13 (busca de palavras em um texto: algoritmo trivial e Boyer-Moore).
- FEOFILOFF, P. *Algoritmo de Knuth-Morris-Pratt*. São Paulo: IME-USP. Disponível em: <https://www.ime.usp.br/~pf/estruturas-de-dados/aulas/kmp.html>.
- SZWARCFITER, J. L.; MARKENZON, L. *Estruturas de dados e seus algoritmos*. 3. ed. Rio de Janeiro: LTC, 2010. Cap. de casamento de cadeias (força bruta e KMP).
- CORMEN, T. H.; LEISERSON, C. E.; RIVEST, R. L.; STEIN, C. *Algoritmos: teoria e prática*. 4. ed. Rio de Janeiro: GEN LTC, 2024. Cap. 32 (correspondência de cadeias: ingênuo, Rabin-Karp, autômatos e KMP).
- ZIVIANI, N. *Projeto de algoritmos: com implementações em Pascal e C*. 3. ed. rev. e ampl. São Paulo: Cengage Learning, 2010. Cap. 8 (processamento de cadeias de caracteres: casamento exato, KMP, Boyer-Moore e Boyer-Moore-Horspool).
- SEDGEWICK, R.; WAYNE, K. *Algorithms*. 4. ed. Boston: Addison-Wesley, 2011. Seção 5.3 (substring search).
- KNUTH, D. E.; MORRIS, J. H.; PRATT, V. R. Fast pattern matching in strings. *SIAM Journal on Computing*, v. 6, n. 2, p. 323-350, 1977.
- HORSPOOL, R. N. Practical fast searching in strings. *Software: Practice and Experience*, v. 10, n. 6, p. 501-506, 1980.
- KARP, R. M.; RABIN, M. O. Efficient randomized pattern-matching algorithms. *IBM Journal of Research and Development*, v. 31, n. 2, p. 249-260, 1987.
- CELES, W.; RANGEL, J. L. *Apostila de estruturas de dados*. Rio de Janeiro: PUC-Rio, 2002. Cap. de arquivos (um "grep" simplificado com `fgets` e `strstr`).
- DEITEL, P.; DEITEL, H. *C: como programar*. 6. ed. São Paulo: Pearson Prentice Hall, 2011. Cap. 8 (funções de busca de `string.h`).
- KERNIGHAN, B. W.; RITCHIE, D. M. *C: a linguagem de programação padrão ANSI*. Rio de Janeiro: Campus, 1989. Seções 4.1 (um programa que mostra as linhas com um padrão) e 5.10 (o mesmo programa com as opções `-x` e `-n`).
- CPPREFERENCE. *strstr* e *clock*. Disponível em: <https://en.cppreference.com/w/c/string/byte/strstr> e <https://en.cppreference.com/w/c/chrono/clock>.
- LINUX MAN-PAGES PROJECT. *strstr(3)*, *clock(3)* e *grep(1)*. Disponível em: <https://man7.org/linux/man-pages/>.
