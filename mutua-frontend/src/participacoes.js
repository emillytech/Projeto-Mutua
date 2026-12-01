export const estadosParticipacao = {
    PENDENTE: 'Pendente', ACEITA: 'Aceita', RECUSADA: 'Recusada', REMOVIDA: 'Removida'
}

export function conviteRespondivel(participacao, projeto) {
    return participacao.status === 'PENDENTE' && projeto?.status === 'EM_ANDAMENTO'
}
