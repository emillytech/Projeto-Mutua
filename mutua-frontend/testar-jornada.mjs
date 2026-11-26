import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { randomUUID } from 'node:crypto'

// Use Chrome e Playwright com a API isolada em 18131 e a interface em 15191.
const { chromium } = createRequire(import.meta.url)(process.env.MUTUA_PLAYWRIGHT || 'playwright')
const serie = randomUUID().slice(0, 8)
const raiz = 'http://127.0.0.1:15191'
async function api(method, caminho, status, dados) {
    const resposta = await fetch('http://127.0.0.1:18131' + caminho, {
        method, signal: AbortSignal.timeout(15000),
        ...(dados === undefined ? {} : {
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados)
        })
    })
    const corpo = await resposta.text()
    assert.equal(resposta.status, status, caminho + ' ' + corpo)
    return corpo ? JSON.parse(corpo) : null
}

const usuario = (nome) => api('POST', '/usuarios', 201, { nome: nome + ' ' + serie, email: serie + nome + '@example.test' })
const [criador, autora, convidado] = await Promise.all(['Criador', 'Autora', 'Convidado'].map(usuario))
const dadosProjeto = { idUsuario: criador.id, titulo: 'Colaboração ' + serie,
    contexto: 'ACADEMICO', descricao: 'Projeto fictício', objetivo: 'Documentar a entrega', status: 'EM_ANDAMENTO' }
const projeto = await api('POST', '/projetos', 201, dadosProjeto)
const rascunho = await api('POST', '/projetos', 201, { ...dadosProjeto, titulo: 'Rascunho ' + serie, status: 'RASCUNHO' })
const identidade = (id) => '?idSolicitante=' + id
const convite = await api('POST', '/participacoes' + identidade(criador.id), 201,
    { idUsuario: convidado.id, idProjeto: projeto.id, papel: 'Revisão' })
await api('PATCH', '/participacoes/' + convite.id + '/resposta' + identidade(convidado.id), 200, { aceitar: true })
const vaga = await api('POST', '/oportunidades/projetos/' + projeto.id + identidade(criador.id), 201, {
    funcao: 'Pesquisa', descricao: 'Pesquisar', quantidade: 1, tecnologias: 'Cartografia',
    area: 'Pesquisa', modalidade: 'REMOTA', condicoes: 'A combinar', remunerada: false
})
const caminhoVaga = '/oportunidades/' + vaga.id + '/candidaturas'
const inscricao = await api('POST', caminhoVaga + identidade(autora.id), 201, { motivacao: 'Quero colaborar.' })
assert.equal(inscricao.idProjeto, projeto.id)

