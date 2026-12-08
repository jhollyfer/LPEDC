<!-- Gerado por _gerador. Para mudar este arquivo, edite _gerador/modulos/01-fundamentos/ e rode: cd _gerador && npm run gerar -->

# Módulo 01 · Fundamentos de C

> [!IMPORTANT]
> **Mundo 1 · Primeiros passos · Rota do jogo: etapa 1 de 29**
>
> **Missão:** compilar o primeiro programa, guardar valores em variáveis e mostrar resultados.
>
> **Vem de:** o começo da rota. **Segue para:** [Módulo 02 · Decisões](02-condicionais.md).
>
> **Checkpoints desta fase:**
> - [ ] Ler os assuntos 0001 a 0011 e refazer os exemplos
> - [ ] Resolver os 4 exercícios de cada assunto, escrevendo o código sozinho
> - [ ] Fechar a lista prática (P0101 a P0130)
> - [ ] Enfrentar os desafios do módulo
> - [ ] Chefão: resolver as questões de prova do módulo sem consultar

Um **algoritmo** é uma sequência finita de passos, cada um sem dupla
interpretação. Um programa é um algoritmo escrito em C. Este módulo trata da
**estrutura sequencial**: variáveis, tipos e limites, constantes, `printf`,
`scanf`, aritmética, conversões e `math.h`, no modelo entrada → processamento
→ saída. É o começo do curso e não depende de nenhum outro módulo. Os módulos
02 e 03 usam o que você aprende aqui.

## O que você vai aprender

- o esqueleto de um programa em C e o caminho do `.c` ao executável
- os três tipos de erro: compilação, ligação e execução
- **variáveis**: nome, tipo, valor e endereço; `int`, `float`, `double`, `char` e `sizeof`
- bit, byte, binário, hexadecimal, limites dos tipos e **overflow**
- constantes (`#define`, `const`), literais e sequências de escape
- `printf` (largura, precisão, alinhamento) e `scanf` (o `&`, o `%lf`, o buffer)
- aritmética, divisão inteira, resto e precedência
- conversão automática e **cast**
- operadores compostos, `++` e `--`
- `math.h`: `pow`, `sqrt`, `round`, `floor`, `ceil`, `fabs`

## Antes de começar

Você precisa do `gcc` e, para os módulos de memória, do `gdb` e do
`valgrind`. As resoluções ficam em `_respostas/01-fundamentos/`.

**Arch Linux** (e derivados, como Manjaro e EndeavourOS):

```bash
sudo pacman -S --needed base-devel gdb valgrind
```

**Debian / Ubuntu** (e derivados, como Mint e Pop!_OS):

```bash
sudo apt install build-essential gdb valgrind
```

**Windows**: use o **WSL** com Ubuntu (`wsl --install` no PowerShell como
administrador, reinicie e use o comando do Debian/Ubuntu). Clone o curso
dentro do Linux do WSL (`~/LPEDC`).

Confira com `gcc --version`. Para compilar e rodar um arquivo do curso:

```bash
gcc ~/LPEDC/material/A001.c -o ~/LPEDC/material/A001 && ~/LPEDC/material/A001
```

O `-o` dá o nome do executável. Ponha antes dele as **flags de estudo**:
`-std=c17 -Wall -Wextra -pedantic -g -fsanitize=address,undefined -lm`. Elas
pedem o padrão C17, todos os avisos, o **AddressSanitizer** (que pega erros de
memória), o detector de **comportamento indefinido** e a biblioteca
matemática. Os avisos citados nos módulos aparecem com essas flags. Os
exercícios devem compilar **sem nenhum aviso**.

Para testar sem digitar, use um cano (`|`): o que vem antes vira o teclado do
programa.

```bash
gcc ~/LPEDC/material/A011.c -o ~/LPEDC/material/A011 && printf '3 4.99\n2\n' | ~/LPEDC/material/A011
```

Material antigo de C usa `void main`, `conio.h`, `getch()`,
`system("pause")`, `fflush(stdin)` e `gets`. Nada disso é C padrão ou
seguro. Quando aparecer, o curso mostra o que usar no lugar.

