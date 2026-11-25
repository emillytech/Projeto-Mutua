import { Link } from 'react-router'
import { useDados } from '../api'

export default function Inicio({ usuarioSelecionado }) {
    return <section>
        <h2>Suas experiências merecem ser vistas.</h2>
        <p>Organize projetos colaborativos, registre suas contribuições, adicione evidências
            e receba confirmações dos participantes.</p>
        {usuarioSelecionado === null ? <p>Selecione um usuário de demonstração para ver seu resumo.</p> :
            <Resumo usuario={usuarioSelecionado} />}
    </section>
}

function Resumo({ usuario }) {
    const { dados, erro } = useDados(['projetos', 'participacoes', 'contribuicoes'])
    if (erro) return <p role="alert">{erro}</p>
    if (!dados) return <p role="status">Carregando resumo...</p>
    const [projetos, participacoes, contribuicoes] = dados
    const minhas = participacoes.filter((item) => item.idUsuario === usuario)
    const idsProjetos = new Set(minhas.filter((item) => item.status === 'ACEITA').map((item) => item.idProjeto))
    const totalProjetos = projetos.filter((item) => item.idUsuario === usuario || idsProjetos.has(item.id)).length
    const totalConvites = minhas.filter((item) => item.status === 'PENDENTE').length
    const totalContribuicoes = contribuicoes.filter((item) => minhas.some((autor) => autor.id === item.idParticipacao)).length
    return <ul>
        <li><Link to="/projetos">Meus projetos ({totalProjetos})</Link></li>
        <li><Link to="/participacoes">Convites pendentes ({totalConvites})</Link></li>
        <li><Link to="/contribuicoes">Minhas contribuições ({totalContribuicoes})</Link></li>
    </ul>
}