const browser = await chromium.launch({ channel: 'chrome' })
try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    page.setDefaultTimeout(12000)
    const texto = (nome) => page.getByText(nome, { exact: true })
    const link = (nome) => page.getByRole('link', { name: nome, exact: true })
    const titulo = (nome) => page.getByRole('heading', { name: nome, exact: true })
    const seletor = page.locator('#usuario-demo')
    const selecionar = (id) => seletor.selectOption(String(id))
    const jornada = page.locator('#minha-jornada')
    const irProjeto = () => page.goto(raiz + '/projetos/' + projeto.id)
    await page.goto(raiz + '/')
    await link('Explorar oportunidades').waitFor()
    assert.equal(await texto('Tarefas atribuídas').count(), 0)
    const menu = page.getByRole('navigation', { name: 'Menu principal' })
    assert.deepEqual(await menu.getByRole('link').allTextContents(),
        ['Início', 'Explorar', 'Pessoas', 'Meus projetos', 'Minhas experiências', 'Meu perfil'])
    await selecionar(autora.id)
    await link('Candidaturas pendentes (1)').waitFor()
    await texto('Projetos criados: 0').waitFor()
    await texto('Participações em projetos em andamento: 0').waitFor()
    await irProjeto()
    await titulo(projeto.titulo).waitFor()
    assert.equal(await jornada.count(), 0)
    assert.equal(await page.locator('#tarefas').count(), 0)
    console.log('PASSOU visitante e candidatura pendente recebem a visão permitida')

    await api('PATCH', caminhoVaga + '/' + inscricao.id + '/decisao' + identidade(criador.id), 204, { aceitar: true })
    const equipes = await api('GET', '/participacoes', 200)
    const participacao = equipes.find((item) => item.idProjeto === projeto.id && item.idUsuario === autora.id)
    const cardRascunho = equipes.find((item) => item.idProjeto === rascunho.id && item.idUsuario === criador.id)
    const caminhoTarefas = '/projetos/' + projeto.id + '/tarefas'
    const tarefa = await api('POST', caminhoTarefas + identidade(criador.id), 201, {
        titulo: 'Mapear percurso', descricao: 'Tarefa da autora', idResponsavel: participacao.id, estado: 'A_FAZER'
    })
    await link('Início').click()
    await titulo('Olá, ' + autora.nome).waitFor()
    await link('Candidaturas pendentes (0)').waitFor()
    await titulo('Decisões recebidas (1)').waitFor()
    await texto('Participações em projetos em andamento: 1').waitFor()
    await page.getByText(/Mapear percurso · A fazer/).waitFor()
    await link('Ver minhas candidaturas').click()
    await link('Abrir projeto').click()
    await jornada.getByText('Candidatura aceita', { exact: true }).waitFor()
    assert.deepEqual(await jornada.locator('li').allTextContents(), ['Candidatura aceita', 'Entrada na equipe'])
    await page.reload()
    await jornada.waitFor()
    assert.equal(await seletor.inputValue(), String(autora.id))
    console.log('PASSOU painel conta dados reais, links contextuais e identidade sobrevivem ao F5')

    await selecionar(convidado.id)
    await jornada.getByText('Convite aceito', { exact: true }).waitFor()
    assert.deepEqual(await jornada.locator('li').allTextContents(), ['Convite aceito', 'Entrada na equipe'])
    await selecionar(autora.id)
    await api('PATCH', caminhoTarefas + '/' + tarefa.id + '/estado' + identidade(autora.id), 200, { estado: 'CONCLUIDA' })
    const nova = (titulo) => api('POST', '/contribuicoes?idUsuario=' + autora.id, 201, {
        titulo, descricao: 'Pesquisa documentada', tecnologias: 'Cartografia', idParticipacao: participacao.id
    })
    const entrega = await nova('Mapa documentado')
    await nova('Rascunho de entrega privado')
    await api('POST', '/evidencias?idUsuario=' + autora.id, 201, {
        idContribuicao: entrega.id, tipo: 'DOCUMENTO', titulo: 'Mapa da equipe', url: 'https://example.test/mapa'
    })
    const submetida = await api('POST', '/contribuicoes/' + entrega.id + '/submeter', 200, { idUsuario: autora.id })
    await page.reload()
    await jornada.getByText('Contribuição submetida', { exact: true }).waitFor()
    await jornada.getByText('Tarefa concluída', { exact: true }).waitFor()
    await jornada.getByText('Candidatura aceita', { exact: true }).waitFor()
    assert.deepEqual(await jornada.locator('li').allTextContents(),
        ['Candidatura aceita', 'Entrada na equipe', 'Tarefa concluída', 'Contribuição submetida'])
    await link('Início').click()
    await link('Contribuições aguardando confirmação (1)').waitFor()
    await link('Experiências documentadas (1)').waitFor()
    await link('Minhas experiências').click()
    await titulo('Meu portfólio').waitFor()
    await titulo('Mapa documentado').waitFor()
    await texto('Aguardando confirmação').waitFor()
    assert.equal(await texto('Rascunho de entrega privado').count(), 0)
    await page.getByText(/Evidências.*Mapa da equipe/).waitFor()
    await api('POST', '/validacoes', 201, {
        idContribuicao: entrega.id, idUsuario: criador.id, revisaoEsperada: submetida.revisao
    })
    await page.reload()
    await texto('Com confirmação na revisão atual').waitFor()
    await link('Visualizar Experience Card').click()
    await titulo('Mapa documentado').waitFor()
    await irProjeto()
    await jornada.getByText('Confirmação recebida', { exact: true }).waitFor()
    console.log('PASSOU jornada diferencia convite de candidatura e só mostra marcos ocorridos')

    await selecionar(criador.id)
    await link('Início').click()
    await texto('Projetos criados: 2').waitFor()
    await link('Experiências documentadas (0)').waitFor()
    await link('Minhas experiências').click()
    await link(projeto.titulo).waitFor()
    assert.equal(await link(rascunho.titulo).count(), 0)
    await page.goto(raiz + '/experiencias/' + cardRascunho.id)
    await texto('Experience Card indisponível para esta participação.').waitFor()
    await page.evaluate(() => sessionStorage.setItem('mutua.usuarioDemo', '2147483647'))
    await page.reload()
    await page.waitForFunction(() => !document.querySelector('#usuario-demo').disabled)
    assert.equal(await seletor.inputValue(), '')
    await page.waitForFunction(() => sessionStorage.getItem('mutua.usuarioDemo') === null)
    console.log('PASSOU portfólio preserva elegibilidade e o seletor descarta identidade inexistente')
} finally {
    await browser.close()
}
