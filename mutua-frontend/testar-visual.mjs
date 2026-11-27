import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// Rode em ambiente descartável com API em 18132, frontend em 15192 e Chrome/Playwright disponíveis.
const { chromium } = createRequire(import.meta.url)(process.env.MUTUA_PLAYWRIGHT || 'playwright')
const raiz = 'http://127.0.0.1:15192'
const capturas = process.env.MUTUA_CAPTURAS
const fixture = process.env.MUTUA_VISUAL_FIXTURE
const id = (usuario) => '?idSolicitante=' + usuario.id

async function api(method, caminho, status, dados) {
    const resposta = await fetch('http://127.0.0.1:18132' + caminho, {
        method, signal: AbortSignal.timeout(12000),
        ...(dados ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) } : {})
    })
    const texto = await resposta.text()
    assert.equal(resposta.status, status, caminho + ' ' + texto)
    return texto ? JSON.parse(texto) : null
}

async function preparar() {
    const serie = randomUUID().slice(0, 8)
    const pessoa = (nome, tituloProfissional, habilidades) => api('POST', '/usuarios', 201, {
        nome, tituloProfissional, habilidades, email: serie + '.' + nome.split(' ')[0] + '@example.test',
        areaInteresse: 'Tecnologia e comunidade', cidade: 'Recife', estado: 'PE',
        bio: 'Colaboro em projetos que aproximam tecnologia e necessidades reais da comunidade.'
    })
    const [criador, autora, colega] = await Promise.all([
        pessoa('Rafael Monteiro', 'Designer de serviços', 'Pesquisa participativa e facilitação'),
        pessoa('Lia Nascimento', 'Designer de produto', 'Mapeamento, prototipagem e pesquisa'),
        pessoa('Paula Ribeiro', 'Desenvolvedora front-end', 'React e acessibilidade')
    ])
    const criarProjeto = (autor, titulo, objetivo, descricao) => api('POST', '/projetos', 201, {
        idUsuario: autor.id, titulo, objetivo, descricao, contexto: 'COMUNITARIO', status: 'EM_ANDAMENTO',
        dataInicio: '2026-10-20'
    })
    const projeto = await criarProjeto(criador, 'Atlas de Bairros', 'Tornar serviços do bairro mais fáceis de encontrar.',
        'Um mapa colaborativo que reúne espaços culturais, serviços públicos e iniciativas de vizinhança.')
    const laboratorio = await criarProjeto(colega, 'Laboratório Aberto', 'Testar materiais digitais acessíveis.',
        'Uma equipe reúne ferramentas e guias para facilitar oficinas comunitárias.')
    const horta = await criarProjeto(autora, 'Rede de Hortas', 'Conectar responsáveis por hortas comunitárias.',
        'Um diretório para compartilhar recursos, calendários e aprendizados entre hortas urbanas.')
    const publicar = (projeto, dono, funcao, tecnologias, modalidade, remunerada) =>
        api('POST', '/oportunidades/projetos/' + projeto.id + id(dono), 201, {
            funcao, descricao: 'Colabore na próxima entrega com a equipe.', tecnologias, area: 'Impacto social',
            quantidade: 3, modalidade, condicoes: 'Encontro semanal e organização assíncrona.', remunerada
        })
    const vaga = await publicar(projeto, criador, 'Pesquisa e mapeamento', 'Figma, Cartografia e Pesquisa', 'REMOTA', false)
    const outraVaga = await publicar(laboratorio, colega, 'Desenvolvimento front-end', 'React e acessibilidade', 'HIBRIDA', true)
    await publicar(horta, autora, 'Organização de conteúdo', 'Curadoria e documentação', 'PRESENCIAL', false)
    const candidatura = (vaga) => '/oportunidades/' + vaga.id + '/candidaturas'
    const aceita = await api('POST', candidatura(vaga) + id(autora), 201, { motivacao: 'Quero ajudar a entender o território.' })
    await api('PATCH', candidatura(vaga) + '/' + aceita.id + '/decisao' + id(criador), 204, { aceitar: true })
    const convite = await api('POST', '/participacoes' + id(colega), 201,
        { idProjeto: laboratorio.id, idUsuario: autora.id, papel: 'Colaboradora' })
    await api('PATCH', '/participacoes/' + convite.id + '/resposta' + id(autora), 200, { aceitar: true })
    await api('POST', candidatura(outraVaga) + id(criador), 201, { motivacao: 'Posso apoiar as oficinas.' })

    const membros = await api('GET', '/participacoes', 200)
    const participacao = membros.find((p) => p.idProjeto === projeto.id && p.idUsuario === autora.id)
    for (const [estado, titulo, descricao] of [
        ['A_FAZER', 'Revisar categorias do mapa', 'Conferir os nomes e agrupar serviços relacionados.'],
        ['EM_ANDAMENTO', 'Entrevistar equipes locais', 'Organizar o retorno das lideranças e registrar observações.'],
        ['CONCLUIDA', 'Publicar o primeiro mapa', 'Consolidar os pontos levantados e registrar a versão inicial.']
    ]) {
        await api('POST', '/projetos/' + projeto.id + '/tarefas' + id(criador), 201,
            { estado, titulo, descricao, idResponsavel: participacao.id, prazo: '2026-12-10' })
    }
    const contribuir = (titulo) => api('POST', '/contribuicoes?idUsuario=' + autora.id, 201,
        { titulo, idParticipacao: participacao.id, descricao: 'Mapeamento e documentação com retorno da equipe.',
            tecnologias: 'Figma e Cartografia' })
    const entrega = await contribuir('Mapa de serviços e espaços culturais')
    await contribuir('Sugestões em rascunho')
    await api('POST', '/evidencias?idUsuario=' + autora.id, 201, {
        idContribuicao: entrega.id, tipo: 'DOCUMENTO', titulo: 'Levantamento de campo', url: 'https://example.test/mapa'
    })
    const submetida = await api('POST', '/contribuicoes/' + entrega.id + '/submeter', 200, { idUsuario: autora.id })
    await api('POST', '/validacoes', 201, { idContribuicao: entrega.id, idUsuario: criador.id, revisaoEsperada: submetida.revisao })
    return { autora, projeto, vaga, participacao }
}

