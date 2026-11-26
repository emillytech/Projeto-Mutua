import { Link } from 'react-router'
import { api, useAcao, useDados } from '../api'
import Etiqueta from './Etiqueta'
import MinhaJornada from './MinhaJornada'
import { projetoVisitavel, estadosTarefa as estados, tarefasDe } from '../colaboracao'
import { Feedback, Formulario } from './Acoes'

const opcoesEstado = Object.entries(estados)
const campoEstado = { nome: 'estado', rotulo: 'Estado', opcoes: opcoesEstado, required: true }

function FormularioTarefa({ equipe, tarefa, acao, onSalvar }) {
    const campos = [
        { nome: 'titulo', rotulo: 'Título da tarefa', maxLength: 150, required: true },
        { nome: 'descricao', rotulo: 'Descrição da tarefa', maxLength: 1000, required: true, longo: true },
        { nome: 'idResponsavel', rotulo: 'Responsável', required: true, opcoes: [['sem', 'Sem responsável'], ...equipe] },
        campoEstado,
        { nome: 'prazo', rotulo: 'Prazo (opcional)', type: 'date' }
    ]
    return <Formulario campos={campos} acao={acao} valores={{ estado: 'A_FAZER', ...tarefa, idResponsavel: tarefa?.idResponsavel ?? 'sem' }}
        botao={tarefa ? 'Salvar tarefa' : 'Cadastrar tarefa'}
        onSalvar={(dados) => onSalvar({
            ...dados, prazo: dados.prazo || null,
            idResponsavel: Number(dados.idResponsavel) || null
        })} />
}

export default function TarefasProjeto({ projeto, usuario, criador, minha, equipe, nome, entregas, validacoes }) {
    const caminho = 'projetos/' + projeto.id + '/tarefas'
    const identidade = '?idSolicitante=' + usuario
    const consulta = useDados([tarefasDe(projeto.id, usuario)])
    const acao = useAcao(consulta.recarregar)
    const tarefas = consulta.dados?.[0]
    const ativo = projeto.status === 'EM_ANDAMENTO'
    const aceitos = equipe.filter((item) => item.status === 'ACEITA')
        .map((item) => [item.id, nome(item.idUsuario)])

    function salvar(tarefa, dados) {
        acao.executar(
            () => api(caminho + (tarefa ? '/' + tarefa.id : '') + identidade, tarefa ? 'PUT' : 'POST', dados),
            tarefa ? 'Tarefa atualizada.' : 'Tarefa cadastrada.'
        )
    }

    function alterar(tarefa, campo, dados, mensagem) {
        acao.executar(() => api(caminho + '/' + tarefa.id + '/' + campo + identidade, 'PATCH', dados), mensagem)
    }

    function remover(tarefa) {
        if (window.confirm('Excluir esta tarefa?')) {
            acao.executar(() => api(caminho + '/' + tarefa.id + identidade, 'DELETE'), 'Tarefa excluída.')
        }
    }

    return <>
        {minha?.status === 'ACEITA' && projetoVisitavel(projeto) && <MinhaJornada
            projeto={projeto} usuario={usuario} participacao={minha} tarefas={tarefas}
            entregas={entregas} validacoes={validacoes} />}
        <section id="tarefas" aria-labelledby="titulo-tarefas">
        <h3 id="titulo-tarefas">Tarefas do projeto</h3>
        <Feedback acao={acao} />
        {!ativo && <p>As tarefas podem ser alteradas enquanto o projeto estiver em andamento.</p>}
        {criador && ativo && <details>
            <summary>Nova tarefa</summary>
            <FormularioTarefa equipe={aceitos} acao={acao} onSalvar={(dados) => salvar(null, dados)} />
        </details>}
        {consulta.erro ? <><p role="alert">{consulta.erro}</p>
            <button onClick={consulta.recarregar}>Recarregar tarefas</button></> :
            !tarefas ? <p role="status">Carregando tarefas...</p> :
                <div className="quadro-tarefas">
                    {opcoesEstado.map(([estado, rotulo]) => {
                        const grupo = tarefas.filter((tarefa) => tarefa.estado === estado)
                        return <section key={estado} aria-label={rotulo}>
                            <h4><span aria-hidden="true" className="icone-coluna">{estado === 'A_FAZER' ? '○' : estado === 'EM_ANDAMENTO' ? '◐' : '✓'}</span> <Etiqueta estado={estado}>{rotulo}</Etiqueta> <span className="total-coluna" aria-label={grupo.length + ' tarefas'}>{grupo.length}</span></h4>
                            {grupo.length === 0 && <p>Nenhuma tarefa.</p>}
                            {grupo.map((tarefa) => {
                                const responsavel = equipe.find((item) => item.id === tarefa.idResponsavel)
                                const propria = minha?.id === tarefa.idResponsavel
                                const entrega = entregas.find((item) => item.id === tarefa.idContribuicao)
                                const opcoes = entregas.filter((item) => criador || item.idParticipacao === minha?.id)
                                const podeVincular = ativo && (criador || (propria && estado === 'CONCLUIDA'))
                                return <article key={tarefa.id}>
                                    <h5>{tarefa.titulo}</h5>
                                    <p>{tarefa.descricao}</p>
                                    <p><strong>Responsável</strong> {responsavel ? nome(responsavel.idUsuario) : 'Sem responsável'}
                                        {responsavel && responsavel.status !== 'ACEITA' && ' (fora da equipe)'}</p>
                                    {tarefa.prazo && <p><strong>Prazo</strong> {tarefa.prazo.split('-').reverse().join('/')}</p>}
                                    {tarefa.idContribuicao && <p><strong>Contribuição vinculada</strong> {entrega?.titulo}</p>}
                                    {ativo && criador && <>
                                        <details>
                                            <summary>Editar tarefa</summary>
                                            <FormularioTarefa equipe={aceitos} tarefa={tarefa} acao={acao}
                                                onSalvar={(dados) => salvar(tarefa, dados)} />
                                        </details>
                                        <button className="acao-risco" disabled={acao.ocupado} onClick={() => remover(tarefa)}>Excluir tarefa</button>
                                    </>}
                                    {ativo && !criador && propria && <Formulario campos={[campoEstado]} acao={acao}
                                        valores={tarefa} botao="Atualizar estado"
                                        onSalvar={(dados) => alterar(tarefa, 'estado', dados, 'Estado atualizado.')} />}
                                    {podeVincular && <details>
                                        <summary>Vincular contribuição</summary>
                                        {propria && estado === 'CONCLUIDA' && <p>
                                            <Link to={'/contribuicoes?projeto=' + projeto.id}>Registrar contribuição</Link>
                                            {' e depois voltar para vinculá-la à tarefa.'}</p>}
                                        {opcoes.length > 0 && <Formulario acao={acao}
                                            campos={[{ nome: 'idContribuicao', rotulo: 'Contribuição existente', required: true,
                                                opcoes: opcoes.map((item) => [item.id, item.titulo]) }]}
                                            valores={tarefa} botao="Salvar vínculo"
                                            onSalvar={(dados) => alterar(tarefa, 'contribuicao',
                                                { idContribuicao: Number(dados.idContribuicao) }, 'Contribuição vinculada.')} />}
                                        {tarefa.idContribuicao && <button disabled={acao.ocupado} onClick={() =>
                                            alterar(tarefa, 'contribuicao', { idContribuicao: null }, 'Vínculo removido.')}>
                                            Remover vínculo
                                        </button>}
                                    </details>}
                                </article>
                            })}
                        </section>
                    })}
                </div>}
        </section>
    </>
}
