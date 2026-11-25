import { Link } from 'react-router'
import { api, useDados, useAcao } from '../api'
import { Feedback } from '../components/Acoes'

import { estadosParticipacao } from '../participacoes'

export default function Participacoes({ usuarioSelecionado }) {
    const { dados, erro, recarregar } = useDados(['participacoes', 'projetos'])
    const acao = useAcao(recarregar)
    const [participacoes = [], projetos = []] = dados ?? []
    const minhas = participacoes.filter((item) => item.idUsuario === usuarioSelecionado)

    function responder(item, aceitar) {
        acao.executar(() => api(
            'participacoes/' + item.id + '/resposta?idSolicitante=' + usuarioSelecionado,
            'PATCH', { aceitar }
        ), aceitar ? 'Convite aceito.' : 'Convite recusado.')
    }

    return <section>
        <h2>Minhas participações</h2>
        <Feedback acao={acao} />
        {usuarioSelecionado === null ? <p>Selecione um usuário de demonstração.</p> :
            erro ? <p role="alert">{erro}</p> :
                !dados ? <p role="status">Carregando participações...</p> :
                    minhas.length === 0 ? <p>Você ainda não possui participações registradas.</p> :
                        <div className="lista-participacoes">
                            {minhas.map((item) => <article key={item.id}>
                                <h3>{item.papel || 'Participante'}</h3>
                                <Link to={'/projetos/' + item.idProjeto}>
                                    {projetos.find((projeto) => projeto.id === item.idProjeto)?.titulo ??
                                        'Projeto ' + item.idProjeto}
                                </Link>
                                <p>{item.descricaoPapel}</p>
                                <p><strong>Status:</strong> {estadosParticipacao[item.status] ?? item.status}</p>
                                {item.status === 'PENDENTE' && <>
                                    <button disabled={acao.ocupado} onClick={() => responder(item, true)}>Aceitar convite</button>
                                    <button disabled={acao.ocupado} onClick={() => responder(item, false)}>Recusar convite</button>
                                </>}
                            </article>)}
                        </div>}
    </section>
}
