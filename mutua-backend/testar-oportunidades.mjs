import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

// Execute com o backend de teste na porta 18129, ligado ao MySQL descartável.
const base = 'http://127.0.0.1:18129'
const serie = randomUUID().slice(0, 8)

async function api(cenario, method, path, status, data) {
    const response = await fetch(base + path, {
        method, signal: AbortSignal.timeout(15000),
        ...(data === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    })
    const raw = await response.text()
    assert.equal(response.status, status, cenario + ' — ' + raw)
    console.log('PASSOU', response.status, cenario)
    return raw ? JSON.parse(raw) : null
}

const identidade = (id) => '?idSolicitante=' + id
const usuario = async (nome) => (await api('Preparar ' + nome, 'POST', '/usuarios', 201,
    { nome: 'QA ' + nome, email: serie + '.' + nome + '@example.test' })).id
const criador = await usuario('criador')
const ana = await usuario('ana')
const bia = await usuario('bia')
const caio = await usuario('caio')
const davi = await usuario('davi')
const projeto = async (status, titulo) => (await api('Preparar projeto ' + status, 'POST', '/projetos', 201,
    { idUsuario: criador, titulo, contexto: 'ACADEMICO', descricao: 'Projeto fictício', status })).id
const ativo = await projeto('EM_ANDAMENTO', 'Ativo ' + serie)
const rascunho = await projeto('RASCUNHO', 'Rascunho ' + serie)
const concluido = await projeto('CONCLUIDO', 'Concluído ' + serie)
const dadosVaga = { funcao: 'Desenvolvimento', descricao: 'Colaboração fictícia', tecnologias: 'Java React',
    area: 'Tecnologia', quantidade: 1, modalidade: 'REMOTA', condicoes: 'Duas horas por semana', remunerada: false }
const publicar = (nome, id, identidadeCriador, status, dados = dadosVaga) =>
    api(nome, 'POST', '/oportunidades/projetos/' + id + identidade(identidadeCriador), status, dados)
await publicar('Somente o criador publica', ativo, ana, 403)
await publicar('Projeto em rascunho não publica', rascunho, criador, 409)
await publicar('Projeto concluído não publica', concluido, criador, 409)
await publicar('Capacidade zero é rejeitada', ativo, criador, 400, { ...dadosVaga, quantidade: 0 })
const publicada = await publicar('Criador publica vaga', ativo, criador, 201)
assert.equal(publicada.disponiveis, 1)
assert.equal(publicada.funcao, dadosVaga.funcao)
await publicar('Criador publica segunda vaga', ativo, criador, 201, { ...dadosVaga, funcao: 'Design' })
const listar = () => api('Consultar Explorar', 'GET', '/oportunidades', 200)
const lista = (await listar()).filter((vaga) => vaga.idProjeto === ativo)
assert.equal(lista.length, 2)
assert.equal(lista[0].remunerada, false)
assert.equal(lista[0].disponiveis, 1)
const [primeira, segunda] = lista.map((item) => '/oportunidades/' + item.id)
const inscricoes = (rota) => rota + '/candidaturas'
const motivacao = { motivacao: 'Gostaria de contribuir.' }
const candidatar = (nome, vaga, id, status) =>
    api(nome, 'POST', inscricoes(vaga) + identidade(id), status, motivacao)
const recebidas = (vaga) => api('Criador consulta candidaturas', 'GET', inscricoes(vaga) + identidade(criador), 200)
const acao = (vaga, id, nome, autor) => inscricoes(vaga) + '/' + id + '/' + nome + identidade(autor)
await api('Não criador não lê as motivações recebidas', 'GET', inscricoes(primeira) + identidade(ana), 403)
await api('Não criador não encerra vaga', 'PATCH', primeira + '/encerramento' + identidade(ana), 403)
await candidatar('Criador não pode se candidatar', primeira, criador, 409)
const convite = await api('Preservar fluxo de convite', 'POST', '/participacoes' + identidade(criador), 201,
    { idUsuario: ana, idProjeto: ativo, papel: 'Convite existente' })
const enviada = await candidatar('Ana se candidata com convite pendente', primeira, ana, 201)
assert.equal(enviada.situacao, 'PENDENTE')
await candidatar('Candidatura duplicada é rejeitada', primeira, ana, 409)
await candidatar('Bia disputa a última vaga', primeira, bia, 201)
await candidatar('Caio se candidata para cancelar', segunda, caio, 201)
await candidatar('Davi se candidata para recusa', segunda, davi, 201)
const [a, b] = await recebidas(primeira)
const [c, d] = await recebidas(segunda)
await api('Terceiro não decide candidatura', 'PATCH', acao(primeira, a.id, 'decisao', caio), 403, { aceitar: true })
await api('Terceiro não cancela candidatura', 'PATCH', acao(segunda, c.id, 'cancelamento', davi), 403)
await api('Candidato cancela pedido pendente', 'PATCH', acao(segunda, c.id, 'cancelamento', caio), 204)
await api('Criador recusa solicitação', 'PATCH', acao(segunda, d.id, 'decisao', criador), 204, { aceitar: false })
await api('Decisão terminal não se contradiz', 'PATCH', acao(segunda, d.id, 'decisao', criador), 409, { aceitar: true })
const respostas = await Promise.all([a, b].map((item) =>
    fetch(base + acao(primeira, item.id, 'decisao', criador), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aceitar: true }),
        signal: AbortSignal.timeout(15000)
    })))
