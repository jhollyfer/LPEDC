// Monta o quiz das provas do PPGI (index.html na raiz) a partir de provas/:
//
//   provas/<slug>.json           questões, alternativas, porquê de cada uma, gabarito
//   provas/<slug>.figuras.json   descrição de cada figura (árvore, árvore B, vetor, hash)
//
// Saída: ../quiz/questoes.js (window.QUESTOES) e ../quiz/figuras/<nome>.svg,
// desenhadas no mesmo quadro dos diagramas do curso (quadro.mjs + icones.mjs).
//
//   node quiz.mjs            gera tudo
//   node quiz.mjs --check    só confere: alternativas com porquê, letra igual à do
//                            PROVAS.md, figura citada existe
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { novoQuadro, CORES } from './quadro.mjs'
import { ICONES } from './tipos/icones.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const RAIZ = join(AQUI, '..')
const PROVAS = join(AQUI, 'provas')
const SAIDA = join(RAIZ, 'quiz')
const SO_CONFERIR = process.argv.includes('--check')

// letra de cada questão no PROVAS.md: { '2016-032': { 1: 'anulada', 2: 'C', ... } }
const letrasDoGuia = () => {
  const guia = {}
  let slug = null
  for (const linha of readFileSync(join(RAIZ, 'PROVAS.md'), 'utf8').split('\n')) {
    const edital = linha.match(/^#{2,3} Edital (\d{3})\/(\d{4})/)
    if (edital) {
      slug = `${edital[2]}-${edital[1]}`
      guia[slug] = {}
      continue
    }
    const linhaTabela = slug && linha.match(/^\| (\d{2}) \| ([^|]*) \|/)
    if (linhaTabela) guia[slug][Number(linhaTabela[1])] = linhaTabela[2].trim()
  }
  return guia
}

// letra do guia no formato do quiz: 'A'..'E', 'anulada' ou null (sem letra)
const normalizar = (letra) => {
  if (/anulada/i.test(letra)) return 'anulada'
  const m = letra.match(/^\**([A-Ea-e])\**$/)
  if (m) return m[1].toUpperCase()
  return null
}

// mapa dos assuntos do curso: '0102' -> { titulo, modulo, ancora, ideia }
// (mesma regra de âncora do GitHub que o gerar.mjs usa)
const ancora = (titulo) =>
  titulo
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\- ]/gu, '')
    .replaceAll(' ', '-')
