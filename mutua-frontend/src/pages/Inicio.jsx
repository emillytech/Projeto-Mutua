import { CenaMutua } from '../components/ArteMutua'
import { Link } from 'react-router'
import EntradaMutua from '../components/EntradaMutua'
import { useDados } from '../api'
import { caminhoProjetos } from '../projetos'
import { conviteRespondivel } from '../participacoes'
import {
    aguardaConfirmacao, candidaturasDe, documentadas, estadosCandidatura,
    estadosTarefa, projetoVisitavel, tarefasDe
} from '../colaboracao'

export default function Inicio({ usuarioSelecionado }) {
    return usuarioSelecionado === null ? <EntradaMutua /> : <Painel usuario={usuarioSelecionado} />
}

function Painel({ usuario }) {
    const consulta = useDados([
        caminhoProjetos(usuario), 'participacoes', 'contribuicoes', 'validacoes', 'evidencias',
        'pessoas/' + usuario, candidaturasDe(usuario)
    ])
    if (consulta.erro) return <section>
        <h2>Início</h2><p role="alert">{consulta.erro}</p>
        <button onClick={consulta.recarregar}>Recarregar painel</button>
    </section>
    if (!consulta.dados) return <p role="status">Carregando seu painel...</p>

    const [projetos, participacoes, contribuicoes, validacoes, evidencias, perfil, candidaturas] = consulta.dados
    const minhas = participacoes.filter((item) => item.idUsuario === usuario)
    const aceitas = minhas.filter((item) => item.status === 'ACEITA')
    const projetosAceitos = new Set(aceitas.map((item) => item.idProjeto))
    const ativos = projetos.filter((item) => item.status === 'EM_ANDAMENTO' && projetosAceitos.has(item.id))
    const criados = projetos.filter((item) => item.idUsuario === usuario)
    const convites = minhas.filter((item) => conviteRespondivel(item,
        projetos.find((projeto) => projeto.id === item.idProjeto)))
    const pendentes = candidaturas.filter((item) => item.situacao === 'PENDENTE')
    const decisoes = candidaturas.filter((item) => item.situacao !== 'PENDENTE' && item.situacao !== 'CANCELADA')
    const elegiveis = new Set(perfil.experiencias.map((item) => item.idParticipacao))
    const submetidas = documentadas(contribuicoes, elegiveis)
    const aguardando = submetidas.filter((item) => aguardaConfirmacao(item, validacoes))
    const experiencias = new Set(submetidas.map((item) => item.idParticipacao))
    const projetosTarefas = projetos.filter((item) => projetosAceitos.has(item.id) && projetoVisitavel(item))

    const idsAtivos = new Set(ativos.map((item) => item.id))
    const participacoesAtivas = new Set(aceitas.filter((item) => idsAtivos.has(item.idProjeto)).map((item) => item.id))
    const comEvidencia = new Set(evidencias.map((item) => item.idContribuicao))
    const semEvidencia = contribuicoes.filter((item) => item.situacao === 'RASCUNHO' &&
        participacoesAtivas.has(item.idParticipacao) && !comEvidencia.has(item.id)).length
    const acoes = [
        { destino: '/contribuicoes', titulo: 'Rascunhos sem evidência', quantidade: semEvidencia, somentePendencias: true },
        { destino: '/participacoes', titulo: 'Convites para responder', quantidade: convites.length },
        { destino: '/candidaturas', titulo: 'Candidaturas pendentes', quantidade: pendentes.length },
        { destino: '/contribuicoes', titulo: 'Contribuições aguardando confirmação', quantidade: aguardando.length },
        { destino: '/experiencias', titulo: 'Experiências documentadas', quantidade: experiencias.size, consulta: true }
    ]
    const principal = convites.length ? ['/participacoes', 'Responder convites'] :
        semEvidencia ? ['/contribuicoes', 'Revisar rascunhos'] :
            pendentes.length ? ['/candidaturas', 'Acompanhar candidaturas'] :
                ativos.length ? ['#tarefas-painel', 'Ver minhas tarefas'] : ['/explorar', 'Explorar oportunidades']

    const prioridades = acoes.filter((item) => item.quantidade > 0 && !item.consulta)
    const atalhos = acoes.filter((item) => item.consulta || (!item.quantidade && !item.somentePendencias))

    return <section className="inicio-painel painel-ilustrado">
        <header className="destaque destaque-painel painel-boas-vindas">
            <div className="saudacao">
                <h2>Olá, <em>{perfil.pessoa.nome}</em></h2>
                <p>{ativos.length ? 'Acompanhe o trabalho da sua equipe e retome suas atividades.' :
                    'Acompanhe suas solicitações e encontre projetos para colaborar.'}</p>
                {principal[0].startsWith('#') ? <a className="acao" href={principal[0]}>{principal[1]}</a> :
                    <Link className="acao" to={principal[0]}>{principal[1]}</Link>}
            </div>
            <CenaMutua nome="painel" />
            <div className="numeros-painel">
                <p>Projetos criados: <strong>{criados.length}</strong></p>
                <p>Participações em projetos em andamento: <strong>{ativos.length}</strong></p>
                <p>Candidaturas pendentes: <strong>{pendentes.length}</strong></p>
                <p>Experiências documentadas: <strong>{experiencias.size}</strong></p>
            </div>
        </header>

        <section
            className="painel-proximas painel-acoes-v2"
            aria-labelledby="titulo-acoes"
        >
            <header className="painel-acoes-topo">
                <div>
                    <span className="painel-acoes-kicker">
                        SEU PAINEL DE ATIVIDADES
                    </span>

                    <h3 id="titulo-acoes">
                        O que merece sua atenção?
                    </h3>

                    <p>
                        Acompanhe suas pendências e atividades.
                    </p>
                </div>

                <span className="painel-acoes-simbolo" aria-hidden="true">
                    ✦
                </span>
            </header>

            <div className="painel-acoes-conteudo">
                <div className="painel-acompanhamento">
                    <h4>Em acompanhamento</h4>

                    <ul className="painel-pendencias-lista">
                        {prioridades.map(({ destino, titulo, quantidade }) => (
                            <li key={titulo}>
                                <Link to={destino} className="painel-pendencia-link">
                                    <span className="painel-pendencia-info">
                                        <strong>{titulo}</strong>
                                        <small>
                                            {quantidade} {quantidade === 1
                                                ? 'registro'
                                                : 'registros'}
                                        </small>
                                    </span>

                                    <span className="painel-pendencia-acao">
                                        Acompanhar →
                                    </span>
                                </Link>
                            </li>
                        ))}

                        {prioridades.length === 0 && (
                            <li className="painel-sem-pendencias">
                                Nenhuma pendência no momento.
                            </li>
                        )}
                    </ul>
                </div>

                <aside className="painel-acessos">
                    <h4>Acessos rápidos</h4>

                    <nav aria-label="Atalhos do painel">

                        {atalhos.map(({ destino, titulo, quantidade }) => (
                            <Link
                                key={titulo}
                                to={destino}
                                className="painel-atalho"
                            >
                                <span className="atalho-cabecalho">
                                    <span className="atalho-icone" aria-hidden="true">
                                        {({
                                            'Convites para responder': '✉',
                                            'Candidaturas pendentes': '➤',
                                            'Contribuições aguardando confirmação': '◷',
                                            'Experiências documentadas': '★'
                                        })[titulo] ?? '✦'}
                                    </span>

                                    <strong className="atalho-quantidade">
                                        {quantidade}
                                    </strong>
                                </span>

                                <span className="atalho-titulo">
                                    {titulo}
                                </span>
                            </Link>
                        ))}

                        <Link to="/explorar" className="painel-atalho">
                            <span>Explorar oportunidades</span>
                            <span aria-hidden="true">↗</span>
                        </Link>
                    </nav>
                </aside>
            </div>
        </section>

        <div className="grade-paineis atividade-painel">

            <section className="painel painel-projetos-v2">
                <div className="painel-projetos-topo">
                    <div>
                        <span className="painel-projetos-kicker">
                            SEU ESPAÇO DE COLABORAÇÃO
                        </span>

                        <h3>Seus projetos</h3>

                        <p>
                            Acompanhe suas equipes e continue
                            de onde parou.
                        </p>
                    </div>

                    <Link to="/projetos" className="projetos-ver-todos">
                        Ver todos os projetos ↗
                    </Link>
                </div>

                {ativos.length > 0 ? (
                    <ul className="projetos-resumo-grid">
                        {ativos.map((projeto) => (
                            <li key={projeto.id}>
                                <h4>{projeto.titulo}</h4>

                                <div className="projeto-resumo-etiquetas">
                                    <span className="projeto-status">
                                        Em andamento
                                    </span>

                                    <span className="projeto-papel">
                                        {aceitas.find(
                                            (item) => item.idProjeto === projeto.id
                                        )?.papel || 'Participante'}
                                    </span>
                                </div>

                                <div className="projeto-resumo-acoes">
                                    <Link to={'/projetos/' + projeto.id}>
                                        Ver projeto ↗
                                    </Link>

                                    <Link
                                        to={
                                            '/projetos/' +
                                            projeto.id +
                                            '#minha-jornada'
                                        }
                                    >
                                        Minha Jornada ↗
                                    </Link>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="projetos-sem-ativos">
                        <p>
                            Você ainda não participa de projetos
                            em andamento.
                        </p>

                        <Link to="/explorar">
                            Explorar oportunidades ↗
                        </Link>
                    </div>
                )}
            </section>

            {/* DECISÕES RECEBIDAS */}
            <section className="painel painel-decisoes-v2">

                <div className="decisoes-cabecalho">
                    <span className="decisoes-icone" aria-hidden="true">
                        ✉
                    </span>

                    <div className="decisoes-titulos">
                        <h3>Decisões recebidas</h3>
                        <p>Acompanhe as respostas às suas candidaturas.</p>
                    </div>

                    <span className="decisoes-contador">
                        {decisoes.length}
                    </span>
                </div>

                {decisoes.length === 0 ? (
                    <p>Nenhuma decisão recebida.</p>
                ) : (
                    <ul className="lista-atividade">
                        {decisoes.map((item) => (

                            <li key={item.id} className="decisao-item">
                                <div className="decisao-informacoes">
                                    <strong>{item.projeto}</strong>
                                    <span>{item.funcao}</span>
                                </div>

                                <span
                                    className="decisao-status"
                                    data-status={item.situacao}
                                >
                                    {estadosCandidatura[item.situacao]}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}

                <Link
                    to="/candidaturas"
                    className="decisoes-ver-link"
                >
                    Ver minhas candidaturas ↗
                </Link>

            </section>

            {/* TAREFAS ATRIBUÍDAS */}
            <section className="painel" id="tarefas-painel">

                <div className="tarefas-cabecalho">
                    <span className="tarefas-icone" aria-hidden="true">
                        ☑
                    </span>

                    <div className="tarefas-titulos">
                        <h3>Tarefas atribuídas</h3>
                        <p>Acompanhe suas atividades e entregas.</p>
                    </div>
                </div>

                {projetosTarefas.length === 0 ? (
                    <p>Nenhuma tarefa atribuída.</p>
                ) : (
                    <ResumoTarefas
                        projetos={projetosTarefas}
                        usuario={usuario}
                        responsaveis={
                            new Set(aceitas.map((item) => item.id))
                        }
                    />
                )}
            </section>

        </div>
    </section>
}

function ResumoTarefas({ projetos, usuario, responsaveis }) {
    const consulta = useDados(projetos.map((item) => tarefasDe(item.id, usuario)))
    if (consulta.erro) return <><p role="alert">{consulta.erro}</p>
        <button onClick={consulta.recarregar}>Recarregar tarefas</button></>
    if (!consulta.dados) return <p role="status">Carregando tarefas...</p>
    const itens = consulta.dados.flatMap((tarefas, indice) => tarefas
        .filter((item) => responsaveis.has(item.idResponsavel))
        .map((tarefa) => ({ tarefa, projeto: projetos[indice] })))
    const ordem = { EM_ANDAMENTO: 0, A_FAZER: 1, CONCLUIDA: 2 }
    itens.sort((a, b) => ordem[a.tarefa.estado] - ordem[b.tarefa.estado])


    return (
        <>
            <span
                className="tarefas-contador"
                aria-label={`${itens.length} tarefas atribuídas`}
            >
                {itens.length}
            </span>

            {itens.length === 0 ? (
                <p>Nenhuma tarefa atribuída.</p>
            ) : (
                <ul className="tarefas-resumo-lista">
                    {itens.map(({ tarefa, projeto }) => (

                        <li key={tarefa.id} className="tarefa-resumo-item">
                            <div className="tarefa-resumo-corpo">
                                <strong>{tarefa.titulo}</strong>

                                <span
                                    className="tarefa-resumo-status"
                                    data-status={tarefa.estado}
                                >
                                    {estadosTarefa[tarefa.estado]}
                                </span>
                            </div>

                            <Link
                                className="tarefa-resumo-atalho"
                                to={'/projetos/' + projeto.id + '#tarefas'}
                            >
                                {projeto.titulo} ↗
                            </Link>
                        </li>

                    ))}
                </ul>
            )}
        </>
    )

}