let dados
if (fixture) {
    try { dados = JSON.parse(await readFile(fixture, 'utf8')) }
    catch (erro) { if (erro.code !== 'ENOENT') throw erro }
}
if (!dados) {
    dados = await preparar()
    if (fixture) await writeFile(fixture, JSON.stringify(dados))
}
const { autora, projeto, vaga, participacao } = dados
if (capturas) await mkdir(capturas, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
    const page = await browser.newPage()
    page.setDefaultTimeout(12000)
    const erros = []
    page.on('pageerror', (erro) => erros.push(erro.message))
    const selecionar = page.locator('#usuario-demo')
    const titulo = (nome) => page.getByRole('heading', { name: nome, exact: true })
    const abrir = (rota) => page.goto(raiz + rota)
    await abrir('/')
    await selecionar.selectOption(String(autora.id))
    const cenas = [
        ['/', 'Olá, Lia Nascimento', 'inicio'],
        ['/explorar', 'Explorar oportunidades', 'explorar', '.lista-pessoas > li'],
        ['/explorar/' + vaga.id, 'Atlas de Bairros · Pesquisa e mapeamento', null, '.layout-oportunidade'],
        ['/pessoas', 'Pessoas', null, '.lista-pessoas > li'],
        ['/pessoas/' + autora.id, autora.nome, 'perfil', '.perfil-profissional .destaque'],
        ['/projetos', 'Meus projetos', null, '.lista-projetos > article'],
        ['/projetos/' + projeto.id + '#minha-jornada', 'Minha Jornada', 'jornada', '.linha-jornada li'],
        ['/projetos/' + projeto.id + '#tarefas', 'Tarefas do projeto', 'tarefas', '.quadro-tarefas article'],
        ['/candidaturas', 'Minhas candidaturas', null, '.lista-pessoas .etiqueta'],
        ['/experiencias', 'Meu portfólio', 'portfolio', '.portfolio-grupo.sem-entregas'],
        ['/experiencias/' + participacao.id, 'Mapa de serviços e espaços culturais', 'experience-card', '.entrega-card'],
        ['/perfil', 'Meu perfil'],
        ['/participacoes', 'Minhas participações', null, '.lista-participacoes article'],
        ['/contribuicoes', 'Minhas contribuições', null, '.cartao-projeto']
    ]
    for (const width of [1440, 820, 390, 320]) {
        await page.setViewportSize({ width, height: 940 })
        for (const [rota, cabecalho, nome, conteudo] of cenas) {
            await abrir(rota)
            await titulo(cabecalho).waitFor()
            if (conteudo) await page.locator(conteudo).first().waitFor()
            if (rota === '/explorar') await page.getByLabel('Área').selectOption('Impacto social')
            const largura = await page.evaluate(() => document.documentElement.scrollWidth)
            assert.ok(largura <= width, rota + ' transborda em ' + width + ' px: ' + largura)
            if (capturas && nome && (width === 1440 || (width === 390 && ['inicio', 'experience-card'].includes(nome)))) {
                if (nome === 'tarefas' || nome === 'jornada') {
                    const alvo = nome === 'tarefas' ? '#tarefas' : '#minha-jornada'
                    await page.locator(alvo).evaluate((el) => el.scrollIntoView({ block: 'start' }))
                }
                await page.screenshot({ path: join(capturas, nome + '-' + width + '.png'),
                    fullPage: width === 390, animations: 'disabled' })
            }
        }
        console.log('PASSOU', cenas.length, 'telas e seções sem transbordamento em', width, 'px')
    }
    await abrir('/explorar')
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Pular para o conteúdo')
    await page.keyboard.press('Enter')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'conteudo')
    const busca = page.getByRole('searchbox')
    await busca.focus()
    await page.keyboard.type('cartografia')
    assert.equal(await busca.inputValue(), 'cartografia')
    assert.notEqual(await busca.evaluate((el) => getComputedStyle(el).outlineStyle), 'none')
    await page.keyboard.press('Tab')
    assert.equal(await page.getByLabel('Área').evaluate((el) => el === document.activeElement), true)
    assert.equal(await page.getByRole('link', { name: 'Explorar', exact: true }).getAttribute('aria-current'), 'page')
    await abrir('/projetos/' + projeto.id)
    await page.locator('#minha-jornada .linha-jornada [data-marco="concluido"]').first().waitFor()
    await page.getByText('Tarefa em aberto', { exact: true }).waitFor()
    await abrir('/experiencias')
    await titulo('Experiências com entregas').waitFor()
    await titulo('Participações sem entregas submetidas').waitFor()
    assert.equal(await page.getByText('Sugestões em rascunho', { exact: true }).count(), 0)
    await abrir('/experiencias/' + participacao.id)
    await page.getByRole('link', { name: 'Levantamento de campo' }).waitFor()
    await page.getByText('Confirmações ativas: 1', { exact: true }).waitFor()
    assert.deepEqual(erros, [])
    console.log('PASSOU teclado, navegação ativa, estados da Jornada, grupos do portfólio e evidência no Experience Card')
} finally {
    await browser.close()
}
