import { Link, useNavigate } from 'react-router'
import { useDados, useAcao } from '../api'
import { Feedback } from '../components/Acoes'
import FormularioProjeto from '../components/FormularioProjeto'
import { projetoVisitavel } from '../colaboracao'
import { statusProjeto } from '../projetos'

export default function Projetos({ usuarioSelecionado }) {
    const { dados, erro } = useDados(usuarioSelecionado ? ['projetos', 'participacoes'] : ['projetos'])
    const navegar = useNavigate()
    const acao = useAcao((projeto) => navegar('/projetos/' + projeto.id))

    const [projetos, participacoes] = dados ?? []
    const meus = new Set(participacoes?.filter((item) =>
        item.idUsuario === usuarioSelecionado && item.status === 'ACEITA').map((item) => item.idProjeto))
    const visiveis = projetos?.filter((projeto) => usuarioSelecionado
        ? projeto.idUsuario === usuarioSelecionado || meus.has(projeto.id)
        : projetoVisitavel(projeto))

    return <section>
        <h2>{usuarioSelecionado ? 'Meus projetos' : 'Projetos colaborativos'}</h2>
        <p><Link to="/explorar">Explorar oportunidades</Link>
            {usuarioSelecionado && <> · <Link to="/participacoes">Convites e participações</Link></>}</p>
        {usuarioSelecionado === null ? <p>Selecione um usuário para cadastrar um projeto.</p> : <details>
            <summary>Novo projeto</summary>
            <FormularioProjeto idUsuario={usuarioSelecionado} acao={acao} />
            <Feedback acao={acao} />
        </details>}
        {erro && <p role="alert">{erro}</p>}
        {!erro && !dados && <p role="status">Carregando projetos...</p>}
        {visiveis?.length === 0 && <p>Nenhum projeto cadastrado.</p>}
        <div className="lista-projetos">
            {visiveis?.map((projeto) => <article key={projeto.id} className="cartao-projeto">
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
