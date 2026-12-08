#!/usr/bin/env python3
"""Um mapa por fluxo (docs/architecture/flows/*.svg), no mesmo estilo do v1.svg: só as caixas que o
fluxo toca, setas numeradas na ordem. Rodar: docs/architecture/render.sh"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from draw import box, arrow, svg  # também redesenha o v1

OUT = os.path.join(os.path.dirname(__file__), "flows")
os.makedirs(OUT, exist_ok=True)
def save(name, w, h, title, sub, parts):
    open(os.path.join(OUT, name + ".svg"), "w").write(svg(w, h, title, sub, "".join(parts)))

G = lambda x, y, t, s, cap=None: box(x, y, t, s, "green", cap, icons=("folder",))
P = lambda x, y, t, s, cap=None: box(x, y, t, s, "indigo", cap, icons=("terminal",), kind="part")
autor = lambda x, y: box(x, y, "Autor", "edita fontes · roda o gerador", "slate", icons=("user",))
aluno = lambda x, y: box(x, y, "Estudante", "navegador · qualquer tela", "slate", icons=("laptop",))

# 1. gerar módulo
save("1-gerar-modulo", 1700, 470, "Fluxo 1 · Gerar um módulo", "O .md da raiz nunca é editado à mão: sai sempre das fontes, e o índice do leitor sai dos .md.", [
    G(40, 170, "Fontes do assunto", "texto.md · desenhos.mjs"), P(480, 170, "gerar.mjs", "npm run gerar -- 01-"),
    G(940, 170, "NN-*.md e SVG", "módulos + material/"), P(1400, 170, "conteudo.mjs", "git ls-files *.md"),
    G(40, 330, "Código em material/", "A, E, P · _respostas"), G(940, 330, "README.md", "só o sumário muda"),
    G(1400, 330, "arquivos.json", "conteudo/ · índice e âncoras"),
    arrow([(260, 202), (480, 202)], "1. texto e desenhos", flow="gerar"),
    arrow([(260, 362), (540, 362), (540, 234)], "2. exemplos e exercícios", flow="gerar", at=0.45),
    arrow([(700, 202), (940, 202)], "3. escreve .md e SVG", flow="gerar"),
    arrow([(660, 234), (660, 362), (940, 362)], "4. atualiza o sumário", flow="gerar", at=0.6),
    arrow([(1160, 202), (1400, 202)], "5. lê os .md", flow="gerar"),
    arrow([(1510, 234), (1510, 330)], "6. grava o índice", flow="gerar", dy=0),
])

# 2. gerar quiz
save("2-gerar-quiz", 1700, 470, "Fluxo 2 · Gerar o quiz", "Uma só fonte (provas/*.json): o --check cruza com o PROVAS.md antes de qualquer saída.", [
    G(40, 170, "provas/*.json", "questões e porquês"), P(480, 170, "quiz.mjs", "node quiz.mjs"),
    G(940, 170, "quiz/questoes.js", "window.QUESTOES"), G(1400, 170, "index.html", "troca o ?v= do script"),
    G(40, 330, "PROVAS.md", "gabarito oficial"), G(940, 330, "quiz/figuras/*.svg", "árvores, vetores, hash"),
    arrow([(260, 202), (480, 202)], "1. lê questões e figuras", flow="quiz"),
    arrow([(260, 362), (540, 362), (540, 234)], "2. confere letra e porquê", flow="quiz", at=0.45),
    arrow([(700, 202), (940, 202)], "3. escreve questoes.js", flow="quiz"),
    arrow([(660, 234), (660, 362), (940, 362)], "4. desenha as figuras", flow="quiz", at=0.6),
    arrow([(1160, 202), (1400, 202)], "5. hash da versão", flow="quiz"),
])

# 3. ler no navegador
save("3-ler-navegador", 1560, 470, "Fluxo 3 · Ler o guia no navegador", "Tudo é estático: o leitor busca o Markdown e o converte na própria página, sem servidor.", [
    aluno(40, 170), box(480, 170, "Leitor", "curso.js · Marked", "green", icons=("globe",), kind="part"),
    G(940, 50, "arquivos.json", "conteudo/ · índice e âncoras"), G(940, 170, "NN-*.md", "o módulo aberto"), G(940, 290, "material/", "SVG e código C"),
    arrow([(260, 202), (480, 202)], "1. abre o guia", flow="ler"),
    arrow([(590, 170), (590, 82), (940, 82)], "2. busca o índice", flow="ler", at=0.6),
    arrow([(700, 202), (940, 202)], "3. busca o módulo", flow="ler"),
    arrow([(590, 234), (590, 322), (940, 322)], "4. imagens e código", flow="ler", at=0.6),
])

# 4. publicar
save("4-publicar", 1700, 470, "Fluxo 4 · Publicar no GitHub Pages", "Sem build nem branch de publicação: o Pages serve a raiz da main como ela está.", [
    autor(40, 170), box(480, 170, "GitHub · main", "só a main, sem PR", "slate", icons=("github",)),
    box(940, 170, "GitHub Pages", "raiz da main · .nojekyll", "green", icons=("globe",), kind="part"), aluno(1400, 170),
    box(480, 330, "Conferência", "rodar · conferir.sh · --check", "indigo", icons=("shield",), kind="part"),
    arrow([(150, 234), (150, 362), (480, 362)], "1. confere antes", flow="pub", at=0.55),
    arrow([(260, 202), (480, 202)], "2. commit e push", flow="pub"),
    arrow([(700, 202), (940, 202)], "3. publica a raiz", flow="pub"),
    arrow([(1400, 202), (1160, 202)], "4. abre o site", flow="pub"),
])
print("flows ok")