assert.deepEqual(respostas.map((r) => r.status).sort(), [204, 409])
console.log('PASSOU aprovações simultâneas: apenas um aceite')
const decisoes = await recebidas(primeira)
assert.equal(decisoes.filter((item) => item.situacao === 'ACEITA').length, 1)
const ganhadora = decisoes.find((item) => item.situacao === 'ACEITA')
const equipe = (await api('Consultar participação integrada', 'GET', '/participacoes', 200))
    .filter((item) => item.idProjeto === ativo && item.idUsuario === ganhadora.idUsuario)
assert.equal(equipe.length, 1)
assert.equal(equipe[0].status, 'ACEITA')
assert.equal(equipe[0].papel, 'Desenvolvimento')
if (ganhadora.idUsuario === ana) assert.equal(equipe[0].id, convite.id)
assert.equal((await api('Consultar saldo da vaga', 'GET', primeira, 200)).disponiveis, 0)
await candidatar('Vaga lotada rejeita nova candidatura', primeira, caio, 409)
const antes = await api('Candidato acompanha sua recusa', 'GET',
    '/oportunidades/minhas-candidaturas' + identidade(davi), 200)
assert.equal(antes.find((item) => item.id === d.id).situacao, 'RECUSADA')
await api('Criador encerra a vaga', 'PATCH', segunda + '/encerramento' + identidade(criador), 204)
await candidatar('Vaga encerrada rejeita candidatura', segunda, bia, 409)
await api('Detalhe público omite vaga encerrada', 'GET', segunda, 404)
const fica = await projeto('EM_ANDAMENTO', 'Encerrado depois ' + serie)
await publicar('Publicar antes da conclusão do projeto', fica, criador, 201)
const antesDaConclusao = (await listar()).find((item) => item.idProjeto === fica)
await api('Concluir projeto com vaga', 'PUT', '/projetos/' + fica + '?idUsuario=' + criador, 200,
    { titulo: 'Encerrado depois ' + serie, contexto: 'ACADEMICO', descricao: 'Projeto fictício', status: 'CONCLUIDO' })
await candidatar('Projeto concluído rejeita candidatura', '/oportunidades/' + antesDaConclusao.id, caio, 409)
assert.ok(!(await listar()).some((item) => item.idProjeto === fica))
await publicar('Publicar vaga para testar reaproveitamento de convite', ativo, criador, 201,
    { ...dadosVaga, funcao: 'Pesquisa' })
const pesquisa = '/oportunidades/' + (await listar()).find((vaga) => vaga.idProjeto === ativo && vaga.funcao === 'Pesquisa').id
const vinculoPendente = await api('Criar convite paralelo ao fluxo novo', 'POST', '/participacoes' + identidade(criador), 201,
    { idUsuario: davi, idProjeto: ativo, papel: 'Via convite' })
await candidatar('Candidato com convite pendente envia nova solicitação', pesquisa, davi, 201)
const [inscricao] = await recebidas(pesquisa)
await api('Aceitar candidatura com vínculo pendente', 'PATCH',
    acao(pesquisa, inscricao.id, 'decisao', criador), 204, { aceitar: true })
const integrada = await api('Consultar o mesmo vínculo de participação', 'GET', '/participacoes/' + vinculoPendente.id, 200)
assert.equal(integrada.status, 'ACEITA')
assert.equal(integrada.papel, 'Pesquisa')
await api('Convite consumido não aceita decisão contraditória', 'PATCH',
    '/participacoes/' + vinculoPendente.id + '/resposta' + identidade(davi), 409, { aceitar: false })

console.log('FIM — regressão da API de oportunidades passou.')
