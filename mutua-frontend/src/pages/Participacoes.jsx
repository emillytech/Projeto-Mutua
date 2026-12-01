import { Cabecalho, EstadoVazio } from '../components/Composicao'
import { Link } from 'react-router'
import { api, useDados, useAcao } from '../api'
import Etiqueta from '../components/Etiqueta'
import { Feedback } from '../components/Acoes'

import { estadosParticipacao } from '../participacoes'
import { caminhoProjetos } from '../projetos'

export default function Participacoes({ usuarioSelecionado }) {
    const { dados, erro, recarregar } = useDados(['participacoes', caminhoProjetos(usuarioSelecionado)])
    const acao = useAcao(recarregar)
    const [participacoes = [], projetos = []] = dados ?? []
    const minhas = participacoes.filter((item) => item.idUsuario === usuarioSelecionado)

    function responder(item, aceitar) {
        acao.executar(() => api(
            'participacoes/' + item.id + '/resposta?idSolicitante=' + usuarioSelecionado,
            'PATCH', { aceitar }
        ), aceitar ? 'Convite aceito.' : 'Convite recusado.')
    }

    return <section className="area-interna area-participacoes">
        <Cabecalho titulo={"Minhas participações"} descricao="Acompanhe seus convites e os papéis que você desempenha nas equipes." tom="rede" />
        <Feedback acao={acao} />
        {usuarioSelecionado === null ? <p>Selecione um usuário de demonstração.</p> :
            erro ? <p role="alert">{erro}</p> :
                !dados ? <p role="status">Carregando participações...</p> :
                    minhas.length === 0 ? <EstadoVazio titulo="Você ainda não possui participações registradas." /> :
                        <div className="lista-participacoes">
                            {minhas.map((item) => <article key={item.id}>
                                <div className="registro-identidade"><h3>{item.papel || 'Participante'}</h3>
                                <Link to={'/projetos/' + item.idProjeto}>
                                    {projetos.find((projeto) => projeto.id === item.idProjeto)?.titulo ??
                                        'Projeto ' + item.idProjeto}
                                </Link>
                                <p>{item.descricaoPapel}</p>
                                <p><Etiqueta estado={item.status}>{estadosParticipacao[item.status] ?? item.status}</Etiqueta></p>
                                </div>{item.status === 'PENDENTE' && <div className="registro-controles">
                                    <button disabled={acao.ocupado} onClick={() => responder(item, true)}>Aceitar convite</button>
                                    <button disabled={acao.ocupado} onClick={() => responder(item, false)}>Recusar convite</button>
                                </div>}
                            </article>)}
                        </div>}
    </section>
}
