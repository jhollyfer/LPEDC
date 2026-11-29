// Abre todas as questões do quiz no celular (iPhone 13, 390px) e no desktop (1440px) e acusa:
// página mais larga que a tela, markdown cru (** ou ```) fora de código e erro de script.
//   node quiz-navegador.mjs        (usa o Chromium do Playwright, como o ver.mjs)
// O index.html pede o Tailwind e o flowbite.min.js ao jsdelivr. Sem rede, aponte LPEDC_CDN_LOCAL para
// um node_modules que tenha @tailwindcss/browser e flowbite e o teste serve os dois arquivos de lá:
//   LPEDC_CDN_LOCAL=/caminho/node_modules node quiz-navegador.mjs
// Sem a variável o pedido ao CDN é abortado: a página abre sem estilo, o teste avisa e confere só
// markdown cru, erro de script e a contagem dos degraus (largura sem CSS não quer dizer nada); sem o
// Flowbite os componentes não ligam, e o teste confirma que a página não quebra por isso.
import { createRequire } from 'node:module'
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium, devices } = require(`${execSync('npm root -g').toString().trim()}/playwright`)
const cdnLocal = process.env.LPEDC_CDN_LOCAL
const doCdn = (url) => {
  if (!cdnLocal) return null
  let arquivo = null
  if (url.includes('@tailwindcss/browser')) arquivo = join(cdnLocal, '@tailwindcss/browser/dist/index.global.js')
  const flowbite = url.match(/flowbite@[^/]+\/(dist\/[\w./-]+)$/)
  if (flowbite && !flowbite[1].includes('..')) arquivo = join(cdnLocal, 'flowbite', flowbite[1])
  return arquivo && existsSync(arquivo) ? arquivo : null
}
const pagina = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html')).href

const browser = await chromium.launch()
let falhas = 0
for (const [nome, opcoes] of [['390px', devices['iPhone 13']], ['1440px', { viewport: { width: 1440, height: 900 } }]]) {
  const ctx = await browser.newContext(opcoes)
  const page = await ctx.newPage()
  const erros = []
  page.on('pageerror', (e) => erros.push(e.message))
  await page.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort())
  await page.route(/cdn\.jsdelivr\.net/, (r) => {
    const arquivo = doCdn(r.request().url())
    return arquivo ? r.fulfill({ path: arquivo, contentType: 'application/javascript' }) : r.abort()
  })
  await page.goto(pagina)
  // com o Tailwind carregado a coluna central ganha largura máxima
  const comEstilo = await page.evaluate(() => getComputedStyle(document.querySelector('.coluna')).maxWidth !== 'none')
  if (!comEstilo) console.log(`${nome}: Tailwind não carregou (defina LPEDC_CDN_LOCAL); a largura não foi conferida`)
  const ids = await page.evaluate(() => window.PROVAS.flatMap((p) => p.questoes.map((q) => `${p.slug}-q${String(q.numero).padStart(2, '0')}`)))
  const ruins = []
  for (const id of ids) {
    await page.evaluate((h) => { location.hash = h }, `q/${id}`)
    await page.waitForSelector('.alternativas')
    const r = await page.evaluate(() => {
      const texto = [...document.querySelectorAll('.antes, .enunciado, .alternativas')].map((e) => {
        const c = e.cloneNode(true)
        c.querySelectorAll('code, pre').forEach((x) => x.remove())
        return c.innerText
      }).join('\n')
      return { largo: document.documentElement.scrollWidth > innerWidth + 1, cru: /\*\*|```/.test(texto) }
    })
    if (!comEstilo) r.largo = false
    if (r.largo || r.cru) ruins.push(`${id}${r.largo ? ' mais larga que a tela' : ''}${r.cru ? ' markdown cru' : ''}`)
  }
  // a trilha: a escada inteira aberta, sem página mais larga que a tela
  await page.evaluate(() => localStorage.setItem('lpedc-so-prova', 'false'))
  await page.evaluate(() => { location.hash = 'trilha' })
  await page.reload()
  await page.waitForSelector('.degraus')
  // cada degrau é um item de Accordion do Flowbite: o corpo abre quando sai a classe hidden
  await page.evaluate(() => document.querySelectorAll('.degrau .corpo-d').forEach((c) => c.classList.remove('hidden')))
  const trilha = await page.evaluate(() => ({ largo: document.documentElement.scrollWidth > innerWidth + 1, degraus: document.querySelectorAll('.degrau').length }))
  if (trilha.largo && comEstilo) ruins.push('trilha mais larga que a tela')
  if (trilha.degraus !== await page.evaluate(() => window.TRILHA.length)) ruins.push(`trilha com ${trilha.degraus} degraus`)
  console.log(`${nome}: ${ids.length} questões + trilha, ${ruins.length} com problema, ${erros.length} erros de script`)
  for (const x of [...ruins, ...erros]) console.log(`  ${x}`)
  falhas += ruins.length + erros.length
  await ctx.close()
}
await browser.close()
process.exit(falhas ? 1 : 0)
