import { CenaMutua } from '../components/ArteMutua'
import { Link } from 'react-router'
import EntradaMutua from '../components/EntradaMutua'
import { useDados } from '../api'
import { aguardaConfirmacao, candidaturasDe, documentadas, estadosCandidatura,
    estadosTarefa, projetoVisitavel, tarefasDe } from '../colaboracao'

export default function Inicio({ usuarioSelecionado }) {
    return usuarioSelecionado === null ? <EntradaMutua /> : <Painel usuario={usuarioSelecionado} />
}

function Painel({ usuario }) {
    const consulta = useDados([
        'projetos', 'participacoes', 'contribuicoes', 'validacoes', 'evidencias',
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
    const convites = minhas.filter((item) => item.status === 'PENDENTE')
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
        { destino: '/participacoes', titulo: 'Convites pendentes', quantidade: convites.length },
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
        <section className="painel-proximas">
            <h3>Próximas ações</h3>
            <ul className="acoes-painel">
                {prioridades.map(({ destino, titulo, quantidade }) => <li key={titulo} className="acao-prioritaria">
                    <Link to={destino}>{titulo} ({quantidade})</Link>
                </li>)}
                {prioridades.length === 0 && <li>Nenhuma pendência no momento.</li>}
            </ul>
            <nav className="atalhos-atividade" aria-label="Atalhos do painel">
                {atalhos.map(({ destino, titulo, quantidade }) => <Link key={titulo} to={destino}>{titulo} ({quantidade})</Link>)}
                <Link to="/explorar">Explorar oportunidades</Link>
            </nav>
        </section>
        <div className="grade-paineis atividade-painel">
            <section className="painel">
                <h3>Seus projetos</h3>
                <Link to="/projetos">Ver meus projetos</Link>
                {ativos.length > 0 && <ul className="lista-atividade">{ativos.map((projeto) => <li key={projeto.id}>
                    <Link to={'/projetos/' + projeto.id}>{projeto.titulo}</Link>
                    <p>{aceitas.find((item) => item.idProjeto === projeto.id)?.papel || 'Participante'} · Em andamento</p>
                    <Link to={'/projetos/' + projeto.id + '#minha-jornada'}>Minha Jornada em {projeto.titulo}</Link>
                </li>)}</ul>}
            </section>
            <section className="painel">
                <h3>Decisões recebidas ({decisoes.length})</h3>
                {decisoes.length === 0 ? <p>Nenhuma decisão recebida.</p> : <ul className="lista-atividade">{decisoes.map((item) =>
                    <li key={item.id}>{item.projeto} · {item.funcao} · {estadosCandidatura[item.situacao]}</li>
                )}</ul>}
                <Link to="/candidaturas">Ver minhas candidaturas</Link>
            </section>
            <section className="painel" id="tarefas-painel">
                <h3>Tarefas atribuídas</h3>
                {projetosTarefas.length === 0 ? <p>Nenhuma tarefa atribuída.</p> :
                    <ResumoTarefas projetos={projetosTarefas} usuario={usuario}
                        responsaveis={new Set(aceitas.map((item) => item.id))} />}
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
    return itens.length === 0 ? <p>Nenhuma tarefa atribuída.</p> :
        <><p className="total-tarefas"><strong>{itens.length}</strong> no seu quadro</p>
        <ul className="lista-atividade">{itens.map(({ tarefa, projeto }) => <li key={tarefa.id}>
            {tarefa.titulo} · {estadosTarefa[tarefa.estado]} ·{' '}
            <Link to={'/projetos/' + projeto.id + '#tarefas'}>{projeto.titulo}</Link>
        </li>)}</ul></>
}
