import { validacoesAtuais } from './validacoes'

export const projetoVisitavel = (projeto) =>
    ['EM_ANDAMENTO', 'CONCLUIDO'].includes(projeto.status)

export const estadosTarefa = {
    A_FAZER: 'A fazer', EM_ANDAMENTO: 'Em andamento', CONCLUIDA: 'Concluída'
}

export const estadosCandidatura = {
    PENDENTE: 'Pendente', ACEITA: 'Aceita', RECUSADA: 'Recusada', CANCELADA: 'Cancelada'
}

export const tiposEvidencia = [
    ['REPOSITORIO', 'Repositório'], ['DEPLOY', 'Deploy'], ['FIGMA', 'Figma'],
    ['DOCUMENTO', 'Documento'], ['APRESENTACAO', 'Apresentação'], ['VIDEO', 'Vídeo'], ['OUTRO', 'Outro']
]

export function rotuloTipoEvidencia(tipo) {
    return tiposEvidencia.find(([valor]) => valor === tipo)?.[1] ?? tipo
}

export const candidaturasDe = (id) => 'oportunidades/minhas-candidaturas?idSolicitante=' + id
export const tarefasDe = (projeto, usuario) => 'projetos/' + projeto + '/tarefas?idSolicitante=' + usuario

export function documentadas(contribuicoes, participacoes) {
    return contribuicoes.filter((item) =>
        item.situacao === 'SUBMETIDA' && participacoes.has(item.idParticipacao))
}

export function aguardaConfirmacao(item, validacoes) {
    return validacoesAtuais(item, validacoes).length === 0
}
