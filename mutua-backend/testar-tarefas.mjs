import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

// Execute com o backend na porta 18130, ligado ao MySQL descartável.
const base = 'http://127.0.0.1:18130'
const serie = randomUUID().slice(0, 8)
async function api(method, path, status, body) {
    const resposta = await fetch(base + path, {
        method, signal: AbortSignal.timeout(15000),
        ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    })
    const raw = await resposta.text()
    assert.equal(resposta.status, status, method + ' ' + path + ' ' + raw)
    console.log('PASSOU', method, path, status)
    return raw ? JSON.parse(raw) : null
}
const user = (nome) => api('POST', '/usuarios', 201, { nome, email: serie + '.' + nome + '@example.test' })
const [criador, autor, colega, recusada, pendente, candidato] = await Promise.all(
    ['Criador', 'Autor', 'Colega', 'Recusada', 'Pendente', 'Candidato'].map(user))
const dadosProjeto = { idUsuario: criador.id, titulo: 'Tarefas ' + serie, descricao: 'Teste',
    contexto: 'ACADEMICO', status: 'EM_ANDAMENTO' }
const projeto = await api('POST', '/projetos', 201, dadosProjeto)
const outroProjeto = await api('POST', '/projetos', 201, { ...dadosProjeto, titulo: 'Outro ' + serie })
const identidade = (id) => '?idSolicitante=' + id
async function convite(p, pessoa, aceitar) {
    const registro = await api('POST', '/participacoes' + identidade(criador.id), 201,
        { idProjeto: p.id, idUsuario: pessoa.id, papel: 'Pessoa colaboradora' })
    if (aceitar !== undefined) {
        await api('PATCH', '/participacoes/' + registro.id + '/resposta' + identidade(pessoa.id), 200, { aceitar })
    }
    return registro
}
const responsavel = await convite(projeto, autor, true)
await convite(projeto, colega, true)
const recusado = await convite(projeto, recusada, false)
await convite(projeto, pendente)
const deOutroProjeto = await convite(outroProjeto, autor, true)
const caminho = '/projetos/' + projeto.id + '/tarefas'
const dados = { titulo: 'Planejar', descricao: 'Descrever a entrega', estado: 'A_FAZER' }
const criar = (id, status, alteracoes = {}) =>
    api('POST', caminho + identidade(id), status, { ...dados, ...alteracoes })
const vaga = await api('POST', '/oportunidades/projetos/' + projeto.id + identidade(criador.id), 201,
    { funcao: 'Pesquisa', descricao: 'Pesquisa', tecnologias: 'Java', area: 'TI', modalidade: 'REMOTA',
        quantidade: 1, condicoes: 'A combinar', remunerada: false })
const inscricao = await api('POST', '/oportunidades/' + vaga.id + '/candidaturas' + identidade(candidato.id),
    201, { motivacao: 'Colaborar com o projeto.' })
for (const id of [0, recusada.id, pendente.id, candidato.id]) await api('GET', caminho + identidade(id), 403)
await criar(autor.id, 403)
await criar(criador.id, 400, { idResponsavel: recusado.id })
await criar(criador.id, 400, { idResponsavel: deOutroProjeto.id })
const tarefa = await criar(criador.id, 201)
assert.equal(tarefa.idResponsavel, null)
assert.equal(tarefa.prazo, null)
const item = caminho + '/' + tarefa.id
const editada = await api('PUT', item + identidade(criador.id), 200,
    { ...dados, titulo: 'Planejar a entrega', idResponsavel: responsavel.id, prazo: '2026-12-10' })
assert.equal(editada.idResponsavel, responsavel.id)
assert.equal(editada.prazo, '2026-12-10')
await api('PATCH', '/oportunidades/' + vaga.id + '/candidaturas/' + inscricao.id + '/decisao' + identidade(criador.id),
    204, { aceitar: true })
assert.equal((await api('GET', caminho + identidade(candidato.id), 200))[0].id, tarefa.id)
assert.equal((await api('GET', caminho + identidade(colega.id), 200))[0].titulo, 'Planejar a entrega')
await api('PUT', item + identidade(autor.id), 403, dados)
const mudar = (id, status, estado) => api('PATCH', item + '/estado' + identidade(id), status, { estado })
await mudar(colega.id, 403, 'EM_ANDAMENTO')
await mudar(autor.id, 400, 'INEXISTENTE')
assert.equal((await mudar(autor.id, 200, 'EM_ANDAMENTO')).estado, 'EM_ANDAMENTO')
const listarContribuicoes = () => api('GET', '/contribuicoes', 200)
const antes = (await listarContribuicoes()).filter((c) => c.idParticipacao === responsavel.id).length
const concluida = await mudar(autor.id, 200, 'CONCLUIDA')
assert.equal(concluida.idContribuicao, null)
assert.equal((await listarContribuicoes()).filter((c) => c.idParticipacao === responsavel.id).length, antes)
const contribuir = (p, id) => api('POST', '/contribuicoes?idUsuario=' + id, 201,
    { titulo: 'Entrega independente', descricao: 'Trabalho feito', idParticipacao: p.id })
const entrega = await contribuir(responsavel, autor.id)
const entregaPersistida = await api('GET', '/contribuicoes/' + entrega.id, 200)
const externa = await contribuir(deOutroProjeto, autor.id)
const vincular = (id, status, idContribuicao) =>
    api('PATCH', item + '/contribuicao' + identidade(id), status, { idContribuicao })
await vincular(colega.id, 403, entrega.id)
await vincular(autor.id, 400, externa.id)
assert.equal((await vincular(autor.id, 200, entrega.id)).idContribuicao, entrega.id)
const salva = (await api('GET', caminho + identidade(autor.id), 200))[0]
assert.equal(salva.estado, 'CONCLUIDA')
assert.equal(salva.idContribuicao, entrega.id)
assert.deepEqual(await api('GET', '/contribuicoes/' + entrega.id, 200), entregaPersistida)
await api('DELETE', item + identidade(autor.id), 403)
await api('DELETE', item + identidade(criador.id), 204)
await api('GET', '/contribuicoes/' + entrega.id, 200)
const historica = await criar(criador.id, 201, { idResponsavel: responsavel.id })
await api('PUT', '/projetos/' + projeto.id + '?idUsuario=' + criador.id, 200,
    { ...dadosProjeto, status: 'CONCLUIDO' })
assert.equal((await api('GET', caminho + identidade(autor.id), 200))[0].id, historica.id)
await criar(criador.id, 409)
await api('PATCH', caminho + '/' + historica.id + '/estado' + identidade(autor.id), 409,
    { estado: 'EM_ANDAMENTO' })
