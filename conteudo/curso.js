(() => {
  'use strict'

  const PREFIXO = '#conteudo'
  const PREFACIO = 'README'
  const ACERVO = 'arquivos'
  const RAIZ = new URL('.', location.href)
  const GRUPOS = new Map([
    ['.', 'Guias'],
    ['provas-ppgi-ufam', 'Cadernos do PPGI'],
    ['_fontes', 'Bibliografia e fichamentos'],
    ['docs', 'Documentação do projeto'],
    ['_gerador', 'Fontes dos módulos'],
  ])
  const AVISOS = {
    NOTE: 'Nota', TIP: 'Dica', IMPORTANT: 'Importante', WARNING: 'Atenção', CAUTION: 'Cuidado',
  }

  // O index.html carrega o flowbite.min.js e deixa em window.LPEDC o que as duas partes do site usam:
  // ligar() chama initFlowbite() depois de cada render, toast() avisa e botaoCopiar() monta o Clipboard.
  const site = window.LPEDC ?? {}
  const flowbite = (tipo, id) => (window.FlowbiteInstances?.instanceExists(tipo, id) ? window.FlowbiteInstances.getInstance(tipo, id) : null)
  const normal = (texto) => texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

  // Classes do Tailwind no padrão dos componentes do Flowbite (Sidebar, Accordion, Breadcrumb, Pagination, Buttons)
  const ITEM = 'block rounded-base px-2 py-1.5 leading-[1.4] transition-colors hover:bg-neutral-tertiary aria-[current]:bg-brand-soft aria-[current]:font-semibold aria-[current]:text-fg-brand'
  const PARTE = 'flex w-full cursor-pointer items-center justify-between gap-2 rounded-base px-2 py-1.5 text-left leading-[1.4] font-semibold transition-colors hover:bg-neutral-tertiary'
  const VIZINHO = 'flex flex-col gap-1 rounded-base border border-default bg-neutral-primary px-4 py-3 shadow-xs transition-colors hover:border-brand hover:bg-neutral-secondary-medium focus:ring-4 focus:ring-neutral-tertiary focus:outline-none'
  const BOTAO = 'inline-flex items-center justify-center gap-2 rounded-full border border-transparent bg-brand px-4 py-2 text-sm leading-5 font-medium text-white no-underline shadow-xs transition-colors hover:bg-brand-strong focus:ring-4 focus:ring-brand-medium focus:outline-none'
  const BOTAO_ALT = 'inline-flex items-center justify-center rounded-full border border-default-medium bg-neutral-primary px-4 py-2 text-sm leading-5 font-medium text-heading no-underline shadow-xs transition-colors hover:bg-neutral-secondary-medium focus:ring-4 focus:ring-neutral-tertiary focus:outline-none'
  const TONS = { TIP: 'aviso-dica', WARNING: 'aviso-atencao', CAUTION: 'aviso-cuidado' }
  const icone = (classe, tracado) => `<svg class="${classe}" aria-hidden="true" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${tracado}"/></svg>`
  // o Flowbite tira rotate-180 de [data-accordion-icon] quando o item abre: fechada aponta para baixo
  const SETA_ACORDEAO = icone('h-4 w-4 flex-none rotate-180 text-body transition-transform', 'm5 15 7-7 7 7').replace('<svg ', '<svg data-accordion-icon ')
  const SETA_CAMINHO = icone('h-3.5 w-3.5 flex-none text-body', 'm9 5 7 7-7 7')
  const SETA_DIR = icone('h-4 w-4 flex-none', 'M19 12H5m14 0-4 4m4-4-4-4')
  const ESTRELA = 'M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z'
  // Spinner e Skeleton do Flowbite: aparecem enquanto o Markdown do módulo não chega
  const SPINNER = '<svg class="h-5 w-5 flex-none animate-spin fill-brand text-neutral-quaternary" aria-hidden="true" viewBox="0 0 100 101" fill="none"><path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/><path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/></svg>'
  const RISCO = 'mb-3 h-3 rounded-full bg-neutral-quaternary'
  const ESQUELETO = `<div class="animate-pulse" aria-hidden="true"><div class="mb-7 h-9 w-2/3 rounded-full bg-neutral-quaternary"></div><div class="${RISCO} w-full"></div><div class="${RISCO} w-11/12"></div><div class="${RISCO} mb-7 w-4/5"></div><div class="mb-7 h-28 rounded-base bg-neutral-quaternary"></div><div class="${RISCO} w-full"></div><div class="${RISCO} w-10/12"></div><div class="${RISCO} w-3/5"></div></div>`

  class Livro {
    constructor() {
      this.quiz = document.getElementById('app')
      this.pagina = document.getElementById('curso')
      this.artigo = this.pagina.querySelector('article')
      this.caminho = this.pagina.querySelector('.livro-caminho')
      this.paginacao = this.pagina.querySelector('.livro-paginacao')
      this.sumario = this.pagina.querySelector('.livro-sumario')
      this.menu = this.sumario.querySelector('nav')
      this.linkCurso = document.querySelector('.link-curso')
      this.tituloOriginal = document.title
      this.codigos = 0
      this.telaLarga = matchMedia('(min-width: 850px)')
      this.busca = this.sumario.querySelector('#busca-guia')
      this.buscaVazia = this.sumario.querySelector('.livro-busca-vazia')
      this.dial = this.pagina.querySelector('.livro-dial')
      this.dialAcoes = this.dial.querySelector('#dial-guia')
      this.dialBotao = this.dial.querySelector('[data-dial-toggle]')
      this.dialProximo = this.dial.querySelector('.livro-dial-proximo')
      this.itens = []

      // Drawer: no celular o sumário entra pela lateral e fecha ao escolher um assunto
      this.telaLarga.addEventListener('change', () => { this.fecharSumario(); this.ajustarSumario() })
      this.menu.addEventListener('click', (evento) => { if (evento.target.closest('a')) this.fecharSumario() })
      document.addEventListener('lpedc:ligado', () => this.ajustarSumario())
      this.busca.addEventListener('input', () => this.filtrar())
      this.busca.form.addEventListener('submit', (evento) => evento.preventDefault())

      // Speed dial: o Flowbite abre no clique e fecha quando o foco sai; aqui o segundo clique também fecha
      let estavaAberto = false
      this.dialBotao.addEventListener('pointerdown', () => { estavaAberto = this.dialBotao.getAttribute('aria-expanded') === 'true' })
      this.dialBotao.addEventListener('click', () => {
        if (estavaAberto) setTimeout(() => this.fecharDial())
        estavaAberto = false
      })
      this.dialAcoes.addEventListener('click', (evento) => {
        if (evento.target.closest('.livro-dial-topo')) window.scrollTo({ top: 0, behavior: 'smooth' })
        if (evento.target.closest('a, button')) this.fecharDial()
      })
      window.addEventListener('hashchange', () => this.atualizar())
      this.atualizar()
    }

    fecharDial() {
      this.dialAcoes.classList.add('hidden')
      this.dialBotao.setAttribute('aria-expanded', 'false')
      flowbite('Dial', 'dial-guia')?.hide()
      this.dialBotao.blur()
    }

    fecharSumario() {
      const gaveta = flowbite('Drawer', 'sumario-guia')
      if (gaveta?.isVisible()) gaveta.hide()
    }

    // O Drawer marca o sumário com aria-hidden ao nascer. No desktop ele é uma Sidebar sempre à vista,
    // então a marca sai; no celular, fechado, fica inerte para o Tab não entrar em link fora da tela.
    ajustarSumario() {
      const gaveta = flowbite('Drawer', 'sumario-guia')
      if (!gaveta) return
      const larga = this.telaLarga.matches
      gaveta.updateOnShow(() => { this.sumario.inert = false })
      gaveta.updateOnHide(() => { this.sumario.inert = !this.telaLarga.matches })
      this.sumario.inert = !larga && !gaveta.isVisible()
      if (larga) this.sumario.removeAttribute('aria-hidden')
      else if (!gaveta.isVisible()) this.sumario.setAttribute('aria-hidden', 'true')
    }

    // Search input: mostra só os módulos e assuntos que têm o termo; vazio, o sumário volta ao normal
    filtrar() {
      const termo = normal(this.busca.value.trim())
      let achados = 0
      for (const item of this.itens) {
        const noTitulo = item.texto.includes(termo)
        let nasLinhas = 0
        for (const linha of item.linhas) {
          linha.no.hidden = Boolean(termo) && !linha.texto.includes(termo)
          if (termo && !linha.no.hidden) nasLinhas++
        }
        item.no.hidden = Boolean(termo) && !noTitulo && !nasLinhas
        if (item.capitulos) item.capitulos.hidden = termo ? !nasLinhas : item.capitulos !== this.moduloAtivo?.capitulos
        if (!item.no.hidden) achados++
      }
      for (const parte of this.partes) {
        const vazia = [...parte.lista.children].every((no) => no.hidden)
        parte.no.hidden = Boolean(termo) && vazia
        const fechada = termo ? vazia : parte.botao.getAttribute('aria-expanded') !== 'true'
        parte.lista.classList.toggle('hidden', fechada)
        parte.botao.querySelector('[data-accordion-icon]').classList.toggle('rotate-180', fechada)
      }
      this.buscaVazia.hidden = !termo || Boolean(achados)
    }

    // Accordion: o estado fica no DOM (aria-expanded e hidden) e o Flowbite o lê no próximo initFlowbite()
    abrirParte(parte) {
      parte.botao.setAttribute('aria-expanded', 'true')
      parte.lista.classList.remove('hidden')
      parte.botao.querySelector('[data-accordion-icon]').classList.remove('rotate-180')
    }

    carregando(texto) {
      this.artigo.innerHTML = `<div class="curso-carregando" role="status"><p class="mb-7 flex items-center gap-2.5 text-sm text-body">${SPINNER}<span>${texto}</span></p>${ESQUELETO}</div>`
      this.paginacao.hidden = true
    }

    elemento(tag, texto, classe) {
      const elemento = document.createElement(tag)
      if (texto) elemento.textContent = texto
      if (classe) elemento.className = classe
      return elemento
    }

    codificar(caminho) {
      return caminho.split('/').map(encodeURIComponent).join('/')
    }

    rota(caminho, ancora = '') {
      let rota = PREFIXO
      if (caminho !== PREFACIO) rota += `/${this.codificar(caminho)}`
      if (ancora) rota += `#${encodeURIComponent(ancora)}`
      return rota
    }

    link(caminho, titulo, ancora = '', classe = '') {
      const link = this.elemento('a', titulo, classe)
      link.href = this.rota(caminho, ancora)
      return link
    }

    mensagem(titulo, texto) {
      this.artigo.replaceChildren(this.elemento('h1', titulo), this.elemento('p', texto))
      this.paginacao.hidden = true
    }

    async obter(url, signal) {
      const resposta = await fetch(new URL(url, RAIZ), { signal })
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`)
      return resposta
    }

    async atualizar() {
      const hash = location.hash
      const lendo = hash === PREFIXO || hash.startsWith(`${PREFIXO}/`) || hash.startsWith(`${PREFIXO}#`)
      this.quiz.hidden = lendo
      this.pagina.hidden = !lendo
      this.linkCurso.hidden = !lendo && Boolean(hash)
      if (lendo) this.linkCurso.setAttribute('aria-current', 'location')
      else this.linkCurso.removeAttribute('aria-current')
      this.pedido?.abort()
      this.fecharDial()
      if (!lendo) {
        document.title = this.tituloOriginal
        return
      }

      const pedido = new AbortController()
      this.pedido = pedido
      try {
        const [rota, fragmento = ''] = hash.slice(PREFIXO.length).split('#')
        const ancora = decodeURIComponent(fragmento)
        let caminho = PREFACIO
        if (rota && rota !== '/') caminho = decodeURIComponent(rota.slice(1)).replace(/\.(html|md)$/i, '')
        if (location.protocol === 'file:') {
          this.mensagem('Guia LPEDC', 'Abra o site para ler o guia.')
          const site = this.elemento('a', 'Abrir no GitHub Pages')
          site.href = `https://jhollyfer.github.io/LPEDC/${hash}`
          this.artigo.append(site)
          return
        }
        if (!this.arquivos) {
          this.carregando('Carregando o sumário…')
          const resposta = await this.obter('conteudo/arquivos.json', pedido.signal)
          const indice = await resposta.json()
          if (pedido.signal.aborted) return
          this.prepararSumario(indice)
        }
        if (caminho === ACERVO) {
          this.mostrarAcervo()
          this.mostrarNavegacao(caminho)
          this.posicionar()
          return
        }
        if (!Object.hasOwn(this.arquivos, caminho)) {
          this.mostrarNavegacao(caminho)
          this.mensagem('Página não encontrada', 'Escolha um assunto no sumário ou um texto no acervo.')
          return
        }

        if (this.documento?.caminho !== caminho) {
          this.carregando('Carregando o assunto…')
          const paginas = await this.carregar(caminho, pedido.signal)
          if (pedido.signal.aborted) return
          this.documento = { caminho, paginas }
        }
        const paginas = this.documento.paginas
        let secao = ''
        if (ancora) {
          for (const [nome, pagina] of paginas) {
            if (!pagina.getElementById(`curso-secao-${ancora}`)) continue
            secao = nome
            break
          }
        }
        this.mostrarPagina(caminho, secao, paginas.get(secao))
        this.mostrarNavegacao(caminho, secao)
        this.posicionar(ancora, secao)
      } catch {
        if (pedido.signal.aborted) return
        this.mensagem('Não foi possível abrir a página', 'Tente recarregar a página ou escolha outro assunto.')
      } finally {
        if (!pedido.signal.aborted) site.ligar?.()
      }
    }

    prepararSumario({ arquivos, partes }) {
      this.arquivos = arquivos
      this.modulos = new Map()
      this.linksDoMenu = new Map()
      this.ordem = [{ caminho: PREFACIO, titulo: 'Início', ancora: '' }]
      const prefacio = this.link(PREFACIO, 'Início', '', `${ITEM} font-semibold`)
      this.linksDoMenu.set(prefacio.hash, prefacio)
      this.itens = [{ no: prefacio, texto: normal('Início'), linhas: [] }]
      this.partes = []
      // Accordion do Flowbite: cada parte do guia é um item; várias podem ficar abertas
      const acordeao = this.elemento('div', '', 'livro-partes grid gap-1')
      acordeao.id = 'partes-do-guia'
      acordeao.dataset.accordion = 'open'
      acordeao.dataset.activeClasses = 'aberta'
      acordeao.dataset.inactiveClasses = 'fechada'
      this.menu.replaceChildren(prefacio, acordeao)

      for (const [indice, [nome, modulos]] of partes.entries()) {
        const no = this.elemento('div', '', 'livro-parte')
        const cabeca = this.elemento('h3')
        const botao = this.elemento('button', `Parte ${indice + 1} · ${nome}`, PARTE)
        const lista = this.elemento('ul', '', 'hidden ps-3')
        lista.id = `parte-do-guia-${indice + 1}`
        botao.type = 'button'
        botao.dataset.accordionTarget = `#${lista.id}`
        botao.setAttribute('aria-expanded', 'false')
        botao.setAttribute('aria-controls', lista.id)
        botao.insertAdjacentHTML('beforeend', SETA_ACORDEAO)
        cabeca.append(botao)
        no.append(cabeca)
        const parte = { no, botao, lista }
        this.partes.push(parte)
        for (const [caminho, secoes] of modulos) {
          const titulo = arquivos[caminho].replace(/^Módulo /, '')
          const modulo = this.link(caminho, titulo, '', ITEM)
          const item = this.elemento('li')
          const capitulos = this.elemento('ul', '', 'livro-capitulos ms-2 border-s border-default ps-1.5 text-[13px]')
          capitulos.hidden = true
          this.modulos.set(caminho, { nome, parte, capitulos, titulo })
          this.ordem.push({ caminho, titulo, ancora: '' })
          this.linksDoMenu.set(modulo.hash, modulo)
          const linhas = []
          this.itens.push({ no: item, texto: normal(titulo), linhas, capitulos })
          for (const [ancora, capitulo] of secoes) {
            const link = this.link(caminho, capitulo, ancora, `${ITEM} text-body hover:text-heading`)
            const linha = this.elemento('li')
            linha.append(link)
            capitulos.append(linha)
            linhas.push({ no: linha, texto: normal(capitulo) })
            this.ordem.push({ caminho, titulo: capitulo, ancora })
            this.linksDoMenu.set(link.hash, link)
          }
          item.append(modulo, capitulos)
          lista.append(item)
        }
        no.append(lista)
        acordeao.append(no)
      }
      const apendices = this.elemento('ul', '', 'livro-apendices mt-2 border-t border-default pt-2')
      for (const [caminho, titulo] of [['PPGI', 'Guia do PPGI'], ['TRILHA', 'Trilha de estudo'], ['PROVAS', 'Provas comentadas'], ['SIMULADOS', 'Simulados'], [ACERVO, 'Acervo completo']]) {
        const link = this.link(caminho, titulo, '', ITEM)
        const item = this.elemento('li')
        item.append(link)
        apendices.append(item)
        this.linksDoMenu.set(link.hash, link)
        this.itens.push({ no: item, texto: normal(titulo), linhas: [] })
      }
      this.menu.append(apendices)
      this.posicoes = new Map(this.ordem.map(({ caminho, ancora }, indice) => [this.rota(caminho, ancora), indice]))
    }

    mostrarNavegacao(caminho, secao = '') {
      this.linkAtivo?.removeAttribute('aria-current')
      this.linkAtivo = this.linksDoMenu.get(this.rota(caminho, secao))
      this.linkAtivo?.setAttribute('aria-current', 'page')
      if (this.moduloAtivo) this.moduloAtivo.capitulos.hidden = true
      this.moduloAtivo = this.modulos.get(caminho)
      if (this.moduloAtivo) {
        this.abrirParte(this.moduloAtivo.parte)
        this.moduloAtivo.capitulos.hidden = false
      }
      if (this.busca.value) {
        this.busca.value = ''
        this.filtrar()
      }

      // Breadcrumb do Flowbite: lista em linha, com a seta entre os itens
      const trilha = this.elemento('ol', '', 'flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-medium text-body')
      const passo = (no) => {
        const item = this.elemento('li', '', 'inline-flex items-center gap-1.5')
        if (trilha.childElementCount) item.insertAdjacentHTML('beforeend', SETA_CAMINHO)
        item.append(no)
        trilha.append(item)
      }
      const elo = 'hover:text-fg-brand'
      passo(this.link(PREFACIO, 'Guia', '', elo))
      if (this.moduloAtivo) passo(this.elemento('span', this.moduloAtivo.nome))
      if (secao) passo(this.link(caminho, this.moduloAtivo.titulo, '', elo))
      else if (caminho === ACERVO) passo(this.elemento('span', 'Acervo'))
      else if (caminho !== PREFACIO && !this.moduloAtivo) passo(this.elemento('span', this.arquivos[caminho]))
      trilha.lastElementChild.setAttribute('aria-current', 'page')
      this.caminho.replaceChildren(trilha)

      const indice = this.posicoes.get(this.rota(caminho, secao))
      const proximo = indice === undefined ? null : this.ordem[indice + 1]
      this.dialProximo.hidden = !proximo
      if (proximo) this.dialProximo.href = this.rota(proximo.caminho, proximo.ancora)
      this.paginacao.replaceChildren()
      this.paginacao.hidden = indice === undefined
      if (indice === undefined) return
      for (const [vizinho, rotulo, classe] of [[this.ordem[indice - 1], 'Anterior', 'anterior'], [this.ordem[indice + 1], 'Seguinte', 'seguinte']]) {
        if (!vizinho) continue
        const link = this.link(vizinho.caminho, '', vizinho.ancora)
        // Pagination do Flowbite (anterior e seguinte), com o título do assunto embaixo do rótulo
        link.className = `${classe} ${VIZINHO} ${classe === 'seguinte' ? 'col-start-2 text-right' : ''}`
        link.append(this.elemento('span', rotulo, 'text-sm text-body'), this.elemento('strong', vizinho.titulo, 'font-medium'))
        this.paginacao.append(link)
      }
    }

    mostrarAcervo() {
      const titulo = this.elemento('h1', 'Acervo do guia')
      const grupos = new Map()
      for (const [caminho, nome] of Object.entries(this.arquivos)) {
        let pasta = '.'
        if (caminho.includes('/')) pasta = caminho.split('/')[0]
        if (!grupos.has(pasta)) grupos.set(pasta, this.elemento('ul'))
        const item = this.elemento('li')
        item.append(this.link(caminho, nome), this.elemento('small', caminho))
        grupos.get(pasta).append(item)
      }
      this.artigo.replaceChildren(titulo)
      for (const pasta of new Set([...GRUPOS.keys(), ...grupos.keys()])) {
        if (!grupos.has(pasta)) continue
        const grupo = this.elemento('details', '', 'curso-grupo')
        grupo.open = pasta === '.'
        grupo.append(this.elemento('summary', GRUPOS.get(pasta) ?? pasta), grupos.get(pasta))
        this.artigo.append(grupo)
      }
      document.title = 'Acervo · LPEDC'
    }

    async carregar(caminho, signal) {
      const url = `${this.codificar(caminho)}.md`
      const [resposta, { marked }, { default: purify }, { default: Slugger }] = await Promise.all([
        this.obter(url, signal),
        import('./vendor/marked/lib/marked.esm.js'),
        import('./vendor/dompurify/dist/purify.es.js'),
        import('./vendor/github-slugger/index.js'),
      ])
      const markdown = await resposta.text()
      if (signal.aborted) return
      const conteudo = purify.sanitize(marked.parse(markdown), {
        USE_PROFILES: { html: true },
        FORBID_ATTR: ['id', 'name', 'style'],
        RETURN_DOM_FRAGMENT: true,
      })
      const slugger = new Slugger()
      for (const titulo of conteudo.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
        titulo.id = `curso-secao-${slugger.slug(titulo.textContent)}`
        titulo.tabIndex = -1
      }
      this.prepararConteudo(conteudo, caminho, url)
      const paginas = new Map([['', document.createDocumentFragment()]])
      let pagina = ''
      for (const no of [...conteudo.childNodes]) {
        if (this.modulos.has(caminho) && no.nodeName === 'H2' && (pagina || /^\d{4} · /.test(no.textContent))) {
          pagina = no.id.slice('curso-secao-'.length)
          paginas.set(pagina, document.createDocumentFragment())
        }
        paginas.get(pagina).append(no)
      }
      return paginas
    }

    prepararConteudo(conteudo, caminho, url) {
      const base = new URL(url, RAIZ)
      for (const link of conteudo.querySelectorAll('a[href]')) {
        const destino = new URL(link.getAttribute('href'), base)
        const interno = destino.origin === RAIZ.origin && destino.pathname.startsWith(RAIZ.pathname)
        if (interno) {
          let arquivo = decodeURIComponent(destino.pathname.slice(RAIZ.pathname.length))
          if (arquivo.endsWith('/')) arquivo += 'README'
          arquivo = arquivo.replace(/\.(html|md)$/i, '')
          if (Object.hasOwn(this.arquivos, arquivo)) {
            link.href = this.rota(arquivo, decodeURIComponent(destino.hash.slice(1)))
            continue
          }
        }
        link.href = destino
      }
      for (const imagem of conteudo.querySelectorAll('img[src]')) {
        const origem = imagem.getAttribute('src')
        let pasta = base
        if (caminho.startsWith('_gerador/modulos/') && origem.startsWith('_fontes/')) pasta = RAIZ
        imagem.src = new URL(origem, pasta)
        imagem.loading = 'lazy'
      }
      for (const tabela of conteudo.querySelectorAll('table')) {
        const caixa = this.elemento('div', '', 'curso-tabela')
        caixa.tabIndex = 0
        tabela.replaceWith(caixa)
        caixa.append(tabela)
      }
      // Clipboard do Flowbite: um botão de copiar em cada bloco de código
      for (const pre of conteudo.querySelectorAll('pre')) {
        const codigo = pre.querySelector('code') ?? pre
        codigo.id = `codigo-do-guia-${++this.codigos}`
        const caixa = this.elemento('div', '', 'curso-codigo relative')
        pre.replaceWith(caixa)
        caixa.append(pre)
        if (site.botaoCopiar) caixa.insertAdjacentHTML('beforeend', site.botaoCopiar(codigo.id))
      }
      // Rating do Flowbite no lugar das estrelas de dificuldade que vêm do Markdown como texto (★☆☆)
      const andar = document.createTreeWalker(conteudo, NodeFilter.SHOW_TEXT)
      const comEstrelas = []
      while (andar.nextNode()) {
        const no = andar.currentNode
        if (/[★☆]{2,}/.test(no.nodeValue) && !no.parentElement?.closest('pre, code')) comEstrelas.push(no)
      }
      for (const no of comEstrelas) {
        const pedacos = no.nodeValue.split(/([★☆]{2,})/).map((pedaco, indice) => (indice % 2 ? this.estrelas(pedaco) : pedaco))
        no.replaceWith(...pedacos)
      }
      for (const bloco of conteudo.querySelectorAll('blockquote')) {
        const texto = bloco.firstElementChild?.firstChild
        const aviso = texto?.textContent.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/)
        if (!aviso || texto.nodeType !== Node.TEXT_NODE) continue
        texto.textContent = texto.textContent.slice(aviso[0].length)
        bloco.classList.add('curso-aviso')
        if (TONS[aviso[1]]) bloco.classList.add(TONS[aviso[1]])
        bloco.prepend(this.elemento('strong', AVISOS[aviso[1]]))
      }
    }

    estrelas(texto) {
      const marcas = [...texto]
      const cheias = marcas.filter((marca) => marca === '★').length
      const nota = this.elemento('span', '', 'curso-estrelas inline-flex items-center gap-px align-[-0.14em]')
      nota.setAttribute('role', 'img')
      nota.setAttribute('aria-label', `Dificuldade ${cheias} de ${marcas.length}`)
      nota.innerHTML = marcas.map((marca) => `<svg class="h-[1.05em] w-[1.05em] ${marca === '★' ? 'text-fg-yellow' : 'text-neutral-quaternary-medium'}" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24"><path d="${ESTRELA}"/></svg>`).join('')
      return nota
    }

    mostrarPagina(caminho, secao, pagina) {
      const conteudo = pagina.cloneNode(true)
      let titulo = conteudo.querySelector('h1')
      if (!titulo) {
        titulo = this.elemento('h1')
        const cabecalho = conteudo.firstElementChild
        if (cabecalho && /^H[2-6]$/.test(cabecalho.tagName)) {
          titulo.id = cabecalho.id
          titulo.append(...cabecalho.childNodes)
          cabecalho.replaceWith(titulo)
        } else {
          titulo.textContent = this.arquivos[caminho]
          conteudo.prepend(titulo)
        }
      }
      if (caminho === PREFACIO) {
        // Jumbotron do Flowbite: título grande, uma linha de apoio e as duas ações
        const capa = this.elemento('header', '', 'livro-capa mb-8 border-b border-default pt-[clamp(12px,4vw,48px)] pb-8')
        const subtitulo = titulo.nextElementSibling
        titulo.before(capa)
        const acoes = this.elemento('div', '', 'livro-acoes mt-6 flex flex-wrap items-center gap-2.5')
        const comecar = this.link(this.ordem[1].caminho, 'Começar', '', BOTAO)
        comecar.insertAdjacentHTML('beforeend', SETA_DIR)
        acoes.append(comecar, this.link(PREFACIO, 'Ver sumário', 'sumário', BOTAO_ALT))
        titulo.classList.add('max-w-[22ch]', 'text-[clamp(2.25rem,5.5vw,3.5rem)]', 'tracking-[-0.03em]')
        capa.append(titulo)
        if (subtitulo?.tagName === 'P') {
          subtitulo.classList.add('max-w-[57ch]', 'text-[1.0625em]', 'text-body')
          capa.append(subtitulo)
        }
        capa.append(acoes)
      }

      this.artigo.replaceChildren(conteudo)
      document.title = secao ? `${titulo.textContent} · LPEDC` : this.arquivos[caminho]
    }

    posicionar(ancora = '', secao = '') {
      const alvo = document.getElementById(`curso-secao-${ancora}`)
      const titulo = this.artigo.querySelector('h1')
      const foco = alvo ?? titulo
      foco.tabIndex = -1
      foco.focus({ preventScroll: true })
      if (alvo && ancora !== secao) alvo.scrollIntoView()
      else window.scrollTo(0, 0)
    }
  }

  new Livro()
})()
