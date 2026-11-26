import { Link } from 'react-router'
import { useDados } from '../api'
import { aguardaConfirmacao, candidaturasDe, documentadas, estadosCandidatura,
    estadosTarefa, projetoVisitavel, tarefasDe } from '../colaboracao'

export default function Inicio({ usuarioSelecionado }) {
    return usuarioSelecionado === null ? <section>
        <h2>Colabore em projetos e documente seu trabalho</h2>
        <p>Encontre oportunidades, participe de uma equipe e reúna contribuições, evidências e confirmações.</p>
        <Link to="/explorar">Explorar oportunidades</Link>
    </section> : <Painel usuario={usuarioSelecionado} />
}

function Painel({ usuario }) {
    const consulta = useDados([
        'projetos', 'participacoes', 'contribuicoes', 'validacoes',
        'pessoas/' + usuario, candidaturasDe(usuario)
    ])
    if (consulta.erro) return <section>
        <h2>Início</h2><p role="alert">{consulta.erro}</p>
        <button onClick={consulta.recarregar}>Recarregar painel</button>
    </section>
    if (!consulta.dados) return <p role="status">Carregando seu painel...</p>

    const [projetos, participacoes, contribuicoes, validacoes, perfil, candidaturas] = consulta.dados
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

    return <section>
        <h2>Olá, {perfil.pessoa.nome}</h2>
        <section>
            <h3>Próximas ações</h3>
            <ul>
                <li><Link to="/participacoes">Convites pendentes ({convites.length})</Link></li>
                <li><Link to="/candidaturas">Candidaturas pendentes ({pendentes.length})</Link></li>
                <li><Link to="/contribuicoes">Contribuições aguardando confirmação ({aguardando.length})</Link></li>
                <li><Link to="/experiencias">Experiências documentadas ({experiencias.size})</Link></li>
                <li><Link to="/explorar">Explorar oportunidades</Link></li>
            </ul>
        </section>
        <section>
            <h3>Seus projetos</h3>
            <p>Projetos criados: {criados.length}</p>
            <p>Participações em projetos em andamento: {ativos.length}</p>
            <Link to="/projetos">Ver meus projetos</Link>
            {ativos.length > 0 && <ul>{ativos.map((projeto) => <li key={projeto.id}>
                <Link to={'/projetos/' + projeto.id}>{projeto.titulo}</Link>
                {' · '}<Link to={'/projetos/' + projeto.id + '#minha-jornada'}>Minha Jornada em {projeto.titulo}</Link>
            </li>)}</ul>}
        </section>
        <section>
            <h3>Decisões recebidas ({decisoes.length})</h3>
            {decisoes.length === 0 ? <p>Nenhuma decisão recebida.</p> : <ul>{decisoes.map((item) =>
                <li key={item.id}>{item.projeto} · {item.funcao} · {estadosCandidatura[item.situacao]}</li>
            )}</ul>}
            <Link to="/candidaturas">Ver minhas candidaturas</Link>
        </section>
        <section>
            <h3>Tarefas atribuídas</h3>
            {projetosTarefas.length === 0 ? <p>Nenhuma tarefa atribuída.</p> :
                <ResumoTarefas projetos={projetosTarefas} usuario={usuario}
                    responsaveis={new Set(aceitas.map((item) => item.id))} />}
        </section>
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
    return itens.length === 0 ? <p>Nenhuma tarefa atribuída.</p> :
        <ul>{itens.map(({ tarefa, projeto }) => <li key={tarefa.id}>
            {tarefa.titulo} · {estadosTarefa[tarefa.estado]} ·{' '}
            <Link to={'/projetos/' + projeto.id + '#tarefas'}>{projeto.titulo}</Link>
        </li>)}</ul>
}
