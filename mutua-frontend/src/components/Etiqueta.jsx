const tons = {
    A_FAZER: 'atencao', ACEITA: 'positivo', CONCLUIDA: 'positivo', CONCLUIDO: 'positivo',
    EM_ANDAMENTO: 'pendente', PENDENTE: 'pendente',
    RECUSADA: 'atencao', REMOVIDA: 'atencao', CANCELADA: 'neutro', RASCUNHO: 'neutro'
}

export default function Etiqueta({ estado, tom, children }) {
    return <span className="etiqueta" data-tom={tom ?? tons[estado]}>{children}</span>
}
