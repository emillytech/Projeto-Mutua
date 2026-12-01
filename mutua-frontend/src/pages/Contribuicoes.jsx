import { Cabecalho } from '../components/Composicao'
import { Link, useSearchParams } from 'react-router'
import { useDados, useAcao } from '../api'
import { caminhoProjetos } from '../projetos'
import { Feedback } from '../components/Acoes'
import Contribuicao, { NovaContribuicao } from '../components/Contribuicao'

export default function Contribuicoes({ usuarioSelecionado }) {
    const [params] = useSearchParams()
    const filtro = Number(params.get('projeto'))
    const { dados, erro, recarregar } = useDados([
        'contribuicoes', 'participacoes', caminhoProjetos(usuarioSelecionado), 'evidencias', 'validacoes', 'pessoas/nomes'
    ])
    const acao = useAcao(recarregar)
    const [contribuicoes = [], participacoes = [], projetos = [], evidencias = [], validacoes = [], usuarios = []] = dados ?? []
    const minhas = participacoes.filter((item) => item.idUsuario === usuarioSelecionado &&
        (!filtro || item.idProjeto === filtro))
    const projetoDa = (item) => projetos.find((projeto) => projeto.id === item.idProjeto)
    const ativas = minhas.filter((item) => item.status === 'ACEITA' && projetoDa(item)?.status === 'EM_ANDAMENTO')
        .map((item) => ({ ...item, tituloProjeto: projetoDa(item).titulo }))
    const entregas = contribuicoes.filter((item) => minhas.some((autor) =>
        autor.id === item.idParticipacao && projetoDa(autor)))

    return <section className="area-entregas">
        <Cabecalho titulo="Minhas contribuições" descricao="Documente suas entregas e acompanhe evidências, revisões e confirmações." tom="registro" />
        <Feedback acao={acao} />
        {filtro > 0 && <p><Link to="/contribuicoes">Ver contribuições de todos os projetos</Link></p>}
        {usuarioSelecionado === null ? <p>Selecione um usuário de demonstração.</p> :
            erro ? <p role="alert">{erro}</p> :
                !dados ? <p role="status">Carregando contribuições...</p> : <>
                    {ativas.length ? <NovaContribuicao key={filtro} participacoes={ativas}
                        idUsuario={usuarioSelecionado} acao={acao} /> :
                        <p>Para cadastrar, é preciso ter uma participação aceita em um projeto em andamento.</p>}
                    {!entregas.length && <p>Nenhuma contribuição cadastrada.</p>}
                    {entregas.map((item) => {
                        const autor = minhas.find((pessoa) => pessoa.id === item.idParticipacao)
                        const projeto = projetoDa(autor)
                        return <div key={item.id} className="registro-entrega">
                            <Link to={'/projetos/' + projeto.id}>{projeto.titulo}</Link>
                            <Contribuicao item={item} autor={autor} projeto={projeto}
                                usuario={{ id: usuarioSelecionado, aceito: autor.status === 'ACEITA' }} usuarios={usuarios}
                                evidencias={evidencias.filter((evidencia) => evidencia.idContribuicao === item.id)}
                                validacoes={validacoes.filter((validacao) => validacao.idContribuicao === item.id)}
                                acao={acao} />
                        </div>
                    })}
                </>}
    </section>
}
