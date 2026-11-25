

import { Link, useParams } from 'react-router'
import { useEffect, useState } from 'react'

function ExperienceCard() {
    const { id } = useParams()
    const [participacao, setParticipacao] = useState(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')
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

        fetch(`/api/participacoes/${id}`, {
            signal: controller.signal
        })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Não foi possível carregar a participação.')
                }

                return resposta.json()
            })

            .then(async (dados) => {
                if (controller.signal.aborted) return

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
                    '/api/usuarios',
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

            .catch((erro) => {
                if (erro.name !== 'AbortError') {
                    setErro('Erro ao carregar a participação.')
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
    }, [id])

    return (
        <section className="experience-card">
            <h2>Experience Card</h2>

            <Link to="/experiencias">
                ← Voltar para minhas experiências
            </Link>

            {carregando && (
                <p>Carregando participação...</p>
            )}

            {erro && (
                <p role="alert">{erro}</p>
            )}

            {!carregando && !erro && participacao?.status === 'ACEITA' && (
                <div>
                    <p><strong>ID:</strong> {participacao.id}</p>

                    <p>
                        <strong>Projeto:</strong>{' '}
                        {projeto ? projeto.titulo : 'Projeto não carregado'}
                    </p>

                    {projeto && (
                        <>
                            <p>
                                <strong>Descrição:</strong>{' '}
                                {projeto.descricao || 'Não informada'}
                            </p>

                            <p>
                                <strong>Objetivo:</strong>{' '}
                                {projeto.objetivo || 'Não informado'}
                            </p>

                            <p>
                                <strong>Contexto:</strong>{' '}
                                {projeto.contexto || 'Não informado'}
                            </p>

                            <p>
                                <strong>Início do projeto:</strong>{' '}
                                {projeto.dataInicio
                                    ? projeto.dataInicio.split('-').reverse().join('/')
                                    : 'Não informado'}
                            </p>

                            <p>
                                <strong>Término do projeto:</strong>{' '}
                                {projeto.dataFim
                                    ? projeto.dataFim.split('-').reverse().join('/')
                                    : 'Em andamento ou não informado'}
                            </p>

                        </>
                    )}

                    <p>
                        <strong>Participante:</strong>{' '}
                        {usuarios.find(
                            (usuario) => usuario.id === participacao.idUsuario
                        )?.nome || 'Usuário não encontrado'}
                    </p>

                    <p><strong>Papel:</strong> {participacao.papel}</p>

                    <p>
                        <strong>Responsabilidades:</strong>{' '}
                        {participacao.descricaoPapel || 'Não informadas'}
                    </p>

                    <p><strong>Status:</strong> {participacao.status}</p>

                    <h3>Contribuições registradas</h3>

                    {!contribuicoes.some(
                        (contribuicao) => contribuicao.situacao === 'SUBMETIDA'
                    ) && (
                            <p>Nenhuma contribuição submetida nesta participação.</p>
                        )}

                    {contribuicoes
                        .filter((contribuicao) => contribuicao.situacao === 'SUBMETIDA')
                        .map((contribuicao) => (
                            <article key={contribuicao.id}>
                                <h4>{contribuicao.titulo}</h4>

                                <p>
                                    <strong>Revisão atual:</strong>{' '}
                                    {contribuicao.revisao}
                                </p>

                                <p>
                                    <strong>Descrição:</strong>{' '}
                                    {contribuicao.descricao}
                                </p>

                                <p>
                                    <strong>Tecnologias:</strong>{' '}
                                    {contribuicao.tecnologias || 'Não informadas'}
                                </p>

                                <h5>Evidências</h5>

                                {!evidencias.some(
                                    (evidencia) =>
                                        evidencia.idContribuicao === contribuicao.id
                                ) && (
                                        <p>Nenhuma evidência registrada para esta contribuição.</p>
                                    )}

                                {evidencias
                                    .filter(
                                        (evidencia) =>
                                            evidencia.idContribuicao === contribuicao.id
                                    )
                                    .map((evidencia) => (
                                        <p key={evidencia.id}>
                                            <a
                                                href={evidencia.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {evidencia.titulo}
                                            </a>
                                            {' '}({evidencia.tipo})
                                        </p>
                                    ))}

                                <p>
                                    <strong>Confirmações ativas:</strong>{' '}
                                    {validacoes.filter(
                                        (validacao) =>
                                            validacao.idContribuicao === contribuicao.id &&
                                            validacao.revisaoContribuicao === contribuicao.revisao &&
                                            validacao.revogadaEm === null
                                    ).length}
                                </p>

                                {validacoes
                                    .filter(
                                        (validacao) =>
                                            validacao.idContribuicao === contribuicao.id &&
                                            validacao.revisaoContribuicao === contribuicao.revisao &&
                                            validacao.revogadaEm === null
                                    )
                                    .map((validacao) => (
                                        <p key={validacao.id}>
                                            <strong>Confirmado por:</strong>{' '}
                                            {usuarios.find(
                                                (usuario) => usuario.id === validacao.idUsuario
                                            )?.nome || 'Usuário não encontrado'}

                                            <br />

                                            <strong>Data da confirmação:</strong>{' '}
                                            {validacao.dataValidacao
                                                ? new Date(validacao.dataValidacao).toLocaleDateString('pt-BR')
                                                : 'Não informada'}
                                        </p>

                                    ))}

                                {!validacoes.some(
                                    (validacao) =>
                                        validacao.idContribuicao === contribuicao.id &&
                                        validacao.revisaoContribuicao === contribuicao.revisao &&
                                        validacao.revogadaEm === null
                                ) && (
                                        <p>
                                            Esta contribuição não possui confirmações ativas
                                            para a revisão atual.
                                        </p>
                                    )}

                            </article>
                        ))}

                </div>
            )}

            {!carregando && !erro && participacao &&
                participacao.status !== 'ACEITA' && (
                    <p>
                        Esta participação não está aceita e,
                        portanto, não possui um Experience Card disponível.
                    </p>
                )}

            {!carregando && !erro && !participacao && (
                <p>Participação não encontrada.</p>
            )}
        </section>
    )

}

export default ExperienceCard
