import { Link, useNavigate } from 'react-router'
import { useDados, useAcao } from '../api'
import { Feedback } from '../components/Acoes'
import FormularioProjeto from '../components/FormularioProjeto'
import { statusProjeto } from '../projetos'

export default function Projetos({ usuarioSelecionado }) {
    const { dados, erro } = useDados(['projetos'])
    const navegar = useNavigate()
    const acao = useAcao((projeto) => navegar('/projetos/' + projeto.id))

    return <section>
        <h2>Projetos colaborativos</h2>
        {usuarioSelecionado === null ? <p>Selecione um usuário para cadastrar um projeto.</p> : <details>
            <summary>Novo projeto</summary>
            <FormularioProjeto idUsuario={usuarioSelecionado} acao={acao} />
            <Feedback acao={acao} />
        </details>}
        {erro && <p role="alert">{erro}</p>}
        {!erro && !dados && <p role="status">Carregando projetos...</p>}
        {dados?.[0].length === 0 && <p>Nenhum projeto cadastrado.</p>}
        <div className="lista-projetos">
            {dados?.[0].map((projeto) => <article key={projeto.id} className="cartao-projeto">
                <h3>{projeto.titulo}</h3>
                <p><strong>Descrição:</strong> {projeto.descricao}</p>
                <p><strong>Objetivo:</strong> {projeto.objetivo}</p>
                <p><strong>Contexto:</strong> {projeto.contexto}</p>
                <p><strong>Status:</strong> {statusProjeto[projeto.status] ?? projeto.status}</p>
                <Link to={'/projetos/' + projeto.id} className="link-detalhes">Ver detalhes</Link>
            </article>)}
        </div>
    </section>
}
