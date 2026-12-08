<!-- Gerado por _gerador. Para mudar este arquivo, edite _gerador/modulos/09-arquivos/ e rode: cd _gerador && npm run gerar -->

# Módulo 09 · Arquivos e linha de comando

> [!IMPORTANT]
> **Mundo 2 · Memória e dados · Rota do jogo: etapa 10 de 29**
>
> **Missão:** ler e gravar arquivos e receber argumentos na linha de comando.
>
> **Vem de:** [Módulo 27 · Detalhes de C que caem em prova](27-c-detalhes.md). **Segue para:** [Módulo 10 · Pensar como cientista da computação](10-analise.md).
>
> **Checkpoints desta fase:**
> - [ ] Ler os assuntos 0067 a 0070 e refazer os exemplos
> - [ ] Resolver os 4 exercícios de cada assunto, escrevendo o código sozinho
> - [ ] Fechar a lista prática (P0901 a P0930)
> - [ ] Enfrentar os desafios do módulo
> - [ ] Chefão: resolver as questões de prova do módulo sem consultar

Este módulo mostra como o programa **guarda dados** para depois que ele termina: arquivos texto,
arquivos binários com acesso direto a um registro e argumentos da linha de comando. Ele depende
de structs (módulo 08), `fgets` (0042) e ponteiros. Ele prepara o módulo 10 e a busca binária em
disco (0090).

## O que você vai aprender

- abrir, escrever, ler e fechar **arquivos texto** (`fopen`, `fprintf`, `fgets`, `fscanf`, `fgetc`, `fclose`)
- os modos `"r"`, `"w"` e `"a"`, o **buffer** e por que nunca usar `while (!feof(f))`
- **arquivos binários** com `fwrite` e `fread`, e acesso direto a um registro com `fseek` e `ftell`
- quando escolher texto e quando escolher binário
- receber dados por `argc` e `argv`, converter com `strtol` e `strtod` e devolver o **código de saída**
- juntar tudo numa ferramenta de terminal com subcomandos

## Antes de começar

Os exemplos gravam em `/tmp`, e quase todos apagam o arquivo no fim com `remove`. Quando um
exemplo deixa o arquivo lá, o comentário avisa. Nenhum exemplo precisa de um arquivo que já
exista. Para passar argumentos, escreva-os depois do executável:

```bash
gcc ~/LPEDC/material/A137.c -o ~/LPEDC/material/A137 && ~/LPEDC/material/A137 -r 7 -a 4
```

Duas ferramentas mostram o que os programas gravam. O `od -A d -t x1 arquivo` mostra os bytes em
hexadecimal e já vem no sistema. O `strace` mostra as chamadas ao sistema, como cada `write`:

```bash
sudo pacman -S strace       # Arch Linux
sudo apt install strace     # Debian / Ubuntu
```

