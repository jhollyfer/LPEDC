## 0158 · KMP

A central do alarme desarma quando a senha `12123` aparece no teclado. Ela não
guarda o histórico das teclas. Só lembra quanto da senha já foi digitado. Você
digita `1 2 1 2`, erra e aperta `1`. A força bruta recomeçaria do zero:
voltaria no texto e testaria o alinhamento seguinte. Mas as últimas teclas
lidas, `1 2 1`, já formam o começo da senha. Esquecer isso é desperdício, e a
central não precisa recomeçar do zero.

O **KMP**, de Knuth, Morris e Pratt, é uma busca que nunca volta no texto. Ele
lê cada letra uma única vez, da esquerda para a direita, e custa **O(n + m)**
em qualquer caso (KNUTH; MORRIS; PRATT, 1977). A ideia vem de uma observação
simples. Se `k` letras já casaram, quer dizer, já foram iguais às do padrão, e
a próxima falhou, você sabe exatamente o que acabou de ler: as últimas `k`
letras do texto são `padrao[0..k-1]`. Então a pergunta "quanto do que li ainda
serve?" depende **só do padrão**. Dá para responder antes de olhar o texto
(CORMEN et al., 2024, cap. 32).

A resposta usa três nomes. Um **prefixo próprio** de uma string é um pedaço do
começo dela que não é ela inteira. Um **sufixo** é um pedaço do fim. A
**borda** de uma string é o maior prefixo próprio que também é sufixo
(SZWARCFITER; MARKENZON, 2010). Em `1212`, o prefixo `12` também aparece no
fim da string, então a borda é `12`. Em `121`, a borda é `1`. Em `1213`,
nenhum prefixo próprio aparece no fim, e a borda é vazia, de tamanho 0. A
borda diz quanto do casamento continua valendo depois de uma falha. Se a
central leu `1212` e a próxima tecla não serve, o `12` do fim ainda pode ser o
começo da senha.

A **tabela π** (pi) guarda a borda de cada começo do padrão: `pi[j]` é o
tamanho da borda de `padrao[0..j]`. Para `12123`, os pedaços são `1`, `12`,
`121`, `1212` e `12123`, com bordas de tamanho 0, 0, 1, 2 e 0. Então
`pi = [0, 0, 1, 2, 0]`. A tabela é calculada com a mesma lógica da busca: você
procura o padrão dentro dele mesmo. Isso custa O(m).

Com a tabela pronta, a busca guarda um único número, `k`, que é quantas letras
do padrão já casaram. Para cada letra do texto, ela faz o seguinte (CORMEN et
al., 2024, cap. 32):

1. Se a letra não é `padrao[k]` e `k > 0`, o casamento diminui para a borda:
   `k = pi[k - 1]`. A **mesma** letra é testada de novo. Isso pode se repetir
   várias vezes, até a letra servir ou `k` chegar a 0.
2. Se a letra é `padrao[k]`, o casamento cresce: `k++`.
3. Se `k` chega a `m`, a busca achou uma ocorrência. Então `k` volta para
   `pi[m - 1]`, para não perder ocorrências sobrepostas.

```c
while (k > 0 && texto[i] != padrao[k]) k = pi[k - 1];
if (texto[i] == padrao[k]) k++;
```

Veja isso no alarme. As teclas `1 2 1 2` casam quatro letras, e `k = 4`. A
quinta tecla, `1`, não é o `3` esperado. A central consulta `pi[3] = 2`: o
`12` do fim continua valendo, e `k` vira 2. Depois o `1` é testado contra
`padrao[2]`, que é `1`, e casa. O padrão andou duas posições, e a central não
releu nenhuma tecla.

O custo é linear, e o motivo está no `k`. Ele sobe no máximo 1 por letra do
texto, então sobe no máximo `n` vezes no total. Cada recuo diminui o `k` em
pelo menos 1, e ele nunca fica negativo. Então a busca não pode recuar mais
vezes do que subiu. Somando subidas e recuos, ela faz no máximo `2n`
comparações. A tabela custa O(m) pelo mesmo argumento, e o total é O(n + m).
Essa garantia vale para qualquer texto, até para os que levam a força bruta ao
pior caso.

> [!WARNING]
> O recuo é um `while`, não um `if`: depois de `k = pi[k - 1]` a letra pode
> continuar não servindo. Com `if`, a busca "acha" ocorrências que não
> existem (o E947 testa isso). E os livros usam convenções diferentes para a
> tabela (começando em 1, deslocada, com -1): misturar convenções dá erro de
> um.

{{exemplo}}

A central de um alarme desarma quando a senha `12123` aparece no teclado, sem
guardar histórico. As teclas são `1 2 1 2 1 2 3`. A quinta tecla falha. A
central usa `pi[3] = 2`, e o padrão anda duas posições. A senha se completa na
sétima tecla:

{{ideia}}

Em C, o `printf` do laço mostra o `k` depois de cada tecla:

```c
#include <stdio.h>
#include <string.h>

#define MAX_PADRAO 32

// pi[j] = tamanho da maior borda de p[0..j] (prefixo próprio que também é sufixo)
void calcula_pi(const char *p, int m, int pi[]) {
    int k = 0;                            // tamanho da borda atual
    pi[0] = 0;
    for (int j = 1; j < m; j++) {
        while (k > 0 && p[j] != p[k]) {
            k = pi[k - 1];                // tenta a borda menor
        }
        if (p[j] == p[k]) {
            k++;
        }
        pi[j] = k;
    }
}

// lê o texto uma vez só, da esquerda para a direita; k = letras já casadas
int kmp(const char *texto, const char *padrao) {
    int n = (int) strlen(texto);
    int m = (int) strlen(padrao);
    int pi[MAX_PADRAO];
    int k = 0, achados = 0;
    calcula_pi(padrao, m, pi);
    for (int i = 0; i < n; i++) {
        while (k > 0 && texto[i] != padrao[k]) {
            printf("  '%c' não continua os %d casados: k = pi[%d] = %d\n",
                   texto[i], k, k - 1, pi[k - 1]);
            k = pi[k - 1];
        }
        if (texto[i] == padrao[k]) {
            k++;
        }
        printf("tecla %c: k = %d\n", texto[i], k);
        if (k == m) {
            printf("  senha completa! começou na posição %d\n", i - m + 1);
            achados++;
            k = pi[k - 1];                // continua valendo para a próxima
        }
    }
    return achados;
}

int main(void) {
    const char *senha = "12123";
    const char *teclas = "1212123";
    int pi[MAX_PADRAO];
    int m = (int) strlen(senha);

    calcula_pi(senha, m, pi);
    printf("pi de %s:", senha);
    for (int j = 0; j < m; j++) {
        printf(" %d", pi[j]);
    }
    printf("\n");
    kmp(teclas, senha);
    return 0;
}
// Saída:
// pi de 12123: 0 0 1 2 0
// tecla 1: k = 1
// tecla 2: k = 2
// tecla 1: k = 3
// tecla 2: k = 4
//   '1' não continua os 4 casados: k = pi[3] = 2
// tecla 1: k = 3
// tecla 2: k = 4
// tecla 3: k = 5
//   senha completa! começou na posição 2
```

### Passo a passo

Esta é a tabela π de `12123`. O `k` é a borda do pedaço anterior:

| j | pedaço `p[0..j]` | `p[j]` vs `p[k]` | k depois | `pi[j]` | borda |
| --- | --- | --- | --- | --- | --- |
| 0 | `1` | (sempre 0) | 0 | 0 | nenhuma |
| 1 | `12` | `2` vs `1`: não | 0 | 0 | nenhuma |
| 2 | `121` | `1` vs `1`: sim | 1 | 1 | `1` |
| 3 | `1212` | `2` vs `2`: sim | 2 | 2 | `12` |
| 4 | `12123` | `3` vs `1`: não, recua para `pi[1] = 0`; `3` vs `1`: não | 0 | 0 | nenhuma |

Na busca, foram 8 comparações para 7 teclas. A comparação a mais vem do recuo.
A força bruta faria 11.

O recuo é um laço **dentro** do laço do texto e mexe só em `k`. O índice `i`
nunca anda para trás:

{{fluxograma}}

{{confira}}

1. Calcule a tabela π do padrão `aabaa`.

<details><summary>Resposta</summary>

`pi = [0, 1, 0, 1, 2]`. Os pedaços são `a`, `aa`, `aab`, `aaba` e `aabaa`, e as bordas são vazia, `a`, vazia, `a` e `aa`.

</details>

2. Com o padrão `aabaa`, a busca casou 4 letras (`k = 4`) e a próxima letra do texto é `b`. Quanto vale `k` no fim?

<details><summary>Resposta</summary>

Vale 0. O `b` não é `padrao[4]`, que é `a`, então `k = pi[3] = 1`. Em `padrao[1]`, que é `a`, o `b` também falha, e `k = pi[0] = 0`. Em `padrao[0]` ele falha de novo, e `k` fica em 0.

</details>

3. Num texto de 1000 letras, no máximo quantas comparações a fase de busca do KMP faz, sem contar a tabela?

<details><summary>Resposta</summary>

No máximo 2000. O `k` sobe no máximo 1 por letra, e cada recuo diminui o `k`, então os recuos nunca passam das subidas. Subidas e recuos somam `2n`.

</details>
