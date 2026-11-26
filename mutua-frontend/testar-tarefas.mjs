import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'

// Rode com Chrome e Playwright disponíveis e os serviços descartáveis nas portas 15190 e 18130.
const { chromium } = createRequire(import.meta.url)(process.env.MUTUA_PLAYWRIGHT || 'playwright')
const serie = randomUUID().slice(0, 8)
const api = async (method, path, status, body) => {
    const response = await fetch('http://127.0.0.1:18130' + path, {
        method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    })
    assert.equal(response.status, status, path)
    return response.json()
}
const criador = await api('POST', '/usuarios', 201, { nome: 'Criador ' + serie, email: 'c.' + serie + '@example.test' })
const autor = await api('POST', '/usuarios', 201, { nome: 'Autor ' + serie, email: 'a.' + serie + '@example.test' })
const projeto = await api('POST', '/projetos', 201, {
    idUsuario: criador.id, titulo: 'Projeto ' + serie, descricao: 'Teste', contexto: 'ACADEMICO', status: 'EM_ANDAMENTO'
})
const convite = await api('POST', '/participacoes?idSolicitante=' + criador.id, 201,
    { idUsuario: autor.id, idProjeto: projeto.id, papel: 'Colaborador' })
await api('PATCH', '/participacoes/' + convite.id + '/resposta?idSolicitante=' + autor.id, 200, { aceitar: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    page.setDefaultTimeout(12000)
    const titulo = 'Preparar a entrega'
    const texto = (nome) => page.getByText(nome, { exact: true })
    const botao = (nome) => page.getByRole('button', { name: nome, exact: true })
    const selecionar = (id) => page.locator('#usuario-demo').selectOption(String(id))
    const url = 'http://127.0.0.1:15190/projetos/' + projeto.id
    await page.goto(url)
    await page.getByRole('heading', { name: projeto.titulo }).waitFor()
    assert.equal(await texto('Tarefas do projeto').count(), 0)
    console.log('PASSOU visitante não vê o espaço interno')

    await selecionar(criador.id)
    await texto('Nova tarefa').click()
    await page.getByLabel('Título da tarefa').fill(titulo)
    await page.getByLabel('Descrição da tarefa').fill('Planejar e documentar a entrega.')
    await botao('Cadastrar tarefa').click()
    await texto('Tarefa cadastrada.').waitFor()
    await texto('Editar tarefa').click()
    const editar = page.locator('details').filter({ has: texto('Editar tarefa') })
    await editar.getByLabel('Responsável').selectOption(String(convite.id))
    await editar.getByLabel('Prazo (opcional)').fill('2026-12-10')
    await botao('Salvar tarefa').click()
    await texto('Tarefa atualizada.').waitFor()
    await page.getByText('10/12/2026', { exact: false }).waitFor()
    console.log('PASSOU criador cria, atribui e registra prazo')

    await selecionar(autor.id)
    await page.locator('select[name=estado]').selectOption('EM_ANDAMENTO')
    await botao('Atualizar estado').click()
    const emAndamento = page.getByRole('region', { name: 'Em andamento', exact: true })
    await emAndamento.getByRole('heading', { name: titulo }).waitFor()
    await emAndamento.locator('select[name=estado]').selectOption('CONCLUIDA')
    await botao('Atualizar estado').click()
    const concluidas = page.getByRole('region', { name: 'Concluída', exact: true })
    await concluidas.getByRole('heading', { name: titulo }).waitFor()
    const antes = await api('GET', '/contribuicoes', 200)
    assert.equal(antes.some((item) => item.idParticipacao === convite.id), false)
    console.log('PASSOU responsável altera o estado; concluir não gera contribuição')

    await texto('Vincular contribuição').click()
    await page.getByRole('link', { name: 'Registrar contribuição', exact: true }).click()
    await texto('Nova contribuição').click()
    await page.getByLabel('Título da contribuição').fill('Entrega registrada')
    await page.getByLabel('Descrição da contribuição').fill('Descrição independente da tarefa.')
    await botao('Cadastrar contribuição').click()
    await page.getByRole('heading', { name: 'Entrega registrada' }).waitFor()
    await page.getByRole('link', { name: projeto.titulo, exact: true }).click()
    await texto('Vincular contribuição').click()
    await page.getByLabel('Contribuição existente').selectOption({ label: 'Entrega registrada' })
    await botao('Salvar vínculo').click()
    await texto('Contribuição vinculada.').waitFor()
    await page.reload()
    await selecionar(autor.id)
    await concluidas.getByText(/Contribuição vinculada.*Entrega registrada/).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    console.log('PASSOU contribuição cadastrada pelo fluxo existente e vinculada após recarregar, em 390 px')
} finally {
    await browser.close()
}
