import { CenaMutua } from './ArteMutua'
import { Link } from 'react-router'
import Etiqueta from './Etiqueta'
import { useDados } from '../api'
import { aguardaConfirmacao, candidaturasDe, documentadas } from '../colaboracao'

export default function MinhaJornada({ projeto, usuario, participacao, tarefas, entregas, validacoes }) {
    const { dados, erro, recarregar } = useDados([candidaturasDe(usuario)])
    const candidatura = dados?.[0].some((item) =>
        item.idProjeto === projeto.id && item.situacao === 'ACEITA')
    const submetidas = documentadas(entregas, new Set([participacao.id]))
    const concluidas = tarefas?.filter((item) =>
        item.idResponsavel === participacao.id && item.estado === 'CONCLUIDA') ?? []
    const tarefaEmAberto = tarefas?.some((item) =>
        item.idResponsavel === participacao.id && item.estado !== 'CONCLUIDA')
    const confirmacaoPendente = submetidas.some((item) => aguardaConfirmacao(item, validacoes))
    const minhaConfirmacao = submetidas.some((item) => !aguardaConfirmacao(item, validacoes))

    return <section id="minha-jornada" className="painel">
        <h3>Minha Jornada</h3>
        <div className="percurso-jornada">
        <CenaMutua nome="trilha" />
        <ol className="linha-jornada">
            {candidatura ? <li data-marco="concluido" data-icone="↗">Candidatura aceita</li> :
                dados && projeto.idUsuario !== usuario && participacao.dataResposta && <li data-marco="concluido" data-icone="↗">Convite aceito</li>}
            <li data-marco="concluido" data-icone="+">Entrada na equipe</li>
            {concluidas.length > 0 && <li data-marco="concluido" data-icone="✓"><a href="#tarefas">Tarefa concluída</a></li>}
            {submetidas.length > 0 && <li data-marco="concluido" data-icone="↑">Contribuição submetida</li>}
            {minhaConfirmacao && <li data-marco="concluido" data-icone="✓">Confirmação recebida</li>}
        </ol>
        </div>
        {(tarefaEmAberto || confirmacaoPendente) && <p className="marcos-pendentes">
            {tarefaEmAberto && <Etiqueta tom="pendente">Tarefa em aberto</Etiqueta>}
            {confirmacaoPendente && <Etiqueta tom="pendente">Confirmação pendente</Etiqueta>}
        </p>}
        {erro && <><p role="alert">{erro}</p><button onClick={recarregar}>Recarregar candidaturas</button></>}
        <Link className="acao secundaria" to={'/experiencias/' + participacao.id}>Ver meu Experience Card</Link>
    </section>
}