const mapaAssuntos = () => {
  const mapa = {}
  for (const modulo of readdirSync(RAIZ).filter((a) => /^\d{2}-.*\.md$/.test(a)).sort()) {
    for (const linha of readFileSync(join(RAIZ, modulo), 'utf8').split('\n')) {
      // o assunto aparece nas três partes do módulo; o link vai para a primeira (o conceito)
      const m = linha.match(/^#{2,3} (\d{4}) · (.+)$/)
      if (!m || mapa[m[1]]) continue
      mapa[m[1]] = {
        titulo: m[2].trim(),
        modulo,
        ancora: ancora(linha.replace(/^#+ /, '')),
        ideia: existsSync(join(RAIZ, 'material', `${m[1]}-ideia.svg`)),
      }
    }
  }
  return mapa
}
const ASSUNTOS = mapaAssuntos()

// ---------------------------------------------------------------------------
// figuras
// ---------------------------------------------------------------------------
const MARGEM = 30

function desenharFigura(nome, f) {
  const q = novoQuadro()
  const topo = f.titulo ? 70 : MARGEM
  if (f.titulo) q.texto(MARGEM, 44, f.titulo, { tam: 30, cor: CORES.roxo.texto })
  let caixa
  if (f.tipo === 'arvore') {
    caixa = ICONES.arvore(q, { id: 'a', x: MARGEM, y: topo, raiz: structuredClone(f.raiz), dx: f.dx ?? 90, dy: f.dy ?? 110, estados: f.estados, notaAoLado: true })
    caixa.a.w += 30
    caixa.a.h -= 20
  } else if (f.tipo === 'arvoreB') {
    caixa = ICONES.arvoreB(q, { id: 'a', x: MARGEM, y: topo, raiz: structuredClone(f.raiz) })
  } else if (f.tipo === 'vetor') {
    const itens = f.itens.map((v) => String(v ?? ''))
    caixa = ICONES.array(q, { id: 'a', x: MARGEM, y: topo, itens, celula: f.celula, estados: f.estados, nome: f.nome })
    if (f.nome) caixa.a.h += 54
  } else if (f.tipo === 'lista') {
    caixa = ICONES.lista(q, { id: 'a', x: MARGEM, y: topo, itens: f.itens, cabeca: f.cabeca ?? 'inicio', dupla: f.dupla, circular: f.circular, estados: f.estados })
  } else if (f.tipo === 'pilha') {
    caixa = ICONES.pilha(q, { id: 'a', x: MARGEM + 20, y: topo + 20, itens: f.itens, estados: f.estados })
    caixa.a.h += 40
  } else if (f.tipo === 'hash') {
    caixa = ICONES.tabela(q, { id: 'a', x: MARGEM + 20, y: topo, baldes: f.baldes, estados: f.estados })
    const maior = Math.max(...f.baldes.map((b) => (Array.isArray(b) ? b.length : 0)))
    caixa.a.w += maior * 150
  } else if (f.tipo === 'texto') {
    f.linhas.forEach((l, i) => q.texto(MARGEM, topo + 30 + i * 36, l, { tam: 24 }))
    const maior = Math.max(...f.linhas.map((l) => l.length))
    caixa = { a: { x: MARGEM, y: topo, w: maior * 14.6, h: f.linhas.length * 36 + 10 } }
  } else {
    throw new Error(`${nome}: tipo de figura desconhecido "${f.tipo}"`)
  }
  const largura = Math.max(caixa.a.x + caixa.a.w, f.titulo ? f.titulo.length * 17 + MARGEM : 0) + MARGEM
  const altura = caixa.a.y + caixa.a.h + MARGEM
  const svg = q.svg(f.titulo ?? nome, { x: 0, y: 0, w: Math.ceil(largura), h: Math.ceil(altura) })
  // rastreio e árvore de chamadas precisam de colunas alinhadas: fonte monoespaçada, sem a fonte embutida
  if (f.tipo === 'texto') return svg.replace(/<style>[\s\S]*?<\/style>/, "<style>text{font-family:ui-monospace,'SF Mono',Menlo,Consolas,'DejaVu Sans Mono',monospace;white-space:pre}</style>")
  return svg
}

// ---------------------------------------------------------------------------
// conferência
// ---------------------------------------------------------------------------
function conferir(provas, figuras) {
  const guia = letrasDoGuia()
  const erros = []
  for (const p of provas) {
    const letras = guia[p.slug]
    if (!letras) erros.push(`${p.slug}: edital não está no PROVAS.md`)
    if (!/^\d{4}\/[12]$/.test(p.selecao ?? '')) erros.push(`${p.slug}: sem "selecao" (semestre, ex.: 2026/1)`)
    const numeros = p.questoes.map((q) => q.numero)
    if (letras && numeros.length !== Object.keys(letras).length)
      erros.push(`${p.slug}: ${numeros.length} questões, PROVAS.md tem ${Object.keys(letras).length}`)
    for (const q of p.questoes) {
      const id = `${p.slug} Q${String(q.numero).padStart(2, '0')}`
      const esperado = letras && normalizar(letras[q.numero] ?? '')
      if (letras && (q.gabarito ?? null) !== esperado) erros.push(`${id}: gabarito ${q.gabarito}, PROVAS.md diz ${letras[q.numero]}`)
      if (!q.enunciado?.trim()) erros.push(`${id}: sem enunciado`)
      if (!q.resumo?.trim()) erros.push(`${id}: sem resumo`)
      if (!q.dica?.trim()) erros.push(`${id}: sem dica (conceito e exemplo)`)
      for (const [, num] of (q.dica ?? '').matchAll(/\[(\d{4})\]/g))
        if (!ASSUNTOS[num]) erros.push(`${id}: a dica cita [${num}], que não é assunto do curso`)
      const palavras = (q.dica ?? '').replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length
      if (palavras > 170) erros.push(`${id}: dica com ${palavras} palavras (máximo 170)`)
      // cada conceito ensina: definição de verdade (10+ palavras) e um exemplo breve ("Ex.:")
      const conceitos = (q.dica ?? '').split('\n').filter((l) => /^- \*\*/.test(l))
      if (q.dica && (conceitos.length < 2 || conceitos.length > 4)) erros.push(`${id}: dica com ${conceitos.length} conceitos (de 2 a 4)`)
      for (const c of conceitos) {
        const m = c.match(/^- \*\*(.+?)\*\*\s*((?:\[\d{4}\][,\s]*)+):\s*(.*?)\s*Ex\.:\s*(.+)$/)
        if (!m) { erros.push(`${id}: conceito fora do formato "- **Nome** [NNNN]: definição. Ex.: exemplo" → ${c.slice(0, 50)}`); continue }
        if (m[3].split(/\s+/).length < 10) erros.push(`${id}: definição curta demais em "${m[1]}"`)
      }
      if (q.dica && !/\[\d{4}\]/.test(q.dica)) erros.push(`${id}: a dica não cita nenhum assunto [NNNN]`)
      for (const [campo, texto] of [['dica', q.dica], ['resumo', q.resumo], ['enunciado', q.enunciado], ...q.alternativas.map((x) => [`porquê ${x.letra}`, x.porque])]) {
        const t = texto ?? ''
        if ((t.match(/```/g) ?? []).length % 2) erros.push(`${id}: ${campo} com bloco de código sem fechar`)
        if (t.split('\n').some((l) => l.includes('```') && !l.trim().startsWith('```'))) erros.push(`${id}: ${campo} com \`\`\` no meio da linha`)
      }
      if (q.alternativas.length < 4) erros.push(`${id}: só ${q.alternativas.length} alternativas`)
      const letrasAlt = q.alternativas.map((a) => a.letra)
      if (/^[A-E]$/.test(q.gabarito ?? '') && !letrasAlt.includes(q.gabarito)) erros.push(`${id}: gabarito fora das alternativas`)
      for (const a of q.alternativas) {
        if (!a.porque?.trim()) erros.push(`${id} ${a.letra}: sem porquê`)
        if (a.figura && !figuras[a.figura]) erros.push(`${id} ${a.letra}: figura ${a.figura} não descrita`)
      }
      for (const f of q.figuras ?? []) if (!figuras[f]) erros.push(`${id}: figura ${f} não descrita`)
      for (const s of q.assuntos ?? []) if (!existsSync(join(RAIZ, s.modulo))) erros.push(`${id}: módulo ${s.modulo} não existe`)
    }
  }
  return erros
}

// ---------------------------------------------------------------------------
// principal
// ---------------------------------------------------------------------------
const arquivos = readdirSync(PROVAS).filter((a) => a.endsWith('.json') && !a.endsWith('.figuras.json')).sort()
const provas = arquivos.map((a) => JSON.parse(readFileSync(join(PROVAS, a), 'utf8')))
const figuras = {}
for (const a of readdirSync(PROVAS).filter((a) => a.endsWith('.figuras.json')))
  Object.assign(figuras, JSON.parse(readFileSync(join(PROVAS, a), 'utf8')))

// escada de conceitos: a ordem da rota (fases.json) e, em cada módulo, a ordem dos assuntos;
// requer/porque/saia de cada degrau vêm de trilha/*.json
const FASES = JSON.parse(readFileSync(join(AQUI, 'fases.json'), 'utf8'))
const escadaBase = FASES.flatMap((f, i) =>
  Object.keys(ASSUNTOS).filter((n) => ASSUNTOS[n].modulo === `${f.modulo}.md`).map((num) => ({ num, mundo: f.mundo, etapa: i + 1 })),
)
const PASTA_TRILHA = join(AQUI, 'trilha')
const degraus = {}
if (existsSync(PASTA_TRILHA))
  for (const a of readdirSync(PASTA_TRILHA).filter((x) => x.endsWith('.json')).sort())
    for (const d of JSON.parse(readFileSync(join(PASTA_TRILHA, a), 'utf8'))) degraus[d.num] = d
const TRILHA = escadaBase.map((b) => ({ ...b, requer: [], porque: '', saia: [], ...degraus[b.num] }))

function conferirTrilha() {
  const e = []
  const posicao = Object.fromEntries(TRILHA.map((d, i) => [d.num, i]))
  for (const num of Object.keys(degraus)) if (!(num in posicao)) e.push(`trilha: ${num} não é assunto do curso`)
  TRILHA.forEach((d, i) => {
    if (!degraus[d.num]) return e.push(`trilha: ${d.num} sem degrau`)
    for (const r of d.requer ?? []) {
      if (!(r in posicao)) e.push(`trilha ${d.num}: requer ${r}, que não existe`)
      else if (posicao[r] >= i) e.push(`trilha ${d.num}: requer ${r}, que vem depois na escada`)
    }
    if (!d.porque?.trim()) e.push(`trilha ${d.num}: sem porquê`)
    if (!Array.isArray(d.saia) || d.saia.length < 2 || d.saia.length > 3) e.push(`trilha ${d.num}: saia com ${d.saia?.length ?? 0} itens (2 ou 3)`)
  })
  return e
}

// aulas: a explicação longa de cada assunto (aulas/NNNN.json), mostrada no painel
// "Antes de responder" de toda questão que cita o assunto
const PASTA_AULAS = join(AQUI, 'aulas')
const AULAS = {}
if (existsSync(PASTA_AULAS))
  for (const a of readdirSync(PASTA_AULAS).filter((x) => x.endsWith('.json')).sort()) {
    const aula = JSON.parse(readFileSync(join(PASTA_AULAS, a), 'utf8'))
    AULAS[aula.num] = aula
  }

const cercaOk = (t) => (t.match(/```/g) ?? []).length % 2 === 0 && !t.split('\n').some((l) => l.includes('```') && !l.trim().startsWith('```'))
function conferirAulas() {
  const e = []
  for (const [num, a] of Object.entries(AULAS)) {
    if (!ASSUNTOS[num]) e.push(`aula ${num}: não é assunto do curso`)
    for (const campo of ['oque', 'como', 'exemplo']) {
      if (!a[campo]?.trim()) e.push(`aula ${num}: sem "${campo}"`)
      else if (!cercaOk(a[campo])) e.push(`aula ${num}: "${campo}" com cerca de código quebrada`)
    }
    if (!Array.isArray(a.caracteristicas) || a.caracteristicas.length < 2) e.push(`aula ${num}: menos de 2 características`)
    for (const campo of ['vantagens', 'desvantagens']) if (a[campo] && !Array.isArray(a[campo])) e.push(`aula ${num}: "${campo}" não é lista`)
    // escada da skill lesson (DECISIONS.md #18): o problema antes do nome, termos e perguntas de aplicar
    if (!a.problema?.trim()) e.push(`aula ${num}: sem "problema" (cenário, o que quebra e por quê)`)
    if (!Array.isArray(a.termos) || a.termos.length < 2 || a.termos.some((t) => !t.termo || !t.def)) e.push(`aula ${num}: "termos" precisa de 2 ou mais { termo, def }`)
    if (!Array.isArray(a.confira) || a.confira.length < 3 || a.confira.length > 5 || a.confira.some((c) => !c.p || !c.r)) e.push(`aula ${num}: "confira" precisa de 3 a 5 { p, r }`)
    if (!Array.isArray(a.fontes) || !a.fontes.length) e.push(`aula ${num}: sem fontes (livro e capítulo)`)
    ;(a.passos ?? []).forEach((p, k) => {
      if (!p.texto?.trim()) e.push(`aula ${num}: passo ${k + 1} sem texto`)
      if (p.figura) {
        try { desenharFigura(`aula-${num}-${k + 1}`, p.figura) } catch (x) { e.push(`aula ${num}: passo ${k + 1}, figura não desenha (${x.message})`) }
      }
    })
  }
  return e
}

// contrapontos: nas questões de afirmações, uma provocação por afirmação, sem dizer V ou F
// questões repetidas ou quase repetidas entre provas: [{ questoes: ['2016-032-q07', ...], igual }]
const ARQ_PARECIDAS = join(AQUI, 'parecidas.json')
const PARECIDAS = existsSync(ARQ_PARECIDAS) ? JSON.parse(readFileSync(ARQ_PARECIDAS, 'utf8')) : []
function conferirParecidas() {
  const ids = new Set(provas.flatMap((p) => p.questoes.map((q) => `${p.slug}-q${String(q.numero).padStart(2, '0')}`)))
  return PARECIDAS.flatMap((g) => g.questoes.filter((id) => !ids.has(id)).map((id) => `parecidas: ${id} não existe`))
}

function conferirContrapontos() {
  const e = []
  for (const p of provas)
    for (const q of p.questoes) {
      if (!q.contrapontos) continue
      const id = `${p.slug} Q${String(q.numero).padStart(2, '0')}`
      for (const c of q.contrapontos) {
        if (!c.item?.trim() || !c.texto?.trim()) e.push(`${id}: contraponto sem item ou sem texto`)
        if (/\b(verdadeir|fals|corret|incorret|errad)[oa]s?\b/i.test(c.texto ?? '')) e.push(`${id} ${c.item}: o contraponto entrega a resposta ("${c.texto.match(/\b(verdadeir|fals|corret|incorret|errad)[oa]s?\b/i)[0]}")`)
      }
    }
  return e
}

const erros = [...conferir(provas, figuras), ...conferirTrilha(), ...conferirAulas(), ...conferirContrapontos(), ...conferirParecidas()]
for (const e of erros) console.error(`erro: ${e}`)
if (SO_CONFERIR) {
  const total = provas.reduce((t, p) => t + p.questoes.length, 0)
  console.log(`${provas.length} provas, ${total} questões, ${Object.keys(figuras).length} figuras, ${TRILHA.length} degraus na trilha, ${Object.keys(AULAS).length} aulas, ${erros.length} erros`)
  process.exit(erros.length ? 1 : 0)
}

mkdirSync(join(SAIDA, 'figuras'), { recursive: true })
for (const [nome, f] of Object.entries(figuras)) writeFileSync(join(SAIDA, 'figuras', `${nome}.svg`), desenharFigura(nome, f))
// figuras do passo a passo das aulas: quiz/figuras/aula-NNNN-k.svg
let figurasDeAula = 0
for (const [num, a] of Object.entries(AULAS))
  (a.passos ?? []).forEach((p, k) => {
    if (!p.figura) return
    const nome = `aula-${num}-${k + 1}`
    writeFileSync(join(SAIDA, 'figuras', `${nome}.svg`), desenharFigura(nome, p.figura))
    p.svg = nome
    figurasDeAula++
  })

// recorte original (PNG da prova) de cada questão, para comparar
const originais = (slug, numero) => {
  const pasta = join(RAIZ, 'provas-ppgi-ufam', slug, 'figuras')
  if (!existsSync(pasta)) return []
  const prefixo = `q${String(numero).padStart(2, '0')}-`
  return readdirSync(pasta)
    .filter((a) => a.startsWith(prefixo))
    .sort()
    .map((a) => `provas-ppgi-ufam/${slug}/figuras/${a}`)
}

const dados = provas.map((p) => ({
  edital: p.edital,
  slug: p.slug,
  ano: p.ano,
  selecao: p.selecao,
  oficial: p.oficial,
  questoes: p.questoes.map((q) => ({ ...q, originais: originais(p.slug, q.numero) })),
}))
writeFileSync(
  join(SAIDA, 'questoes.js'),
  `// Gerado por _gerador/quiz.mjs a partir de _gerador/provas/. Não edite à mão.\nwindow.ASSUNTOS = ${JSON.stringify(ASSUNTOS)}\nwindow.TRILHA = ${JSON.stringify(TRILHA)}\nwindow.AULAS = ${JSON.stringify(AULAS, (k, v) => (k === 'figura' ? undefined : v))}\nwindow.PARECIDAS = ${JSON.stringify(PARECIDAS)}\nwindow.PROVAS = ${JSON.stringify(dados, null, 1)}\n`,
)
// versão do questoes.js no index.html, para o navegador não misturar dados novos com cache velho
const versao = createHash('sha1').update(readFileSync(join(SAIDA, 'questoes.js'))).digest('hex').slice(0, 8)
const pagina = join(RAIZ, 'index.html')
writeFileSync(pagina, readFileSync(pagina, 'utf8').replace(/quiz\/questoes\.js\?v=[\w]+/, `quiz/questoes.js?v=${versao}`))
console.log(`quiz/questoes.js: ${dados.length} provas · quiz/figuras: ${Object.keys(figuras).length} svg${erros.length ? ` · ${erros.length} erros` : ''}`)