| # | Assunto |
| --- | --- |
| [0001](#0001--o-primeiro-programa) | O primeiro programa |
| [0002](#0002--variáveis) | Variáveis |
| [0003](#0003--tipos-e-limites) | Tipos e limites |
| [0004](#0004--constantes) | Constantes |
| [0005](#0005--printf) | printf |
| [0006](#0006--scanf) | scanf |
| [0007](#0007--aritmética) | Aritmética |
| [0008](#0008--conversão-e-cast) | Conversão e cast |
| [0009](#0009--atribuição--e---) | Atribuição, ++ e -- |
| [0010](#0010--mathh) | math.h |
| [0011](#0011--juntando-tudo) | Juntando tudo |

---

> [!NOTE]
> Cada assunto tem estas partes: **Conceito** (a explicação), **Exemplo** (um programa que compila sozinho: rode e compare com a saída no fim do código), **Confira** (perguntas para aplicar a ideia num caso novo, com a resposta escondida) e **Exercícios** (cada um é um arquivo em `material/` com o esqueleto e o espaço para a resposta; resoluções em `_respostas/01-fundamentos/`).

## 0001 · O primeiro programa

### Conceito

O processador do computador só entende números. Cada instrução dele é uma
sequência em binário e faz uma coisa muito simples. Ninguém consegue escrever
um programa inteiro desse jeito. Por isso você escreve em C, que é um texto que
dá para ler. Depois o **compilador**, quer dizer, o programa tradutor, passa
esse texto para a língua da máquina. O curso inteiro parte daqui: um arquivo
`.c` que vira um executável (o arquivo que o computador roda) e mostra alguma
coisa na tela.

Pense numa receita de bolo. Ela tem um título, uma lista do que você precisa
ter à mão e os passos, que você segue de cima para baixo. Um programa em C
tem as mesmas partes. Ele é um conjunto de **funções**. Uma função é um bloco
de instruções com nome. O programa sempre começa a rodar pela função
**`main`** (KERNIGHAN; RITCHIE, 1988, cap. 1). O sistema operacional procura a
`main`, entra nela e executa as instruções na ordem em que aparecem.

```c
#include <stdio.h>

int main(void) {
    printf("Bom dia\n");
    return 0;
}
```

Cada **instrução** é um comando completo e termina com ponto e vírgula. As
**chaves** `{ }` juntam várias instruções num **bloco**, que funciona como
uma coisa só. Tudo o que está entre a `{` depois de `main(void)` e a `}` final
pertence à `main` (DEITEL; DEITEL, 2011, cap. 2). A linha `int main(void)` diz
duas coisas. O `void` diz que a função não recebe nada de fora. O `int` diz
que ela devolve um número inteiro para quem a chamou.

A primeira linha não é instrução. Tudo o que começa com `#` é uma ordem para
o **pré-processador**, que é a primeira etapa da tradução. Por isso essa linha
não leva `;`. O `#include <stdio.h>` manda colar ali o conteúdo do arquivo
`stdio.h`. Esse arquivo declara as funções de entrada e saída, e o `printf` é
uma delas (BACKES, 2013, cap. 1). Sem essa linha, o compilador não sabe que o
`printf` existe nem como chamá-lo.

O `printf("...\n")` mostra o texto entre aspas. O `\n` dentro das aspas é
um caractere especial que pula para a linha de baixo. O `return 0` encerra
a `main` e entrega o número 0 ao sistema. O 0 é o código combinado para
"terminou bem" (BACKES, 2013, cap. 1). Um valor diferente de zero avisa que
algo deu errado.

O arquivo também aceita texto que não é para a máquina. O **comentário** é
ignorado pelo compilador e serve só para quem lê. O `//` comenta até o fim
da linha. O par `/* ... */` comenta tudo o que fica entre eles, mesmo em
várias linhas (DEITEL; DEITEL, 2011, cap. 2). O C também diferencia maiúsculas
de minúsculas: `Main` e `Printf` são nomes que não existem.

| Linha | Para que serve |
| --- | --- |
| `#include <stdio.h>` | declara o `printf` |
| `int main(void) {` | começa a `main`; não recebe nada e devolve um `int` |
| `printf("...\n");` | mostra texto; `\n` pula a linha |
| `return 0;` | termina com sucesso |
| `}` | fecha o bloco |

Para o texto virar executável, o `gcc` passa por quatro etapas, uma depois
da outra (GNU, s.d.):

1. Primeiro, o **pré-processador** trata as linhas com `#` e cola o `stdio.h`
   no lugar do `#include`.
2. Depois, o **compilador** confere a gramática e os tipos e traduz o C para
   **assembly**, que são as instruções do processador escritas como texto.
3. Depois, o **montador** transforma o assembly em **código objeto** (`.o`).
   O `.o` já está em binário, mas incompleto: ele sabe que você chamou o
   `printf`, mas não sabe onde o `printf` está.
4. Por fim, o **ligador** (*linker*) junta o `.o` com a **biblioteca padrão**,
   que é onde fica o código do `printf`, e grava o executável.

Um comando só faz as quatro etapas: `gcc padaria.c -o padaria`. Depois,
`./padaria` roda o resultado.

Saber em que etapa o processo parou ajuda a consertar. Há três tipos de erro
(DEITEL; DEITEL, 2011, cap. 2). O **erro de compilação** aparece quando o
texto quebra a gramática do C, como faltar um `;` ou escrever `Int` no lugar
de `int`. O gcc mostra arquivo, linha e coluna e não gera executável. O **erro
de ligação** aparece quando a gramática está certa, mas a função não existe
em lugar nenhum. Com `prinft`, o ligador para com `undefined reference to
'prinft'`. O **erro de execução** é o pior: o programa compila, roda e mostra
um valor errado ou quebra no meio. O compilador não vê esse erro. Os
**avisos** (*warnings*) do gcc com `-Wall` e o AddressSanitizer pegam parte
deles.

> [!WARNING]
> O `printf` não pula linha sozinho: `printf("Pão"); printf("Quente");`
> mostra `PãoQuente`. Ponha o `\n` onde a linha acaba. Se faltar um `;`, o
> gcc reclama (`expected ';' before ...`) na linha **seguinte**, onde ele
> percebe a falta.

Aula visual, com mapa, desenhos e perguntas: [0001-aula.html](material/0001-aula.html).

### Exemplo

Um aviso de três linhas para o painel de LED de uma padaria. O `padaria.c`
passa pelas quatro etapas até virar o executável:

<p align="center"><img src="material/0001-ideia.svg" alt="Diagrama da ideia: O primeiro programa" width="866"></p>

```c
// Aviso do painel da padaria
#include <stdio.h>

int main(void) {
    printf("Padaria Pão Quente\n");
    printf("Pão francês saindo às 17h\n");
    printf("R$ 0,90 a unidade\n");
    return 0; // 0 = terminou bem
}
// Saída:
// Padaria Pão Quente
// Pão francês saindo às 17h
// R$ 0,90 a unidade
```

Cada etapa pode parar o processo. Aqui todas passam:

<p align="center"><img src="material/0001-fluxograma.svg" alt="Fluxograma: O primeiro programa" width="581"></p>

Mais exemplos para rodar:

- [`A001.c`](material/A001.c): Quem separa as instruções é o ponto e vírgula
- [`A002.c`](material/A002.c): Um printf, várias linhas (e vários printf, uma linha)

### Confira

1. Você esqueceu o `;` depois de um `printf` e rodou `gcc padaria.c -o padaria`. O arquivo `padaria` é criado? Em que etapa o problema aparece?

<details><summary>Resposta</summary>

Não é criado. O erro aparece na compilação (a segunda etapa, que traduz o C), e o `gcc` para ali com arquivo, linha e coluna. Sem compilação não há montagem nem ligação, então não sai executável.

</details>

2. O programa compila sem erro, mas mostra o troco errado. Que tipo de erro é esse, e quem pode achá-lo?

<details><summary>Resposta</summary>

É erro de lógica: o C está certo, a conta é que está errada. O compilador não tem como saber o que você queria calcular. Quem acha é você, comparando a saída com o resultado esperado.

</details>

3. Por que o `main` termina com `return 0;`?

<details><summary>Resposta</summary>

O valor devolvido pelo `main` vai para quem rodou o programa (o terminal). Zero quer dizer que tudo deu certo; outro número avisa que houve falha.

</details>

### Exercícios

**Exercício E001** · ★☆☆

Escreva um programa que mostre o letreiro do ônibus, exatamente assim.
Rode de dois jeitos: com o rodar e na mão, com gcc, gerando um executável
chamado "letreiro".

```text
Saída esperada:
Linha 077 - Terminal Centro
Via Av. Brasil
Tarifa: R$ 4,90
```

**Exercício E003** · ★★☆

Escreva do zero o programa do aviso da farmácia: um comentário de bloco
(/* ... */) no topo com o texto "Aviso da farmácia", o #include necessário
e a main, que mostra as duas linhas abaixo e termina com return 0.

```text
Saída esperada:
Farmácia aberta 24h
Plantão: (11) 5555-0199
```

**Exercício E004** · ★★☆

Escreva o aviso do cinema com o código bem organizado: um comentário de
bloco no topo dizendo o que o programa faz, uma instrução por linha, recuo
de 4 espaços dentro da main e um comentário // sala 2 no fim da linha do
printf da sessão. O programa mostra as três linhas abaixo.

```text
Saída esperada:
Cine Estação
Sessão: 19h30 (sala 2)
Ingresso: R$ 28,00
```

**Exercício E005** · ★★★

Escreva o programa de um backup que FALHOU: ele mostra as duas linhas
abaixo e devolve o código 2 ao sistema com o return da main. Rode de dentro
desta pasta e confira as três linhas da saída esperada:

```text
~/LPEDC/rodar E005.c; echo "código: $?"
```

```text
Saída esperada:
Backup falhou: disco cheio
Código de saída: 2
código: 2
```

---

## 0002 · Variáveis

### Conceito

O primeiro programa só mostrava texto fixo. Para fazer conta, o programa
precisa guardar números em algum lugar enquanto trabalha: a idade de alguém,
o preço de um produto, o total de uma compra. Esse lugar é a memória do
computador. A variável é o jeito de usar um pedaço da memória pelo nome.

Pense na ficha de matrícula de uma academia. Ela tem campos com rótulo
(idade, altura, peso, plano), e cada campo aceita um tipo de informação. Um
mês depois, a recepcionista apaga o peso e escreve o novo. A ficha continua
a mesma; só o conteúdo de um campo mudou. Uma **variável** é um campo dessa
ficha: um lugar na memória com **nome**, **tipo** e **valor**, e esse valor
pode mudar durante a execução (DEITEL; DEITEL, 2011, cap. 2).

O nome é para você, que escreve e lê o código. A máquina usa outra coisa: o
**endereço**, quer dizer, o número do primeiro byte que o valor ocupa na
memória. Você vê o endereço de uma variável com `&`, e o `printf` mostra esse
endereço com `%p`. Por enquanto o endereço é só curiosidade. No módulo 06 ele
vira ferramenta.

O **tipo** diz quantos bytes a variável ocupa e como ler esses bytes
(BACKES, 2013). Ele vem antes do nome e não muda depois. Os mesmos quatro
bytes podem ser lidos como um inteiro ou como um real, e o resultado é
completamente diferente. Quem decide é o tipo. A tabela mostra os quatro
tipos básicos, com os tamanhos de um PC de 64 bits. O padrão do C só garante
tamanhos mínimos, e isso é tema do assunto 0003.

| Tipo | Guarda | Tamanho típico | `printf` |
| --- | --- | --- | --- |
| `int` | inteiro | 4 bytes | `%d` |
| `float` | real, uns 7 dígitos | 4 bytes | `%f` |
| `double` | real, uns 15 dígitos | 8 bytes | `%f` |
| `char` | um caractere | 1 byte | `%c` |

Esses são os **tipos primitivos**, também chamados de tipos simples: cada
variável guarda um valor só. Vetores e structs juntam vários valores numa
variável. Eles são os tipos **compostos**, que aparecem nos módulos 05 e 08
(CELES; CERQUEIRA; RANGEL, 2016). O `char` também guarda um número, só que
pequeno: a letra `'B'` fica na memória como o código 66.

Criar a variável é **declarar**: `int idade;` reserva quatro bytes e dá a
eles o nome `idade`. Dar o primeiro valor no mesmo comando é
**inicializar**: `int idade = 25;` (BACKES, 2013). As duas coisas parecem
iguais, mas não são. Uma variável declarada sem valor fica com o que já
estava naqueles bytes, e isso pode ser qualquer número.

```c
int idade = 25;        // declara e inicializa
double peso = 72.5;    // o decimal do C é o ponto
peso = 71.8;           // atribui: o 72.5 some
```

**Atribuir** é guardar um valor novo, com `=`, numa variável que já existe.
O valor antigo é apagado e não volta mais, porque a variável não guarda
histórico. Já ler a variável não muda nada: você pode mostrar `peso` mil vezes
e ele continua 71.8 (DEITEL; DEITEL, 2011, cap. 2).

Para saber quanto cada tipo ocupa na sua máquina, use o operador
**`sizeof`**. Ele dá o tamanho em bytes de um tipo ou de uma variável:
`sizeof(double)` vale 8 num PC comum. O resultado tem um tipo próprio, e o
`printf` mostra esse resultado com `%zu` (KERNIGHAN; RITCHIE, 1988, cap. 2).

O nome da variável segue regras. Ele usa letras, dígitos e `_`, não começa
por dígito e não leva acento nem espaço. Palavras do próprio C, como `int`
e `return`, são reservadas e não servem de nome. Maiúscula conta: `peso`
e `Peso` são duas variáveis diferentes (KERNIGHAN; RITCHIE, 1988, cap. 2).
O curso usa `snake_case`, que são palavras em minúscula ligadas por `_`:
`peso_atual`, `valor_total`.

> [!WARNING]
> Variável sem valor não vale zero: vale **lixo**, o que já estava na
> memória. `int total; printf("%d", total);` pode mostrar 0, 32767 ou -1294,
> e o gcc avisa `'total' is used uninitialized`. Inicialize sempre. E o
> decimal do C é o **ponto**: `72,5` nem compila.

Aula visual, com mapa, desenhos e perguntas: [0002-aula.html](material/0002-aula.html).

### Exemplo

A ficha de uma academia: idade, altura, peso e plano. Cada dado vira uma
caixinha com tipo, tamanho e endereço. Depois o peso recebe um valor novo:

<p align="center"><img src="material/0002-ideia.svg" alt="Diagrama da ideia: Variáveis" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    int idade = 25;       // inteiro
    float altura = 1.75;  // real com uns 7 dígitos
    double peso = 72.5;   // real com uns 15 dígitos
    char plano = 'B';     // um caractere, entre aspas simples

    printf("Idade: %d anos\n", idade);
    printf("Altura: %.2f m\n", altura);
    printf("Peso: %.1f kg\n", peso);
    printf("Plano: %c\n", plano);

    peso = 71.8; // um mês depois: o 72.5 some
    printf("Peso novo: %.1f kg\n", peso);
    printf("Bytes: %zu, %zu, %zu, %zu\n",
           sizeof idade, sizeof altura, sizeof peso, sizeof plano);
    return 0;
}
// Saída:
// Idade: 25 anos
// Altura: 1.75 m
// Peso: 72.5 kg
// Plano: B
// Peso novo: 71.8 kg
// Bytes: 4, 4, 8, 1
```

O caminho é uma sequência só: criar as variáveis e depois trocar o peso.

<p align="center"><img src="material/0002-fluxograma.svg" alt="Fluxograma: Variáveis" width="1184"></p>

Mais exemplos para rodar:

- [`A003.c`](material/A003.c): A cópia que não acompanha e o float que arredonda
- [`A004.c`](material/A004.c): Onde moram as variáveis

### Confira

1. Num programa da feira, `int caixas;` foi declarada e logo depois o código faz `printf("%d\n", caixas);`. O que sai na tela?

<details><summary>Resposta</summary>

Um valor imprevisível. A variável local sem valor inicial guarda o que já estava naquela memória. Ler esse valor é comportamento indefinido; inicialize na declaração: `int caixas = 0;`.

</details>

2. `int preco = 5; preco = preco + 2; preco = 10;` Quanto vale `preco` no fim, e onde foi parar o 7?

<details><summary>Resposta</summary>

Vale 10. A variável guarda um valor por vez: cada atribuição apaga o anterior, então o 7 se perdeu.

</details>

3. Qual destes nomes o C aceita: `2via`, `valor_total`, `float`, `preço`?

<details><summary>Resposta</summary>

Só `valor_total`. O nome não pode começar com dígito, não pode ser palavra reservada (`float`), e o acento fora do ASCII não é garantido pelo padrão, então fica de fora.

</details>

### Exercícios

**Exercício E007** · ★☆☆

No mercado, a etiqueta de um produto tem: código 1042, preço R$ 8.99,
peso 0.5 kg e setor 'H' (hortifrúti). Crie uma variável para cada dado,
com o tipo certo, e mostre a etiqueta:

```text
Saída esperada:
Código: 1042
Preço: R$ 8.99
Peso: 0.5 kg
Setor: H
```

**Exercício E009** · ★★☆

O cadastro de um aluno da autoescola guarda: idade (int, 19), nota da
prova teórica (double, 8.5), nota da prova prática (double, 9.0),
categoria da CNH (char, 'B') e número de aulas feitas (int, 20). Declare
as cinco variáveis e mostre os valores e o sizeof de cada uma, uma por
linha. Depois, mostre mais duas linhas, calculadas pelo programa: o total
de bytes das cinco variáveis (somando os sizeof) e quanto seria o total
se as duas notas fossem float (use sizeof(float) no lugar delas).

```text
Saída esperada:
idade: 19 (4 bytes)
teorica: 8.5 (8 bytes)
pratica: 9.0 (8 bytes)
categoria: B (1 byte)
aulas: 20 (4 bytes)
total: 25 bytes
com float nas notas: 17 bytes
```

**Exercício E010** · ★★☆

O placar eletrônico foi digitado invertido: casa = 1 e visitante = 3, e o
certo é Casa 3 x 1 Visitante. Escreva um programa com as duas variáveis (int)
que troque os valores usando uma variável auxiliar e mostre o placar
certo.

```text
Saída esperada:
Casa 3 x 1 Visitante
```

**Exercício E012** · ★★★

Para o C, um char é só um número pequeno: o %c mostra o símbolo que tem
aquele código, e o %d mostra o próprio código. Escreva um programa que
mostre as linhas abaixo usando UMA variável char, que você vai
reaproveitando (declara uma vez e troca o valor). As regras:

- nas linhas 1, 3 e 4, o símbolo e o código saem da mesma variável, uma

```text
vez com %c e outra com %d;
```

- para o B da linha 2, guarde na variável o NÚMERO 66 (nada de 'B');
- para o espaço da linha 4, guarde o número 32 (nada de ' ');
- a última linha mostra lado a lado o caractere '7' e o número 7, os dois

```text
com %d.
```

```text
Saída esperada:
A 65
B
7 55
[ ] 32
'7' vale 55, 7 vale 7
```

---

## 0003 · Tipos e limites

### Conceito

Toda variável tem um tamanho fixo, e tamanho fixo quer dizer que existe um
limite. Se o número que você quer guardar não cabe, o C não aumenta a
variável. Ele guarda só o pedaço que cabe e segue em frente, muitas vezes sem
avisar. Para escolher o tipo certo, você precisa saber como o número fica na
memória e até onde cada tipo vai.

Pense no odômetro de um carro antigo, com cinco rodinhas de 0 a 9. Ele mede
até 99.999 km. No quilômetro seguinte, todas as rodinhas voltam a zero e o
painel mostra 00000. O carro andou, mas o mostrador não tem casa para o
número novo. A memória do computador funciona do mesmo jeito, só que as
rodinhas têm duas posições em vez de dez.

Cada rodinha é um **bit**, uma chave que vale 0 ou 1. Oito bits formam um
**byte**. Com `n` bits cabem 2ⁿ combinações diferentes. Por isso um byte
guarda 256 valores, de 0 a 255 (FEOFILOFF, 2009, ap. C). Dois bytes guardam
65.536 valores. Quatro bytes guardam mais de 4 bilhões.

O inteiro fica na memória em **binário**, a base 2. Na base 10, cada casa
vale dez vezes a casa da direita (unidade, dezena, centena). Na base 2, cada
casa vale o **dobro** da casa da direita: 1, 2, 4, 8, 16, 32, 64, 128. Para
ler um binário, some as casas que têm 1: `00001101` é 8 + 4 + 1 = 13
(FEOFILOFF, 2009, ap. C). Com os oito bits ligados, `11111111`, a soma dá
255, o maior valor de um byte.

| casa | 2⁷ | 2⁶ | 2⁵ | 2⁴ | 2³ | 2² | 2¹ | 2⁰ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| vale | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Escrever em binário cansa, então existe uma forma abreviada: o
**hexadecimal**, a base 16. Os dígitos vão de 0 a 9 e depois de A (10) a
F (15). Cada dígito hexadecimal equivale a exatamente 4 bits. Por isso um byte
cabe em dois dígitos: `1111 1111` é `FF`. No C, um número em hexadecimal
começa com `0x`, e `0xFF` vale 255 (DEITEL; DEITEL, 2011).

Faltam os negativos. O C guarda os inteiros com sinal em **complemento de
dois**. Nesse formato, o bit mais à esquerda vale um número negativo. Num
byte, ele vale -128 em vez de +128. Assim, `10000000` é -128 e `11111111` é
-128 + 127 = -1 (FEOFILOFF, 2009, ap. C). É por isso que a faixa não é igual
dos dois lados: ela vai de -128 a 127, com um negativo a mais. É por isso
também que o mesmo byte `0xFF` vale 255 num `unsigned char` e -1 num `char`.
Os bits são iguais. O tipo decide como ler esses bits.

O tamanho do tipo decide a **faixa** dele, quer dizer, o menor e o maior
valor que ele guarda. Os **modificadores** ajustam o `int`. O `short` usa
menos bytes. O `long` e o `long long` usam mais. O `unsigned` troca os
negativos por mais positivos, quase o dobro (BACKES, 2013). Sem modificador o
tipo tem sinal: `int` e `signed int` são o mesmo tipo. Num PC Linux de 64
bits:

| Tipo (PC Linux 64 bits) | Bytes | Faixa |
| --- | --- | --- |
| `char` | 1 | -128 a 127 |
| `unsigned char` | 1 | 0 a 255 |
| `short` | 2 | -32.768 a 32.767 |
| `unsigned short` | 2 | 0 a 65.535 |
| `int` | 4 | cerca de ±2,1 bilhões |
| `long` / `long long` | 8 | cerca de ±9,2 quintilhões |

Esses números valem para essa máquina, não para todas. O padrão do C só
garante tamanhos **mínimos**: o `int` pode ter 2 bytes num
microcontrolador, e o `long` tem 4 bytes no Windows. Por isso existem dois
cabeçalhos (ISO/IEC, 2018). O **`<limits.h>`** traz os limites reais da
máquina em que o programa é compilado, como `INT_MAX` e `USHRT_MAX`. O
**`<stdint.h>`** traz tipos com o tamanho exato no nome: `int8_t`,
`uint16_t`, `int32_t`, `int64_t`.

Passar do limite do tipo se chama **overflow**, ou estouro. Num tipo
`unsigned`, o C garante o comportamento do odômetro: o valor dá a volta e
recomeça do zero. Um `unsigned short` em 65.535 tem os 16 bits ligados.
Somar 1 pede um 17º bit, que não existe, e o resultado vira 0. Num tipo com
sinal, o padrão não promete nada. O estouro é **comportamento indefinido**,
quer dizer, o programa pode fazer qualquer coisa (ISO/IEC, 2018).

> [!WARNING]
> Estouro em tipo com sinal não dá a volta com garantia:
> `int x = INT_MAX; x = x + 1;` é comportamento indefinido. Costuma virar
> -2147483648, mas não conte com isso. Com as flags de estudo, o gcc acusa
> `signed integer overflow`. Escolha um tipo que caiba.

Aula visual, com mapa, desenhos e perguntas: [0003-aula.html](material/0003-aula.html).

### Exemplo

A catraca de um estádio conta torcedores num `unsigned short` (16 bits). No
65.536º torcedor, o bit de cima não cabe e o painel volta a zero:

<p align="center"><img src="material/0003-ideia.svg" alt="Diagrama da ideia: Tipos e limites" width="858"></p>

```c
#include <stdio.h>
#include <limits.h>

int main(void) {
    unsigned short catraca = 65535; // 16 bits, todos ligados
    printf("Maior unsigned short: %d\n", USHRT_MAX);
    printf("Catraca: %d (0x%X)\n", catraca, catraca);

    catraca = catraca + 1; // 65536 não cabe em 16 bits
    printf("Mais um torcedor: %d\n", catraca);

    int publico = 78838; // int tem 32 bits: sobra espaço
    printf("Público: %d (o int vai até %d)\n", publico, INT_MAX);
    return 0;
}
// Saída:
// Maior unsigned short: 65535
// Catraca: 65535 (0xFFFF)
// Mais um torcedor: 0
// Público: 78838 (o int vai até 2147483647)
```

Quem decide "cabe em 16 bits?" é o hardware. Se não cabe, ele guarda só os 16
bits de baixo, sem avisar:

<p align="center"><img src="material/0003-fluxograma.svg" alt="Fluxograma: Tipos e limites" width="430"></p>

Mais exemplos para rodar:

- [`A005.c`](material/A005.c): O mesmo byte lido de dois jeitos
- [`A006.c`](material/A006.c): A tabela de tamanhos e limites desta máquina

### Confira

1. Um contador de visitas é `int` (32 bits) e está em 2147483647. Alguém soma 1. O que acontece?

<details><summary>Resposta</summary>

É estouro de inteiro com sinal, que o C trata como comportamento indefinido. Na prática quase sempre volta para -2147483648. Se o número pode passar do limite, use `long long`.

</details>

2. Por que `0.1 + 0.2 == 0.3` dá falso com `double`?

<details><summary>Resposta</summary>

Esses números não têm representação exata em binário, então cada um é guardado aproximado. A soma das aproximações difere de 0.3 na última casa. Compare a diferença com uma tolerância pequena.

</details>

3. Que tipo você usaria para guardar a quantidade de alunos de uma turma, o saldo em reais de uma conta e a letra do conceito (A a E)?

<details><summary>Resposta</summary>

`int` para a quantidade, `double` para o saldo (ou `long long` em centavos, para evitar arredondamento) e `char` para a letra.

</details>

### Exercícios

**Exercício E013** · ★☆☆

Converta na mão cada binário para hexadecimal (cada grupo de 4 bits vira
um dígito hexa) e escreva os números no código SÓ em hexadecimal, com 0x
na frente. Quem converte para decimal é o printf, com %d. Na tabela de
quantos valores cabem, use também hexa: 2 elevado a 4 é 0x10.

```text
binários: 0001 0110 e 1111 1111; hexas prontos: 0x1F e 0x100
```

```text
Saída esperada:
0001 0110 = 0x16 = 22
1111 1111 = 0xFF = 255
0x1F = 31
0x100 = 256
4 bits: 16 valores
8 bits: 256 valores
16 bits: 65536 valores
```

(Binário escrito como 0b10110 só virou padrão no C23; o rodar, que segue o
C17, avisa se você usar.)

**Exercício E015** · ★★☆

Três contadores unsigned, três estouros que dão a volta. Escreva um
programa com brilho (unsigned char) = 250, estoque (unsigned int) = 0 e
odometro (unsigned short) = 65000. Some 10 ao brilho, tire 1 do estoque e
some 1000 ao odômetro, guardando o resultado na própria variável. Mostre
uma linha por contador, com o valor de antes, a conta, o valor de depois e o
máximo do tipo, tirado do limits.h.

```text
Saída esperada:
brilho: 250 + 10 = 4 (máximo 255)
estoque: 0 - 1 = 4294967295 (máximo 4294967295)
odômetro: 65000 + 1000 = 464 (máximo 65535)
```

**Exercício E016** · ★★☆

De quantas maneiras 13 corredores podem cruzar a linha de chegada? É
13! (13 fatorial = 1 * 2 * ... * 13). Escreva um programa que guarde
12! = 479001600 numa variável, multiplique por 13 e mostre o resultado.
O resultado passa do limite do int, então escolha o tipo que comporta.

```text
Saída esperada:
13! = 6227020800 maneiras
```

**Exercício E017** · ★★★

Muitos sistemas guardam a hora como "segundos desde 1/1/1970" num inteiro
de 32 bits com sinal. Esse contador estoura em 19/01/2038. Escreva um
programa que mostre por quê: o maior int32_t, quantos segundos têm 68 e 69
anos (de 365 dias) e o maior int64_t. Compare os números: 1970 + 68 =
2038, e o contador de 32 bits não aguenta chegar aos 69 anos.

```text
Saída esperada:
int32_t vai até 2147483647
68 anos: 2144448000 segundos
69 anos: 2175984000 segundos
int64_t vai até 9223372036854775807
```

---

## 0004 · Constantes

### Conceito

Imagine a tarifa do ônibus escrita à mão em dez lugares do sistema: no
letreiro, no cálculo de ida e volta, no recibo, no relatório. Em janeiro ela
sobe de R$ 4,40 para R$ 4,90, e alguém precisa achar os dez lugares. Se
esquecer um, o recibo mostra um preço e o relatório mostra outro. O jeito
certo é escrever o valor **uma vez só**, com um nome, e usar o nome no resto
do código.

Antes de dar nome a um valor, veja como você escreve esse valor. Todo valor
escrito direto no código é um **literal**. O jeito de escrever decide o tipo
dele: `101` é `int`, `4.90` é `double` e `4.90f` é `float` (BACKES, 2013,
cap. 2). Isso importa porque o tipo do literal entra nas contas. Sem nenhuma
marca, todo número com ponto é `double`. O sufixo `f` pede um `float`.

Os inteiros também aceitam marcas. Os sufixos `L`, `LL` e `U` pedem `long`,
`long long` e `unsigned`. O prefixo muda a base. `0x1F` é hexadecimal e vale
31. `017`, com zero à esquerda, é **octal**, quer dizer, base 8, e vale 15.
Já `1.5e3` é notação científica: 1,5 × 10³ = 1500 (KERNIGHAN; RITCHIE, 1988,
cap. 2). Cuidado com o zero à esquerda: quem escreve `017` pensando em
dezessete guarda quinze.

Aspas simples e aspas duplas também não são a mesma coisa. `'A'` é um
caractere, e no C ele vale o código numérico dele, 65. `"A"` é um texto: a
letra seguida de um byte zero, que marca o fim do texto (DEITEL; DEITEL,
2011). Por isso `sizeof("A")` vale 2, que são a letra e o byte zero. Já
`sizeof('A')` vale 4, o tamanho de um `int`.

| Literal | Tipo | Observação |
| --- | --- | --- |
| `101` | `int` | inteiro sem ponto |
| `4.90` | `double` | todo real é `double`, a não ser que... |
| `4.90f` | `float` | ...tenha o sufixo `f` |
| `5000000000LL` | `long long` | sufixos `L`, `LL`, `U` |
| `0x1F`, `017` | `int` | hexadecimal (31) e **octal** (15): zero à esquerda muda a base! |
| `1.5e3` | `double` | notação científica: 1,5 × 10³ = 1500 |
| `'A'` | `int` | um caractere: vale o código, 65 |
| `"A"` | texto | aspas duplas: `'A'` seguido do byte zero |

O C tem dois jeitos de dar nome a um valor fixo. O primeiro é o
**`#define`**. Ele é uma ordem para o pré-processador, a etapa que roda antes
da compilação (assunto 0001). O pré-processador faz um "localizar e
substituir" no texto do código. Com `#define TARIFA 4.90`, cada `TARIFA` vira
`4.90`, e o compilador nem chega a ver o nome (BACKES, 2013, cap. 2). Como é
só troca de texto, o `#define` não tem tipo e não ocupa memória. Por
convenção o nome vai em MAIÚSCULAS, e a linha não leva `=` nem `;`.

O segundo é o **`const`**. Ele cria uma variável de verdade, com tipo,
endereço e tamanho, mas **só de leitura**: `const int linha = 101;`. Você
pode ver o endereço com `&linha`, e `sizeof linha` vale 4. Tentar mudar o
valor depois é erro de compilação. Por isso o valor tem de vir na própria
declaração (BACKES, 2013, cap. 2).

Por fim, dentro das aspas a barra invertida tem um papel especial. Ela começa
uma **sequência de escape**, que é um jeito de escrever um caractere que não
dá para digitar direto no texto. O `\n` pula linha. O `\t` é uma tabulação. O
`\"` põe aspas dentro do texto. O `\\` é a própria barra. O `\0` é o byte
zero. O `%` não é escape: para mostrar um `%` no `printf`, escreva `%%`
(DEITEL; DEITEL, 2011, cap. 9).

> [!WARNING]
> O `#define` cola **exatamente** o texto que vem depois do nome. Com
> `#define TARIFA 4.90;`, `2 * TARIFA` vira `2 * 4.90;` e não compila; com
> `#define TARIFA = 4.90`, vira `2 * = 4.90`. O erro aparece na linha em que
> o nome é **usado**, não na do `#define`.

Aula visual, com mapa, desenhos e perguntas: [0004-aula.html](material/0004-aula.html).

### Exemplo

A tarifa do ônibus aparece em vários lugares do sistema e muda todo ano. Por
isso ela fica escrita uma vez só, com nome. O pré-processador troca `TARIFA`
e `EMPRESA` pelos valores. A `linha` é uma caixinha com cadeado:

<p align="center"><img src="material/0004-ideia.svg" alt="Diagrama da ideia: Constantes" width="858"></p>

```c
#include <stdio.h>

#define TARIFA 4.90          // muda aqui, muda no programa todo
#define EMPRESA "Viação Sol"

int main(void) {
    const int linha = 101;   // variável só de leitura

    printf("%s\n", EMPRESA);
    printf("Linha %d \"Centro - Bairro\"\n", linha);
    printf("Tarifa: R$ %.2f\n", TARIFA);
    printf("Ida e volta: R$ %.2f\n", 2 * TARIFA); // o compilador vê 2 * 4.90
    return 0;
}
// Saída:
// Viação Sol
// Linha 101 "Centro - Bairro"
// Tarifa: R$ 4.90
// Ida e volta: R$ 9.80
```

A troca de texto acontece na compilação. O executável já sai só com os
números:

<p align="center"><img src="material/0004-fluxograma.svg" alt="Fluxograma: Constantes" width="1240"></p>

Mais exemplos para rodar:

- [`A007.c`](material/A007.c): Uma constante feita de outras
- [`A008.c`](material/A008.c): Escapes e literais em várias bases

### Confira

1. Com `#define TAXA 0.1 + 0.05`, quanto vale `100 * TAXA`?

<details><summary>Resposta</summary>

Vale 10.05, não 15. O `#define` troca o texto antes da compilação, e a conta vira `100 * 0.1 + 0.05`. Ponha parênteses no valor: `#define TAXA (0.1 + 0.05)`.

</details>

2. `const double TARIFA = 4.90;` e depois `TARIFA = 5.10;`. O que o compilador faz?

<details><summary>Resposta</summary>

Recusa: `const` torna a variável só de leitura, e atribuir a ela é erro de compilação. É essa a proteção que você quer.

</details>

3. Diferença prática entre `#define LIMITE 100` e `const int LIMITE = 100;`?

<details><summary>Resposta</summary>

O `#define` é substituição de texto feita pelo pré-processador, sem tipo e sem endereço. O `const` é uma variável de verdade, com tipo que o compilador confere e com endereço que você pode passar para uma função.

</details>

### Exercícios

**Exercício E019** · ★☆☆

Mostre exatamente estas linhas, usando sequências de escape. A segunda
linha tem um \t entre "Saldo:" e o valor.

```text
Saída esperada:
Backup salvo em C:\Users\ana\notas.txt
Saldo:	R$ 120,00
O app avisou: "Pix recebido!"
Rendimento: 100% do CDI
```

**Exercício E021** · ★★☆

Escreva um programa com a mensalidade de uma academia. Defina
MENSALIDADE (89.90) e DESCONTO (10.00) com #define, e o dia do vencimento
(10) com const int. Mostre os três valores como abaixo, os reais com duas
casas.

```text
Saída esperada:
Mensalidade: R$ 89.90
Desconto: R$ 10.00
Vencimento: dia 10
```

**Exercício E022** · ★★☆

O jeito de escrever um literal decide o tipo e, às vezes, o valor. Escreva
um programa que mostre, para cada literal abaixo, o valor (com %d para os
inteiros e %.1f para os reais) e o tamanho (sizeof, com %zu). O "0" é
texto: dele, mostre só o tamanho.

```text
10     10.0     10.0f     010     0x10     '0'     "0"     1e3
```

```text
Saída esperada:
10: vale 10, 4 bytes
10.0: vale 10.0, 8 bytes
10.0f: vale 10.0, 4 bytes
010: vale 8, 4 bytes
0x10: vale 16, 4 bytes
'0': vale 48, 4 bytes
"0": 2 bytes
1e3: vale 1000.0, 8 bytes
```

**Exercício E024** · ★★★

Escreva um programa que mostre as seis linhas abaixo, seguindo as regras
de cada uma:

1. crie #define CIDADE "Recife" e use-o para o Recife; a palavra CIDADE

```text
 do começo da linha fica dentro das aspas do formato;
```

2. crie #define DDD 81 e use-o com %d;
3. os três números saem dos literais 010, 0x10 e 10, com %d;
4. "Oi!" sai de %c%c%c, com o 'O', o código do i escrito em hexa (0x69)

```text
 e o código do ! escrito em decimal (33);
```

5. o % aparece na tela;
6. a barra e o n aparecem de verdade, numa linha só.

```text
Saída esperada:
CIDADE: Recife
DDD 81
8 16 10
Oi!
50% off
a\n b
```

---

## 0005 · printf

### Conceito

Até aqui o programa calcula, mas quem usa só enxerga o que aparece na tela. O
`printf` liga a memória ao terminal: ele pega valores que estão em variáveis
e escreve esses valores como texto. Você não escreve o texto pronto. Você
escreve um **molde** e diz o que vai em cada lacuna.

Pense num formulário de papel: "Nome: ______  Idade: ___". O formulário já
traz o texto fixo e deixa os espaços. Quem preenche só põe os dados. No
`printf` o formulário é o primeiro argumento, a **string de formato**. Cada
lacuna é um **especificador**, que começa com `%`. Os argumentos que vêm
depois preenchem as lacunas **na ordem**: o primeiro valor vai no primeiro
`%`, o segundo no segundo, e assim por diante (BACKES, 2013, cap. 2).

```c
printf("Idade: %d anos, altura: %.2f m\n", 34, 1.72);
// Idade: 34 anos, altura: 1.72 m
```

A letra depois do `%` diz **como ler** o valor. `%d` lê um inteiro e mostra
em decimal. `%f` lê um real. `%c` lê um caractere. `%s` lê um texto. Isso
importa porque o `printf` não sabe o tipo das variáveis que você passou. Ele
só recebe bytes e confia no molde para saber o que eles são. Um detalhe: todo
`float` chega ao `printf` já convertido em `double`. É por isso que o mesmo
`%f` serve para os dois (LINUX MAN-PAGES PROJECT, s.d.). A tabela junta as
letras que você vai usar no curso:

| Especificador | Mostra | Exemplo | Sai |
| --- | --- | --- | --- |
| `%d` | `int` em decimal | `printf("%d", 42)` | `42` |
| `%u`, `%ld`, `%lld` | `unsigned`, `long`, `long long` | `printf("%ld", 9L)` | `9` |
| `%f` | `double` ou `float` | `printf("%f", 2.5)` | `2.500000` |
| `%e`, `%g` | real em notação científica / o mais curto | `printf("%e", 1500.0)` | `1.500000e+03` |
| `%c` | um caractere | `printf("%c", 'A')` | `A` |
| `%s` | um texto | `printf("%s", "Pix")` | `Pix` |
| `%x`, `%X`, `%o` | inteiro em hexa e em octal | `printf("%X", 255)` | `FF` |
| `%p` | um endereço | `printf("%p", (void *)&n)` | `0x7ffe...` |
| `%zu` | o resultado do `sizeof` | `printf("%zu", sizeof n)` | `4` |
| `%%` | o próprio `%` | `printf("10%%")` | `10%` |

Só a letra já resolve a maior parte dos casos. Para alinhar colunas ou
escolher as casas decimais, você põe ajustes entre o `%` e a letra, sempre
nesta ordem: `%[flags][largura][.precisão]letra` (LINUX MAN-PAGES PROJECT,
s.d.). Os próximos parágrafos explicam um ajuste por vez.

A **largura** é o número **mínimo** de caracteres que o valor ocupa. Se o
valor for menor, o `printf` completa com espaços à esquerda, e o número fica
encostado à direita: `%6d` de 42 sai `    42` (quatro espaços e o 42). Se o
valor for maior que a largura, ele sai inteiro. A largura nunca corta nada
(DEITEL; DEITEL, 2011, cap. 9). Um cuidado com acentos: a largura conta
**bytes**, e no UTF-8 o `ã` ocupa dois. `"Feijão"` tem 6 letras e 7 bytes.
Por isso, numa coluna `%-10s`, ele parece uma casa mais curto que `"Arroz"`.

As **flags** mudam o preenchimento. O `-` encosta o valor à esquerda e põe
os espaços depois (`%-6d` sai `42    `). O `0` troca os espaços por zeros
(`%06d` sai `000042`). O `+` mostra o sinal mesmo quando o número é positivo
(DEITEL; DEITEL, 2011, cap. 9).

A **precisão** vem depois de um ponto. Num real, ela é o número de casas
decimais: `%.2f` de 3.14159 sai `3.14`. Num texto, ela é o máximo de
caracteres: `%.3s` de `"Brasil"` sai `Bra`. A precisão **arredonda só na
tela**: `%.2f` de 7.499 mostra `7.50`, mas a variável continua valendo 7.499
na memória (DEITEL; DEITEL, 2011, cap. 9). A conta seguinte usa o valor
completo, não o que você viu.

Por fim, o `printf` escreve na **saída padrão**, o `stdout`, que normalmente
é o terminal. No módulo 09, o `fprintf` usa o mesmo molde para escrever num
arquivo. Então tudo o que você aprende aqui vale lá também
(DEITEL; DEITEL, 2011, cap. 9).

> [!WARNING]
> O `printf` **confia** no formato. Se a letra não combina com o tipo do
> valor, ele lê os bytes do jeito errado: `printf("%d", 9.90)` não mostra 9
> nem 10, mostra lixo. O `-Wall` avisa (`format '%d' expects argument of type
> 'int'`). Nunca ignore esse aviso. E no `printf` não vai `&`: ele quer o
> valor, não o endereço.

Aula visual, com mapa, desenhos e perguntas: [0005-aula.html](material/0005-aula.html).

### Exemplo

O cupom do mercado sai com colunas alinhadas. Na linha do arroz, `%-10s`
reserva 10 casas para o nome, `%3d` reserva 3 para a quantidade e `%9.2f`
reserva 9 para o total, com 2 decimais:

<p align="center"><img src="material/0005-ideia.svg" alt="Diagrama da ideia: printf" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    printf("%-10s %3s %9s\n", "Item", "Qtd", "Total");
    printf("%-10s %3d %9.2f\n", "Arroz 5kg", 2, 51.80);
    printf("%-10s %3d %9.2f\n", "Leite", 12, 71.88);
    printf("%-10s %3d %9.2f\n", "Banana", 1, 7.49);
    printf("%-10s %13.2f\n", "TOTAL", 131.17);
    return 0;
}
// Saída:
// Item       Qtd     Total
// Arroz 5kg    2     51.80
// Leite       12     71.88
// Banana       1      7.49
// TOTAL             131.17
```

Cada `printf` é uma saída com o mesmo formato. Para mudar uma coluna, troque
um número em cada linha:

<p align="center"><img src="material/0005-fluxograma.svg" alt="Fluxograma: printf" width="1022"></p>

Mais exemplos para rodar:

- [`A009.c`](material/A009.c): O extrato que corta o nome comprido
- [`A010.c`](material/A010.c): O mesmo valor em vários formatos

### Confira

1. `double total = 131.17;` e o programa usa `printf("%d\n", total);`. O que sai, e o que avisa o problema?

<details><summary>Resposta</summary>

Sai lixo, não 131. O `%d` lê os bytes como `int`, mas o valor chegou como `double`. O `-Wall` avisa `format '%d' expects argument of type 'int'`. Use `%.2f`.

</details>

2. Escreva o `printf` que mostra o número 7 como `007` e o real 3.14159 como `  3.1` (6 casas, uma decimal).

<details><summary>Resposta</summary>

`printf("%03d %6.1f\n", 7, 3.14159);`. O `0` preenche com zeros até a largura 3, e `6.1` reserva 6 casas com uma decimal.

</details>

3. Depois de `printf("%.2f", 7.499)` mostrar `7.50`, quanto vale a variável?

<details><summary>Resposta</summary>

Continua 7.499. A precisão do `printf` só arredonda o que vai para a tela; a memória não muda.

</details>

### Exercícios

**Exercício E025** · ★☆☆

Mostre o boletim da Júlia com um printf por linha, usando variáveis:
nota 8.75 (mostrada com uma casa), 3 faltas e conceito 'B'.

```text
Saída esperada:
Aluna: Júlia
Nota: 8.8
Faltas: 03
Conceito: B
```

**Exercício E027** · ★★☆

Monte o painel de preços do posto, com as colunas alinhadas. Guarde cada
preço numa variável double e use largura no formato (nada de contar
espaços à mão). A linha de separação tem 22 sinais de igual.

```text
Saída esperada:
Combustível   Preço/L
======================
Gasolina      R$ 6.29
Etanol        R$ 4.19
Diesel S10    R$ 6.09
GNV           R$ 4.99
```

**Exercício E028** · ★★☆

O pedido da pizzaria tem 3 pizzas de R$ 45.90. Escreva um programa que
guarde a quantidade (int) e o preço (double), calcule o total e mostre as
três linhas abaixo, com o formato certo para cada tipo.

```text
Saída esperada:
Pizzas: 3
Preço: R$ 45.90
Total: R$ 137.70
```

**Exercício E029** · ★★★

No CSS, uma cor é escrita como #RRGGBB: três bytes em hexadecimal, sempre
com dois dígitos cada. O azul do botão do seu app tem vermelho 30, verde
144 e azul 255. Guarde os três componentes em variáveis int e mostre a
cor nos dois formatos do CSS.

```text
Saída esperada:
#1E90FF
rgb(30, 144, 255)
```

Teste também com vermelho 0, verde 8 e azul 15: a saída tem de ser
#00080F, sempre com 7 caracteres.

---

## 0006 · scanf

### Conceito

Até aqui os programas só mostravam coisas: todo valor estava escrito no
código. Um programa útil também precisa **receber** dados. No modelo entrada
→ processamento → saída, falta a entrada, e a entrada mais simples é o
teclado. No C, quem lê o teclado é o `scanf`. Ele faz o caminho contrário do
`printf`.

Pense no app do banco quando você agenda um Pix. Ele pergunta o valor, e você
digita R$ 150,75. Ele pergunta o dia, e você digita 12. O app pega o que você
digitou e guarda cada coisa no campo certo. O **`scanf`** faz o mesmo. O
primeiro argumento, o formato, diz o que esperar. Os argumentos seguintes
dizem **onde guardar** cada valor lido (BACKES, 2013, cap. 2).

```c
scanf("%d", &dia);
```

O `&` antes do nome é a novidade. Ele dá o **endereço** da variável, quer
dizer, o lugar exato da memória em que ela fica (assunto 0002). O `scanf` não
quer o valor de `dia`, que ainda é lixo. Ele quer saber em que bytes escrever
o número digitado. Por isso o `&` vai em toda variável simples no `scanf`. No
`printf` ele nunca vai, porque o `printf` só precisa do valor para mostrar
(DEITEL; DEITEL, 2011, cap. 9).

Os especificadores são quase os mesmos do `printf`, com uma diferença que
pega muita gente: o `double` se lê com **`%lf`** e se mostra com `%f`. O
motivo está no endereço. Com `%lf`, o `scanf` escreve 8 bytes, no formato de
`double`. Com `%f`, ele escreve só 4, no formato de `float`, e o `double`
fica com um número sem sentido. No `printf` os dois servem porque ele recebe
o valor, e todo `float` vira `double` no caminho. Já um endereço não é
convertido (DEITEL; DEITEL, 2011).

| Tipo | Lê com | Mostra com |
| --- | --- | --- |
| `int` | `%d` | `%d` |
| `float` | `%f` | `%f` |
| `double` | `%lf` | `%f` |
| `char` | `%c` (ou `" %c"`) | `%c` |

O que você digita não vai direto para a variável. Os caracteres entram
numa fila, o **buffer**, e só chegam ao programa quando você aperta Enter.
O `scanf` tira da fila só o que o formato pede. O `%d` e o `%lf` pulam
espaços e Enters antes do número e param no primeiro caractere que não
serve. O resto **fica na fila** para a próxima leitura, inclusive o `'\n'`
do Enter (LINUX MAN-PAGES PROJECT, s.d.). Veja o que acontece quando você
digita `150.75`, Enter, `12`, Enter:

1. Primeiro, o `%lf` tira `150.75` da fila.
2. Depois, o `%d` pula o `'\n'` que sobrou e tira o `12`.
3. Por fim, o último `'\n'` continua na fila.

O `%c` não pula nada, então ele leria esse `'\n'`. O espaço em `" %c"` manda
pular os brancos antes de ler.

O formato também pode ter caracteres comuns, e eles precisam aparecer na
entrada exatamente como estão. Com `scanf("%d/%d/%d", &d, &m, &a)`, você
digita `7/9/2026`. O `scanf` lê um número, tira a barra da fila, lê outro
número e assim por diante (BACKES, 2013, cap. 2).

Por fim, o `scanf` **devolve** um número: quantos itens ele conseguiu
guardar. Se tudo deu certo na data acima, devolve 3. Se o primeiro valor já
falhou, como `doze` no lugar de `12`, devolve 0 e a variável fica como
estava. Se a entrada acabou, devolve `EOF`, que vale -1 (DEITEL; DEITEL,
2011, cap. 9). É assim que o programa descobre se a leitura funcionou. No
módulo 02, o `if` vai usar esse número para decidir o que fazer.

> [!WARNING]
> Sem o `&`, `scanf("%d", dia)` usa o lixo de `dia` como endereço e escreve
> num lugar qualquer: `Segmentation fault` ou outra variável estragada. O
> gcc avisa (`expects argument of type 'int *'`). Ler `double` com `%f`
> também compila e dá número errado.

Aula visual, com mapa, desenhos e perguntas: [0006-aula.html](material/0006-aula.html).

### Exemplo

Um Pix agendado: você digita `150.75`, Enter, `12`, Enter. O `%lf` tira
`150.75` da fila. O `%d` pula o `'\n'` que sobrou e tira o `12`. O último
`'\n'` fica na fila:

<p align="center"><img src="material/0006-ideia.svg" alt="Diagrama da ideia: scanf" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    double valor;
    int dia;

    printf("Valor do Pix: R$ ");
    scanf("%lf", &valor);            // %lf: double no scanf
    printf("Dia do mês: ");
    int lidos = scanf("%d", &dia);   // devolve quantos itens leu

    printf("Pix de R$ %.2f agendado para o dia %d\n", valor, dia);
    printf("O último scanf leu %d item\n", lidos);
    return 0;
}
// Exemplo de execução:
// Valor do Pix: R$ 150.75
// Dia do mês: 12
// Pix de R$ 150.75 agendado para o dia 12
// O último scanf leu 1 item
```

Para testar sem digitar: `printf '150.75\n12\n' | ./pix`. As duas leituras
são paralelogramos de entrada, e a saída vem depois:

<p align="center"><img src="material/0006-fluxograma.svg" alt="Fluxograma: scanf" width="1267"></p>

Mais exemplos para rodar:

- [`A011.c`](material/A011.c): Dois valores numa linha e a sobra que atrapalha
- [`A012.c`](material/A012.c): A data da entrega e o tamanho da camiseta

### Confira

1. `int idade; scanf("%d", idade);` compila com aviso. O que está errado?

<details><summary>Resposta</summary>

Falta o `&`. O `scanf` precisa do endereço para escrever o valor lido; recebendo o valor (lixo) como endereço, ele grava em lugar errado. Use `scanf("%d", &idade);`.

</details>

2. Depois de `scanf("%d", &n);`, um `scanf("%c", &op);` termina sem esperar a tecla. Por quê, e como resolver?

<details><summary>Resposta</summary>

O `\n` do Enter ficou na entrada, e o `%c` lê esse `\n`. Um espaço antes do especificador pula espaços e quebras de linha: `scanf(" %c", &op);`.

</details>

3. Para ler um `double` o `scanf` usa `%lf`, mas o `printf` aceita `%f`. Por quê a diferença?

<details><summary>Resposta</summary>

O `printf` recebe o valor, e todo `float` já chega como `double`. O `scanf` recebe um endereço e precisa saber o tamanho do lugar: `%f` é `float *`, `%lf` é `double *`.

</details>

### Exercícios

**Exercício E031** · ★☆☆

Escreva um programa que leia a idade (inteiro) e a altura em metros
(real), nessa ordem, sem mostrar perguntas, e responda numa frase só, com a
altura em duas casas.

```text
Entrada:
30
1.75
Saída esperada:
Você tem 30 anos e 1.75 m de altura.
```

**Exercício E033** · ★★☆

O alarme do celular pede a hora no formato hh:mm. Escreva um programa
que comece com hora = 0 e minuto = 0, leia os dois com UM scanf só ("%d:%d")
e guarde o valor que o scanf devolve. Mostre quantos itens ele leu e a hora
de dois jeitos. Teste com 6:05 e com "6 05" (espaço no lugar dos dois
pontos).

```text
Entrada:
6:05
Saída esperada:
Itens lidos: 2
Alarme para 6h05
Alarme para 06:05
```

```text
Entrada:
6 05
Saída esperada:
Itens lidos: 1
Alarme para 6h00
Alarme para 06:00
```

**Exercício E034** · ★★☆

A lanchonete lê a quantidade de lanches (int) e a opção, V para viagem ou
A para comer aqui (char), cada uma em uma linha. Escreva um programa que
leia as duas, sem mostrar perguntas, e mostre a frase abaixo, com o código
numérico do caractere no final.

```text
Entrada:
3
V
Saída esperada:
3 lanche(s), opção V (código 86)
```

**Exercício E035** · ★★★

Escreva um programa que comece com int a = 0, b = 0;, leia os dois com
UM scanf("%d %d", &a, &b), guarde o retorno e mostre "lidos=? a=? b=?".
Teste com as três entradas abaixo.

```text
Entrada:
7 9
Saída esperada:
lidos=2 a=7 b=9
```

```text
Entrada:
7 x
Saída esperada:
lidos=1 a=7 b=0
```

```text
Entrada:
x 7
Saída esperada:
lidos=0 a=0 b=0
```

---

## 0007 · Aritmética

### Conceito

A entrada (assunto 0006) e a saída (assunto 0005) estão prontas. Falta o meio
do modelo: o **processamento**, quer dizer, calcular o que vai sair a partir
do que entrou. Quase toda conta começa nas quatro operações da escola, e o C
escreve essas operações de um jeito parecido. Mas atenção: a divisão não
funciona como na calculadora.

Pense em cinco amigos que pedem três pizzas de 8 fatias. São 24 fatias, e
cada um pega uma por rodada. Quatro rodadas completas dão 20 fatias, e
sobram 4 na caixa. Ninguém corta fatia ao meio. A divisão entre inteiros do
C funciona assim: ela conta as rodadas completas e deixa a sobra de lado.

Antes, dois nomes. Em `24 / 5`, o `/` é o **operador**, o símbolo da
operação. O 24 e o 5 são os **operandos**, os valores que entram na operação.
Operadores, operandos e parênteses formam uma **expressão**, e toda
expressão tem um valor (DEITEL; DEITEL, 2011, cap. 2). `24 - 4` vale 20, e
`3 * 8` vale 24.

| Operador | Faz | Exemplo | Resultado |
| --- | --- | --- | --- |
| `+` `-` | soma, subtração | `24 - 4` | `20` |
| `*` | multiplicação | `3 * 8` | `24` |
| `/` | divisão | `24 / 5` | `4` (!) |
| `%` | resto da divisão | `24 % 5` | `4` |

O cuidado é com o `/`. Quando os **dois** operandos são inteiros, a divisão
é **inteira**: o resultado é inteiro e a parte depois da vírgula é jogada
fora, sem arredondar. `7 / 2` dá 3, e `2 / 3` dá 0. Basta **um** lado ser
real para a divisão ser real: `159.0 / 5` dá 31,8 (DEITEL; DEITEL, 2011,
cap. 2). O que decide é o tipo dos operandos. A variável que vai receber o
resultado não muda nada.

```c
printf("%d %d\n", 24 / 5, 24 % 5);   // 4 4
printf("%.1f\n", 159.0 / 5);         // 31.8
```

O **`%`**, chamado de módulo, devolve o resto da divisão inteira e só
aceita inteiros. O `/` diz quantas vezes o 5 cabe no 24. O `%` diz o que
sobrou. As duas respostas sempre fecham a conta:
`(a / b) * b + a % b == a` (DEITEL; DEITEL, 2011, cap. 2). O resto tem muitos
usos. `2026 % 10` dá 6, o último dígito. `n % 2` dá 0 quando `n` é par e 1
quando é ímpar. E `segundos % 60` dá os segundos que sobram depois de contar
os minutos.

Com números negativos, o C segue uma regra fixa desde o C99. A divisão corta
em direção ao zero, então `-7 / 2` dá -3. O resto fica com o sinal do
dividendo, que é o número da esquerda, então `-7 % 3` dá -1 (FEOFILOFF, 2009,
ap. C). A igualdade do parágrafo anterior continua valendo: -3 × 2 + (-1)
dá -7.

Quando a expressão tem vários operadores, vale a **precedência**, que é a
ordem em que eles são calculados. Ela é a mesma da escola: `*`, `/` e `%`
antes de `+` e `-`. Quando dois operadores têm a mesma precedência, a conta
vai da esquerda para a direita. Essa regra se chama **associatividade**:
`100 / 10 / 2` é `(100 / 10) / 2`, que dá 5 (BACKES, 2013, cap. 3). Em
`2 + 3 * 4 % 5`, primeiro `3 * 4` dá 12, depois `12 % 5` dá 2 e por fim
`2 + 2` dá 4. Os parênteses passam na frente de tudo e deixam claro para
quem lê o que você quis calcular.

Falta a potência. O C não tem operador para ela. O `^` existe, mas faz
outra coisa (assunto 0065). Para elevar ao quadrado, multiplique, `x * x`,
ou use a função `pow` do assunto 0010 (DEITEL; DEITEL, 2011, cap. 2).

Por último, a divisão por zero. Com inteiros, o padrão não diz o que
acontece: é comportamento indefinido. No Linux x86 o programa cai na hora,
com a mensagem `Floating point exception`. Com `double`, o programa
continua e o resultado é `inf`, o infinito (ISO/IEC, 2018). Nos dois casos
a conta está errada. Confira o divisor antes de dividir.

> [!WARNING]
> Com `int a = 7, b = 8;`, `double media = (a + b) / 2;` guarda **7.0**: a
> divisão é entre dois `int` **antes** de ir para o `double`. Escreva
> `(a + b) / 2.0`. E `a + b / 2` divide só o `b`.

Aula visual, com mapa, desenhos e perguntas: [0007-aula.html](material/0007-aula.html).

### Exemplo

Cinco amigos dividem três pizzas de 8 fatias e uma conta de R$ 159. O `/`
conta as rodadas completas de fatias e o `%` as que sobram:

<p align="center"><img src="material/0007-ideia.svg" alt="Diagrama da ideia: Aritmética" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    int pizzas = 3;
    int fatias = pizzas * 8;      // 24
    int amigos = 5;

    int cada = fatias / amigos;   // divisão inteira: 4
    int sobra = fatias % amigos;  // resto: 4

    printf("%d fatias para %d amigos\n", fatias, amigos);
    printf("Cada um come %d, sobram %d\n", cada, sobra);

    double conta = 159.00;
    printf("Cada um paga R$ %.2f\n", conta / amigos); // real / int: divisão real
    printf("Com inteiros: R$ %d\n", 159 / amigos);    // int / int: corta o resto
    return 0;
}
// Saída:
// 24 fatias para 5 amigos
// Cada um come 4, sobram 4
// Cada um paga R$ 31.80
// Com inteiros: R$ 31
```

Cada conta é um retângulo, e a ordem importa, porque `cada` e `sobra`
dependem de `fatias`:

<p align="center"><img src="material/0007-fluxograma.svg" alt="Fluxograma: Aritmética" width="1662"></p>

Mais exemplos para rodar:

- [`A013.c`](material/A013.c): O final da placa e o rodízio
- [`A014.c`](material/A014.c): Quanto dura o podcast

### Confira

1. Com `int a = 7, b = 8;`, quanto vale `double media = (a + b) / 2;`?

<details><summary>Resposta</summary>

7.0. A divisão é entre dois `int`, dá 7, e só depois vira `double`. Escreva `(a + b) / 2.0`.

</details>

2. Quanto vale `2 + 3 * 4 % 5`?

<details><summary>Resposta</summary>

Vale 4. `*` e `%` vêm antes do `+` e vão da esquerda para a direita: `3 * 4` é 12, `12 % 5` é 2, e `2 + 2` é 4.

</details>

3. Como saber se `n` é múltiplo de 3 sem dividir à mão, e quanto vale `-7 % 3` em C?

<details><summary>Resposta</summary>

`n % 3 == 0`. E `-7 % 3` vale -1, porque o resto fica com o sinal do dividendo.

</details>

### Exercícios

**Exercício E037** · ★☆☆

Para a festa, você fez 50 brigadeiros e vai embalar em caixas de 12.
Quantas caixas ficam cheias e quantos brigadeiros sobram? E os 7 ingressos
do show a R$ 35 cada, quanto custam juntos? Use variáveis e deixe o
programa fazer as contas.

```text
Saída esperada:
Caixas cheias: 4
Sobram: 2 brigadeiros
Ingressos: R$ 245
```

**Exercício E039** · ★★☆

Escreva o programa que racha a conta do restaurante: lê o valor da conta
e o número de pessoas, sem mostrar perguntas, soma 10% de serviço e mostra
o serviço, o total e quanto cada um paga, tudo em duas casas.

```text
Entrada:
237.50
4
Saída esperada:
Serviço (10%): R$ 23.75
Total: R$ 261.25
Cada um: R$ 65.31
```

**Exercício E040** · ★★☆

Escreva um programa com três notas inteiras: 8, 7 e 8. Calcule a média
como double, de dois jeitos: (1) dividindo a soma por 3.0; (2) convertendo
a soma para double com um cast antes de dividir por 3. Mostre as duas com
duas casas.

```text
Saída esperada:
Média 1: 7.67
Média 2: 7.67
```

**Exercício E042** · ★★★

Leia um número de 3 dígitos, sem mostrar pergunta, e mostre ao contrário,
usando só / e % (nada de texto). O programa tem de funcionar também quando o
número termina em zero: com 120, a saída é 021, sempre com três dígitos.
Teste com 472 e com 120.

```text
Entrada:
472
Saída esperada:
Ao contrário: 274
```

```text
Entrada:
120
Saída esperada:
Ao contrário: 021
```

---

## 0008 · Conversão e cast

### Conceito

No assunto 0007, `(a + b) / 2` perdeu os decimais porque os dois lados eram
inteiros. Isso acontece sempre que uma conta mistura tipos ou guarda o
resultado num tipo diferente. Para não ter surpresa, você precisa saber duas
coisas: quando o C converte um valor sozinho e como pedir a conversão quando
ele não converte.

Pense no carro. Você rodou 523 km e gastou 41 litros para encher o tanque.
A calculadora diz que o consumo é 523 ÷ 41 ≈ 12,76 km por litro. O C, com
dois `int`, responde 12. A conta não está errada: o C fez exatamente o que os
tipos pediam, uma divisão inteira.

A base é esta: toda expressão tem um valor e um **tipo**. Quando os
operandos têm o mesmo tipo, o resultado tem esse tipo. Por isso `int / int`
dá `int` (DEITEL; DEITEL, 2011). Quando os tipos são diferentes, o C faz a
**conversão automática**, também chamada de conversão implícita. Nela, o
operando "menor" sobe para o tipo do "maior" antes da conta. A escada é
`char` → `short` → `int` → `long` → `long long` → `float` → `double`
(DEITEL; DEITEL, 2011). Em `523 / 41.0`, o 523 sobe para `double`, a conta
vira `523.0 / 41.0` e dá 12,756...

Na **atribuição**, a conversão segue outra regra: o valor vira o tipo da
variável da **esquerda**, mesmo que não caiba. `double d = 12;` guarda 12.0,
sem problema. `int i = 12.76;` guarda 12, porque a parte depois da vírgula é
**cortada**, não arredondada. Do mesmo jeito, `-9.99` vira -9 (BACKES, 2013,
cap. 2). Um valor grande demais para um tipo pequeno perde bits, como o
odômetro do assunto 0003. Com as opções do curso, o compilador não avisa
nenhum desses cortes.

Quando a conversão automática não resolve, você pede a conversão com o
**cast**, ou conversão explícita. Você escreve o tipo entre parênteses na
frente do valor: `(double) km`. O cast não muda a variável. Ele cria uma
**cópia temporária** já convertida e entrega essa cópia para a conta. Depois
disso, `km` continua `int` (DEITEL; DEITEL, 2011).

```c
int km = 523, litros = 41;
printf("%d\n", km / litros);              // 12
printf("%.2f\n", (double) km / litros);   // 12.76
```

Veja a segunda linha. A precedência do cast é maior que a de `*` e `/`.
Por isso `(double) km / litros` primeiro converte só o `km` e depois divide
(BACKES, 2013, cap. 3). Isso basta: com um lado `double`, a conversão
automática sobe o `litros` e a divisão é real.

Um `int` e um `double` de mesmo valor têm bits completamente diferentes na
memória. O processador tem trabalho de verdade para passar de um para o
outro. Às vezes o valor nem cabe. O `float` guarda inteiros exatos só até
2²⁴ = 16.777.216: `float f = 16777217;` vira 16777216. O `double` vai
até 2⁵³. E converter para `int` um `double` maior que o maior `int` é
comportamento indefinido (ISO/IEC, 2018).

> [!WARNING]
> O cast precisa chegar **antes** da divisão. Em `(double) (km / litros)`,
> os parênteses mandam dividir primeiro: `523 / 41` dá 12, e o cast só
> transforma esse 12 em 12.0. O mesmo vale para `double media = soma / n;`
> com dois inteiros. Converta um operando: `(double) soma / n`.

Aula visual, com mapa, desenhos e perguntas: [0008-aula.html](material/0008-aula.html).

### Exemplo

Um carro rodou 523 km com 41 litros. No caminho de cima, os dois `int` são
divididos, sai 12 e só depois o 12 vira 12.0. No caminho de baixo, o cast
transforma 523 em 523.0 antes da divisão:

<p align="center"><img src="material/0008-ideia.svg" alt="Diagrama da ideia: Conversão e cast" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    int km = 523;     // rodados desde o último tanque
    int litros = 41;  // para encher de novo

    double errado = km / litros;            // int / int = 12; depois vira 12.0
    double certo = (double) km / litros;    // 523.0 / 41 = 12.756...
    double tarde = (double) (km / litros);  // o cast chegou depois da divisão

    printf("Sem cast:      %.2f km/l\n", errado);
    printf("Com cast:      %.2f km/l\n", certo);
    printf("Cast atrasado: %.2f km/l\n", tarde);

    int inteiro = certo;                    // double -> int: corta, não arredonda
    printf("Num int:       %d km/l\n", inteiro);
    return 0;
}
// Saída:
// Sem cast:      12.00 km/l
// Com cast:      12.76 km/l
// Cast atrasado: 12.00 km/l
// Num int:       12 km/l
```

Quem responde "tem um real na divisão?" é o compilador, pelos tipos. Com o
cast, o exemplo segue pelo Sim:

<p align="center"><img src="material/0008-fluxograma.svg" alt="Fluxograma: Conversão e cast" width="511"></p>

Mais exemplos para rodar:

- [`A015.c`](material/A015.c): O cast que corta de propósito
- [`A016.c`](material/A016.c): Conversões que acontecem sozinhas

### Confira

1. `int i = 3.99;` guarda quanto?

<details><summary>Resposta</summary>

Guarda 3. A conversão de real para inteiro corta a parte fracionária em direção ao zero, sem arredondar.

</details>

2. `int acertos = 7, total = 9;` Qual expressão dá a fração 0.777..., `(double)(acertos / total)` ou `(double) acertos / total`?

<details><summary>Resposta</summary>

A segunda. Na primeira a divisão inteira acontece antes do cast e dá 0. Na segunda o cast vem primeiro, `acertos` vira `double` e a divisão passa a ser real.

</details>

3. `char c = 'A' + 2;` O que `printf("%c", c)` mostra?

<details><summary>Resposta</summary>

`C`. O `char` é um inteiro pequeno: `'A'` vale 65 na tabela ASCII, e 67 é `'C'`.

</details>

### Exercícios

**Exercício E043** · ★☆☆

As notas do simulado são inteiras: 7, 8 e 10. Guarde em três int e mostre
a média com duas casas, usando um cast (sem trocar o tipo das variáveis
e sem escrever 3.0).

```text
Saída esperada:
Média: 8.33
```

**Exercício E045** · ★★☆

Na eleição para síndico, a candidata Marta teve 47 dos 130 votos. Guarde
os dois números em variáveis int e mostre o percentual dela com duas
casas. Depois mostre também o resultado das duas fórmulas que o colega
tentou antes, com as mesmas variáveis e %d, para ver o estrago de cada
uma.

```text
Saída esperada:
Marta: 36.15% dos votos
votos / total * 100 = 0
100 * votos / total = 36
```

**Exercício E046** · ★★☆

Na balança do açougue, a picanha custa R$ 45.90 o quilo. Escreva um
programa com gramas = 600 (int) e preco_kg = 45.90 (double) que calcule e
mostre o preço dessa quantidade. Os tipos das duas variáveis ficam como
estão.

```text
Saída esperada:
600 g: R$ 27.54
```

**Exercício E048** · ★★★

Letras são números, e as contas com elas seguem as regras de conversão.
Escreva um programa que comece com char letra = 'g'; e mostre as linhas
abaixo. Regras: tirando a própria letra 'g', só valem os literais 'a',
'A', 1 e 3 (nada de escrever 'G', 71, 7, 'j' ou 32). Na última linha, use
as variáveis double x = 3.7, y = 3.7 e casts para int.

```text
Saída esperada:
Letra: g (código 103)
Maiúscula: G (código 71)
Posição no alfabeto: 7
Três adiante: j
Somando e cortando: 7; cortando e somando: 6
```

---

## 0009 · Atribuição, ++ e --

### Conceito

Muita conta de programa não começa do zero. Ela pega um valor que já existe
e atualiza esse valor. O saldo recebe uma recarga, o contador de viagens sobe
um, o total da compra ganha mais um item. Para isso você precisa entender
bem o que o `=` faz e conhecer os atalhos do C para essas atualizações.

Pense no bilhete único com R$ 20,00. Você recarrega R$ 30,00 e ele passa a
ter R$ 50,00. Você pega um ônibus de R$ 4,40 e ele fica com R$ 45,60. O saldo
nunca é calculado de novo desde o zero. Cada valor novo sai do anterior, e o
anterior some do visor.

No C, o **`=`** é a **atribuição**: guarde o valor da direita na variável da
esquerda. Ele não é o "igual" da matemática, que afirma que dois lados são
iguais (BACKES, 2013, cap. 3). Por isso `saldo = saldo + 30.00` faz sentido.
Primeiro o C calcula o lado direito com o valor antigo de `saldo`. Depois
ele escreve o resultado por cima. Do lado esquerdo só pode ficar algo que
tenha endereço, quer dizer, uma variável. `30 = saldo` e `saldo + 1 = 5` não
compilam, porque 30 e `saldo + 1` não são lugares da memória (BACKES, 2013,
cap. 3).

Atualizar uma variável é tão comum que o C tem **operadores compostos**
para isso: `+=`, `-=`, `*=`, `/=` e `%=`. `saldo += 30.00` quer dizer
`saldo = saldo + 30.00`, com o nome escrito uma vez só. Um detalhe: o
operador composto usa **toda** a expressão da direita, como se ela estivesse
entre parênteses. `x *= y + 1` é `x = x * (y + 1)`, e não `x * y + 1`
(DEITEL; DEITEL, 2011, cap. 3).

| Atalho | Quer dizer | Com `x = 10` |
| --- | --- | --- |
| `x += 3` | `x = x + 3` | 13 |
| `x -= 3` | `x = x - 3` | 7 |
| `x *= 3` | `x = x * 3` | 30 |
| `x /= 3` | `x = x / 3` | 3 (divisão inteira!) |
| `x %= 3` | `x = x % 3` | 1 |

Somar ou tirar 1 é mais comum ainda, e por isso tem operadores próprios: o
**`++`** (incremento) e o **`--`** (decremento). Sozinhos na linha,
`viagens++` e `++viagens` fazem a mesma coisa: `viagens` passa a valer um a
mais (DEITEL; DEITEL, 2011, cap. 3).

A diferença entre os dois aparece quando o valor é **usado** na mesma
expressão. No **pós-incremento**, `x++`, a expressão vale o valor
**antigo** e só depois `x` aumenta. No **pré-incremento**, `++x`, o `x`
aumenta primeiro e a expressão vale o valor **novo** (FEOFILOFF, 2009). Com
`int x = 5;`, a linha `int y = x++ * 2;` deixa `y` com 10 e `x` com 6. Já
`int y = ++x * 2;` deixa `y` com 12 e `x` com 6.

```c
int x = 5;
int y = x++ * 2;   // y vale 10, x vale 6
```

A própria atribuição também é uma expressão: ela vale o valor que acabou de
guardar. E ela é resolvida **da direita para a esquerda**. Em
`a = b = c = 7`, o C faz primeiro `c = 7`, que vale 7. Depois faz `b = 7`.
Por fim faz `a = 7` (DEITEL; DEITEL, 2011, cap. 3). É assim que uma linha só
põe o mesmo valor em três variáveis.

Você vai usar esses atalhos o tempo todo no módulo 03. O `+=` vira o
acumulador de um laço, e o `++` vira o contador.

> [!WARNING]
> Nunca altere a mesma variável duas vezes na mesma expressão, nem altere e
> leia ao mesmo tempo. `i = i++;` e `printf("%d %d", n++, n);` são
> **comportamento indefinido**: o padrão não define a ordem, e cada
> compilador faz de um jeito. O `-Wall` avisa (`operation on 'i' may be undefined`).

Aula visual, com mapa, desenhos e perguntas: [0009-aula.html](material/0009-aula.html).

### Exemplo

Um bilhete único com R$ 20,00 recebe uma recarga e paga duas viagens. O saldo
passa por quatro valores na mesma caixinha, e as viagens sobem de um em um:

<p align="center"><img src="material/0009-ideia.svg" alt="Diagrama da ideia: Atribuição, ++ e --" width="858"></p>

```c
#include <stdio.h>

int main(void) {
    double saldo = 20.00;
    int viagens = 0;

    saldo += 30.00;   // recarga: saldo = saldo + 30.00
    saldo -= 4.40;    // 1ª viagem
    viagens++;        // viagens = viagens + 1
    saldo -= 4.40;    // 2ª viagem
    viagens++;

    printf("Saldo: R$ %.2f depois de %d viagens\n", saldo, viagens);

    int antes = viagens++;   // pós: usa o 2, depois soma (viagens vira 3)
    int depois = ++viagens;  // pré: soma primeiro (vira 4), depois usa o 4
    printf("antes = %d, depois = %d, viagens = %d\n", antes, depois, viagens);
    return 0;
}
// Saída:
// Saldo: R$ 41.20 depois de 2 viagens
// antes = 2, depois = 4, viagens = 4
```

Cada atualização é um retângulo sobre as mesmas duas variáveis. No módulo 03,
esses passos viram laço, com `+=` e `++` como acumulador e contador:

<p align="center"><img src="material/0009-fluxograma.svg" alt="Fluxograma: Atribuição, ++ e --" width="1570"></p>

Mais exemplos para rodar:

- [`A017.c`](material/A017.c): Vagas que descem, senhas que sobem (até de letra)
- [`A018.c`](material/A018.c): Pré, pós e o operador que vale para a conta inteira

### Confira

1. `int x = 5; int y = x++ * 2;` Quanto valem `x` e `y`?

<details><summary>Resposta</summary>

`x` vale 6 e `y` vale 10. O `x++` entrega o valor antigo (5) para a conta e só depois soma 1.

</details>

2. E com `int y = ++x * 2;` partindo de `x = 5`?

<details><summary>Resposta</summary>

`x` vale 6 e `y` vale 12. O `++x` soma primeiro e entrega o valor novo.

</details>

3. `saldo -= 20 + 5;` é igual a `saldo = saldo - 20 + 5;`?

<details><summary>Resposta</summary>

Não. A forma composta calcula o lado direito inteiro primeiro: é `saldo = saldo - (20 + 5)`, que tira 25. A outra tira 20 e soma 5.

</details>

### Exercícios

**Exercício E049** · ★☆☆

Escreva um programa com pontos = 100, vidas = 3, moedas = 20, tempo = 90
e fase = 3 (int). Atualize cada um usando só operadores compostos e ++ ou --:
pontos ganha 10, vidas perde 1, moedas dobra, tempo cai pela metade e fase
sobe 1. Mostre tudo numa linha só.

```text
Saída esperada:
pontos 110, vidas 2, moedas 40, tempo 45, fase 4
```

**Exercício E051** · ★★☆

O cofrinho digital começa vazio. Use uma variável saldo e os operadores
compostos para registrar o mês, mostrando o saldo depois de cada passo:
guarda R$ 15.00, guarda R$ 20.00, guarda R$ 12.50, tira R$ 30.00 para um
presente e, no fim do mês, rende 1% (multiplique por 1.01). Conte também
quantos depósitos foram feitos, com ++.

```text
Saída esperada:
Depósito 1: R$ 15.00
Depósito 2: R$ 35.00
Depósito 3: R$ 47.50
Presente: R$ 17.50
Rendimento: R$ 17.68
3 depósitos
```

**Exercício E052** · ★★☆

Escreva um programa com x = 10 e y = 3 (int). Aplique em sequência, uma
depois da outra, x *= y + 1, x -= y - 1, x /= y + 1 e x %= y + 2, mostrando
a instrução e o novo valor de x depois de cada uma. Depois, volte x para 10
e mostre x * 2 + y (só no printf, sem guardar) e x *= 2 + y (guardando em
x), para ver que são contas diferentes.

```text
Saída esperada:
x *= y + 1 -> 40
x -= y - 1 -> 38
x /= y + 1 -> 9
x %= y + 2 -> 4
x * 2 + y = 23
x *= 2 + y -> 50
```

**Exercício E054** · ★★★

O placar está invertido: casa = 2 e visitante = 5, e o certo é o
contrário. Escreva um programa que troque os valores SEM usar uma terceira
variável, só com += e -= (e, se precisar, um = simples), e mostre o
placar certo.

```text
Saída esperada:
Casa 5 x 2 Visitante
```

---

## 0010 · math.h

### Conceito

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

Aula visual, com mapa, desenhos e perguntas: [0010-aula.html](material/0010-aula.html).

### Exemplo

A dúvida é se duas pizzas médias de 25 cm dão mais pizza que uma grande de
35 cm. A área cresce com o quadrado do raio. Primeiro o diâmetro vira raio,
depois o `pow` eleva ao quadrado e por fim o resultado vezes pi dá a área:

<p align="center"><img src="material/0010-ideia.svg" alt="Diagrama da ideia: math.h" width="858"></p>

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

<p align="center"><img src="material/0010-fluxograma.svg" alt="Fluxograma: math.h" width="1391"></p>

Mais exemplos para rodar:

- [`A019.c`](material/A019.c): A escada no muro e o posto na estrada
- [`A020.c`](material/A020.c): Arredondar para cima, para baixo e para o mais perto

### Confira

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

### Exercícios

**Exercício E055** · ★☆☆

A loja anuncia uma TV com a tela de 121.8 cm de largura e 68.5 cm de
altura. TVs são vendidas pela diagonal, em polegadas (1 polegada = 2.54
cm). Calcule a diagonal com Pitágoras e mostre em cm e em polegadas.

```text
Saída esperada:
Diagonal: 139.74 cm
TV de 55 polegadas
```

```bash
gcc ~/LPEDC/material/E055.c -o ~/LPEDC/material/E055 -lm && ~/LPEDC/material/E055
```

**Exercício E057** · ★★☆

Você vai pintar 3 paredes de 4.0 m por 2.7 m, com 2 demãos. Uma lata de
tinta cobre 25 m² e custa R$ 89.90. Lata não se vende pela metade.
Calcule a área total a pintar, quantas latas comprar e quanto vai gastar.

```text
Saída esperada:
Área com 2 demãos: 64.80 m²
Latas: 2.59 -> comprar 3
Total: R$ 269.70
```

```bash
gcc ~/LPEDC/material/E057.c -o ~/LPEDC/material/E057 -lm && ~/LPEDC/material/E057
```

**Exercício E058** · ★★☆

Você aplica R$ 1000.00 num investimento que rende 1% ao mês, com juros
compostos (juros sobre juros). O montante depois de n meses é
capital * (1 + taxa) elevado a n. Mostre o montante e o rendimento depois
de 12 e de 24 meses. Para comparar, mostre também quanto teria em 24
meses com juros simples (1% do capital por mês, sem juros sobre juros) e
a diferença entre os dois em 24 meses.

```text
Saída esperada:
12 meses: R$ 1126.83 (rendeu R$ 126.83)
24 meses: R$ 1269.73 (rendeu R$ 269.73)
Juros simples, 24 meses: R$ 1240.00
Diferença: R$ 29.73
```

```bash
gcc ~/LPEDC/material/E058.c -o ~/LPEDC/material/E058 -lm && ~/LPEDC/material/E058
```

**Exercício E060** · ★★★

Do alto de uma laje de 1.5 m, você joga uma bola para cima a 20 m/s.
Desprezando o ar, a altura depois de t segundos é
h(t) = -5t² + 20t + 1.5. Calcule:

a) o instante em que a bola chega ao chão (h = 0), com a fórmula de

```text
 Bhaskara: t = (-b - raiz(delta)) / (2a), com delta = b² - 4ac;
```

b) o instante da altura máxima, t = -b / (2a), e a altura nesse instante.

```text
Saída esperada:
Delta: 430.00
Chega ao chão em 4.07 s
Altura máxima: 21.50 m, em 2.00 s
```

```bash
gcc ~/LPEDC/material/E060.c -o ~/LPEDC/material/E060 -lm && ~/LPEDC/material/E060
```

---

## 0011 · Juntando tudo

### Conceito

Cada assunto do módulo ensinou uma peça separada: variável, tipo, constante,
`printf`, `scanf`, aritmética, conversão, atribuição e `math.h`. Um problema
de verdade pede todas ao mesmo tempo. Aí a dificuldade é outra: decidir por
onde começar e em que ordem juntar as peças. Para isso, use sempre o mesmo
roteiro antes de escrever a primeira linha.

Pense na conta de luz de uma república. Todo mês alguém pega a fatura, faz
a divisão no celular e manda no grupo quanto cada um deve. Antes de abrir a
calculadora, essa pessoa já sabe três coisas: o que precisa olhar (as duas
leituras do relógio e quantos moram na casa), que conta fazer e o que
mandar no grupo. O programa segue o mesmo roteiro.

Esse roteiro tem nome: **entrada → processamento → saída**. Antes de
escrever o código, separe o que o programa lê, o que ele calcula com isso e
o que ele mostra no fim (LEAL, 2016). A entrada vira variáveis lidas com
`scanf`. O processamento vira expressões e atribuições. A saída vira
`printf`. Com essa separação feita no papel, você sabe para que serve cada
parte do código. Um erro também fica mais fácil de achar, porque você sabe
se procura na leitura, na conta ou na hora de mostrar.

Todos os programas deste módulo têm a mesma forma, chamada **estrutura
sequencial**. Nela, os passos são sempre os mesmos e rodam sempre na mesma
ordem, de cima para baixo. O programa não decide nada e não repete nada
(CARVALHO, 2010). Isso também é um limite. O programa da conta de luz não
confere se a leitura atual é maior que a anterior. Ele também não sabe
repetir a conta para vários meses. Conferir é assunto do módulo 02, com as
condicionais. Repetir é assunto do módulo 03, com os laços.

O programa do exemplo junta as peças assim. A tarifa e a taxa fixa viram
constantes com `#define` (assunto 0004), para mudar num lugar só. As leituras
do relógio são `int` e o dinheiro é `double` (assunto 0002). O `scanf` leva
`&` em cada variável, e o retorno dele fica guardado (assunto 0006). No
processamento entram três coisas. O `+=` soma a taxa fixa (assunto 0009). Um
**cast** não deixa a média por dia virar divisão inteira (assunto 0008). O
`ceil` (assunto 0010) arredonda o centavo para cima, porque com um centavo a
menos por pessoa faltaria dinheiro para pagar a conta. Na saída, o `printf`
usa largura e duas casas para alinhar as colunas (assunto 0005).

Para conferir se a fórmula está certa, faça o **teste de mesa**. Você
executa o programa no papel, uma linha de cada vez, e anota numa tabela o
valor de cada variável depois de cada passo (CARVALHO, 2010). No teste de
mesa você faz a conta que o computador faria, com os tipos que ele usaria.
Por isso ele pega a divisão inteira, o arredondamento no lugar errado e a
variável que nunca recebeu valor. O exemplo abaixo traz um teste de mesa
completo para você acompanhar.

> [!WARNING]
> Sem o cast, `consumo / DIAS` seria `257 / 30` entre dois `int` e daria 8.
> A ordem também importa: com o `ceil` antes do `* 100`, `ceil(76.4133)`
> daria R$ 77. Faça o teste de mesa antes de confiar numa fórmula.

Aula visual, com mapa, desenhos e perguntas: [0011-aula.html](material/0011-aula.html).

### Exemplo

A conta de luz de uma república com três moradores. Entram as duas leituras
do relógio e o número de moradores. O consumo é 257 kWh, a conta é R$ 229,24
e cada um paga R$ 76,42, com o centavo para cima:

<p align="center"><img src="material/0011-ideia.svg" alt="Diagrama da ideia: Juntando tudo" width="858"></p>

```c
#include <stdio.h>
#include <math.h>

#define TARIFA_KWH 0.82    // R$ por kWh
#define ILUMINACAO 18.50   // taxa fixa de iluminação pública
#define DIAS 30

int main(void) {
    int anterior, atual, moradores;

    // entrada
    printf("Leitura anterior (kWh): ");
    scanf("%d", &anterior);
    printf("Leitura atual (kWh): ");
    scanf("%d", &atual);
    printf("Moradores: ");
    int lidos = scanf("%d", &moradores);

    // processamento
    int consumo = atual - anterior;
    double total = consumo * TARIFA_KWH;
    total += ILUMINACAO;
    double por_dia = (double) consumo / DIAS;
    double cada = ceil(total / moradores * 100) / 100; // centavo para cima

    // saída
    printf("\n%-18s %8d kWh\n", "Consumo:", consumo);
    printf("%-18s %8.2f kWh\n", "Por dia:", por_dia);
    printf("%-18s R$ %8.2f\n", "Total da conta:", total);
    printf("%-18s R$ %8.2f\n", "Cada morador:", cada);
    printf("(o último scanf leu %d item)\n", lidos);
    return 0;
}
// Exemplo de execução:
// Leitura anterior (kWh): 45230
// Leitura atual (kWh): 45487
// Moradores: 3
//
// Consumo:                257 kWh
// Por dia:               8.57 kWh
// Total da conta:    R$   229.24
// Cada morador:      R$    76.42
// (o último scanf leu 1 item)
```

#### Passo a passo

Teste de mesa com a entrada 45230, 45487 e 3. As colunas mostram as variáveis
depois de cada instrução:

| Instrução | consumo | total | por_dia | cada |
| --- | --- | --- | --- | --- |
| `consumo = atual - anterior` | 257 | | | |
| `total = consumo * TARIFA_KWH` | 257 | 210.74 | | |
| `total += ILUMINACAO` | 257 | 229.24 | | |
| `por_dia = (double) consumo / DIAS` | 257 | 229.24 | 8.5666... | |
| `cada = ceil(total / moradores * 100) / 100` | 257 | 229.24 | 8.5666... | 76.42 |

Na última linha: 229,24 ÷ 3 = 76,4133... Vezes 100, dá 7641,33... O `ceil`
sobe para 7642. Dividido por 100, dá 76,42. Três vezes 76,42 dá 229,26:
sobram dois centavos, mas a conta fica paga.

Entrada, quatro contas e saída, sem nenhum losango:

<p align="center"><img src="material/0011-fluxograma.svg" alt="Fluxograma: Juntando tudo" width="1853"></p>

Mais exemplos para rodar:

- [`A021.c`](material/A021.c): Quantas caixas de piso comprar
- [`A022.c`](material/A022.c): Rachando a gasolina da viagem

### Confira

1. Antes de escrever código para dividir a conta de luz da república, quais três coisas você decide?

<details><summary>Resposta</summary>

A entrada (as duas leituras do relógio e quantos moram na casa), o processamento (o consumo e a divisão) e a saída (quanto cada um paga e em que formato).

</details>

2. Se o consumo e o número de moradores são `int`, onde precisa entrar um `double` para a parte de cada um não perder centavos?

<details><summary>Resposta</summary>

Na divisão: pelo menos um operando tem que ser real antes da conta, com o valor em `double` ou um cast. Senão a divisão inteira corta os centavos antes de qualquer atribuição.

</details>

3. A tarifa por kWh aparece em três contas do programa. Como você a escreve?

<details><summary>Resposta</summary>

Uma vez só, com nome: `const double TARIFA_KWH = ...;` (ou `#define`). Se a tarifa mudar, você troca um lugar e as três contas acompanham.

</details>

### Exercícios

**Exercício E061** · ★☆☆

Escreva a calculadora de IMC (índice de massa corporal): lê o peso em kg
e a altura em metros, sem mostrar perguntas, e mostra o IMC com uma casa. A
fórmula é peso / altura².

```text
Entrada:
72.5
1.75
Saída esperada:
IMC: 23.7
```

```bash
gcc ~/LPEDC/material/E061.c -o ~/LPEDC/material/E061 -lm && ~/LPEDC/material/E061
```

**Exercício E063** · ★★☆

Quanto tempo leva para baixar um jogo? Leia o tamanho em GB e a
velocidade da internet em Mbps (megabits por segundo), sem mostrar
perguntas, e mostre o tempo em segundos, e em minutos e segundos. Atenção às
unidades: 1 GB = 1000 MB, 1 byte = 8 bits. Arredonde os segundos totais para
o inteiro mais próximo.

```text
Entrada:
4.7
100
Saída esperada:
Tempo: 376 s = 6 min 16 s
```

```bash
gcc ~/LPEDC/material/E063.c -o ~/LPEDC/material/E063 -lm && ~/LPEDC/material/E063
```

**Exercício E064** · ★★☆

O celular custa R$ 1299.00 e a loja parcela em 12 vezes com juros de
1.99% ao mês. A parcela fixa (tabela Price) é

```text
parcela = valor * taxa / (1 - (1 + taxa) elevado a -n)
```

Calcule a parcela, arredonde para centavos de verdade (não só na tela) e
mostre o total pago e quanto foi de juros.

```text
Saída esperada:
12x de R$ 122.76
Total: R$ 1473.12
Juros: R$ 174.12
```

```bash
gcc ~/LPEDC/material/E064.c -o ~/LPEDC/material/E064 -lm && ~/LPEDC/material/E064
```

**Exercício E066** · ★★★

O app de entregas diz "chega em 135 minutos". Leia a hora atual (hh:mm)
e os minutos de espera, sem mostrar perguntas, e mostre a hora da chegada no
formato hh:mm e quantos dias depois de hoje ela cai. Sem if: só aritmética.
Teste com os três casos abaixo.

```text
Entrada:
22:45
135
Saída esperada:
Chega às 01:00, 1 dia(s) depois
```

```text
Entrada:
08:10
50
Saída esperada:
Chega às 09:00, 0 dia(s) depois
```

```text
Entrada:
23:59
2881
Saída esperada:
Chega às 00:00, 3 dia(s) depois
```

---

## Lista do módulo

30 exercícios que misturam os assuntos do módulo, no ritmo da prova. Arquivos P0101.c a P0130.c, em `material/`; resoluções em `_respostas/01-fundamentos/lista/`.

### ★☆☆ Aquecimento

**Exercício P0101** · ★☆☆ · O plano trimestral da academia

A academia do bairro cobra R$ 119.90 por mês e uma matrícula de R$ 49.90,
paga uma vez só. Escreva um programa que guarde esses dois valores e o número
de meses (3) em variáveis e mostre o resumo do plano trimestral:

```text
Saída esperada:
Mensalidade: R$ 119.90
Meses: 3
Total do plano: R$ 409.60
```

---

**Exercício P0102** · ★☆☆ · Gasolina até Itacoatiara

De Manaus a Itacoatiara são 176 km pela AM-010. O carro faz 11.5 km por litro
e a gasolina custa R$ 6.79. Escreva um programa que calcule quantos litros a
viagem de ida gasta e quanto custa, com duas casas decimais:

```text
Saída esperada:
Distância: 176 km
Litros: 15.30
Custo da ida: R$ 103.92
```

**Resposta esperada:** 15.30 litros e R$ 103.92.

---

**Exercício P0103** · ★☆☆ · Minutos do plano de celular

A fatura do celular diz que você falou 437 minutos no mês. Complete o
programa: troque os dois zeros pelas contas certas, usando só / e %, para
mostrar o tempo em horas e minutos:

```text
Saída esperada:
437 minutos = 7 h e 17 min
```

---

**Exercício P0104** · ★☆☆ · O termômetro importado

O termômetro que veio de fora mostra 98.6 °F. O programa abaixo deveria
converter para Celsius com C = 5 / 9 × (F − 32), mas mostra 0.0. O erro está
na conta, de propósito. Conserte só a linha da conversão:

```text
Saída esperada:
98.6 F = 37.0 C
```

---

**Exercício P0105** · ★☆☆ · O painel de senhas do banco

O painel do banco está na senha 41. Escreva um programa com int senha = 41;
e, nesta ordem: guarde em chamada o valor de senha++; depois guarde em
proxima o valor de ++senha. Mostre as três variáveis:

```text
Saída esperada:
Chamada: 41
Próxima: 43
Senha no painel: 43
```

**Resposta esperada:** 41, 43 e 43.

---

**Exercício P0106** · ★☆☆ · Ônibus da excursão

A escola vai levar 158 alunos ao Museu da Amazônia em ônibus de 44 lugares.
Escreva um programa que mostre quantos ônibus saem lotados, quantos alunos vão
no último ônibus e quantos ônibus a escola precisa alugar. Sem if: só / e %.

```text
Saída esperada:
Ônibus lotados: 3
Alunos no último: 26
Ônibus para alugar: 4
```

**Resposta esperada:** 3, 26 e 4.

---

**Exercício P0107** · ★☆☆ · Os cocos da feira

Na feira, três cocos a R$ 7.99 dão R$ 23.97. O feirante só aceita reais
inteiros e quer ver quatro jeitos de chegar num valor sem centavos. Mostre o
total e o resultado de (int), round, floor e ceil sobre ele:

```text
Saída esperada:
Total: R$ 23.97
(int):  23
round:  24
floor:  23
ceil:   24
```

**Resposta esperada:** 23, 24, 23 e 24.

```bash
gcc ~/LPEDC/material/P0107.c -o ~/LPEDC/material/P0107 -lm && ~/LPEDC/material/P0107
```

---

**Exercício P0108** · ★☆☆ · O Pix do país inteiro

Suponha que 160 milhões de pessoas façam, cada uma, um Pix de R$ 25 no mesmo
dia. Escreva um programa que mostre o maior int, o total em reais guardado
num long long e quantas vezes o total é maior que o INT_MAX (divisão inteira):

```text
Saída esperada:
Maior int: 2147483647
Total do dia: R$ 4000000000
O total é 1 vez(es) o INT_MAX
```

---

**Exercício P0109** · ★☆☆ · Quadro de partidas da rodoviária

O painel da rodoviária mostra destino, horário e preço. Guarde cada hora e
cada minuto em int (9 e 5, 13 e 40, 22 e 0) e monte o quadro com os destinos
alinhados à esquerda em 12 colunas, as horas com dois dígitos e os preços
alinhados à direita em 7 colunas:

```text
Saída esperada:
Destino     Hora   Preço
Manacapuru  09:05   25.50
Iranduba    13:40    9.80
Presidente  22:00  112.00
```

**Resposta esperada:** as três linhas acima, com 09:05, 13:40 e 22:00.

---

**Exercício P0110** · ★☆☆ · Açaí no quilo

A barraca vende açaí no quilo. Escreva um programa que leia o peso em kg e o
preço do quilo e mostre quanto a pessoa paga. Um exemplo de interação:

```text
Saída esperada:
Peso (kg): 1.5
Preço do quilo: 28.00
Total: R$ 42.00
```

**Resposta esperada:** com 1.5 e 28.00, Total: R$ 42.00.

### ★★☆ Para pensar

**Exercício P0111** · ★★☆ · Quanto tempo leva o backup

O backup das fotos da família vai levar 200000 segundos. Escreva um programa
que mostre esse tempo em dias, horas, minutos e segundos, só com / e %:

```text
Saída esperada:
200000 s = 2 dia(s), 7 h, 33 min e 20 s
```

---

**Exercício P0112** · ★★☆ · Os dígitos do medidor de luz

O medidor de luz da casa marca 4827 kWh. Escreva um programa que separe os
quatro dígitos só com / e % e mostre cada um, a soma e o produto deles:

```text
Saída esperada:
Dígitos: 4 8 2 7
Soma: 21
Produto: 448
```

**Resposta esperada:** soma 21 e produto 448.

---

**Exercício P0113** · ★★☆ · A média ponderada do concurso

No concurso, a prova objetiva tem peso 2 e a discursiva tem peso 3. Com 6.0 e
8.0, a média deveria ser (6.0 × 2 + 8.0 × 3) / 5 = 7.2, mas o programa abaixo
mostra 16.8. O erro é de precedência e está lá de propósito. Conserte só com
parênteses:

```text
Saída esperada:
Média final: 7.2
```

---

**Exercício P0114** · ★★☆ · O barco para Parintins

De Manaus a Parintins o barco percorre 369 km a 25 km/h. Escreva um programa
que calcule o tempo em horas (double), converta para minutos arredondando com
round e mostre em horas e minutos:

```text
Saída esperada:
Tempo: 14.76 h
Em minutos: 886
Chegada em 14 h e 46 min de viagem
```

**Resposta esperada:** 886 minutos, 14 h e 46 min.

```bash
gcc ~/LPEDC/material/P0114.c -o ~/LPEDC/material/P0114 -lm && ~/LPEDC/material/P0114
```

---

**Exercício P0115** · ★★☆ · O pace da corrida de rua

Você correu os 10 km da corrida de rua em 52 min e 30 s. Escreva um programa
que mostre o pace (tempo por km) no formato m:ss e a velocidade média em km/h:

```text
Saída esperada:
Tempo total: 3150 s
Pace: 5:15 por km
Velocidade: 11.43 km/h
```

**Resposta esperada:** Pace: 5:15 e 11.43 km/h.

---

**Exercício P0116** · ★★☆ · O centavo que sumiu

O caixa da padaria guarda o preço em reais (double) e converte para centavos
inteiros antes de mandar para a maquininha. Com o pão a R$ 4.35, a maquininha
recebe 434 centavos. O programa abaixo tem esse erro de propósito: conserte a
conversão para a maquininha receber 435, e mostre os dois valores:

```text
Saída esperada:
Preço: R$ 4.35
Centavos com (int): 434
Centavos com round: 435
```

**Resposta esperada:** 434 com (int) e 435 com round.

```bash
gcc ~/LPEDC/material/P0116.c -o ~/LPEDC/material/P0116 -lm && ~/LPEDC/material/P0116
```

---

**Exercício P0117** · ★★☆ · O ângulo dos ponteiros

Num relógio de ponteiros, o das horas anda 30 graus por hora e mais 0.5 grau
por minuto; o dos minutos anda 6 graus por minuto. Escreva um programa que
mostre o ângulo entre os ponteiros às 14:20 e às 9:45, usando fabs:

```text
Saída esperada:
14:20 -> 50.0 graus
09:45 -> 22.5 graus
```

**Resposta esperada:** 50.0 e 22.5 graus.

```bash
gcc ~/LPEDC/material/P0117.c -o ~/LPEDC/material/P0117 -lm && ~/LPEDC/material/P0117
```

---

**Exercício P0118** · ★★☆ · A playlist da viagem

Três músicas da playlist duram 3:45, 4:12 e 5:03 (minutos:segundos). Guarde
cada minuto e cada segundo num int e mostre a duração total e a média por
música, as duas no formato m:ss:

```text
Saída esperada:
Total: 13:00
Média por música: 4:20
```

**Resposta esperada:** Total 13:00 e média 4:20.

---

**Exercício P0119** · ★★☆ · A caixa d'água da casa

A caixa d'água cilíndrica tem raio de 0.6 m e altura de 1.2 m. A casa gasta
180 litros por dia. Escreva um programa com const double PI = 3.14159265; que
mostre o volume em m³, a capacidade em litros inteiros (corte com cast), por
quantos dias completos a caixa cheia dura e quantos litros sobram:

```text
Saída esperada:
Volume: 1.3572 m3
Capacidade: 1357 litros
Dura 7 dias completos e sobram 97 litros
```

**Resposta esperada:** 1357 litros, 7 dias e 97 litros de sobra.

---

**Exercício P0120** · ★★☆ · A média da ida e volta

Você vai de carro ao sítio, 120 km, a 60 km/h, e volta pelos mesmos 120 km a
40 km/h. Muita gente diz que a média foi 50 km/h. Escreva um programa que
calcule o tempo de cada trecho, o tempo total e a velocidade média de verdade
(distância total / tempo total):

```text
Saída esperada:
Ida: 2.0 h
Volta: 3.0 h
Total: 240 km em 5.0 h
Velocidade média: 48.0 km/h
```

### ★★★ Desafio

**Exercício P0121** · ★★★ · Os dígitos verificadores do CPF

O CPF tem 9 dígitos e 2 verificadores. O 1º verificador: multiplique os 9
dígitos pelos pesos 10, 9, 8, ..., 2, some e pegue o resto r da divisão por
11; se r < 2 o dígito é 0, senão é 11 − r. O 2º usa os 9 dígitos mais o 1º
verificador, com pesos 11, 10, ..., 2, e a mesma regra. Escreva um programa
que, sem if, calcule os verificadores de 123456789 e mostre o CPF formatado:

```text
Saída esperada:
Soma 1: 210, resto 1, dígito 0
Soma 2: 255, resto 2, dígito 9
CPF: 123.456.789-09
```

---

**Exercício P0122** · ★★★ · Em que dia da semana cai a prova

Dá para descobrir o dia da semana de qualquer data só com contas inteiras.
Com a = (14 − mês) / 12, y = ano − a e m = mês + 12a − 2, o dia da semana é
(dia + y + y/4 − y/100 + y/400 + 31m/12) % 7, com 0 = domingo, 1 = segunda,
..., 6 = sábado. Escreva um programa que mostre o número do dia da semana da
prova do PPGI (27/11/2026) e do Natal de 2026 (25/12/2026):

```text
Saída esperada:
27/11/2026 -> dia 5 da semana (0 = domingo)
25/12/2026 -> dia 5 da semana (0 = domingo)
```

**Resposta esperada:** as duas datas caem numa sexta-feira (5).

---

**Exercício P0123** · ★★★ · Quantos dias faltam para a prova

Para contar os dias entre duas datas, transforme cada uma num número de dias
desde uma data fixa e subtraia. Com a = (14 − mês) / 12, y = ano − a e m =
mês + 12a − 3, o número do dia é dia + (153m + 2)/5 + 365y + y/4 − y/100 +
y/400. Escreva um programa que mostre quantos dias há de 15/08/2026 até a
prova, em 27/11/2026, e quantas semanas completas e dias isso dá:

```text
Saída esperada:
De 15/08/2026 a 27/11/2026: 104 dias
São 14 semanas e 6 dias
```

**Resposta esperada:** 104 dias, 14 semanas e 6 dias.

---

**Exercício P0124** · ★★★ · O dígito do código de barras

O código de barras dos produtos (EAN-13) tem 12 dígitos e um verificador.
Multiplique os dígitos, da esquerda para a direita, alternando os pesos 1 e 3;
o verificador é (10 − soma % 10) % 10. Escreva um programa que guarde
789123456789 num long long, calcule o verificador sem if e mostre o código
completo:

```text
Saída esperada:
Soma ponderada: 135
Verificador: 5
Código: 7891234567895
```

---

**Exercício P0125** · ★★★ · O byte escrito com zeros e uns

O manual do sensor diz que o registro de configuração deve receber o byte
10110110. Guarde isso num int como se fosse decimal (int bits = 10110110;),
separe cada "dígito" com / e % por 10, monte o valor de verdade com os pesos
128, 64, ..., 1 e mostre em decimal, hexadecimal e octal:

```text
Saída esperada:
Bits: 10110110
Decimal: 182
Hexadecimal: 0xB6
Octal: 0266
```

**Resposta esperada:** 182, 0xB6 e 0266.

---

**Exercício P0126** · ★★★ · Previsão da maratona

A fórmula de Riegel prevê o tempo numa prova mais longa a partir de uma mais
curta: T2 = T1 × (D2 / D1) elevado a 1.06. Você correu 10 km em 50 min.
Escreva um programa que preveja o tempo na maratona (42.195 km), arredonde
para segundos inteiros e mostre no formato h:mm:ss, além do pace previsto:

```text
Saída esperada:
Previsão: 13801 s
Maratona em 3:50:01
Pace previsto: 5:27 por km
```

```bash
gcc ~/LPEDC/material/P0126.c -o ~/LPEDC/material/P0126 -lm && ~/LPEDC/material/P0126
```

---

**Exercício P0127** · ★★★ · Fibonacci sem laço

Na sequência de Fibonacci (0, 1, 1, 2, 3, 5, 8, ...), o termo n é o inteiro
mais perto de φⁿ / √5, onde φ = (1 + √5) / 2 é a razão áurea (fórmula de
Binet). Escreva um programa que calcule φ com sqrt e mostre os termos 10, 30
e 40 com pow e round, guardando cada um num long:

```text
Saída esperada:
phi = 1.6180339887
F(10) = 55
F(30) = 832040
F(40) = 102334155
```

**Resposta esperada:** 55, 832040 e 102334155.

```bash
gcc ~/LPEDC/material/P0127.c -o ~/LPEDC/material/P0127 -lm && ~/LPEDC/material/P0127
```

---

**Exercício P0128** · ★★★ · De Manaus a Belém em linha reta

A distância em linha reta entre dois pontos da Terra sai da fórmula de
haversine. Com as latitudes e longitudes em radianos, faça
a = sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2) e
d = 2 · R · asin(√a), com R = 6371 km. Manaus fica em (−3.1190, −60.0217) e
Belém em (−1.4558, −48.4902), em graus. Escreva um programa, com
#define PI 3.14159265358979, que mostre a distância arredondada para km:

```text
Saída esperada:
Manaus: -3.1190, -60.0217
Belém: -1.4558, -48.4902
Distância: 1294 km
```

```bash
gcc ~/LPEDC/material/P0128.c -o ~/LPEDC/material/P0128 -lm && ~/LPEDC/material/P0128
```

---

**Exercício P0129** · ★★★ · A data da Páscoa

A data da Páscoa muda todo ano, mas sai de uma receita só de contas inteiras
(algoritmo de Meeus). Para o ano A: a = A % 19, b = A / 100, c = A % 100,
d = b / 4, e = b % 4, f = (b + 8) / 25, g = (b − f + 1) / 3,
h = (19a + b − d − g + 15) % 30, i = c / 4, k = c % 4,
l = (32 + 2e + 2i − h − k) % 7, m = (a + 11h + 22l) / 451,
mês = (h + l − 7m + 114) / 31 e dia = (h + l − 7m + 114) % 31 + 1.
Escreva um programa que mostre a Páscoa de 2026 e de 2027:

```text
Saída esperada:
Páscoa de 2026: 05/04
Páscoa de 2027: 28/03
```

**Resposta esperada:** 05/04 em 2026 e 28/03 em 2027.

---

**Exercício P0130** · ★★★ · Os quatro bytes de um int

Um int de 4 bytes guarda o número 305419896. Sem nenhum operador de bits, só
com / e % por 256, separe os quatro bytes (do mais significativo para o
menos), mostre cada um em decimal e em hexadecimal com dois dígitos, e depois
remonte o número a partir dos bytes para conferir:

```text
Saída esperada:
Número: 305419896 (0x12345678)
Bytes: 18 52 86 120
Em hexa: 12 34 56 78
Remontado: 305419896
```

**Resposta esperada:** 18 52 86 120, ou 12 34 56 78 em hexa.

---

## Desafios do módulo

Problemas com variáveis, `scanf`, aritmética, conversões, `math.h` e
`printf`. Nenhum precisa de `if` nem de laço. Escreva cada um num arquivo seu
e compile com as flags de estudo.

**1. Troco em moedas.** O caixa da padaria só tem moedas de R$ 1, R$ 0,50,
R$ 0,25, R$ 0,10 e R$ 0,05. Leia um troco em reais (`double`) e mostre quantas
moedas de cada valor entregar, sempre da maior para a menor. Teste com 3.85.

<details><summary>Resposta</summary>

3 de R$ 1, 1 de R$ 0,50, 1 de R$ 0,25, 1 de R$ 0,10 e nenhuma de R$ 0,05: **6
moedas**. Primeiro, converta o troco para centavos inteiros **arredondando**:
`(int) round(troco * 100)`. Sem o round, 19.99 * 100 dá 1998.99999... e o cast
cortaria para 1998. Depois, para cada moeda, faça
`quantidade = centavos / moeda` e `centavos %= moeda`.

</details>

**2. Que dia da semana?** Numere os dias de 0 (domingo) a 6 (sábado). Hoje é
sábado (6). Escreva um programa que leia daqui a quantos dias e mostre o
número do dia da semana que vai ser. Rode com 100 e com 1000.

<details><summary>Resposta</summary>

```text
Daqui a quantos dias? 100
Dia da semana: 1
```

Com 1000 sai `Dia da semana: 5`: **segunda-feira** e **sexta-feira**.
A conta toda é `(6 + dias) % 7`. O `%` serve para tudo que "dá a volta",
como dias da semana e horas do relógio.

</details>

**3. A senha embaralhada.** Uma empresa embaralha senhas de 4 dígitos assim:
troca cada dígito por `(dígito + 7) % 10` e depois troca o 1º dígito com o
3º e o 2º com o 4º. Leia uma senha, mostre a embaralhada com `%04d` e escreva
o programa que desfaz. Teste com 2026.

<details><summary>Resposta</summary>

2, 0, 2, 6 viram 9, 7, 9, 3 e, com as trocas, **9397**. Para desfazer, troque
as posições de volta e some 3 em cada dígito, com `% 10`. Funciona porque
somar 7 e depois 3 dá 10, e o `% 10` zera esse 10. Separe os dígitos com `/`
e `%` como no E042.

</details>

**4. Até onde o fatorial cabe?** Qual o maior `n` cujo fatorial cabe num
`int`? E num `long long`? Escreva um programa que mostre os fatoriais
multiplicando um por um e use as flags de estudo para descobrir em que ponto estoura.

<details><summary>Resposta</summary>

**12!** = 479.001.600 cabe no `int`. Já 13! = 6.227.020.800 passa de
`INT_MAX`. No `long long`, **20!** = 2.432.902.008.176.640.000 cabe, e 21! não
cabe. O detector de comportamento indefinido das flags de estudo mostra
`signed integer overflow` na primeira multiplicação que estoura.

</details>

**5. Quanto preciso tirar?** A média final é ponderada: P1 com peso 3, P2 com
peso 4 e P3 com peso 3. Escreva um programa que leia a P1, a P2 e a média
desejada e mostre, com duas casas, quanto precisa tirar na P3. Teste com
5.0, 6.5 e 6.0.

<details><summary>Resposta</summary>

```text
P1, P2 e média desejada: 5.0 6.5 6.0
Precisa tirar na P3: 6.33
```

Média = (3·P1 + 4·P2 + 3·P3) / 10. Isolando: P3 = (média·10 − 3·P1 − 4·P2) / 3
= (60 − 15 − 26) / 3. Use `double` em tudo, porque com `int` a divisão final
daria 6.

</details>

**6. O voo noturno.** São Paulo está uma hora à frente de Manaus. Escreva um
programa que leia a hora e o minuto de saída de um voo em Manaus (horário de
Manaus) e a duração em minutos, e mostre a hora do pouso no horário de São
Paulo, no formato `hh:mm`, e quantos dias ela avançou. Teste com um voo que
sai às 22:40 e dura 3h50 (230 minutos).

<details><summary>Resposta</summary>

```text
Saída (hh mm) e duração em minutos: 22 40 230
Pouso em São Paulo: 03:30 (+1 dia)
```

Em minutos: 22·60 + 40 = 1360. Mais 230 de voo e 60 de fuso, dá 1650. Os dias
são `1650 / 1440` = 1. O resto, `1650 % 1440` = 210 minutos, vira `210 / 60`
horas e `210 % 60` minutos, mostrados com `%02d`. É a mesma técnica do E066.

</details>

**7. O preço na bomba.** Um posto arredonda o total para o múltiplo de 5
centavos mais próximo. Escreva a conta com `round` e teste com R$ 6.37, R$
6.38 e R$ 152.12.

<details><summary>Resposta</summary>

`round(valor / 0.05) * 0.05`: 6.37 vira **6.35**, 6.38 vira **6.40** e 152.12
vira **152.10**. A ideia vale para qualquer passo: divida pelo passo,
arredonde e multiplique de volta.

</details>

**8. sizeof de cada um.** Escreva um programa que mostre, uma por linha, o
`sizeof` de `char`, de `'a'`, de `"a"`, de `1.0f` e de `1.0`, e no fim o total
das cinco. Rode num PC de 64 bits.

<details><summary>Resposta</summary>

```text
sizeof(char) = 1
sizeof('a')  = 4
sizeof("a")  = 2
sizeof(1.0f) = 4
sizeof(1.0)  = 8
Total: 19
```

Os dois pontos que enganam: `'a'` é `int` no C (4 bytes), e `"a"` tem o byte
zero do fim (2 bytes). O resultado de `sizeof` é do tipo `size_t`, então
mostre com `%zu`. Para pôr o `"` dentro do `printf`, use a sequência de
escape `\"`.

</details>

**9. O cronômetro.** O cronômetro do celular guarda o tempo em milissegundos.
Leia um valor e mostre no formato `mm:ss.mmm`. Teste com 754321.

<details><summary>Resposta</summary>

`754321 / 60000` = 12 minutos. `754321 % 60000` = 34321. `34321 / 1000` = 34
segundos. `34321 % 1000` = 321. Com `printf("%02d:%02d.%03d\n", ...)` sai
**12:34.321**. Sem o `%03d`, 5 milissegundos sairiam como `.5`, que parece
meio segundo.

</details>

**10. Qual dá a volta com garantia?** Coloque os dois trechos abaixo num
`main`, mostre `placar` e `pontos` com `printf` e rode com as flags de estudo. Depois
conserte o trecho que elas acusarem, mudando só o tipo da variável, para
que ele mostre o valor certo, sem estourar.

```c
unsigned short placar = 65530;
placar += 10;

int pontos = INT_MAX;
pontos += 1;
```

<details><summary>Resposta</summary>

Na primeira rodada aparece `runtime error: signed integer overflow:
2147483647 + 1 cannot be represented in type 'int'`. Depois do conserto
(`long long pontos`, mostrado com `%lld`):

```text
placar = 4
pontos = 2147483648
```

O `unsigned short` dá a volta com garantia: 65540 − 65536 = 4. O `int` com
sinal estoura, e isso é **comportamento indefinido**. Costuma virar
-2147483648, mas o padrão não garante nada.

</details>

## Questões do POSCOMP

Questões reais do POSCOMP (SBC) sobre este módulo. O enunciado está no caderno oficial: abra o link, resolva e confira o gabarito.

| Ano | Questão | Assunto | Gabarito | Prova |
| --- | --- | --- | --- | --- |
| 2024 | 45 | Tipos de dados básicos de linguagem | A | [caderno](https://www2.uesb.br/curso/cienciadacomputacao/wp-content/uploads/2026/05/caderno_2024.pdf) |

## Questões no estilo da prova

Questões objetivas no formato da Prova do PPGI, com uma alternativa certa.
Resolva no papel antes do gabarito e, na dúvida, rode o trecho com as flags
de estudo.

**1.** Qual a saída do trecho abaixo?

```c
int a = 7, b = 2;
double m = a / b;
printf("%.1f\n", m);
```

- (A) 3.5
- (B) 3.0
- (C) 4.0
- (D) 3
- (E) o programa não compila: `int` não pode ir para `double`

<details><summary>Gabarito</summary>

**(B).** `a / b` é uma divisão entre dois `int` e dá 3. Só **depois** o 3
vira `double`, na atribuição. O `%.1f` mostra `3.0`. Para sair 3.5, um dos
operandos tem que ser real antes da conta: `(double) a / b`. O (D) seria o
`printf` com `%d`, que nem combina com `double`. Veja 0007 e 0008.

</details>

**2.** Quanto vale a expressão `10 - 4 - 3 * 2 % 4` em C?

- (A) 0
- (B) 9
- (C) 3
- (D) 4
- (E) 6

<details><summary>Gabarito</summary>

**(D).** `*` e `%` têm a mesma precedência e são calculados da esquerda para
a direita: `3 * 2` é 6 e `6 % 4` é 2. Os dois `-` também vão da esquerda para
a direita: `(10 - 4) - 2` é 4. Quem faz `4 - 3` primeiro chega em 9 ou em
outros valores. Veja 0007.

</details>

**3.** Num compilador que segue o C99 ou mais novo, o que mostra
`printf("%d %d\n", -7 / 2, -7 % 3);`?

- (A) -3 -1
- (B) -4 2
- (C) -3 2
- (D) -4 -1
- (E) -3 1

<details><summary>Gabarito</summary>

**(A).** Desde o C99, a divisão inteira corta **em direção ao zero**: -3,5
vira -3. O resto fica com o sinal do dividendo, e a igualdade
`(a / b) * b + a % b == a` continua valendo: `(-7 / 3) * 3 + (-7 % 3)` é
`-6 + (-1)`. O par (-4, 2) seria o arredondamento para baixo da matemática.
Veja 0007.

</details>

**4.** Qual a saída?

```c
int x = 5;
int y = x++ + 2;
int z = ++x * 2;
printf("%d %d %d\n", x, y, z);
```

- (A) 6 7 12
- (B) 7 8 14
- (C) 5 7 12
- (D) 7 8 16
- (E) 7 7 14

<details><summary>Gabarito</summary>

**(E).** O pós-incremento `x++` vale o valor **antigo** (5), e só depois `x`
vira 6: `y = 5 + 2 = 7`. O pré-incremento `++x` aumenta primeiro (7) e vale o
valor novo: `z = 7 * 2 = 14`. No fim, `x` é 7. Veja 0009.

</details>

**5.** Numa máquina em que `unsigned char` tem 8 bits, o que este trecho
mostra?

```c
unsigned char c = 250;
c = c + 10;
printf("%d\n", c);
```

- (A) 260
- (B) 255
- (C) 4
- (D) -6
- (E) o comportamento é indefinido

<details><summary>Gabarito</summary>

**(C).** Um `unsigned char` vai de 0 a 255. Para tipos **sem sinal**, o C
garante que o valor dá a volta (aritmética módulo 256): 260 - 256 = 4.
Comportamento indefinido é o estouro de um tipo **com sinal**, como o `int`.
O (B) seria uma saturação, quer dizer, parar no maior valor, e o C não faz
isso. Veja 0003.

</details>

**6.** Sobre os tipos primitivos do C, considere as afirmações e marque a alternativa CORRETA.

- **I.** `sizeof(char)` vale 1 por definição do padrão, em qualquer máquina.
- **II.** `int` ocupa sempre 4 bytes, por exigência do padrão.
- **III.** `sizeof` é um operador, e não uma função de `<stdlib.h>`.
- **IV.** `unsigned int` ocupa o dobro de bytes de `int`, porque não guarda o sinal.

- (A) Apenas I
- (B) Apenas I e II
- (C) Apenas II e III
- (D) Apenas III e IV
- (E) Apenas I e III

<details><summary>Gabarito</summary>

**(E).** I é verdadeira: `char` é a unidade de medida do `sizeof`. II é falsa: o padrão só exige tamanhos mínimos (o `int` tem pelo menos 16 bits). III é verdadeira: o `sizeof` é resolvido na compilação e não precisa de `#include`. IV é falsa: `unsigned` muda a faixa de valores, não o tamanho. Veja 0002 e 0003.

</details>

**7.** Considere as afirmações sobre operadores e conversões e marque a alternativa CORRETA.

- **I.** Depois de `int x = 10; x *= 2 + 3;`, `x` vale 50.
- **II.** Desde o C99, `-7 / 2` vale -4, porque a divisão inteira arredonda para baixo.
- **III.** Em `y = x++;`, `y` recebe o valor que `x` tinha antes do incremento.
- **IV.** `(double) 7 / 2` vale 3.5, porque o cast age antes da divisão.

- (A) Apenas I e II
- (B) Apenas II e IV
- (C) Apenas I e III
- (D) Apenas I, III e IV
- (E) Apenas II, III e IV

<details><summary>Gabarito</summary>

**(D).** I é verdadeira: `x *= 2 + 3` é `x = x * (2 + 3)`. II é falsa: o C99 corta em direção ao zero, e `-7 / 2` vale -3. III é verdadeira: o pós-incremento entrega o valor antigo. IV é verdadeira: o cast tem precedência maior que o `/`, então a divisão já é real. Veja 0007, 0008 e 0009.

</details>

**8.** Qual das expressões abaixo vale **3.5**?

- (A) `(double) (7 / 2)`
- (B) `7 / 2 * 1.0`
- (C) `(double) 7 / 2`
- (D) `(int) 7.0 / 2`
- (E) `7 / (int) 2.0`

<details><summary>Gabarito</summary>

**(C).** O cast tem precedência maior que a divisão. Por isso `(double) 7`
vira 7.0 **antes** do `/`, e real dividido por inteiro é divisão real. Em (A)
e (B) a divisão inteira `7 / 2` acontece primeiro, e o 3 só vira 3.0 depois.
Em (D) e (E) os dois operandos são `int`. Veja 0008.

</details>

**9.** Qual a saída?

```c
char ch = 'A' + 2;
printf("%c %d\n", ch, ch);
```

- (A) C 67
- (B) A2 67
- (C) C 65
- (D) não compila: não se soma número com caractere
- (E) B 66

<details><summary>Gabarito</summary>

**(A).** Um `char` é um número pequeno: `'A'` é 65 na tabela ASCII, e
65 + 2 = 67, que é o código de `'C'`. O `%c` mostra o caractere desse código e
o `%d` mostra o próprio número. Veja 0002 (e o 0040, no módulo 05).

</details>

## Para ler mais

- BACKES, A. *Linguagem C: completa e descomplicada*. Rio de Janeiro: Elsevier, 2013. Caps. 1 a 3.
- FEOFILOFF, P. *Algoritmos em linguagem C*. Rio de Janeiro: Elsevier, 2009. Apêndice C: números inteiros.
- BACKES, A. R. *Linguagem C: descomplicada*. Apostila. Uberlândia: FACOM/UFU, [s.d.].
- DEITEL, P.; DEITEL, H. *C: como programar*. 6. ed. São Paulo: Pearson Prentice Hall, 2011. Caps. 2, 3, 5 e 9.
- CELES, W.; CERQUEIRA, R.; RANGEL, J. L. *Introdução a estruturas de dados: com técnicas de programação em C*. 2. ed. Rio de Janeiro: Elsevier, 2016. Capítulos iniciais: tipos, expressões, entrada e saída.
- HARA, C.; ZOLA, W. *Linguagem C: notas de aula*. Rev. A. L. N. Delgado. Curitiba: UFPR, 2008.
- LEAL, G. C. L. *Algoritmos e lógica de programação II*. Maringá: Unicesumar, 2016. Unidade I.
- CARVALHO, V. A. *Lógica de programação*. Colatina: IFES / e-Tec Brasil, 2010. Aulas 5 a 7.
- ANTONELLO, R. *Linguagem C*. 1. ed. Disponível em: <http://www.antonello.com.br>.
- MARTINS, L. G. A. *Apostila de linguagem C: conceitos básicos*. Uberlândia: FACOM/UFU, [s.d.].
- DORNELLES FILHO, A. A. *Fundamentos de linguagem C*. Caxias do Sul: SENAI-RS, 1997.
- LAGO, S. *Linguagem C*. Apostila, [s.d.].
- UNICAMP. Centro de Computação. *Introdução à linguagem C*: versão 2.0. Campinas: UNICAMP, [s.d.].
- KERNIGHAN, B. W.; RITCHIE, D. M. *The C programming language*. 2. ed. Englewood Cliffs: Prentice Hall, 1988. Caps. 1 e 2.
- ISO/IEC. *ISO/IEC 9899:2018*: Information technology: Programming languages: C. Genebra: ISO, 2018.
- CPPREFERENCE. *C reference*. Disponível em: <https://en.cppreference.com/w/c>.
- LINUX MAN-PAGES PROJECT. *printf(3)*, *scanf(3)*, *math.h(0p)*. Disponível em: <https://man7.org/linux/man-pages/>.
- GNU. *Using the GNU Compiler Collection (GCC)*: Overall options e Warning options. Disponível em: <https://gcc.gnu.org/onlinedocs/gcc/>.
