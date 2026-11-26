import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { randomUUID } from 'node:crypto'

// Rode com o Chrome e o Playwright instalados e os serviços de teste em 15189 e 18129.
const req = createRequire(import.meta.url)
const { chromium } = req(process.env.MUTUA_PLAYWRIGHT || 'playwright')
const serie = randomUUID().slice(0, 8)
const base = 'http://127.0.0.1:18129'
const browser = await chromium.launch({ channel: 'chrome', headless: true })

async function preparar(path, dados) {
    const resposta = await fetch(base + path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados)
    })
    assert.equal(resposta.status, 201)
    return resposta.json()
}

try {
    const criador = await preparar('/usuarios', { nome: 'Criador E2E ' + serie, email: 'c.' + serie + '@example.test' })
    const candidato = await preparar('/usuarios', { nome: 'Candidato E2E ' + serie, email: 'p.' + serie + '@example.test' })
    const projeto = await preparar('/projetos', {
        idUsuario: criador.id, titulo: 'Jardim Digital ' + serie, descricao: 'Projeto fictício para o navegador.',
        objetivo: 'Mapear dados de um jardim', contexto: 'ACADEMICO', status: 'EM_ANDAMENTO'
    })
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    page.setDefaultTimeout(12000)
    const link = (name) => page.getByRole('link', { name, exact: true })
    const botao = (name) => page.getByRole('button', { name, exact: true })
    const texto = (s) => page.getByRole('main').getByText(s, { exact: true })
    const selecionar = (id) => page.locator('#usuario-demo').selectOption(String(id))
    async function passo(nome, fn) {
        await fn()
        console.log('PASSOU', nome)
    }

    await passo('Criador publica pela tela do projeto', async () => {
        await page.goto('http://127.0.0.1:15189/projetos/' + projeto.id)
        await selecionar(criador.id)
        await link('Gerenciar vagas').click()
        await texto('Publicar vaga').click()
        await page.getByLabel('Função').fill('Analista de dados')
        await page.getByLabel('Descrição da vaga').fill('Organizar os dados do jardim.')
        await page.getByLabel('Habilidades e tecnologias desejadas').fill('Cartografia Óptica')
        await page.getByLabel('Área', { exact: true }).fill('Ciência de dados')
        await page.getByLabel('Quantidade de vagas').fill('1')
        await page.getByLabel('Modalidade').selectOption('REMOTA')
        await page.getByLabel('Condições de colaboração').fill('Duas horas por semana')
        await page.getByLabel('Remuneração').selectOption('nao')
        await botao('Publicar oportunidade').click()
        await texto('Vaga publicada.').waitFor()
        await botao('Ver candidaturas').waitFor()
    })

    const oportunidade = projeto.titulo + ' · Analista de dados'
    await passo('Explorar filtra pelo nome, tecnologia, área, modalidade e disponibilidade em 390 px', async () => {
        await selecionar(candidato.id)
        await link('Explorar').click()
        await page.getByRole('searchbox').fill('jardim ' + serie + ' optica')
        await page.getByLabel('Área').selectOption('Ciência de dados')
        await page.getByLabel('Modalidade').selectOption('REMOTA')
        await page.getByLabel('Disponibilidade').selectOption('lotada')
        await texto('Nenhuma oportunidade encontrada.').waitFor()
        await page.getByLabel('Disponibilidade').selectOption('disponivel')
        await link(oportunidade).waitFor()
        await texto('Colaboração não remunerada').waitFor()
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
        await link(oportunidade).click()
    })

    await passo('Candidato envia motivação e acompanha o estado pendente', async () => {
        await page.getByLabel('Motivação').fill('Quero contribuir com os dados do jardim.')
        await botao('Enviar candidatura').click()
        await texto('Candidatura enviada.').waitFor()
        await link('Acompanhar minhas candidaturas').click()
        await texto('Pendente').waitFor()
    })

    await passo('Criador lê a motivação, aprova e observa saldo zerado', async () => {
        await link('Explorar').click()
        await link(oportunidade).click()
        await selecionar(criador.id)
        await link('Gerenciar vagas').click()
        await botao('Ver candidaturas').click()
        await texto('Quero contribuir com os dados do jardim.').waitFor()
        await botao('Aceitar candidatura').click()
        await texto('Candidatura aceita.').waitFor()
        await texto('Aceita').waitFor()
        await texto('Aberta · 0 de 1 vagas disponíveis').waitFor()
    })

    await passo('Depois de recarregar, candidato vê a decisão persistida e consta na equipe', async () => {
        await page.reload()
        await selecionar(candidato.id)
        await link('Início').click()
        await link('Ver minhas candidaturas').click()
        await texto('Aceita').waitFor()
        await page.goto('http://127.0.0.1:15189/projetos/' + projeto.id)
        const pessoa = link(candidato.nome)
        await pessoa.waitFor()
        const equipe = page.locator('article').filter({ has: pessoa })
        await equipe.getByText(/Analista de dados.*Aceita/).waitFor()
        const resposta = await fetch(base + '/participacoes')
        assert.equal(resposta.status, 200)
        const registros = (await resposta.json()).filter((item) =>
            item.idProjeto === projeto.id && item.idUsuario === candidato.id)
        assert.equal(registros.length, 1)
        assert.equal(registros[0].status, 'ACEITA')
    })
} finally {
    await browser.close()
}