| # | Assunto |
| --- | --- |
| [0067](#0067--arquivos-texto) | Arquivos texto |
| [0068](#0068--arquivos-binários) | Arquivos binários |
| [0069](#0069--argumentos-da-linha-de-comando) | Argumentos da linha de comando |
| [0070](#0070--juntando-tudo-a-caderneta-de-gastos) | Juntando tudo: a caderneta de gastos |

---

> [!NOTE]
> Cada assunto tem estas partes: **Conceito** (a explicação), **Exemplo** (um programa que compila sozinho: rode e compare com a saída no fim do código), **Confira** (perguntas para aplicar a ideia num caso novo, com a resposta escondida) e **Exercícios** (cada um é um arquivo em `material/` com o esqueleto e o espaço para a resposta; resoluções em `_respostas/09-arquivos/`).

## 0067 · Arquivos texto

### Conceito

Todo programa que você escreveu até aqui esquece tudo ao terminar. As variáveis moram na RAM, a
memória de trabalho do computador, e **somem quando o programa acaba**. Se o programa calcula as
despesas do mês, na próxima execução ele começa do zero. Para manter os dados de uma execução
para a outra, o programa precisa guardá-los no disco. O disco mantém o conteúdo mesmo com a
máquina desligada.

É a diferença entre guardar as despesas de cabeça e anotar num caderno. O caderno do programa é
o **arquivo**: uma sequência de bytes guardada no disco, com um nome, que continua lá depois que
o programa termina (BACKES, 2013, cap. 12). Num **arquivo texto**, esses bytes são caracteres
que você lê num editor comum. O número 152.40 não fica guardado como um `double` de 8 bytes. Ele
fica como os seis caracteres `'1' '5' '2' '.' '4' '0'` (BACKES, 2013, cap. 12). A outra opção, o
arquivo binário, está no assunto 0068.

Trabalhar com arquivo sempre tem três passos: **abrir**, **ler ou escrever** e **fechar**. Todas
as funções vêm do `<stdio.h>`, o mesmo cabeçalho do `printf` (KERNIGHAN; RITCHIE, 1989, cap. 7).

Para abrir, use `fopen(caminho, modo)`. O caminho é o nome do arquivo, como `"despesas.txt"` ou
`"/tmp/despesas.txt"`. O modo diz o que você quer fazer: `"r"` para ler, `"w"` para escrever do
zero, `"a"` para acrescentar no fim. O `fopen` devolve um `FILE *`, um ponteiro para uma struct
que a biblioteca usa para controlar o arquivo. Você nunca mexe nos campos dela, só passa o
ponteiro para as outras funções. Se o arquivo não abrir, o `fopen` devolve `NULL`. Isso acontece
quando a pasta não existe, falta permissão ou o disco encheu. Por isso todo `fopen` vem seguido
de um `if`. O `perror("Erro ao abrir")` escreve o motivo, como `No such file or directory`
(CELES; RANGEL, 2002). A tabela mostra o que cada modo faz quando o arquivo existe e quando não
existe:

| modo | o que faz | se o arquivo não existe | se já existe |
| --- | --- | --- | --- |
| `"r"` | só leitura | `fopen` devolve `NULL` | lê do começo |
| `"w"` | só escrita | cria vazio | **apaga tudo** e começa vazio |
| `"a"` | escrita no fim (*append*) | cria vazio | mantém e escreve depois do fim |
| `"r+"` `"w+"` `"a+"` | leitura e escrita | como `r`, `w` e `a` | como `r`, `w` e `a` |

Para escrever, você já conhece quase tudo. `fprintf(arq, "Luz %.2f\n",
98.75)` é o `printf` com o arquivo como primeiro argumento, e usa os mesmos formatos do assunto
0005. `fputs(texto, arq)` grava uma string inteira, sem acrescentar `\n`. `fputc(c, arq)` grava
um caractere (BACKES, 2013, cap. 12).

Para ler, há três funções, e cada uma devolve um valor que diz se a leitura deu certo (CELES;
RANGEL, 2002). `fgets(linha, tamanho, arq)` traz uma linha inteira, com o `\n` no fim, e devolve
`NULL` quando o arquivo acaba. É o mesmo `fgets` do assunto 0042, agora lendo do arquivo.
`fscanf(arq, "%s %lf", nome, &valor)` lê campos com formato, como o `scanf`, e devolve quantos
campos conseguiu ler. `fgetc(arq)` lê um caractere e devolve um `int`. Esse `int` vale a
constante `EOF` (*end of file*, fim de arquivo) quando não há mais nada para ler.

Por fim, `fclose(arq)` fecha o arquivo. Ele é necessário por causa do **buffer**, quer dizer,
uma área na RAM em que a biblioteca junta os bytes antes de gravar. O disco é lento, então o
`fprintf` não grava no disco a cada chamada: ele copia os bytes para o buffer. Os bytes só vão
para o disco em três momentos: quando o buffer enche, no `fflush(arq)` ou no `fclose`. Se o
programa quebrar antes do `fclose`, o que estava no buffer se perde (BACKES, 2013, cap. 12). A
regra é a mesma do `malloc`: tudo o que você abre, você fecha.

Você já usou três arquivos sem abrir nenhum. `stdin` (o teclado), `stdout` (a tela) e `stderr`
(a saída de erros) são `FILE *` que o programa já recebe abertos. `printf("oi")` é o mesmo que
`fprintf(stdout, "oi")`, e `fgets(linha, 100, stdin)` lê do teclado (FEOFILOFF, 2009, ap. H).

> [!WARNING]
> Não use `while (!feof(arq))`: o `feof` só fica verdadeiro **depois** que uma
> leitura falhou, e a última linha é processada duas vezes. Teste o retorno da
> leitura (`fgets(...) != NULL`, `fscanf(...) == 2`). Com `fgetc`, guarde em
> `int`, não em `char`: num `char`, o `EOF` (-1) se confunde com um byte real.

Aula visual, com mapa, desenhos e perguntas: [0067-aula.html](material/0067-aula.html).

### Exemplo

O programa grava as três despesas do mês (mercado, luz, internet) em `/tmp/despesas.txt`. Depois
abre o arquivo de novo para leitura, e o `fgets` traz as linhas, uma por vez:

<p align="center"><img src="material/0067-ideia.svg" alt="Diagrama da ideia: Arquivos texto" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    const char *caminho = "/tmp/despesas.txt";

    FILE *arq = fopen(caminho, "w");          // "w": cria (ou apaga) o arquivo
    if (arq == NULL) {
        perror("Erro ao criar o arquivo");
        return 1;
    }
    fprintf(arq, "Mercado %.2f\n", 152.40);   // printf, mas no arquivo
    fprintf(arq, "Luz %.2f\n", 98.75);
    fprintf(arq, "Internet %.2f\n", 99.90);
    fclose(arq);                              // descarrega o buffer no disco

    arq = fopen(caminho, "r");                // agora para ler
    if (arq == NULL) {
        perror("Erro ao abrir o arquivo");
        return 1;
    }
    char linha[100];
    int n = 0;
    while (fgets(linha, sizeof linha, arq) != NULL) { // NULL = acabou
        n++;
        printf("%d: %s", n, linha);           // a linha já traz o '\n'
    }
    fclose(arq);

    printf("%d linhas em %s\n", n, caminho);
    return 0;
}
// Saída:
// 1: Mercado 152.40
// 2: Luz 98.75
// 3: Internet 99.90
// 3 linhas em /tmp/despesas.txt
```

A leitura é um laço que testa o retorno do `fgets`. O programa sabe que o arquivo acabou quando
uma leitura falha:

<p align="center"><img src="material/0067-fluxograma.svg" alt="Fluxograma: Arquivos texto" width="730"></p>

Mais exemplos para rodar:

- [`A133.c`](material/A133.c): A linha maior que o buffer
- [`A134.c`](material/A134.c): Acrescentar e somar

### Confira

1. `notas.txt` tem 10 linhas e o programa faz `fopen("notas.txt", "w")` para acrescentar uma nota. O que acontece?

<details><summary>Resposta</summary>

O arquivo é apagado na abertura e fica vazio, então as 10 linhas se perdem. Para acrescentar no fim, use o modo `"a"`.

</details>

2. Um arquivo tem 3 linhas, todas terminadas em `\n`. Quantas vezes roda o corpo de `while (!feof(arq)) { fgets(linha, 100, arq); printf("%s", linha); }`?

<details><summary>Resposta</summary>

Roda 4 vezes. O `feof` só fica verdadeiro depois de uma leitura falhar, então na 4ª volta o `fgets` falha e o `printf` repete a última linha. Teste o retorno: `while (fgets(linha, 100, arq) != NULL)`.

</details>

3. Por que `char c = fgetc(arq);` é um erro quando o laço compara `c` com `EOF`?

<details><summary>Resposta</summary>

O `fgetc` devolve um `int`, e `EOF` vale -1. Num `char`, o valor se confunde com um byte real (ou nunca é igual a -1, se o `char` não tem sinal). Guarde o resultado num `int`.

</details>

### Exercícios

**Exercício E397** · ★☆☆

Grave a tabuada do 7 no arquivo /tmp/tabuada7.txt, uma conta por linha,
usando fprintf. Feche o arquivo, abra de novo em modo leitura e mostre o
conteúdo na tela com fgets. Confira se o fopen deu certo nas duas vezes.

```text
Saída esperada:
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

**Exercício E399** · ★★☆

Faça um "wc" caseiro. Primeiro, grave em /tmp/recado.txt exatamente estas
três linhas (cada uma termina com '\n'):

```text
Feira no domingo
leve sacolas
e o dinheiro do pastel
```

Depois, abra o arquivo para leitura e leia caractere por caractere com
fgetc, contando linhas, palavras e caracteres (bytes).

```text
Saída esperada:
Linhas: 3
Palavras: 10
Caracteres: 53
```

**Exercício E400** · ★★☆

Escreva um programa que cria o arquivo /tmp/turma.txt com fprintf, uma linha
por aluno com o nome e duas notas: "Bruna 9.0 7.5", "Diego 4.0 7.0" e
"Lia 6.5 7.5". Feche, reabra para leitura e leia com fscanf num laço que
pare quando a linha não vier completa. Mostre a média de cada um e a
situação (aprovado com média >= 7.0) e, no fim, a média da turma. Confira os
fopen e apague o arquivo no final.

```text
Saída esperada:
Bruna    média 8.25  aprovada(o)
Diego    média 5.50  reprovada(o)
Lia      média 7.00  aprovada(o)
Média da turma: 6.92
```

**Exercício E402** · ★★★

Lista de compras automática. Escreva um programa que:

1. cria /tmp/estoque.txt com as linhas "arroz 3", "cafe 0", "leite 8",

```text
 "ovos 2" e "sabao 6" (produto e quantidade em casa);
```

2. lê o estoque e, com os DOIS arquivos abertos ao mesmo tempo, grava em

```text
 /tmp/comprar.txt só os produtos com menos de 5 unidades, já com quanto
 falta para chegar a 5 ("arroz 2");
```

3. fecha tudo, reabre /tmp/comprar.txt e mostra o resultado. Se o segundo

```text
 fopen falhar, feche o primeiro arquivo antes de sair.
```

```text
Saída esperada:
Comprar:
- arroz: 2
- cafe: 5
- ovos: 3
3 itens na lista
```

---

## 0068 · Arquivos binários

### Conceito

O arquivo texto tem um limite. Cada linha tem um tamanho diferente: "Luz
98.75" tem 9 caracteres, "Internet 99.90" tem 14. Para chegar à linha 500, o programa precisa
ler as 499 anteriores, contando os `\n`, porque ele não tem como saber em que byte a linha 500
começa. Além disso, cada número é convertido duas vezes: de `double` para texto na gravação e de
texto para `double` na leitura.

Pense no estoque do mercadinho guardado em fichas todas do mesmo tamanho, numa gaveta. Para
pegar a terceira ficha, ninguém lê as duas primeiras: mede com o dedo e puxa. O **arquivo
binário** deixa você fazer isso. Ele grava os bytes **exatamente como estão na memória**, sem
converter nada em texto. Por isso um `int` ocupa sempre 4 bytes no disco, e uma struct ocupa
sempre o seu `sizeof` (BACKES, 2013, cap. 12).

Um **registro**, aqui, é uma struct gravada no arquivo, como um `Produto` de 32 bytes. Quando
todos os registros têm o mesmo tamanho, você calcula a posição de cada um com uma conta. O
registro 0 começa no byte 0, o registro 1 no byte 32, e o registro `i` começa no byte
`i * sizeof(Produto)` (DEITEL; DEITEL, 2011, cap. 11). Com essa conta, o programa vai direto ao
registro que quer.

Para abrir um arquivo binário, acrescente um `b` ao modo: `"wb"`, `"rb"`, `"ab"`, `"rb+"`. No
Linux e no Mac, o `b` não muda nada. No Windows, sem ele, a biblioteca troca cada `\n` por
`\r\n` ao gravar. Então qualquer byte de valor 10 no meio de um número sai estragado (BACKES,
2013, cap. 12). Escreva o `b` sempre, e o programa funciona nos três sistemas.

Para gravar, use `fwrite(endereco, tamanho, quantidade, arq)`. Ele copia `tamanho * quantidade`
bytes a partir do endereço que você deu. Uma variável ou uma struct vai com `&`
(`fwrite(&p, sizeof p, 1, arq)`). Um vetor já é endereço e vai sem `&`
(`fwrite(estoque, sizeof(Produto), 3, arq)` grava os três produtos de uma vez). O `fread` tem os
mesmos argumentos e faz o contrário: copia do arquivo para a memória. Os dois devolvem **quantos
itens** copiaram, e não quantos bytes. Se o `fread` devolver menos que o pedido, o arquivo acabou
ou deu erro. É esse retorno que você testa na condição do `while` (BACKES, 2013, cap. 12).

Para pular até um registro, use `fseek(arq, deslocamento, origem)`. A origem diz de onde contar:
`SEEK_SET` é o começo do arquivo, `SEEK_CUR` é a posição atual e `SEEK_END` é o fim. O
deslocamento é um `long` e pode ser negativo. `fseek(arq, 2 * sizeof(Produto), SEEK_SET)` põe a
posição no byte 64, e o próximo `fread` traz o registro 2. O `fseek` não lê nada: ele só troca
um número guardado no `FILE`. Por isso pular para o registro 2 custa o mesmo que pular para o
registro 2 milhões (DEITEL; DEITEL, 2011, cap. 11).

Há mais duas funções de posição. `ftell(arq)` devolve a posição atual em bytes, e `rewind(arq)`
volta ao byte 0. Para medir o arquivo, chame `fseek(arq, 0, SEEK_END)` e depois `ftell(arq)`.
Dividindo esse tamanho pelo `sizeof` do registro, você descobre quantos registros o arquivo tem
(BACKES, 2013, cap. 12).

Com o acesso direto, e com os registros gravados em ordem de código, dá para fazer **busca
binária direto no arquivo**. Os passos são: `fseek` no registro do meio, `fread`, comparar,
descartar a metade que não serve e repetir. Uns 20 `fread` acham um registro entre 1 milhão, sem
carregar o arquivo na RAM (ZIVIANI, 2010). A busca binária é o assunto 0090.

A tabela resume o que muda entre os dois tipos de arquivo:

| | texto (`fprintf`) | binário (`fwrite`) |
| --- | --- | --- |
| o `int` 12345678 | 8 bytes: `'1' '2' ... '8'` | 4 bytes: `4E 61 BC 00` |
| abre no editor? | sim | vira lixo na tela |
| converte na ida e na volta? | sim (mais lento) | não, só copia bytes |
| acesso direto ao registro `i`? | não | sim, com `fseek` |
| lê em outra máquina? | sim | só se `int`, alinhamento e ordem dos bytes forem iguais |

> [!WARNING]
> `fwrite` copia bytes, não dados. Struct com ponteiro (`char *nome`) grava o
> **endereço**, que não aponta para nada na próxima execução: use
> `char nome[20]`. E um `.bin` pode não ser lido igual em outra máquina
> (tamanho do `int`, alinhamento, ordem dos bytes): para trocar dados, use texto.

Aula visual, com mapa, desenhos e perguntas: [0068-aula.html](material/0068-aula.html).

### Exemplo

O estoque do mercadinho tem três produtos de 32 bytes cada. Um `fwrite` grava os três (96
bytes). Para ler o café, o programa pula 2 × 32 = 64 bytes e faz um `fread` de um registro:

<p align="center"><img src="material/0068-ideia.svg" alt="Diagrama da ideia: Arquivos binários" width="858"></p>

```c
#include <stdio.h>

typedef struct {
    char nome[20];
    int qtd;
    double preco;
} Produto;

int main(void) {
    const char *caminho = "/tmp/estoque.bin";
    Produto estoque[3] = {
        {"Arroz", 12, 25.90},
        {"Feijão", 7, 8.75},
        {"Café", 4, 18.50},
    };

    FILE *arq = fopen(caminho, "wb");
    if (arq == NULL) {
        perror(caminho);
        return 1;
    }
    size_t gravados = fwrite(estoque, sizeof(Produto), 3, arq); // vetor: sem &
    fclose(arq);
    printf("Cada registro: %zu bytes\n", sizeof(Produto));
    printf("Gravados: %zu registros\n", gravados);

    arq = fopen(caminho, "rb");
    if (arq == NULL) {
        perror(caminho);
        return 1;
    }
    fseek(arq, 0, SEEK_END);                    // vai para o fim...
    printf("Arquivo: %ld bytes\n", ftell(arq)); // ...e pergunta a posição

    Produto p;
    fseek(arq, 2 * sizeof(Produto), SEEK_SET);  // byte 64: começo do registro 2
    if (fread(&p, sizeof(Produto), 1, arq) == 1) {
        printf("Registro 2: %s, %d un., R$ %.2f\n", p.nome, p.qtd, p.preco);
    }
    fclose(arq);
    remove(caminho);
    return 0;
}
// Saída:
// Cada registro: 32 bytes
// Gravados: 3 registros
// Arquivo: 96 bytes
// Registro 2: Café, 4 un., R$ 18.50
```

O programa não usa laço para chegar ao café. São dois `fseek` e um `fread`, com 3 registros ou
com 3 milhões:

<p align="center"><img src="material/0068-fluxograma.svg" alt="Fluxograma: Arquivos binários" width="441"></p>

Mais exemplos para rodar:

- [`A135.c`](material/A135.c): Ler em lotes: o retorno do fread
- [`A136.c`](material/A136.c): O mesmo número em texto e em binário

### Confira

1. Um `Produto` ocupa 32 bytes. Em que byte do arquivo começa o registro 5, e como o programa chega lá?

<details><summary>Resposta</summary>

No byte 160, porque 5 vezes 32 dá 160. O comando é `fseek(arq, 5 * sizeof(Produto), SEEK_SET);`.

</details>

2. Um arquivo binário tem 640 bytes e cada registro tem 32. Como descobrir quantos registros ele tem, e qual é a resposta?

<details><summary>Resposta</summary>

Faça `fseek(arq, 0, SEEK_END)`, depois `ftell(arq)` e divida por `sizeof(Produto)`. São 640 / 32 = 20 registros.

</details>

3. Uma struct tem o campo `char *nome` e é gravada com `fwrite`. O que vai para o arquivo no lugar do nome?

<details><summary>Resposta</summary>

O endereço do ponteiro, 8 bytes que não significam nada na próxima execução. O texto do nome nem é gravado. Use `char nome[20]`, que fica dentro da struct.

</details>

### Exercícios

**Exercício E403** · ★☆☆

Uma estação meteorológica registrou as máximas da semana útil: 31, 29, 33,
35 e 30 graus. Grave o vetor inteiro em /tmp/maximas.bin com UM fwrite.
Depois leia tudo de volta, com UM fread, para outro vetor, confira se vieram
os 5 valores e mostre a média.

```text
Saída esperada:
Lidos: 5 valores
Média: 31.6 graus
```

**Exercício E405** · ★★☆

Crie o tipo Conta (int numero, double saldo). No main, grave com UM fwrite
em /tmp/contas.bin as contas 1001 (250.00), 1002 (80.50) e 1003 (1200.00).
Escreva void listar(void), que mostra as contas lendo registro por registro,
e int depositar(int posicao, double valor): abre em "rb+", vai até o
registro da posição com fseek, lê, soma o valor ao saldo, volta ao começo
do mesmo registro e grava por cima (1 se deu certo, 0 se não). Liste,
deposite R$ 100.00 na posição 1 e liste de novo.

```text
Saída esperada:
Antes:
1001  R$   250.00
1002  R$    80.50
1003  R$  1200.00
Depois:
1001  R$   250.00
1002  R$   180.50
1003  R$  1200.00
```

**Exercício E406** · ★★☆

Escreva a função

```text
long contar_registros(const char *caminho, size_t tamanho_registro);
```

que descobre quantos registros um arquivo binário tem SEM ler nenhum deles:
só olhando o tamanho do arquivo. Se não conseguir abrir, devolve -1.

No main, grave em /tmp/notas.bin as notas de 7 alunos num vetor de
struct { int matricula; float nota; } (os valores são livres), feche, e
mostre:

```text
Saída esperada:
Tamanho do registro: 8 bytes
Registros em /tmp/notas.bin: 7
Registros em /tmp/nao-existe.bin: -1
```

**Exercício E408** · ★★★

O extrato do banco mostra os lançamentos mais recentes primeiro. Grave em
/tmp/extrato.bin estes 6 lançamentos, nesta ordem (do mais antigo para o
mais novo), como registros de struct { char descricao[24]; double valor; }:
Salário +3500.00, Aluguel -1200.00, Mercado -387.60, Pix da Ana +45.00,
Farmácia -62.30 e Padaria -18.90. Depois, SEM carregar o arquivo inteiro na
memória (um registro por vez), mostre os 3 últimos, do mais novo para o mais
antigo, e o saldo de TODOS os lançamentos (printf com %-15s %+8.2f).

```text
Saída esperada:
Últimos lançamentos:
Padaria           -18.90
Farmácia         -62.30
Pix da Ana        +45.00
Saldo: R$ 1876.20
```

---

## 0069 · Argumentos da linha de comando

### Conceito

Fim do rodízio de pizza, conta de R$ 187,40 para 4 pessoas. Um programa poderia perguntar o
total e o número de pessoas com `scanf`. Mas veja os programas de terminal que você já usa:
`cp origem destino`, `gcc -o prog prog.c`, `git commit -m "msg"`. Nenhum deles pergunta nada. Os
dados vão escritos **junto do comando**, na mesma linha, e o programa já começa sabendo o que
fazer. Assim dá para usar o programa dentro de scripts, sem ninguém digitando.

É como pedir um café no balcão já dizendo tudo de uma vez: "um expresso duplo, sem açúcar". O
atendente não precisa fazer perguntas. Os dados que vão junto do comando se chamam **argumentos
da linha de comando**. No C eles chegam como parâmetros do `main` (BACKES, 2013, cap. 13). Até
aqui o `main` tinha `void` entre os parênteses. Para receber argumentos, ele passa a ter dois
parâmetros:

```c
int main(int argc, char *argv[])
```

O primeiro, `argc` (*argument count*, contagem de argumentos), diz quantos itens vieram na
linha, **contando o nome do programa**. Por isso ele vale pelo menos 1 (FEOFILOFF, 2009, ap. H).
Em `./racha 187.40 4`, `argc` vale 3: o nome do programa e os dois números.

O segundo, `argv` (*argument vector*, vetor de argumentos), é um vetor de `char *`, com uma
string por item. `argv[0]` é o nome do programa, `./racha`. `argv[1]` é `"187.40"`, o primeiro
argumento que você passou. `argv[2]` é `"4"`. Depois do último vem `argv[argc]`, que vale `NULL`
e marca o fim do vetor, do mesmo jeito que o `'\0'` marca o fim de uma string (KERNIGHAN;
RITCHIE, 1989). Como vetor em parâmetro vira ponteiro, `char **argv` é outra forma de escrever a
mesma coisa.

Quem separa a linha em pedaços não é o seu programa. É o **shell**, o programa que lê o que você
digita no terminal (bash, zsh). Antes de o seu programa começar, o shell faz três coisas: corta
a linha nos espaços, tira as aspas e troca coringas como `*` pelos nomes de arquivos. Por isso
`"São Paulo"` entre aspas chega como um argumento só, e sem aspas chega como dois. O
`> saida.txt` de um redirecionamento também é tratado pelo shell e nem aparece no `argv`.

Tudo no `argv` é **texto**. O `4` chega como a string `"4"`, e `argv[2] * 2` nem compila. Para
usar como número, você precisa converter. A função `strtol(texto, &fim, 10)` converte para
`long` na base 10, e `strtod(texto, &fim)` converte para `double`. As duas fazem `fim` apontar
para o primeiro caractere que não conseguiram converter. Se `*fim` não for `'\0'`, sobrou algo
que não é número no texto, como em `"4x"` ou `"quatro"`, e o programa pode recusar a entrada
(LINUX MAN-PAGES PROJECT, s.d.).

Existem funções mais curtas, `atoi` e `atof`, mas elas não avisam quando há erro.
`atoi("quatro")` devolve 0, igual a `atoi("0")`. O programa não tem como saber se o usuário
digitou zero ou um texto inválido. Elas servem para um teste rápido, não para entrada de usuário
(BACKES, 2013, cap. 13).

Programas de terminal seguem mais dois costumes (ROCHA; BORGES, s.d.). O primeiro: mensagens de
erro vão para o `stderr`, com `fprintf(stderr, ...)`. Quem redireciona a saída para um arquivo
continua vendo o erro na tela, porque o `>` só desvia o `stdout`. O segundo: o `return` do `main`
vira o **código de saída** do programa. O valor 0 quer dizer sucesso, e qualquer outro valor
quer dizer falha. O shell guarda esse número na variável `$?`, e o `&&` só roda o comando
seguinte se o anterior devolveu 0.

> [!WARNING]
> Nunca use `argv[1]` sem conferir o `argc`: sem argumentos, ele é `NULL` e
> `atoi(NULL)` derruba o programa. E em `./calc 9 * 3` o shell troca o `*`
> pelos nomes dos arquivos da pasta antes de o programa rodar; use aspas
> (`'*'`) ou outro símbolo, como `x`.

Aula visual, com mapa, desenhos e perguntas: [0069-aula.html](material/0069-aula.html).

### Exemplo

Fim do rodízio de pizza: conta de R$ 187,40 para 4 pessoas. O comando `./racha 187.40 4` chega
com `argc = 3`. O programa confere a quantidade de argumentos, converte `argv[1]` e `argv[2]` e
divide:

<p align="center"><img src="material/0069-ideia.svg" alt="Diagrama da ideia: Argumentos da linha de comando" width="870"></p>

Salve como `racha.c` e compile com as flags de estudo e `-o racha`. Depois passe os argumentos
logo após o executável: `./racha 187.40 4`.

```c
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    if (argc != 3) {
        fprintf(stderr, "Uso: %s <total> <pessoas>\n", argv[0]);
        return 1;                             // diferente de 0: deu errado
    }

    char *fim;
    double total = strtod(argv[1], &fim);     // texto -> double
    if (*fim != '\0' || total <= 0) {
        fprintf(stderr, "Total inválido: %s\n", argv[1]);
        return 1;
    }
    long pessoas = strtol(argv[2], &fim, 10); // texto -> inteiro, base 10
    if (*fim != '\0' || pessoas <= 0) {
        fprintf(stderr, "Número de pessoas inválido: %s\n", argv[2]);
        return 1;
    }

    printf("Conta: R$ %.2f\n", total);
    printf("Pessoas: %ld\n", pessoas);
    printf("Cada um: R$ %.2f\n", total / pessoas);
    return 0;
}
// $ ./racha 187.40 4
// Conta: R$ 187.40
// Pessoas: 4
// Cada um: R$ 46.85
//
// $ ./racha 187.40 quatro
// Número de pessoas inválido: quatro
```

O programa faz duas perguntas antes da conta. Veio a quantidade certa de argumentos? Os dois são
números válidos? Ele só faz a divisão no caminho verde:

<p align="center"><img src="material/0069-fluxograma.svg" alt="Fluxograma: Argumentos da linha de comando" width="634"></p>

Mais exemplos para rodar:

- [`A137.c`](material/A137.c): Opções com hífen
- [`A138.c`](material/A138.c): O que chega no argv

### Confira

1. Em `./racha 187.40 4`, quanto vale `argc` e o que é `argv[2]`?

<details><summary>Resposta</summary>

`argc` vale 3, porque o nome do programa conta. `argv[2]` é a string `"4"`, e não o número 4.

</details>

2. Em `./prog "São Paulo" RJ`, quanto vale `argc`? E se as aspas fossem tiradas?

<details><summary>Resposta</summary>

Vale 3 com as aspas, porque o shell entrega `São Paulo` como um argumento só. Sem aspas vale 4, porque ele separa nos espaços.

</details>

3. O que `atoi("12abc")` devolve, e o que a `strtol` faria de diferente?

<details><summary>Resposta</summary>

O `atoi` devolve 12 e não avisa que sobrou lixo. A `strtol` deixa o `fim` apontando para o `'a'`, e o teste `*fim != '\0'` permite recusar a entrada.

</details>

### Exercícios

**Exercício E409** · ★☆☆

Faça o seu próprio "echo": o programa mostra os argumentos recebidos, na
mesma linha, separados por um espaço (sem espaço sobrando no fim), e na
linha de baixo quantos foram. Sem argumentos, mostra só "0 argumentos".

```text
Argumentos:
bom dia Brasil
```

```text
Saída esperada:
bom dia Brasil
3 argumentos
```

**Exercício E411** · ★★☆

As notas da prova chegam pela linha de comando. Mostre quantas notas
válidas vieram, a média, a maior e a menor. Argumento que não é número (ou
que está fora de 0 a 10) é ignorado com um aviso em stderr. Sem nenhuma
nota válida, mostre "Nenhuma nota válida" e devolva 1.

```text
Argumentos:
8.5 7 nove 9.25 6 11
```

```text
Saída esperada:
Ignorando "nove"
Ignorando "11"
Notas: 4
Média: 7.69
Maior: 9.25
Menor: 6.00
```

**Exercício E412** · ★★☆

Escreva um programa que cumprimenta alguém um certo número de vezes. Ele
recebe o nome e o número de vezes pela linha de comando. Sem os dois
argumentos, ou com um número de vezes que não é inteiro positivo, mostra uma
mensagem de uso em stderr e devolve 1.

```text
Argumentos:
Ana 3
```

```text
Saída esperada:
Olá, Ana!
Olá, Ana!
Olá, Ana!
```

**Exercício E413** · ★★★

Faça um "wc" de verdade: o nome do arquivo vem pela linha de comando. O
programa abre o arquivo, conta linhas, palavras e bytes e mostra no formato
abaixo. Se não vier exatamente um argumento, mostre o uso em stderr e
devolva 1. Se o arquivo não abrir, use perror com o nome dele e devolva 1.

```text
Argumentos (o arquivo tem 4 linhas: "Oi, Ana", "tudo certo?", uma vazia
e "Até amanhã"):
/tmp/recado.txt
```

```text
Saída esperada:
4 linhas, 6 palavras, 34 bytes em /tmp/recado.txt
```

```text
Argumentos (arquivo que não existe):
/tmp/nao-existe.txt
```

```text
Saída esperada (em stderr):
/tmp/nao-existe.txt: No such file or directory
```

---

## 0070 · Juntando tudo: a caderneta de gastos

### Conceito

Fim de mês, e você quer saber para onde foi o dinheiro. Com os assuntos deste módulo, você monta
um controle de gastos de terminal. Cada comando é uma execução separada do programa, e os dados
ficam guardados num arquivo entre uma execução e outra. São quatro comandos: `gastos novo` anota
um gasto, `gastos lista` mostra tudo e o total, `gastos exporta` gera uma planilha e
`gastos limpa` começa do zero.

Pense numa caderneta de papel que fica na gaveta. Cada vez que você gasta, abre a caderneta,
anota no fim e guarda. No fim do mês, abre e soma. O programa faz o mesmo, e cada assunto do
módulo resolve uma parte do trabalho.

A primeira parte usa os argumentos do assunto 0069. O `argv[1]` diz **o que** fazer (`novo`,
`lista`, `exporta`, `limpa`), e os argumentos seguintes trazem os dados daquele comando. É a
mesma organização do `git`, um programa só com vários **subcomandos** (`git commit`, `git log`).
O `main` confere o `argc`, compara o `argv[1]` com cada nome e chama a função certa. Se nenhum
nome for igual, ou se faltar argumento, ele mostra a mensagem de uso (FEOFILOFF, 2009, ap. H).

A segunda parte usa o arquivo binário do assunto 0068, que serve de caderneta. Cada gasto é um
registro `Gasto`, de tamanho fixo, gravado com `fwrite`. O modo `"ab"` abre para acrescentar no
fim, sem ler nem apagar o que já existe. Como todos os registros têm o mesmo tamanho,
`ftell(arq) / sizeof(Gasto)` diz quantos já estão gravados. Logo depois de gravar o terceiro, a
posição é 96 e a conta dá 3 (DEITEL; DEITEL, 2011, cap. 11).

A terceira parte usa o arquivo texto do assunto 0067, para a exportação, porque uma planilha não
abre um `.dat`. O comando `exporta` lê os registros binários com `fread` e escreve cada um com
`fprintf` numa linha de **CSV** (*comma-separated values*, valores separados por vírgula). O CSV
é um formato de texto em que cada linha é uma linha da planilha e um separador divide as colunas.
Aqui o separador é o `;`, que as planilhas em português abrem direto (BACKES, 2013, cap. 12).

Um programa que guarda dados precisa de três cuidados. O primeiro é **validar antes de gravar**.
O `strtod` com o teste `*fim != '\0'` impede que um "abc" digitado por engano entre na caderneta
como R$ 0,00 (LINUX MAN-PAGES PROJECT, s.d.). Depois de gravado, o erro fica no arquivo.

O segundo cuidado é **não gravar lixo**. O `fwrite` grava os 32 bytes da struct, e 4 deles não
são de campo nenhum: são o preenchimento entre `categoria` e `valor` (assunto 0059). Eles
guardariam o que estivesse antes naquela parte da memória. O `memset` zera a struct inteira
antes de preencher os campos. Com o gcc, esses bytes vão para o arquivo como zeros. O padrão C17
não garante que eles continuem zerados depois que você atribui aos campos, mas na prática o
arquivo deixa de levar restos da memória. Dentro de
`categoria` não sobra lixo: o `strncpy` completa com `'\0'` o que vem depois de "luz".

O terceiro é lembrar que **arquivo inexistente nem sempre é erro**. Se o `fopen` em `"rb"`
devolve `NULL` no comando `lista`, quase sempre é porque ninguém anotou nada ainda. O programa
responde "Nenhum gasto ainda." e termina com sucesso, em vez de mostrar uma mensagem de falha.

O modo `"ab"` também protege a caderneta. Nele, **toda** escrita vai para o fim do arquivo, mesmo
que alguém tenha chamado `fseek` antes. O sistema garante isso. Por isso dois programas anotando
gastos ao mesmo tempo não escrevem um por cima do outro (LINUX MAN-PAGES PROJECT, s.d.).

> [!WARNING]
> Trocar `"ab"` por `"wb"` no `novo` apaga os gastos anteriores a cada
> anotação, sem aviso. E não leia, por outro `FILE *`, o que acabou de
> escrever antes do `fclose` (ou `fflush`): os bytes ainda estão no buffer, e
> a leitura acha o arquivo vazio ou pela metade.

Aula visual, com mapa, desenhos e perguntas: [0070-aula.html](material/0070-aula.html).

### Exemplo

O controle de gastos do mês roda no terminal, um comando por execução:

```bash
gastos novo mercado 152.40     # anota um gasto
gastos lista                   # mostra tudo e o total
gastos exporta /tmp/gastos.csv # gera uma planilha
gastos limpa                   # começa do zero
```

O `novo` acrescenta um registro de 32 bytes em `gastos.dat`. O `lista` lê os registros de volta
com `fread`. O `exporta` transforma o binário em texto:

<p align="center"><img src="material/0070-ideia.svg" alt="Diagrama da ideia: Juntando tudo: a caderneta de gastos" width="870"></p>

Cada função repete o que os exemplos dos três assuntos anteriores fazem. O `main` só escolhe
qual função chamar. Salve como `gastos.c`.

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define ARQUIVO "/tmp/gastos.dat"

typedef struct {
    char categoria[20];
    double valor;
} Gasto;

void uso(const char *programa) {
    fprintf(stderr, "Uso: %s novo <categoria> <valor>\n", programa);
    fprintf(stderr, "     %s lista | exporta <arquivo.csv> | limpa\n", programa);
}

int novo(const char *categoria, const char *texto_valor) {
    Gasto g;
    char *fim;
    memset(&g, 0, sizeof g); // sem lixo no arquivo: zera a struct inteira
    g.valor = strtod(texto_valor, &fim);
    if (*fim != '\0' || g.valor <= 0) {
        fprintf(stderr, "Valor inválido: %s\n", texto_valor);
        return 1;
    }
    strncpy(g.categoria, categoria, sizeof g.categoria - 1);

    FILE *arq = fopen(ARQUIVO, "ab"); // binário, sempre no fim
    if (arq == NULL) {
        perror(ARQUIVO);
        return 1;
    }
    if (fwrite(&g, sizeof g, 1, arq) != 1) {
        perror(ARQUIVO);
        fclose(arq);
        return 1;
    }
    long registro = ftell(arq) / (long) sizeof(Gasto) - 1;
    fclose(arq);
    printf("Gravado: %s R$ %.2f (registro %ld)\n", g.categoria, g.valor, registro);
    return 0;
}

int lista(void) {
    FILE *arq = fopen(ARQUIVO, "rb");
    if (arq == NULL) {
        printf("Nenhum gasto ainda.\n");
        return 0;
    }
    Gasto g;
    int n = 0;
    double total = 0.0;
    while (fread(&g, sizeof g, 1, arq) == 1) {
        printf("%d  %-12s R$ %8.2f\n", n, g.categoria, g.valor);
        total += g.valor;
        n++;
    }
    fclose(arq);
    printf("Total: R$ %.2f em %d gastos\n", total, n);
    return 0;
}

int exporta(const char *destino) {
    FILE *ent = fopen(ARQUIVO, "rb");
    if (ent == NULL) {
        perror(ARQUIVO);
        return 1;
    }
    FILE *sai = fopen(destino, "w"); // texto, para abrir na planilha
    if (sai == NULL) {
        perror(destino);
        fclose(ent);
        return 1;
    }
    fprintf(sai, "categoria;valor\n");
    Gasto g;
    int n = 0;
    while (fread(&g, sizeof g, 1, ent) == 1) {
        fprintf(sai, "%s;%.2f\n", g.categoria, g.valor);
        n++;
    }
    fclose(ent);
    fclose(sai);
    printf("%d gastos exportados para %s\n", n, destino);
    return 0;
}

int main(int argc, char *argv[]) {
    if (argc < 2) {
        uso(argv[0]);
        return 1;
    }
    const char *comando = argv[1];

    if (strcmp(comando, "novo") == 0 && argc == 4) {
        return novo(argv[2], argv[3]);
    }
    if (strcmp(comando, "lista") == 0 && argc == 2) {
        return lista();
    }
    if (strcmp(comando, "exporta") == 0 && argc == 3) {
        return exporta(argv[2]);
    }
    if (strcmp(comando, "limpa") == 0 && argc == 2) {
        remove(ARQUIVO);
        printf("Caderneta apagada.\n");
        return 0;
    }
    uso(argv[0]);
    return 1;
}
// $ ./programa limpa
// Caderneta apagada.
// $ ./programa novo mercado 152.40
// Gravado: mercado R$ 152.40 (registro 0)
// $ ./programa novo luz 98.75
// Gravado: luz R$ 98.75 (registro 1)
// $ ./programa novo farmacia 45.30
// Gravado: farmacia R$ 45.30 (registro 2)
// $ ./programa lista
// 0  mercado      R$   152.40
// 1  luz          R$    98.75
// 2  farmacia     R$    45.30
// Total: R$ 296.45 em 3 gastos
// $ ./programa exporta /tmp/gastos.csv
// 3 gastos exportados para /tmp/gastos.csv
```

O fluxograma mostra o comando `lista`. O `main` compara o comando com cada nome conhecido até
achar um igual. Se o comando é desconhecido, ou se faltam argumentos, o programa mostra a
mensagem de uso:

<p align="center"><img src="material/0070-fluxograma.svg" alt="Fluxograma: Juntando tudo: a caderneta de gastos" width="749"></p>

Mais exemplos para rodar:

- [`A139.c`](material/A139.c): Apagar um registro do meio
- [`A140.c`](material/A140.c): Do texto para o binário

### Confira

1. Cada `Gasto` tem 32 bytes e `ftell` mostra 160 depois de abrir o arquivo no fim. Quantos gastos já estão gravados?

<details><summary>Resposta</summary>

Cinco, porque `160 / sizeof(Gasto)` dá 5.

</details>

2. O comando `novo` abre a caderneta com `"wb"` em vez de `"ab"`. O que acontece quando você anota o terceiro gasto?

<details><summary>Resposta</summary>

A abertura apaga o arquivo, então os dois primeiros gastos somem e fica só o terceiro. O `"ab"` é o que mantém o conteúdo e escreve no fim.

</details>

3. Por que zerar a struct com `memset` antes de preencher os campos e gravar com `fwrite`?

<details><summary>Resposta</summary>

Porque o `fwrite` grava a struct inteira, inclusive os bytes de preenchimento entre os campos. Sem o `memset`, esses bytes levariam lixo da memória para o arquivo.

</details>

### Exercícios

**Exercício E415** · ★☆☆

Placar do bolão. O programa recebe três argumentos: o arquivo, o nome de
quem apostou e o palpite. Ele ACRESCENTA a linha "nome palpite" no fim do
arquivo (criando o arquivo se ele não existir) e depois mostra todas as
linhas, numeradas. Com outra quantidade de argumentos, mostra o uso em
stderr e devolve 1.

```text
Argumentos (arquivo inexistente):
/tmp/bolao.txt Rita 2x1
```

```text
Saída esperada:
1. Rita 2x1
```

```text
Argumentos (rodando de novo, com o arquivo já criado):
/tmp/bolao.txt Caio 0x0
```

```text
Saída esperada:
1. Rita 2x1
2. Caio 0x0
```

**Exercício E417** · ★★☆

Agenda em arquivo binário com cabeçalho. O arquivo /tmp/agenda.bin começa
com um int com a quantidade de contatos, seguido dos contatos, registros de
tamanho fixo (struct { char nome[8]; char telefone[16]; }). Escreva criar
(grava só o cabeçalho, com 0), adicionar(nome, telefone) (abre com "rb+",
lê a quantidade, vai até a vaga com fseek, grava o contato, soma 1 e regrava
o cabeçalho) e listar (mostra a quantidade, o tamanho do arquivo e os
contatos, nome com %-11s). Adicione Marta, Joel e Iara e liste.

```text
Saída esperada:
3 contatos (arquivo de 76 bytes)
0. Marta       (11) 98888-1234
1. Joel        (21) 97777-4321
2. Iara        (31) 96666-0000
```

**Exercício E418** · ★★☆

Relatório de vendas da feira. Escreva um programa que:

1. grava em /tmp/vendas.bin quatro vendas, como registros de

```text
 struct { char produto[16]; int qtd; double preco; }: pastel 30 x 8.00,
 caldo de cana 25 x 6.50, tapioca 12 x 10.00 e queijo 4 x 35.00;
```

2. exporta para CSV (texto, separado por ';', com cabeçalho) no arquivo

```text
 cujo nome vem em argv[1] (sem argumento, usa /tmp/vendas.csv);
```

3. reabre o CSV, mostra o conteúdo com fgets e, por fim, o total geral.

```text
Argumentos:
(nenhum)
```

```text
Saída esperada:
produto;qtd;total
pastel;30;240.00
caldo de cana;25;162.50
tapioca;12;120.00
queijo;4;140.00
Total geral: R$ 662.50 (gravado em /tmp/vendas.csv)
```

**Exercício E420** · ★★★

Faça um "grep" simplificado que recebe [-c] <palavra> <arquivo>. Sem -c,
mostra cada linha do arquivo que contém a palavra, com o número da linha, e
no fim quantas linhas casaram. Com -c, mostra só a contagem. O código de
saída é 0 se achou alguma linha e 1 se não achou. Argumentos errados mostram
o uso em stderr; arquivo que não abre usa perror. Nos dois casos, devolva 2.

```text
Arquivo /tmp/lista.txt: "arroz 5kg", "feijao", "arroz integral", "cafe".
```

```text
Argumentos:
arroz /tmp/lista.txt
```

```text
Saída esperada:
1: arroz 5kg
3: arroz integral
2 linhas
```

```text
Argumentos:
-c arroz /tmp/lista.txt
```

```text
Saída esperada:
2
```

```text
Argumentos (código de saída 1):
leite /tmp/lista.txt
```

```text
Saída esperada:
0 linhas
```

---

## Lista do módulo

30 exercícios que misturam os assuntos do módulo, no ritmo da prova. Arquivos P0901.c a P0930.c, em `material/`; resoluções em `_respostas/09-arquivos/lista/`.

### ★☆☆ Aquecimento

**Exercício P0901** · ★☆☆ · Calor de Manaus no arquivo

As máximas da semana em Manaus foram 33, 35, 31, 36, 34, 32 e 30 graus.
Grave os sete valores em /tmp/p0901_temps.txt, um por linha, com fprintf.
Feche o arquivo, abra de novo para leitura e leia os números com fscanf
até o arquivo acabar (sem saber de antemão quantos são). Mostre quantos
dias foram lidos, a maior máxima (e em que dia, contando de 1) e a média.
No fim, apague o arquivo com remove().

```text
Saída esperada:
Dias lidos: 7
Maior: 36 graus (dia 4)
Média: 33.0 graus
```

**Resposta esperada:** 7 dias, maior 36 no dia 4, média 231 / 7 = 33.0.

---

**Exercício P0902** · ★☆☆ · Lista de chamada numerada

Grave em /tmp/p0902_chamada.txt os nomes da chamada do cursinho, um por
linha: Ana Clara, Bruno, Iara Souza e Joao. Depois leia o arquivo linha a
linha com fgets e mostre cada nome numerado e com o tamanho (sem contar o
'\n'). No fim, mostre quantas linhas o arquivo tinha e apague o arquivo.

```text
Saída esperada:
1: Ana Clara (9 caracteres)
2: Bruno (5 caracteres)
3: Iara Souza (10 caracteres)
4: Joao (4 caracteres)
Total: 4 linhas
```

**Resposta esperada:** a saída acima; sem tirar o '\n', cada tamanho sairia com 1 a mais.

---

**Exercício P0903** · ★☆☆ · O livro-caixa que esquece vendas

A padaria anota as vendas num arquivo texto. De manhã o programa grava
12, 30 e 8 reais; à tarde ele ACRESCENTA 25 e 15; no fim do dia ele lê
tudo e soma. O programa abaixo compila sem aviso, mas tem DOIS erros de
propósito e mostra só "Total do dia: R$ 0". Conserte para a saída ficar:

```text
Saída esperada:
Venda: 12
Venda: 30
Venda: 8
Venda: 25
Venda: 15
Total do dia: R$ 90
```

**Resposta esperada:** na tarde, troque "w" por "a" e acrescente fclose(arq) depois dos dois fprintf. A saída fica igual à de cima.

---

**Exercício P0904** · ★☆☆ · Quantos produtos tem o arquivo?

O main abaixo já grava 5 produtos em /tmp/p0904_produtos.bin. Escreva a
função

```text
long conta_registros(FILE *arq)
```

que descobre quantos registros Produto o arquivo tem SEM ler nenhum: vá
até o fim com fseek, pergunte a posição com ftell e divida pelo tamanho
de um registro. Depois, no main, leia só o ÚLTIMO produto, com um fseek
a partir do fim, e mostre-o. Num PC de 64 bits comum, cada Produto ocupa
16 bytes (4 do int, 4 de preenchimento, 8 do double).

```text
Saída esperada:
Tamanho do arquivo: 80 bytes
Registros: 5
Último: código 105, R$ 4.99
```

**Resposta esperada:** 80 bytes, 5 registros, último código 105 a R$ 4.99.

---

**Exercício P0905** · ★☆☆ · A cidade de nome mais comprido

Escreva um programa que recebe nomes de cidades pela linha de comando e
mostra quantos vieram e qual é o mais comprido (no empate, vale o
primeiro). Sem nenhum argumento, ele mostra como usar e termina com
return 1.

```text
$ ./rodar P0905.c manaus belem parintins tefe
```

```text
Saída esperada:
4 cidades
Maior nome: parintins (9 letras)
```

Sem argumentos, a saída é "uso: P0905 cidade1 cidade2 ...".

**Resposta esperada:** 4 cidades, maior nome parintins com 9 letras.

---

**Exercício P0906** · ★☆☆ · O recibo da conta de luz, letra por letra

Grave em /tmp/p0906_recibo.txt as três linhas do recibo:

```text
Consumo: 230 kWh
Tarifa: R$ 0.85
Total: R$ 195.50
```

(use fprintf e calcule o total no programa: 230 * 0.85). Depois reabra o
arquivo e leia-o UM CARACTERE POR VEZ com fgetc: mostre cada caractere
na tela com putchar e conte quantos caracteres e quantas linhas ('\n')
o arquivo tem. Apague o arquivo no fim.

```text
Saída esperada:
Consumo: 230 kWh
Tarifa: R$ 0.85
Total: R$ 195.50
3 linhas, 50 caracteres
```

**Resposta esperada:** 3 linhas e 50 caracteres (17 + 16 + 17, contando o '\n' de cada linha).

---

**Exercício P0907** · ★☆☆ · O aviso da feira em maiúsculas

Grave em /tmp/p0907_aviso.txt estas duas linhas:

```text
Bom dia, Manaus!
A feira abre as 6h.
```

Depois copie o arquivo, caractere por caractere, para
/tmp/p0907_grito.txt, trocando cada letra minúscula pela maiúscula (os
outros caracteres passam iguais). Por fim, mostre o conteúdo do segundo
arquivo lendo-o com fgets e apague os dois arquivos.

```text
Saída esperada:
BOM DIA, MANAUS!
A FEIRA ABRE AS 6H.
```

**Resposta esperada:** as duas linhas em maiúsculas, como acima.

---

**Exercício P0908** · ★☆☆ · Pulando de dois em dois no arquivo

Grave em /tmp/p0908_quadrados.bin, em binário, os quadrados de 1 a 10
(1, 4, 9, ..., 100) como int. Depois leia SÓ os que estão nas posições
ímpares da contagem humana (1º, 3º, 5º, 7º e 9º): leia um com fread e
pule o seguinte com fseek a partir da posição atual. Mostre os lidos e
quantos foram.

```text
Saída esperada:
1 9 25 49 81
Lidos: 5
```

**Resposta esperada:** 1 9 25 49 81 e Lidos: 5.

---

**Exercício P0909** · ★☆☆ · O boletim que lê o aluno errado

O programa grava 4 alunos (matrícula e nota) em binário e depois lê os
registros 2, 0 e 3 com a função le_registro. Ele compila sem aviso, mas
mostra números sem sentido: a função tem um erro de propósito na conta da
posição. Conserte para a saída ficar:

```text
Saída esperada:
Registro 2: matrícula 2203, nota 7.5
Registro 0: matrícula 2201, nota 9.0
Registro 3: matrícula 2204, nota 4.0
```

**Resposta esperada:** fseek(arq, i * (long) sizeof(Aluno), SEEK_SET). A saída fica igual à de cima.

---

**Exercício P0910** · ★☆☆ · Os preços da feira pela linha de comando

Os preços chegam pela linha de comando. Grave cada um em
/tmp/p0910_precos.txt, um por linha e com duas casas. Feche, reabra para
leitura, some tudo com fscanf e mostre quantos preços foram gravados e o
total. Sem argumentos, mostre "uso: P0910 preco1 preco2 ..." e termine
com return 1. Apague o arquivo no fim.

```text
$ ./rodar P0910.c 12.50 3.99 7.00
```

```text
Saída esperada:
3 preços gravados
Total: R$ 23.49
```

**Resposta esperada:** 3 preços gravados e Total: R$ 23.49.

### ★★☆ Para pensar

**Exercício P0911** · ★★☆ · Só os aprovados vão para o outro arquivo

Grave em /tmp/p0911_turma.txt a turma do cursinho, uma pessoa por linha
(nome e duas notas):

```text
Ana 7.0 8.0
Beto 5.0 4.5
Caio 6.0 6.0
Dani 9.5 8.5
Edu 3.0 7.0
```

Depois leia esse arquivo com fscanf e escreva em /tmp/p0911_aprovados.txt
só quem tem média >= 6, no formato "nome média" (duas casas). Por fim,
mostre o arquivo dos aprovados (lendo com fgets), quantos passaram e
apague os dois arquivos.

```text
Saída esperada:
Ana 7.50
Caio 6.00
Dani 9.00
Aprovados: 3 de 5
```

**Resposta esperada:** Ana 7.50, Caio 6.00, Dani 9.00 e Aprovados: 3 de 5.

---

**Exercício P0912** · ★★☆ · Tirando um produto do catálogo

Um arquivo binário não tem "apagar registro do meio". O jeito clássico é
copiar todos os registros, MENOS o que sai, para um arquivo novo. Escreva

```text
int remove_produto(const char *origem, const char *destino, int codigo)
```

que faz essa cópia e devolve quantos registros foram para o destino (ou
-1 se não conseguir abrir algum arquivo). O main grava 5 produtos em
/tmp/p0912_catalogo.bin, remove o código 103 gerando
/tmp/p0912_novo.bin, lista o arquivo novo e apaga os dois no fim.

```text
Saída esperada:
Antes: 5 produtos
Depois: 4 produtos
101 Arroz        R$  24.90
102 Feijao       R$   8.75
104 Farinha      R$   6.40
105 Cafe         R$  17.30
```

**Resposta esperada:** Depois: 4 produtos, sem o 103 (Acucar) na lista.

---

**Exercício P0913** · ★★☆ · Busca binária no cadastro do cursinho

O arquivo de alunos está ORDENADO por matrícula, então dá para achar um
aluno lendo poucos registros: olhe o do meio com fseek e fread e descarte
a metade que não pode ter a matrícula. Escreva

```text
int busca(FILE *arq, int n, int matricula, Aluno *achado, int *leituras)
```

que devolve 1 se achou (e copia o aluno para *achado) ou 0 se não achou,
e conta em *leituras quantos fread fez. O main grava os 8 alunos e
procura 2041, 2007 e 2050. O n (quantos registros) deve ser calculado
pelo tamanho do arquivo, não escrito à mão.

```text
Saída esperada:
8 alunos no arquivo
2041: Kaio (2 leituras)
2007: Bruna (2 leituras)
2050: não encontrada (4 leituras)
```

**Resposta esperada:** Com 8 registros, nenhuma busca passa de 4 leituras (piso de log2 8, mais 1).

---

**Exercício P0914** · ★★☆ · O extrato com sujeira

O app do banco exportou os valores do mês num arquivo texto, separados
por espaço, mas alguns campos vieram corrompidos. Grave em
/tmp/p0914_extrato.txt exatamente esta linha:

```text
150 abc 32 -10 x9 20 7a
```

Depois leia o arquivo palavra por palavra com fscanf("%31s") e use
strtol para decidir se cada palavra é um inteiro válido (a palavra
inteira tem que ser número). Some os válidos e mostre, na ordem, os que
foram ignorados. Apague o arquivo no fim.

```text
Saída esperada:
Válidos: 4 (soma 192)
Ignorados: abc x9 7a
```

**Resposta esperada:** válidos 150, 32, -10 e 20 (soma 192); ignorados abc, x9 e 7a.

---

**Exercício P0915** · ★★☆ · A média com modo detalhado

As notas chegam pela linha de comando. Se o PRIMEIRO argumento for "-v"
(de verboso), o programa mostra cada nota antes da média; sem "-v", mostra
só a média. Sem nenhuma nota (inclusive quando só veio o "-v"), ele mostra
"uso: P0915 [-v] nota1 nota2 ..." e termina com return 1.

```text
$ ./rodar P0915.c -v 7 8 9.5
```

```text
Saída esperada:
nota 1: 7.0
nota 2: 8.0
nota 3: 9.5
Média: 8.17
```

Com ./rodar P0915.c 7 8 9.5 sai só a linha "Média: 8.17".

**Resposta esperada:** com -v, as três notas e Média: 8.17 (24.5 / 3).

---

**Exercício P0916** · ★★☆ · A linha mais comprida do poema

Grave em /tmp/p0916_poema.txt estas quatro linhas:

```text
Choveu em Manaus
o rio subiu devagar
e a balsa atrasou
fim
```

Depois leia o arquivo com fgets e mostre qual é a linha mais comprida e
qual é a mais curta (número da linha, tamanho sem o '\n' e o texto).
Apague o arquivo no fim.

```text
Saída esperada:
Mais comprida: linha 2 (19 caracteres): o rio subiu devagar
Mais curta: linha 4 (3 caracteres): fim
```

**Resposta esperada:** linha 2 com 19 caracteres e linha 4 com 3.

---

**Exercício P0917** · ★★☆ · Virar o arquivo do avesso no lugar

O medidor de pressão gravou 6 leituras em /tmp/p0917_pressao.bin, em
binário: 120, 118, 125, 130, 122 e 119. Inverta a ordem DENTRO do próprio
arquivo, sem carregar tudo num vetor: abra com "rb+" e, para cada i de 0
até n/2 - 1, leia o registro i e o registro n-1-i e grave cada um no
lugar do outro. Mostre o arquivo antes e depois.

```text
Saída esperada:
Antes:  120 118 125 130 122 119
Depois: 119 122 130 125 118 120
```

**Resposta esperada:** Depois: 119 122 130 125 118 120 (só 3 trocas para 6 registros).

---

**Exercício P0918** · ★★☆ · Salvar e carregar o orçamento da reforma

Complete as duas funções do programa:

```text
int salva(const char *caminho, const Item *itens, int n)
int carrega(const char *caminho, Item *itens, int max)
```

O formato do arquivo texto é: na 1ª linha, quantos itens vêm; depois, um
item por linha, "descricao quantidade preco". salva devolve 1 se deu
certo. carrega lê no máximo max itens e devolve quantos leu (ou -1 se não
abriu o arquivo). O main já grava, carrega num OUTRO vetor e mostra.

```text
Saída esperada:
Carregados: 3 itens
cimento      10 x R$  32.90 = R$  329.00
areia         3 x R$ 120.00 = R$  360.00
tijolo      500 x R$   0.85 = R$  425.00
Total: R$ 1114.00
```

**Resposta esperada:** a saída acima; o total é 329 + 360 + 425 = 1114.

---

**Exercício P0919** · ★★☆ · A votação em que o "sim" nunca vence

O condomínio votou a troca do portão, e cada voto ficou numa linha do
arquivo: sim, nao, sim, sim. O programa abaixo compila sem aviso, mas
mostra "Votos sim: 2, não: 2, inválidos: 0", um empate que não houve.
Há DOIS erros de propósito:
um faz toda comparação falhar e outro faz a ÚLTIMA linha ser contada
diferente das outras quando o arquivo não termina com '\n'. Conserte
os dois (sem mudar o que é gravado no arquivo).

```text
Saída esperada:
Votos sim: 3, não: 1, inválidos: 0
```

**Resposta esperada:** troque o corte na marra por linha[strcspn(linha, "\n")] = '\0' e compare com strcmp(...) == 0 (o código compara com != 0). A saída fica igual à de cima.

---

**Exercício P0920** · ★★☆ · A planilha de vendas no arquivo

Três vendedores da loja de açaí, quatro semanas (em reais):

```text
vendedor 1: 120  90 150  80
vendedor 2: 200 110  70 130
vendedor 3:  95 140 160 100
```

Grave essa matriz 3 x 4 em /tmp/p0920_vendas.txt, uma linha por vendedor.
Depois leia o arquivo para OUTRA matriz com fscanf e mostre o total de
cada semana e o vendedor que mais vendeu no mês. Apague o arquivo no fim.

```text
Saída esperada:
Semana 1: R$ 415
Semana 2: R$ 340
Semana 3: R$ 380
Semana 4: R$ 310
Melhor vendedor: 2 (R$ 510)
```

**Resposta esperada:** semanas 415, 340, 380 e 310; o vendedor 2, com 510.

### ★★★ Desafio

**Exercício P0921** · ★★★ · A agenda que se mantém em ordem no disco

Uma agenda guarda contatos (nome e telefone) num arquivo binário SEMPRE
em ordem alfabética, para que a busca seja binária. Escreva:

```text
void insere(FILE *arq, const Contato *novo, int *deslocados)
  acha a posição do novo lendo o arquivo do começo; depois empurra uma
  posição para a frente cada registro que fica depois dele (do último
  para trás, para não sobrescrever ninguém) e grava o novo no buraco.
  Conta em *deslocados quantos registros foram empurrados.
int busca(FILE *arq, const char *nome, Contato *achado, int *leituras)
  busca binária pelo nome, contando os fread.
```

No main, abra /tmp/p0921_agenda.bin com "wb+" e insira, nesta ordem:
Marta 92 99100-0001, Bia 92 99100-0002, Rui 92 99100-0003,
Caio 92 99100-0004 e Ana 92 99100-0005. Liste a agenda, mostre o total
de deslocamentos e procure Caio e Zeca. Apague o arquivo no fim.

```text
Saída esperada:
0 Ana     92 99100-0005
1 Bia     92 99100-0002
2 Caio    92 99100-0004
3 Marta   92 99100-0001
4 Rui     92 99100-0003
Deslocamentos: 7
Caio: 92 99100-0004 (1 leitura)
Zeca: não está na agenda (3 leituras)
```

---

**Exercício P0922** · ★★★ · O banquinho do bairro processa o dia

O banco comunitário guarda as contas em binário e recebe as operações do
dia num arquivo texto. Escreva um programa que:

1. grave em /tmp/p0922_contas.bin as contas 101 Ana R$ 500.00,

```text
 102 Beto R$ 120.00 e 103 Caio R$ 0.00;
```

2. grave em /tmp/p0922_dia.txt as operações, uma por linha:

```text
D 103 250.00
S 102 200.00
S 101 80.50
T 101 103 100.00
S 104 10.00
```

```text
 (D = depósito, S = saque, T = transferência da 1ª conta para a 2ª);
```

3. leia as operações com fscanf e aplique cada uma DIRETO no arquivo de

```text
 contas (abra com "rb+", ache o registro, altere e regrave). Saque ou
 transferência sem saldo é recusado; conta que não existe também;
```

4. mostre o resultado de cada operação e os saldos finais, e apague os

```text
 dois arquivos.
```

```text
Saída esperada:
D 103 250.00: ok
S 102 200.00: saldo insuficiente
S 101 80.50: ok
T 101 103 100.00: ok
S 104 10.00: conta inexistente
101 Ana    R$  319.50
102 Beto   R$  120.00
103 Caio   R$  350.00
```

**Resposta esperada:** a saída acima (Ana: 500 - 80.50 - 100 = 319.50).

---

**Exercício P0923** · ★★★ · O índice de linhas do cardápio

Num arquivo texto, cada linha tem um tamanho, então não dá para calcular
onde começa a linha k como num arquivo de registros. Mas dá para montar um
ÍNDICE: leia o arquivo uma vez e anote, num vetor de long, a posição
(ftell) do começo de cada linha. Depois, qualquer linha é um fseek e um
fgets, sem reler o arquivo.

Grave em /tmp/p0923_cardapio.txt estas 6 linhas:

```text
Tacaca na esquina
Pirarucu de casaca
Tucupi no pato
Bolo de macaxeira
Cupuacu gelado
Pupunha com cafe
```

Monte o índice (no máximo 100 linhas) e mostre as linhas 5, 2, 6 e 9,
nesta ordem, com o byte onde cada uma começa. Apague o arquivo no fim.

```text
Saída esperada:
6 linhas indexadas
Linha 5 (byte 70): Cupuacu gelado
Linha 2 (byte 18): Pirarucu de casaca
Linha 6 (byte 85): Pupunha com cafe
Linha 9: não existe
```

---

**Exercício P0924** · ★★★ · Os produtos entre R$ 10 e R$ 20

O arquivo binário do mercadinho tem 10 produtos ORDENADOS por preço (em
centavos, para não ter erro de arredondamento):

```text
299 Agua, 450 Pao, 699 Leite, 899 Biscoito, 1050 Cafe, 1290 Queijo,
1599 Mel, 1890 Manteiga, 2100 Sabao, 3490 Azeite
```

Para listar os que custam de R$ 10,00 a R$ 20,00 sem ler o arquivo todo,
faça uma busca binária que acha a POSIÇÃO do primeiro produto com preço
>= 1000 e, de lá, leia em sequência enquanto o preço for <= 2000. Escreva

```text
long primeiro_maior_igual(FILE *arq, long n, int alvo, int *leituras)
```

que devolve a primeira posição com preço >= alvo (ou n, se não houver) e
conta os fread da busca. Grave o arquivo em /tmp/p0924_precos.bin no
próprio programa e apague-o no fim.

```text
Saída esperada:
Busca: 4 leituras, primeiro na posição 4
R$ 10.50 Cafe
R$ 12.90 Queijo
R$ 15.99 Mel
R$ 18.90 Manteiga
4 produtos na faixa
```

**Resposta esperada:** a saída acima (meios lidos: 5, 2, 4 e 3).

---

**Exercício P0925** · ★★★ · Ordenar a fila da vacina dentro do arquivo

O posto de saúde tem a lista de espera da vacina num arquivo binário, e a
regra é: mais velho primeiro. O arquivo pode ser grande demais para a
memória, então ordene-o NO DISCO, com a ordenação por seleção: para cada
posição i, procure (lendo do arquivo) o paciente mais velho entre i e o
fim e troque-o com o da posição i. Nunca guarde mais que 3 registros na
memória ao mesmo tempo, e conte quantos fread e quantos fwrite fez.

Grave em /tmp/p0925_fila.bin: Ana 34, Beto 71, Ceci 18, Davi 65, Eva 80,
Fabio 42. Ordene, liste e apague o arquivo. Só faça a troca (2 fwrite)
quando o mais velho não estiver já na posição i.

```text
Saída esperada:
1. Eva    80 anos
2. Beto   71 anos
3. Davi   65 anos
4. Fabio  42 anos
5. Ana    34 anos
6. Ceci   18 anos
Leituras: 20, escritas: 6
```

**Resposta esperada:** Não conte as leituras da listagem.

---

**Exercício P0926** · ★★★ · Compactar a leitura do sensor (RLE)

O sensor da estufa manda uma letra por minuto (A = ok, B = quente,
C = seco, D = desligado) e repete muito: "AAAAABBBCCCCCCCCDAA". A
codificação RLE guarda cada SEQUÊNCIA como um par (quantidade, letra):
5A 3B 8C 1D 2A. Escreva:

```text
int compacta(const char *texto, const char *caminho)
  grava os pares em binário (struct Par com unsigned char qtd e char c)
  e devolve quantos pares gravou (-1 se não abriu o arquivo);
int descompacta(const char *caminho, char *saida, int max)
  lê os pares e remonta o texto em saida (no máximo max - 1 letras,
  mais o '\0'), devolvendo o tamanho remontado.
```

Use /tmp/p0926_sensor.rle, mostre os tamanhos, os pares, o texto
remontado e se ele confere com o original. Apague o arquivo no fim.

```text
Saída esperada:
Original: 19 bytes
Compactado: 10 bytes (5 pares)
5xA 3xB 8xC 1xD 2xA
Descompactado: AAAAABBBCCCCCCCCDAA
Confere: sim
```

**Resposta esperada:** RLE compensa com muita repetição; com "ABCD" o arquivo ficaria com o DOBRO do tamanho.

---

**Exercício P0927** · ★★★ · O cadastro da clínica veterinária

A clínica cadastra um pet por vez num arquivo binário e depois lista
todos e mostra o pet do meio do arquivo. O programa abaixo compila sem
aviso, mas não lista nada. Ele tem TRÊS erros de propósito, um em cada
função de arquivo. Conserte os três para a saída ficar:

```text
Saída esperada:
Rex: 3 anos, 12.5 kg
Mimi: 5 anos, 4.2 kg
Thor: 2 anos, 30.0 kg
Do meio: Mimi
```

**Resposta esperada:** "wb" vira "ab"; sizeof p vira sizeof *p; e o fseek de le_meio usa SEEK_SET em vez de SEEK_END. A saída fica igual à de cima.

---

**Exercício P0928** · ★★★ · A tabela do Barezão

Os jogos da rodada do campeonato estão num arquivo texto, um por linha,
no formato "mandante gols visitante gols". Grave em /tmp/p0928_jogos.txt:

```text
Nacional 2 Fast 1
Manaus 1 Amazonas 1
Fast 0 Manaus 3
Amazonas 2 Nacional 2
Nacional 1 Manaus 0
Amazonas 3 Fast 1
```

Leia os jogos com fscanf e monte a tabela num vetor de structs (nome,
pontos, vitórias, saldo de gols): vitória vale 3, empate 1. Ordene com
qsort por pontos (maior primeiro), depois saldo, depois nome. Grave a
classificação em /tmp/p0928_tabela.txt, mostre esse arquivo lendo com
fgets e apague os dois.

```text
Saída esperada:
1. Nacional   7 pts  2 V  saldo +2
2. Amazonas   5 pts  1 V  saldo +2
3. Manaus     4 pts  1 V  saldo +2
4. Fast       0 pts  0 V  saldo -6
```

---

**Exercício P0929** · ★★★ · O recado cifrado da linha de comando

A cifra de César troca cada letra pela que está k posições adiante no
alfabeto (com k = 3, a vira d, x vira a). Escreva um programa chamado
assim:

```text
$ ./rodar P0929.c 3 ataque ao amanhecer
```

O primeiro argumento é a chave k; os outros são as palavras do recado. O
programa cifra o recado (palavras separadas por um espaço), grava o texto
cifrado em /tmp/p0929_recado.txt (sem '\n' no fim), lê o arquivo de
volta, mostra o cifrado e o tamanho do arquivo, decifra o que leu (chave
-k) e mostra o recado de novo. Maiúsculas giram dentro de A-Z, e o que
não é letra passa igual. Se faltar argumento ou a chave não for número,
mostre "uso: P0929 chave palavra1 palavra2 ..." e termine com return 1.

```text
Saída esperada:
Cifrado: dwdtxh dr dpdqkhfhu
Arquivo: 19 bytes
Decifrado: ataque ao amanhecer
```

---

**Exercício P0930** · ★★★ · O índice da biblioteca

Os livros da biblioteca estão num arquivo de dados na ordem em que
chegaram, então a busca por código seria sequencial. A solução dos bancos
de dados é um ÍNDICE: um segundo arquivo, pequeno e ordenado, com pares
(código, posição no arquivo de dados). Busca-se no índice (binária) e
depois se vai direto ao registro com um fseek.

1. Grave em /tmp/p0930_dados.bin, nesta ordem: 3071 Vidas Secas 1938,

```text
 1150 Macunaima 1928, 4420 Iracema 1865, 2088 Dom Casmurro 1899,
 1999 O Cortico 1890 e 3500 Grande Sertao 1956.
```

2. Monte um vetor de Entrada {codigo, posicao}, ordene com qsort e grave

```text
 em /tmp/p0930_indice.bin.
```

3. Escreva long procura(FILE *indice, int codigo, int *leituras): busca

```text
 binária NO ARQUIVO de índice que devolve a posição no arquivo de dados
 (ou -1), contando os fread.
```

4. Procure 2088, 4420 e 1000, leia o livro no arquivo de dados e mostre.

```text
 Apague os dois arquivos no fim.
```

```text
Saída esperada:
Índice: 1150 1999 2088 3071 3500 4420
2088: Dom Casmurro (1899), registro 3, 1 leitura no índice
4420: Iracema (1865), registro 2, 3 leituras no índice
1000: não cadastrado, 2 leituras no índice
```

---

## Desafios do módulo

Os problemas vão do médio ao difícil. Crie os arquivos de teste com
`printf '...' > /tmp/teste.txt`.

**1. O seu `cp`.** Escreva `copia <origem> <destino>`, que copia qualquer
arquivo (texto ou não) byte a byte. Confira o `argc`, os dois `fopen` e mostre
quantos bytes copiou. Teste copiando o próprio executável e comparando com
`cmp`.

<details><summary>Resposta</summary>

Abra a origem com `"rb"` e o destino com `"wb"`. Se o segundo `fopen` falhar,
feche o primeiro. O laço é `while ((c = fgetc(ent)) != EOF) { fputc(c, sai);
n++; }` com `int c`. Com `char c`, um byte 0xFF no meio do arquivo vira -1, que é igual ao `EOF`.
O laço para antes da hora e a cópia de um executável sai cortada. Use o modo `b` para o programa
funcionar no Windows também.

</details>

**2. O seu `tac`.** Mostre as linhas de um arquivo de trás para frente. O
arquivo pode ter qualquer quantidade de linhas (até 255 caracteres cada).
Para `printf 'um\ndois\ntres\n'`, a saída é `tres`, `dois`, `um`.

<details><summary>Resposta</summary>

Leia com `fgets` e guarde cada linha num vetor de `char *` que cresce com `realloc` (dobrando a
capacidade). Cada linha guardada é uma cópia feita com `malloc` + `strcpy`. Depois imprima da
última linha para a primeira e libere cada linha e o vetor. Há outro jeito, sem guardar tudo:
anote com `ftell` em que byte cada linha começa e depois volte a cada uma com `fseek`.

</details>

**3. Frequência de letras.** Conte quantas vezes cada letra de `a` a `z`
aparece num arquivo, sem diferenciar maiúscula de minúscula, e mostre só as
que aparecem. Para um arquivo com `Banana`, a saída é `a: 3`, `b: 1`, `n: 2`.

<details><summary>Resposta</summary>

Use um `int freq[26] = {0}` e um laço com `fgetc`. Para cada `c` com `isalpha(c)`, faça
`freq[tolower(c) - 'a']++`. Letras acentuadas em UTF-8 ocupam 2 bytes que não são letras ASCII.
Por isso elas ficam de fora, e esse é o resultado esperado.

</details>

**4. Quanto pesa cada arquivo.** Escreva `tamanho <arq1> <arq2> ...`, que
mostra o tamanho de cada arquivo passado e o total, sem ler o conteúdo.
Arquivo que não abre mostra o erro e não entra no total, mas os outros
continuam.

<details><summary>Resposta</summary>

Para cada `argv[i]`, de 1 a `argc - 1`: `fopen` com `"rb"`, `fseek(f, 0,
SEEK_END)`, `ftell(f)`, `fclose`. Se o `fopen` falhar, chame `perror(argv[i])` e `continue`. O
código de saída pode ser 1 se algum arquivo falhou, como faz o `ls`.

</details>

**5. Busca binária no disco.** Um arquivo binário tem 1000 registros
`{ int codigo; double preco; }` **ordenados por código**. Ache o preço do
código 4321 lendo o mínimo possível de registros. No máximo, quantos `fread`?

<details><summary>Resposta</summary>

Use a busca binária com `fseek`. Comece com `ini = 0` e `fim = 999`. Leia o registro do `meio`
com `fseek(f, meio * (long) sizeof(Registro), SEEK_SET)` e um `fread`. Compare o código e
descarte a metade que não serve. São no máximo **10 leituras**, porque 2¹⁰ = 1024 ≥ 1000. Isso
só funciona porque os registros têm tamanho fixo. Num arquivo texto, você não sabe em que byte
fica o "meio".

</details>

**6. Reajuste de 10%.** Um arquivo binário tem vários registros de
`Produto` (`nome[20]`, `qtd`, `preco`). Aumente o preço de todos em 10%,
alterando o arquivo **no lugar**, sem criar outro e sem carregar tudo na
memória.

<details><summary>Resposta</summary>

Abra com `"rb+"`. Para cada registro, faça nesta ordem: `fread`, `p.preco *= 1.10`,
`fseek(f, -(long) sizeof p, SEEK_CUR)` para voltar ao começo do registro, `fwrite`, e um
`fseek(f, 0, SEEK_CUR)` antes do próximo `fread`. Esse último `fseek` existe porque o C exige um
posicionamento entre escrever e ler no mesmo `FILE`. Sem a volta, o `fwrite`
gravaria por cima do registro **seguinte**.

</details>

**7. Intercalar dois arquivos.** Dois arquivos texto têm números inteiros em
ordem crescente, um por linha. Gere um terceiro com todos os números, ainda em
ordem, lendo cada arquivo uma vez só. Com `1 4 9` e `2 3 10`, sai
`1 2 3 4 9 10`.

<details><summary>Resposta</summary>

Faça assim:

1. Leia o primeiro número de cada arquivo.
2. Enquanto os dois tiverem número, grave o menor e leia o próximo **daquele** arquivo.
3. Quando um arquivo acabar, copie o resto do outro.

É a etapa de intercalação do merge sort (assunto 0094). É também o jeito de ordenar um arquivo
maior que a RAM.

</details>

**8. Editar no meio do arquivo.** Escreva um programa que grave
`Ana 25\nBia 31\n` em `/tmp/pessoas.txt`, feche, abra de novo com `"r+"` e
grave `Mariana 25\n` logo no começo. Volte ao início com `fseek` e imprima
cada linha do arquivo entre colchetes. Depois faça o mesmo com registros
binários `typedef struct { char nome[12]; int idade; } Pessoa;`: grave
Ana (25) e Bia (31) em `/tmp/pessoas.bin`, reabra com `"rb+"`, grave por cima
do primeiro o registro Mariana (25) e imprima os registros.

<details><summary>Resposta</summary>

```
texto:
[Mariana 25]
[31]
binario:
[Mariana 25]
[Bia 31]
```

Dica: tire o `'\n'` do `fgets` antes de imprimir, e use `fseek(f, 0,
SEEK_SET)` entre escrever e ler. No texto, a linha nova tem 11 bytes. Ela ocupa os 7 bytes da
linha da Ana e os 4 primeiros da linha da Bia (`Bia `), e sobra o `31` sozinho. Um arquivo não
abre espaço no meio: escrever é sempre gravar por cima. Com registros de tamanho fixo, o valor
novo ocupa exatamente os bytes do antigo.

</details>

**9. O seu `cmp`.** Escreva `compara <a> <b>`, que diz se dois arquivos são
iguais e, se não forem, o primeiro byte diferente (contando do 0) e os dois
valores. Para `casa\n` e `cama\n`: `diferem no byte 2: 's' x 'm'`. Código de
saída 0 se iguais, 1 se diferentes.

<details><summary>Resposta</summary>

Leia os dois arquivos com `fgetc` no mesmo laço, contando a posição. Pare quando os bytes forem
diferentes ou quando um dos dois for `EOF`. Se só um arquivo acabou, os dois diferem no tamanho:
um é o começo do outro. Se os dois acabaram juntos, são iguais.

</details>

**10. Texto ou binário, medido.** Escreva um programa que grave os números
de 0 a 999.999 em `/tmp/numeros.txt` (um por linha, com `fprintf`) e em
`/tmp/numeros.bin` (como `int`, com `fwrite`), feche os dois e imprima o
tamanho de cada um com `fseek` e `ftell`, e quantos por cento o texto ocupa
a mais.

<details><summary>Resposta</summary>

```
texto:   6888890 bytes
binario: 4000000 bytes
o texto ocupa 72.2% a mais
```

Dica: escreva uma `long tamanho(const char *nome)` que abre com `"rb"`, vai ao fim com
`fseek(f, 0, SEEK_END)` e devolve o `ftell`. O resultado é o mesmo da conta no papel. O binário
tem 1.000.000 × 4 bytes. O texto tem 10 × 1 + 90 × 2 + 900 × 3 + 9.000 × 4
+ 90.000 × 5 + 900.000 × 6 dígitos, mais 1.000.000 de `\n`. Para números pequenos o texto ocupa
menos (`7\n` tem 2 bytes). Para números grandes, o binário ocupa menos.

</details>

## Questões no estilo da prova

Formato da prova do mestrado do PPGI/UFAM. Resolva no papel, marque uma letra e só depois abra o
gabarito. Os trechos foram compilados com `gcc -std=c17 -Wall -Wextra` e rodados no Linux. Para
encurtar, eles não conferem o `NULL` depois do `fopen`. No seu código, essa conferência é
obrigatória.

**Questão 1.** Sobre arquivos em C, considere as afirmações e marque a alternativa CORRETA.

- **I.** `"w"` apaga o conteúdo de um arquivo que já existe.
- **II.** `"a"` escreve sempre no fim do arquivo.
- **III.** `"r"` cria o arquivo quando ele não existe.
- **IV.** `fwrite` devolve o número de bytes gravados.

- (A) Apenas I
- (B) Apenas II e III
- (C) Apenas I e II
- (D) Apenas III e IV
- (E) Apenas I, II e IV

<details><summary>Gabarito</summary>

**(C).** I e II são verdadeiras. III é falsa: `"r"` devolve `NULL` se o arquivo não existe. IV é falsa: `fwrite` devolve o número de **itens** gravados, não de bytes. Veja 0067 e 0068.

</details>

**Questão 2.** Depois do trecho abaixo, o que há no arquivo `g.txt`?

```c
FILE *f = fopen("g.txt", "w"); fprintf(f, "abc"); fclose(f);
f = fopen("g.txt", "a");       fprintf(f, "de");  fclose(f);
f = fopen("g.txt", "w");       fprintf(f, "xy");  fclose(f);
f = fopen("g.txt", "a");       fprintf(f, "z");   fclose(f);
```

- (A) `abcdexyz`
- (B) `xyz`
- (C) `z`
- (D) `xycdez`
- (E) `abcdez`

<details><summary>Gabarito</summary>

**(B)**. O segundo `"w"` apaga o conteúdo do arquivo, e o `abcde` se perde. Depois dele ficam o
`xy` e o `z`, acrescentado no fim. Veja 0067.

</details>

**Questão 3.** Em uma plataforma com `int` de 4 bytes, o trecho grava os
mesmos três números num arquivo texto (`t`) e num binário (`b`). O que o
`fwrite` devolve e qual o tamanho, em bytes, de cada arquivo?

```c
int v[3] = {7, 42, 1000};
for (int i = 0; i < 3; i++) fprintf(t, "%d\n", v[i]);
size_t n = fwrite(v, sizeof(int), 3, b);
```

- (A) `n` = 3; texto com 10 bytes; binário com 12
- (B) `n` = 12; texto com 10 bytes; binário com 12
- (C) `n` = 3; texto com 12 bytes; binário com 12
- (D) `n` = 3; texto com 7 bytes; binário com 12
- (E) `n` = 12; texto com 7 bytes; binário com 3

<details><summary>Gabarito</summary>

**(A)**. O `fwrite` devolve **quantos itens** gravou (3), não quantos bytes. No texto, cada
número vira os seus dígitos mais o `\n`: 2 + 3 + 5 = 10 bytes. No binário, cada `int` ocupa
sempre 4 bytes: 12. Veja 0068.

</details>

**Questão 4.** Um arquivo binário tem 5 registros `Produto` gravados em
sequência, cada um com `sizeof(Produto)` = 32. Depois de

```c
fseek(f, 3 * sizeof(Produto), SEEK_SET);
fread(&p, sizeof p, 1, f);
```

qual registro está em `p` (contando de 0) e quanto vale `ftell(f)`?

- (A) o registro 3; 96
- (B) o registro 2; 96
- (C) o registro 4; 128
- (D) o registro 2; 128
- (E) o registro 3; 128

<details><summary>Gabarito</summary>

**(E)**. O registro `i` começa no byte `i * 32`, então o registro 3 começa no byte 96. O `fread`
lê 32 bytes e deixa a posição no fim do que leu, 128, que é o começo do registro 4. Veja 0068.

</details>

**Questão 5.** Sobre leitura e escrita de arquivos, considere as afirmações e marque a alternativa CORRETA.

- **I.** `fscanf` devolve a quantidade de campos que conseguiu converter.
- **II.** Num arquivo texto com linhas de tamanhos diferentes, `fseek(f, k * tam, SEEK_SET)` leva ao início da linha `k`.
- **III.** Num arquivo binário de registros de tamanho fixo, o registro `i` começa no byte `i * sizeof(registro)`.
- **IV.** `feof` só passa a valer verdadeiro depois que uma leitura tenta passar do fim do arquivo.

- (A) Apenas I e II
- (B) Apenas II e III
- (C) Apenas I e III
- (D) Apenas I, III e IV
- (E) Apenas II, III e IV

<details><summary>Gabarito</summary>

**(D).** I é verdadeira. II é falsa: as linhas não têm tamanho fixo, então não existe conta para chegar à linha `k`. III é verdadeira, e é por isso que a busca binária direto no arquivo funciona. IV é verdadeira: quem testa `feof` antes de ler faz uma volta a mais no laço. Veja 0067 e 0068.

</details>

**Questão 6.** O arquivo `precos.txt` tem as quatro linhas abaixo. Quanto
vale `lidos` no fim?

```text
arroz 5.50
feijao 8.90
cafe x
leite 4.20
```

```c
char nome[20];
double preco;
int lidos = 0;
while (fscanf(f, "%19s %lf", nome, &preco) == 2) lidos++;
```

- (A) 4
- (B) 2
- (C) 3
- (D) 0
- (E) o laço não termina

<details><summary>Gabarito</summary>

**(B)**. O `fscanf` devolve quantos campos converteu. Nas duas primeiras linhas, devolve 2. Na
terceira, `x` não é número: ele devolve 1, o laço para e `leite` nem é lido. Com `!= EOF` no
lugar de `== 2`, o laço daria 5 voltas e "leria" `cafe` e `x` com o preço antigo (8.90) ainda em
`preco`. Veja 0067.

</details>

**Questão 7.** O programa abaixo é chamado como `./divide pix 25.90 maria`.
O que ele imprime?

```c
int main(int argc, char *argv[]) {
    printf("%d %s %c\n", argc, argv[2], argv[3][1]);
    return 0;
}
```

- (A) `3 pix a`
- (B) `3 25.90 m`
- (C) `4 pix a`
- (D) `4 25.90 a`
- (E) `4 25.90 m`

<details><summary>Gabarito</summary>

**(D)**. `argv[0]` é o nome do programa, então `argc` vale 4. `argv[2]` é `"25.90"` (texto, não
número). `argv[3][1]` é o segundo caractere de `"maria"`. Veja 0069.

</details>

**Questão 8.** Um arquivo binário tem 1.000.000 de registros de tamanho
fixo, ordenados pelo código. Uma busca binária feita direto no arquivo
(`fseek` até o registro do meio e um `fread` por passo) faz, no pior caso,
cerca de quantas leituras?

- (A) 20
- (B) 1.000
- (C) 500.000
- (D) 1.000.000
- (E) 10

<details><summary>Gabarito</summary>

**(A)**. Cada leitura descarta metade dos registros que sobram, e 2²⁰ = 1.048.576 ≥ 1.000.000.
Por isso são no máximo ⌊log₂ n⌋ + 1 = 20 leituras. Isso só funciona porque o registro `i` está
no byte `i * sizeof(registro)`. Num arquivo texto, com linhas de tamanhos diferentes, não dá
para pular para o meio. Veja 0068 e 0090.

</details>

**Questão 9.** Um programa grava com `fwrite(&c, sizeof c, 1, f)` uma
variável do tipo abaixo e, em outra execução, lê de volta com `fread`. O que
acontece com o nome?

```c
typedef struct { char *nome; int idade; } Cliente;
```

- (A) O nome volta certo, porque o `fwrite` segue o ponteiro.
- (B) O nome volta certo só se o arquivo for aberto com `"rb"`.
- (C) Não compila: struct com ponteiro não pode ir para `fwrite`.
- (D) O nome volta certo se `nome` tiver até 8 caracteres.
- (E) O arquivo guarda o endereço, não o texto; na outra execução, `nome` aponta para lixo.

<details><summary>Gabarito</summary>

**(E)**. O `fwrite` copia os bytes da struct, e o campo `nome` é um endereço (8 bytes num
sistema de 64 bits). O texto para onde ele aponta nunca vai para o arquivo. Para gravar em
binário, use `char nome[40]` dentro da struct. Veja 0068.

</details>

**Questão 10.** Você precisa trocar o preço do registro 2 de um arquivo
binário que já existe, sem perder os outros registros. Qual modo de
abertura serve?

- (A) `"wb"`
- (B) `"ab"`
- (C) `"rb+"`
- (D) `"wb+"`
- (E) `"rb"`

<details><summary>Gabarito</summary>

**(C)**. `"rb+"` abre para leitura **e** escrita sem apagar nada. Com ele você faz `fseek` até o
registro, `fread`, muda o preço e grava por cima com `fwrite` (com um `fseek` entre a leitura e
a escrita). `"wb"` e `"wb+"` apagam o arquivo. `"ab"` escreve sempre no fim, mesmo depois de um
`fseek`. `"rb"` não deixa escrever. Veja 0068 e 0070.

</details>

## Para ler mais

- BACKES, A. *Linguagem C: completa e descomplicada*. Rio de Janeiro: Elsevier, 2013. Cap. 12: arquivos; cap. 13: argumentos do main.
- BACKES, A. R. *Linguagem C: descomplicada*. Uberlândia: FACOM/UFU, [s.d.]. Apostila. Capítulos de arquivos e de recursos avançados.
- DEITEL, P.; DEITEL, H. *C: como programar*. 6. ed. São Paulo: Pearson Prentice Hall, 2011. Cap. 11: processamento de arquivos.
- CELES, W.; RANGEL, J. L. *Apostila de estruturas de dados*. Rio de Janeiro: PUC-Rio, 2002. Capítulo de arquivos.
- CELES, W.; CERQUEIRA, R.; RANGEL, J. L. *Introdução a estruturas de dados: com técnicas de programação em C*. 2. ed. Rio de Janeiro: Elsevier, 2016. Arquivos texto e binários.
- ZIVIANI, N. *Projeto de algoritmos: com implementações em Pascal e C*. 3. ed. rev. e ampl. São Paulo: Cengage Learning, 2010. Pesquisa em memória secundária: acesso a registros em disco.
- ROCHA, A. M. A.; BORGES, A. R. O. S. *Programação, estruturas de dados e algoritmos em C*. Aveiro: Universidade de Aveiro, [s.d.]. Cap. 3: arquivos.
- ANTONELLO, R. *Linguagem C*. 1. ed. Disponível em: <http://www.antonello.com.br>.
- FEOFILOFF, P. *Algoritmos em linguagem C*. Rio de Janeiro: Elsevier, 2009. Apêndice H: entrada e saída, arquivos e argumentos da linha de comando.
- KERNIGHAN, B. W.; RITCHIE, D. M. *C: a linguagem de programação padrão ANSI*. Rio de Janeiro: Campus, 1989. Cap. 7: entrada e saída.
- CPPREFERENCE. *File input/output*. Disponível em: <https://en.cppreference.com/w/c/io>.
- LINUX MAN-PAGES PROJECT. *fopen(3)*, *fseek(3)*, *strtol(3)*. Disponível em: <https://man7.org/linux/man-pages/>.
