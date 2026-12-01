import { api } from './api'

export const statusProjeto = {
    RASCUNHO: 'Rascunho', EM_ANDAMENTO: 'Em andamento', CONCLUIDO: 'Concluído'
}

export const contextosProjeto = [
    ['ACADEMICO', 'Acadêmico'], ['BOOTCAMP', 'Bootcamp'], ['HACKATHON', 'Hackathon'],
    ['PESSOAL', 'Pessoal'], ['VOLUNTARIO', 'Voluntário'], ['OUTRO', 'Outro']
]

export function rotuloContextoProjeto(contexto) {
    return contextosProjeto.find(([valor]) => valor === contexto)?.[1] ?? contexto
}

export function caminhoProjetos(idSolicitante, idProjeto) {
    const caminho = idProjeto == null ? 'projetos' : 'projetos/' + idProjeto
    return idSolicitante == null ? caminho : caminho + '?idSolicitante=' + idSolicitante
}

export function salvarProjeto(projeto, idUsuario, dados) {
    const { titulo, descricao, objetivo, contexto, status, dataInicio, dataFim } = dados
    const corpo = { titulo, descricao, objetivo, contexto, status,
        dataInicio: dataInicio || null, dataFim: dataFim || null }
    return projeto ? api('projetos/' + projeto.id + '?idUsuario=' + idUsuario, 'PUT', corpo)
        : api('projetos', 'POST', { ...corpo, idUsuario })
}

