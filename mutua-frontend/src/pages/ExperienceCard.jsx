import { CenaMutua } from '../components/ArteMutua'
import { Link, useParams } from 'react-router'
import { useEffect, useState } from 'react'
import Etiqueta from '../components/Etiqueta'
import { rotuloTipoEvidencia } from '../colaboracao'
import { rotuloContextoProjeto } from '../projetos'
import { validacoesAtuais } from '../validacoes'

function Cartao({ id }) {
    const [participacao, setParticipacao] = useState(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')
    const [tentativa, setTentativa] = useState(0)
    const [projeto, setProjeto] = useState(null)
    const [contribuicoes, setContribuicoes] = useState([])
    const [evidencias, setEvidencias] = useState([])
    const [validacoes, setValidacoes] = useState([])
    const [usuarios, setUsuarios] = useState([])

    useEffect(() => {
        const controller = new AbortController()

        setCarregando(true)
        setErro('')
        setParticipacao(null)
        setProjeto(null)
        setContribuicoes([])
        setEvidencias([])
        setValidacoes([])
        setUsuarios([])

        fetch(`/api/participacoes/${id}/experience-card`, {
            signal: controller.signal
        })
            .then((resposta) => {
                if (resposta.status === 404) return null

                if (!resposta.ok) {
                    throw new Error('Não foi possível carregar a participação.')
                }

                return resposta.json()
            })

            .then(async (dados) => {
                if (controller.signal.aborted || !dados) return

                setParticipacao(dados)

                const respostaProjeto = await fetch(
                    `/api/projetos/${dados.idProjeto}`,
                    { signal: controller.signal }
                )

                if (!respostaProjeto.ok) {
                    throw new Error('Não foi possível carregar o projeto.')
                }

                const dadosProjeto = await respostaProjeto.json()

                if (!controller.signal.aborted) {
                    setProjeto(dadosProjeto)
                }

                const respostaContribuicoes = await fetch(
                    '/api/contribuicoes',
                    { signal: controller.signal }
                )

                if (!respostaContribuicoes.ok) {
                    throw new Error('Não foi possível carregar as contribuições.')
                }

                const todasContribuicoes = await respostaContribuicoes.json()

                const contribuicoesDaParticipacao = todasContribuicoes.filter(
                    (contribuicao) =>
                        contribuicao.idParticipacao === Number(id)
                )

                if (!controller.signal.aborted) {
                    setContribuicoes(contribuicoesDaParticipacao)
                }

                const respostaEvidencias = await fetch(
                    '/api/evidencias',
                    { signal: controller.signal }
                )

                if (!respostaEvidencias.ok) {
                    throw new Error('Não foi possível carregar as evidências.')
                }

                const todasEvidencias = await respostaEvidencias.json()

                const idsContribuicoes = contribuicoesDaParticipacao.map(
                    (contribuicao) => contribuicao.id
                )

                const evidenciasDaParticipacao = todasEvidencias.filter(
                    (evidencia) =>
                        idsContribuicoes.includes(evidencia.idContribuicao)
                )

                if (!controller.signal.aborted) {
                    setEvidencias(evidenciasDaParticipacao)
                }

                const respostaValidacoes = await fetch(
                    '/api/validacoes',
                    { signal: controller.signal }
                )

                if (!respostaValidacoes.ok) {
                    throw new Error('Não foi possível carregar as validações.')
                }

                const todasValidacoes = await respostaValidacoes.json()

                const validacoesDaParticipacao = todasValidacoes.filter(
                    (validacao) =>
                        idsContribuicoes.includes(validacao.idContribuicao)
                )

                if (!controller.signal.aborted) {
                    setValidacoes(validacoesDaParticipacao)
                }

                const respostaUsuarios = await fetch(
                    '/api/pessoas/nomes',
                    { signal: controller.signal }
                )

                if (!respostaUsuarios.ok) {
                    throw new Error('Não foi possível carregar os usuários.')
                }

                const todosUsuarios = await respostaUsuarios.json()

                if (!controller.signal.aborted) {
                    setUsuarios(todosUsuarios)
                }

            })

            .catch(() => {
                if (!controller.signal.aborted) {
                    setErro('Não foi possível carregar o Experience Card agora.')
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false)
                }
            })

        return () => {
            controller.abort()
        }
    }, [id, tentativa])

    const entregas = contribuicoes.filter((item) => item.situacao === 'SUBMETIDA')
    const nome = (id) => usuarios.find((usuario) => usuario.id === id)?.nome
    const formatarData = (data) => data?.split('-').reverse().join('/')

    return <section className="experience-card">
        <Link to="/experiencias">← Voltar para minhas experiências</Link>
        <h2>Experience Card</h2>
        {carregando && <p role="status">Carregando Experience Card...</p>}
        {erro && <>
            <p role="alert">{erro}</p>
            <button type="button" onClick={() => setTentativa((atual) => atual + 1)}>Tentar novamente</button>
        </>}
        {!carregando && !erro && !participacao &&
            <p className="aviso">Experience Card indisponível para esta participação.</p>}

        {!carregando && !erro && participacao && <div className="card-conteudo">
            <header className="card-cabecalho" data-cena="experiencia">
                <div className="cabecalho-texto">
                <h3><Link to={'/pessoas/' + participacao.idUsuario}>{nome(participacao.idUsuario) || 'Ver perfil'}</Link></h3>
                {participacao.papel && <p><Etiqueta>{participacao.papel}</Etiqueta></p>}
                <h4>{projeto ? <Link to={'/projetos/' + projeto.id}>{projeto.titulo}</Link> : 'Projeto indisponível'}</h4>
                {projeto?.descricao && <p>{projeto.descricao}</p>}
                </div>
                <CenaMutua nome="experiencia" />
            </header>

            <div className="card-corpo">
            <aside className="painel card-metadados" aria-label="Contexto profissional">
                <h3>Sobre a experiência</h3>
                {projeto?.contexto && <p><strong>Contexto</strong><br />{rotuloContextoProjeto(projeto.contexto)}</p>}
                {projeto?.objetivo && <p><strong>Objetivo</strong><br />{projeto.objetivo}</p>}
                {(projeto?.dataInicio || projeto?.dataFim) && <p><strong>Período</strong><br />
                    {formatarData(projeto.dataInicio) || 'Início não informado'} ·{' '}
                    {formatarData(projeto.dataFim) || 'Término não informado'}</p>}
                {participacao.descricaoPapel && <p><strong>Responsabilidades</strong><br />{participacao.descricaoPapel}</p>}
                <p><strong>Participação</strong> <Etiqueta estado={participacao.status}>Aceita</Etiqueta><br />
                    <small>Registro {participacao.id}</small></p>
            </aside>

            <section className="entregas-card">
                <h3>Contribuições registradas</h3>
                {entregas.length === 0 && <p className="aviso">Nenhuma contribuição submetida nesta participação.</p>}
                {entregas.map((entrega) => {
                    const atuais = validacoesAtuais(entrega, validacoes)
                    const provas = evidencias.filter((prova) => prova.idContribuicao === entrega.id)
                    return <article key={entrega.id} className="entrega-card">
                        <h4>{entrega.titulo}</h4>
                        <div className="etiquetas">
                            <Etiqueta tom={atuais.length ? 'positivo' : 'pendente'}>
                                {atuais.length ? 'Confirmada pela equipe' : 'Submetida · sem confirmação ativa'}
                            </Etiqueta>
                            <Etiqueta tom="neutro">Revisão {entrega.revisao}</Etiqueta>
                        </div>
                        <p>{entrega.descricao}</p>
                        {entrega.tecnologias && <p className="etiquetas"><strong>Tecnologias usadas</strong> <Etiqueta>{entrega.tecnologias}</Etiqueta></p>}
                        <div className="entrega-documentacao">
                        <section><h5>Evidências</h5>
                        {provas.length ? <ul>{provas.map((prova) => <li key={prova.id}>
                            <a href={prova.url} target="_blank" rel="noopener noreferrer">{prova.titulo}</a>
                            {' '}({rotuloTipoEvidencia(prova.tipo)})
                        </li>)}</ul> : <p>Nenhuma evidência registrada para esta contribuição.</p>}
                        </section><section><p className="confirmacoes-card"><strong>Confirmações ativas:</strong> {atuais.length}</p>
                        {validacoes.some((validacao) => validacao.idContribuicao === entrega.id &&
                            validacao.revisaoContribuicao === entrega.revisao && validacao.revogadaEm != null) &&
                            <p>Há confirmação revogada nesta revisão.</p>}
                        {atuais.length > 0 && <ul>{atuais.map((validacao) => <li key={validacao.id}>
                            <strong>Confirmado por</strong> {nome(validacao.idUsuario) || 'Usuário não encontrado'}
                            {validacao.dataValidacao && <> · {new Date(validacao.dataValidacao).toLocaleDateString('pt-BR')}</>}
                        </li>)}</ul>}
                        </section></div>
                    </article>
                })}
            </section>
            </div>
        </div>}
    </section>
}

export default function ExperienceCard() {
    const { id } = useParams()
    return <Cartao key={id} id={id} />
}
