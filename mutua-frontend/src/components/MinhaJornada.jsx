import { Link } from 'react-router'
import { useDados } from '../api'
import { aguardaConfirmacao, candidaturasDe, documentadas } from '../colaboracao'

export default function MinhaJornada({ projeto, usuario, participacao, tarefas, entregas, validacoes }) {
    const { dados, erro, recarregar } = useDados([candidaturasDe(usuario)])
    const candidatura = dados?.[0].some((item) =>
        item.idProjeto === projeto.id && item.situacao === 'ACEITA')
    const submetidas = documentadas(entregas, new Set([participacao.id]))
    const concluidas = tarefas?.filter((item) =>
        item.idResponsavel === participacao.id && item.estado === 'CONCLUIDA') ?? []
    const minhaConfirmacao = submetidas.some((item) => !aguardaConfirmacao(item, validacoes))

    return <section id="minha-jornada">
        <h3>Minha Jornada</h3>
        <ol>
            {candidatura ? <li>Candidatura aceita</li> :
                dados && projeto.idUsuario !== usuario && participacao.dataResposta && <li>Convite aceito</li>}
            <li>Entrada na equipe</li>
            {concluidas.length > 0 && <li><a href="#tarefas">Tarefa concluída</a></li>}
            {submetidas.length > 0 && <li>Contribuição submetida</li>}
            {minhaConfirmacao && <li>Confirmação recebida</li>}
        </ol>
        {erro && <><p role="alert">{erro}</p><button onClick={recarregar}>Recarregar candidaturas</button></>}
        <Link to={'/experiencias/' + participacao.id}>Ver meu Experience Card</Link>
    </section>
}
