import { MiniaturaTema } from '../components/ArteMutua'
import { Cabecalho, EstadoVazio } from '../components/Composicao'
import { Link, useNavigate } from 'react-router'
import { useDados, useAcao } from '../api'
import { Feedback } from '../components/Acoes'
import Etiqueta from '../components/Etiqueta'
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

    return <section className="area-interna area-projetos">
        <Cabecalho titulo={usuarioSelecionado ? 'Meus projetos' : 'Projetos colaborativos'} cena="programacao" descricao="Acompanhe os projetos que você cria e as equipes de que participa." tom="trabalho" />
        <div className="acoes-projetos">
        {usuarioSelecionado === null ? <p>Selecione um usuário para cadastrar um projeto.</p> : <details>
            <summary>Novo projeto</summary>
            <FormularioProjeto idUsuario={usuarioSelecionado} acao={acao} />
            <Feedback acao={acao} />
        </details>}
            <Link className="acao secundaria" to="/explorar">Explorar oportunidades</Link>
            {usuarioSelecionado && <Link className="acao secundaria" to="/participacoes">Convites e participações</Link>}
        </div>
        {erro && <p role="alert">{erro}</p>}
        {!erro && !dados && <p role="status">Carregando projetos...</p>}
        {visiveis?.length === 0 && <EstadoVazio titulo="Nenhum projeto cadastrado." />}
        {visiveis?.length > 0 && <h3 className="faixa-resultados">{visiveis.length} {visiveis.length === 1 ? 'projeto' : 'projetos'}</h3>}
        <div className="lista-projetos">
            {visiveis?.map((projeto) => <article key={projeto.id} className="cartao-projeto" data-estado={projeto.status}>
                <MiniaturaTema texto={[projeto.titulo, projeto.descricao, projeto.objetivo].join(' ')} />
                <div className="projeto-dados"><h3>{projeto.titulo}</h3>
                <p><strong>Descrição:</strong> {projeto.descricao}</p>
                </div><div className="projeto-contexto"><p><strong>Objetivo:</strong> {projeto.objetivo}</p>
                <p><strong>Contexto:</strong> {projeto.contexto}</p>
                {usuarioSelecionado && <p><strong>Equipe:</strong> {participacoes?.filter((item) => item.idProjeto === projeto.id && item.status === 'ACEITA').length ?? 0} · <strong>Seu papel:</strong>{' '}
                    {participacoes?.find((item) => item.idProjeto === projeto.id && item.idUsuario === usuarioSelecionado && item.status === 'ACEITA')?.papel || (projeto.idUsuario === usuarioSelecionado ? 'Criador' : 'Participante')}</p>}
                </div><div className="projeto-acao"><Etiqueta estado={projeto.status}>{statusProjeto[projeto.status] ?? projeto.status}</Etiqueta>
                <Link to={'/projetos/' + projeto.id} className="link-detalhes">Ver detalhes</Link></div>
            </article>)}
        </div>
    </section>
}
