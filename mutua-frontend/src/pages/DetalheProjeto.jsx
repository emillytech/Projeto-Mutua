import { MiniaturaTema } from '../components/ArteMutua'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { useEffect } from 'react'
import { projetoVisitavel } from '../colaboracao'
import { api, useDados, useAcao } from '../api'
import { Feedback, Formulario } from '../components/Acoes'
import Contribuicao from '../components/Contribuicao'
import Etiqueta from '../components/Etiqueta'
import TarefasProjeto from '../components/TarefasProjeto'
import FormularioProjeto from '../components/FormularioProjeto'
import { caminhoProjetos, salvarProjeto, rotuloContextoProjeto, statusProjeto } from '../projetos'
import { conviteRespondivel, estadosParticipacao } from '../participacoes'

const camposPapel = [
    { nome: 'papel', rotulo: 'Papel', maxLength: 100 },
    { nome: 'descricaoPapel', rotulo: 'Responsabilidades', maxLength: 300, longo: true }
]

export default function DetalheProjeto({ usuarioSelecionado }) {
    const { id } = useParams()
    const navegar = useNavigate()
    const { hash } = useLocation()
    const [parametros] = useSearchParams()
    const { dados, erro, recarregar } = useDados([
        caminhoProjetos(usuarioSelecionado, id), 'participacoes', 'pessoas/nomes', 'contribuicoes', 'evidencias', 'validacoes'
    ])
    const acao = useAcao(recarregar)
    useEffect(() => {
        if (dados && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    }, [dados, hash])
    if (erro) return <section><p role="alert">{erro}</p><Link to="/projetos">Voltar para projetos</Link></section>
    if (!dados) return <section>
        <Feedback acao={acao} />
        <p role="status">Carregando projeto...</p>
    </section>

    const [projeto, participacoes, usuarios, contribuicoes, evidencias, validacoes] = dados
    const equipe = participacoes.filter((item) => item.idProjeto === projeto.id)
    const criador = projeto.idUsuario === usuarioSelecionado
    const ativo = projeto.status === 'EM_ANDAMENTO'
    const minha = equipe.find((item) => item.idUsuario === usuarioSelecionado)
    const convidados = usuarios.filter((pessoa) => !equipe.some((item) => item.idUsuario === pessoa.id)
        && pessoa.id !== projeto.idUsuario)
    const preselecionado = convidados.find((pessoa) => String(pessoa.id) === parametros.get('convidar'))
    const entregas = contribuicoes.filter((item) => equipe.some((pessoa) => pessoa.id === item.idParticipacao) &&
        (item.situacao === 'SUBMETIDA' || item.idParticipacao === minha?.id))
    const nome = (idUsuario) => usuarios.find((pessoa) => pessoa.id === idUsuario)?.nome ?? 'Usuário ' + idUsuario
    const identidade = '?idSolicitante=' + usuarioSelecionado
    const proximoStatus = projeto.status === 'RASCUNHO' ? 'EM_ANDAMENTO' : ativo ? 'CONCLUIDO' : null

    return <section className="area-interna area-projeto">
        <Link to="/projetos">Voltar para projetos</Link>
        <header className="destaque projeto-capa">
            <div className="projeto-identidade"><h2>{projeto.titulo}</h2>
            {minha?.status === 'ACEITA' && minha.papel && <p className="papel-projeto">Seu papel · {minha.papel}</p>}
            <p><strong>Descrição:</strong> {projeto.descricao}</p>
            <p><strong>Objetivo:</strong> {projeto.objetivo}</p>
            <p><strong>Contexto:</strong> {rotuloContextoProjeto(projeto.contexto)}</p>
            <p><Etiqueta estado={projeto.status}>{statusProjeto[projeto.status] ?? projeto.status}</Etiqueta></p>
            <p><strong>Criador:</strong> <Link to={'/pessoas/' + projeto.idUsuario}>{nome(projeto.idUsuario)}</Link></p></div>
            <MiniaturaTema texto={[projeto.titulo, projeto.descricao, projeto.objetivo].join(' ')} />
        </header>
        {criador && <p><Link className="acao secundaria" to={`/projetos/${projeto.id}/vagas`}>Gerenciar vagas</Link></p>}
        <nav aria-label="Seções do projeto" className="etiquetas projeto-atalhos">
            <a className="acao secundaria" href="#equipe-projeto">Equipe</a>
            {minha?.status === 'ACEITA' && projetoVisitavel(projeto) &&
                <a className="acao secundaria" href="#minha-jornada">Minha Jornada</a>}
            {(criador || minha?.status === 'ACEITA') &&
                <a className="acao secundaria" href="#tarefas">Tarefas</a>}
            <a className="acao secundaria" href="#contribuicoes-projeto">Contribuições</a>
        </nav>
        <Feedback acao={acao} />
        {criador && <>
            <details>
                <summary>Editar projeto</summary>
                <FormularioProjeto projeto={projeto} idUsuario={usuarioSelecionado} acao={acao} />
            </details>
            {proximoStatus && <button disabled={acao.ocupado} onClick={() => {
                if (ativo && !window.confirm('Concluir o projeto e encerrar novos convites e contribuições?')) return
                acao.executar(() => salvarProjeto(projeto, usuarioSelecionado, { ...projeto, status: proximoStatus }),
                    ativo ? 'Projeto concluído.' : 'Projeto ativado.')
            }}>{ativo ? 'Concluir projeto' : 'Ativar projeto'}</button>}
            {equipe.every((item) => item.idUsuario === projeto.idUsuario) &&
                !contribuicoes.some((item) => equipe.some((pessoa) => pessoa.id === item.idParticipacao)) &&
                <div>
                    <p id="condicoes-exclusao-projeto">
                        A exclusão depende da verificação de participantes, contribuições, tarefas e vagas, inclusive encerradas.
                    </p>
                    <button type="button" className="acao-risco" disabled={acao.ocupado}
                        aria-describedby="condicoes-exclusao-projeto" onClick={() => {
                            if (window.confirm('Solicitar a exclusão deste projeto?')) acao.executar(
                                () => api('projetos/' + projeto.id + '?idUsuario=' + usuarioSelecionado, 'DELETE'),
                                'Projeto excluído.', () => navegar('/projetos'),
                                'O projeto não pode ser excluído porque tem vínculos registrados. Confira a equipe, as contribuições, as tarefas e as vagas, inclusive as encerradas.')
                        }}>Excluir projeto</button>
                </div>}
        </>}
        <div className="workspace-projeto">
        <aside className="workspace-equipe" aria-label="Equipe e informações">
        <div id="equipe-projeto" className="participantes-projeto">
            <h3>Participações no projeto</h3>
            {criador && ativo && (convidados.length ? <details id="convite" key={preselecionado?.id ?? 'equipe'} open={Boolean(preselecionado)}>
                <summary>Convidar participante</summary>
                <Formulario campos={[{ nome: 'idUsuario', rotulo: 'Usuário convidado', required: true,
                    opcoes: convidados.map((pessoa) => [pessoa.id, pessoa.nome]) }, ...camposPapel]}
                    valores={{ idUsuario: preselecionado?.id }} acao={acao} botao="Enviar convite" onSalvar={({ idUsuario, ...papel }) => acao.executar(
                        () => api('participacoes' + identidade, 'POST',
                            { ...papel, idProjeto: projeto.id, idUsuario: Number(idUsuario) }), 'Convite enviado.')} />
            </details> : <p>Todos os usuários disponíveis já têm uma participação neste projeto.</p>)}
            {!equipe.length && <p>Nenhuma participação encontrada.</p>}
            <div className="lista-participantes">
                {equipe.map((item) => <article key={item.id}>
                    <h4><Link to={'/pessoas/' + item.idUsuario}>{nome(item.idUsuario)}</Link></h4>
                    <p>{item.papel} · <Etiqueta estado={item.status}>{estadosParticipacao[item.status] ?? item.status}</Etiqueta></p>
                    <p>{item.descricaoPapel}</p>
                    {item.id === minha?.id && conviteRespondivel(item, projeto) &&
                        <Link to="/participacoes">Responder ao convite</Link>}
                    {item.id === minha?.id && item.status === 'ACEITA' && projetoVisitavel(projeto) &&
                        <Link to={'/experiencias/' + item.id}>Ver Experience Card</Link>}
                    {criador && item.idUsuario !== projeto.idUsuario && item.status !== 'REMOVIDA' && <>
                        <details>
                            <summary>Editar papel</summary>
                            <Formulario campos={camposPapel} valores={item} acao={acao} botao="Salvar papel"
                                onSalvar={(papel) => acao.executar(
                                    () => api('participacoes/' + item.id + identidade, 'PUT', papel), 'Papel atualizado.')} />
                        </details>
                        <button disabled={acao.ocupado} onClick={() => {
                            if (window.confirm('Remover esta participação?')) acao.executar(
                                () => api('participacoes/' + item.id + identidade, 'DELETE'), 'Participação removida.')
                        }}>Remover participação</button>
                    </>}
                </article>)}
            </div>
        </div>
        <section className="workspace-dados" aria-label="Informações do projeto">
            <h3>Informações do projeto</h3>
            <p><strong>Contexto</strong> {rotuloContextoProjeto(projeto.contexto)}</p>
            {projeto.dataInicio && <p><strong>Início</strong> {projeto.dataInicio.split('-').reverse().join('/')}</p>}
            {projeto.dataFim && <p><strong>Término</strong> {projeto.dataFim.split('-').reverse().join('/')}</p>}
        </section>
        </aside>
        <div className="workspace-principal">
        {(criador || minha?.status === 'ACEITA') && <TarefasProjeto key={projeto.id}
            projeto={projeto} usuario={usuarioSelecionado} criador={criador} minha={minha}
            equipe={equipe} nome={nome} entregas={entregas} validacoes={validacoes} />}

        <section className="projeto-entregas">
        <h3 id="contribuicoes-projeto">Contribuições do projeto</h3>
        {ativo && minha?.status === 'ACEITA' && <Link to={'/contribuicoes?projeto=' + projeto.id}>
            Registrar contribuição neste projeto
        </Link>}
        {!entregas.length && <p>Nenhuma contribuição disponível.</p>}
        {entregas.map((item) => <Contribuicao key={item.id} item={item} projeto={projeto}
            autor={equipe.find((pessoa) => pessoa.id === item.idParticipacao)}
            usuario={{ id: usuarioSelecionado, aceito: minha?.status === 'ACEITA' }} usuarios={usuarios}
            evidencias={evidencias.filter((evidencia) => evidencia.idContribuicao === item.id)}
            validacoes={validacoes.filter((validacao) => validacao.idContribuicao === item.id)} acao={acao} />)}
        </section>
        </div></div>
    </section>
}
