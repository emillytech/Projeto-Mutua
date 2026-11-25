import { Link } from 'react-router'
import { useDados } from '../api'

function ListaExperiencias({ usuarioSelecionado }) {
    const { dados, erro } = useDados(['pessoas/' + usuarioSelecionado])
    if (erro) return <p role="alert">Não foi possível carregar suas experiências.</p>
    if (!dados) return <p role="status">Carregando experiências...</p>

    const { experiencias } = dados[0]
    if (!experiencias.length) return <p>Nenhuma experiência disponível para este usuário.</p>

    return <ul>
        {experiencias.map((experiencia) => <li key={experiencia.idParticipacao}>
            <h3>{experiencia.titulo}</h3>
            <p><strong>Papel:</strong> {experiencia.papel}</p>
            <Link to={`/experiencias/${experiencia.idParticipacao}`}>Visualizar Experience Card</Link>
        </li>)}
    </ul>
}

export default function Experiencias({ usuarioSelecionado }) {
    return <section>
        <h2>Minhas experiências</h2>
        {usuarioSelecionado
            ? <ListaExperiencias usuarioSelecionado={usuarioSelecionado} />
            : <p>Selecione um usuário de demonstração para visualizar suas experiências.</p>}
    </section>
}
