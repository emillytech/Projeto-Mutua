
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ContagemValidacoes from '../components/ContagemValidacoes'

function Contribuicoes({ usuarioSelecionado }) {
    const [contribuicoes, setContribuicoes] = useState([])
    const [evidencias, setEvidencias] = useState([])
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState('')
    const [submetendoId, setSubmetendoId] = useState(null)
    const [mensagemSubmissao, setMensagemSubmissao] = useState('')
    const [formularioEvidencia, setFormularioEvidencia] = useState({
        idContribuicao: null,
        tipo: '',
        titulo: '',
        url: '',
        descricao: ''
    })

    const [salvandoEvidencia, setSalvandoEvidencia] = useState(false)
    const [mensagemEvidencia, setMensagemEvidencia] = useState('')

    useEffect(() => {
        if (usuarioSelecionado === null) {
            setContribuicoes([])
            setErro('')
            setCarregando(false)
            return
        }

        let cancelado = false

        setCarregando(true)
        setErro('')
        setContribuicoes([])

        Promise.all([
            fetch('/api/contribuicoes'),
            fetch('/api/participacoes')
        ])
            .then(async ([respostaContribuicoes, respostaParticipacoes]) => {
                if (!respostaContribuicoes.ok || !respostaParticipacoes.ok) {
                    throw new Error('Erro ao buscar contribuições')
                }

                return Promise.all([
                    respostaContribuicoes.json(),
                    respostaParticipacoes.json()
                ])
            })
            .then(([dadosContribuicoes, dadosParticipacoes]) => {
                const minhasParticipacoes = dadosParticipacoes
                    .filter((participacao) =>
                        participacao.idUsuario === usuarioSelecionado
                    )
                    .map((participacao) => participacao.id)

                const minhasContribuicoes = dadosContribuicoes
                    .filter((contribuicao) =>
                        minhasParticipacoes.includes(contribuicao.idParticipacao)
                    )
                    .map((contribuicao) => ({
                        ...contribuicao,
                        idProjeto: dadosParticipacoes.find(
                            (participacao) =>
                                participacao.id === contribuicao.idParticipacao
                        )?.idProjeto
                    }))

                if (!cancelado) {
                    setContribuicoes(minhasContribuicoes)
                }
            })
            .catch(() => {
                if (!cancelado) {
                    setErro('Não foi possível carregar as contribuições.')
                }
            })
            .finally(() => {
                if (!cancelado) {
                    setCarregando(false)
                }
            })

        return () => {
            cancelado = true
        }
    }, [usuarioSelecionado])

    useEffect(() => {
        let cancelado = false

        fetch('/api/evidencias')
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar evidências')
                }

                return resposta.json()
            })
            .then((dados) => {
                if (!cancelado) {
                    setEvidencias(dados)
                }
            })
            .catch((erro) => {
                console.error('Erro ao carregar evidências:', erro)
            })

        return () => {
            cancelado = true
        }
    }, [])

    const abrirFormularioEvidencia = (idContribuicao) => {
        setFormularioEvidencia({
            idContribuicao: idContribuicao,
            tipo: '',
            titulo: '',
            url: '',
            descricao: ''
        })

        setMensagemEvidencia('')
    }

    const salvarEvidencia = async () => {
        if (salvandoEvidencia || usuarioSelecionado === null) {
            return
        }

        if (
            formularioEvidencia.idContribuicao === null ||
            !formularioEvidencia.tipo.trim() ||
            !formularioEvidencia.titulo.trim() ||
            !formularioEvidencia.url.trim()
        ) {
            setMensagemEvidencia('Preencha todos os campos obrigatórios.')
            return
        }

        try {
            const endereco = new URL(formularioEvidencia.url)

            if (
                !['http:', 'https:'].includes(endereco.protocol) ||
                !endereco.hostname
            ) {
                throw new Error('URL inválida')
            }
        } catch {
            setMensagemEvidencia(
                'Informe uma URL válida começando com http:// ou https://.'
            )
            return
        }

        setSalvandoEvidencia(true)
        setMensagemEvidencia('')

        try {
            const resposta = await fetch(
                `/api/evidencias?idUsuario=${usuarioSelecionado}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formularioEvidencia)
                }
            )

            if (!resposta.ok) {
                throw new Error('Não foi possível cadastrar a evidência.')
            }

            const novaEvidencia = await resposta.json()

            setEvidencias((anteriores) => [
                ...anteriores,
                novaEvidencia
            ])

            setFormularioEvidencia({
                idContribuicao: null,
                tipo: '',
                titulo: '',
                url: '',
                descricao: ''
            })

            setMensagemEvidencia('Evidência cadastrada com sucesso.')
        } catch (erro) {
            setMensagemEvidencia(erro.message)
        } finally {
            setSalvandoEvidencia(false)
        }
    }

    const submeterContribuicao = async (idContribuicao) => {
        if (submetendoId !== null || usuarioSelecionado === null) {
            return
        }

        setSubmetendoId(idContribuicao)
        setMensagemSubmissao('')

        try {
            const resposta = await fetch(
                `/api/contribuicoes/${idContribuicao}/submeter`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        idUsuario: usuarioSelecionado
                    })
                }
            )

            if (!resposta.ok) {
                throw new Error('Não foi possível submeter a contribuição.')
            }

            const contribuicaoAtualizada = await resposta.json()

            setContribuicoes((anteriores) =>
                anteriores.map((contribuicao) =>
                    contribuicao.id === idContribuicao
                        ? {
                            ...contribuicao,
                            ...contribuicaoAtualizada
                        }
                        : contribuicao
                )
            )

            setMensagemSubmissao('Contribuição submetida com sucesso.')
        } catch (erro) {
            setMensagemSubmissao(erro.message)
        } finally {
            setSubmetendoId(null)
        }
    }

    if (usuarioSelecionado === null) {
        return (
            <section>
                <h2>Minhas contribuições</h2>
                <p>Selecione um usuário de demonstração.</p>
            </section>
        )
    }

    if (carregando) {
        return <section><p>Carregando contribuições...</p></section>
    }

    if (erro) {
        return <section><p role="alert">{erro}</p></section>
    }

    return (
        <section>
            <h2>Minhas contribuições</h2>

            {mensagemEvidencia && (
                <p role="status">
                    {mensagemEvidencia}
                </p>
            )}

            {mensagemSubmissao && (
                <p role="status">
                    {mensagemSubmissao}
                </p>
            )}

            {contribuicoes.length === 0 ? (
                <p>Você ainda não possui contribuições registradas.</p>
            ) : (
                <div className="lista-contribuicoes">
                    {contribuicoes.map((contribuicao) => (
                        <article key={contribuicao.id}>
                            <h3>{contribuicao.titulo}</h3>

                            <p>
                                <strong>Descrição:</strong> {contribuicao.descricao}
                            </p>

                            <p>
                                <strong>Tecnologias:</strong> {contribuicao.tecnologias}
                            </p>

                            <p>
                                <strong>Situação:</strong>{' '}
                                {contribuicao.situacao === 'SUBMETIDA'
                                    ? 'Submetida'
                                    : contribuicao.situacao === 'RASCUNHO'
                                        ? 'Rascunho'
                                        : contribuicao.situacao}
                            </p>

                            <p>
                                <strong>Revisão:</strong> {contribuicao.revisao}
                            </p>

                            {contribuicao.situacao === 'RASCUNHO' && (
                                <button
                                    type="button"
                                    disabled={submetendoId !== null}
                                    onClick={() => submeterContribuicao(contribuicao.id)}
                                >
                                    {submetendoId === contribuicao.id
                                        ? 'Submetendo...'
                                        : 'Submeter contribuição'}
                                </button>
                            )}

                            {contribuicao.situacao === 'SUBMETIDA' && (
                                <ContagemValidacoes
                                    idContribuicao={contribuicao.id}
                                />
                            )}

                            <div className="evidencias-contribuicao">
                                <h4>Evidências</h4>

                                {contribuicao.situacao === 'RASCUNHO' && (
                                    <button
                                        type="button"
                                        onClick={() => abrirFormularioEvidencia(contribuicao.id)}
                                    >
                                        Adicionar evidência
                                    </button>
                                )}

                                {formularioEvidencia.idContribuicao === contribuicao.id && (
                                    <div className="formulario-evidencia">
                                        <h4>Nova evidência</h4>

                                        <label>
                                            Tipo
                                            <input
                                                type="text"
                                                maxLength={30}
                                                value={formularioEvidencia.tipo}
                                                onChange={(evento) =>
                                                    setFormularioEvidencia({
                                                        ...formularioEvidencia,
                                                        tipo: evento.target.value
                                                    })
                                                }
                                            />
                                        </label>

                                        <label>
                                            Título
                                            <input
                                                type="text"
                                                maxLength={150}
                                                value={formularioEvidencia.titulo}
                                                onChange={(evento) =>
                                                    setFormularioEvidencia({
                                                        ...formularioEvidencia,
                                                        titulo: evento.target.value
                                                    })
                                                }
                                            />
                                        </label>

                                        <label>
                                            URL
                                            <input
                                                type="url"
                                                maxLength={1000}
                                                value={formularioEvidencia.url}
                                                onChange={(evento) =>
                                                    setFormularioEvidencia({
                                                        ...formularioEvidencia,
                                                        url: evento.target.value
                                                    })
                                                }
                                            />
                                        </label>

                                        <label>
                                            Descrição (opcional)
                                            <textarea
                                                maxLength={300}
                                                value={formularioEvidencia.descricao}
                                                onChange={(evento) =>
                                                    setFormularioEvidencia({
                                                        ...formularioEvidencia,
                                                        descricao: evento.target.value
                                                    })
                                                }
                                            />
                                        </label>

                                        <button
                                            type="button"
                                            disabled={salvandoEvidencia}
                                            onClick={salvarEvidencia}
                                        >
                                            {salvandoEvidencia
                                                ? 'Salvando...'
                                                : 'Salvar evidência'}
                                        </button>

                                    </div>
                                )}

                                {evidencias.some(
                                    (evidencia) => evidencia.idContribuicao === contribuicao.id
                                ) ? (
                                    <ul>
                                        {evidencias
                                            .filter(
                                                (evidencia) =>
                                                    evidencia.idContribuicao === contribuicao.id
                                            )
                                            .map((evidencia) => (
                                                <li key={evidencia.id}>
                                                    <p>
                                                        <strong>{evidencia.titulo}</strong>
                                                        {' '}({evidencia.tipo})
                                                    </p>

                                                    <p>{evidencia.descricao}</p>

                                                    {evidencia.url && (
                                                        <a
                                                            href={evidencia.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            Abrir evidência
                                                        </a>
                                                    )}
                                                </li>
                                            ))}
                                    </ul>
                                ) : (
                                    <p>Nenhuma evidência cadastrada.</p>
                                )}
                            </div>

                            {contribuicao.idProjeto != null && (
                                <Link to={`/projetos/${contribuicao.idProjeto}`}>
                                    Ver projeto relacionado
                                </Link>
                            )}

                        </article>
                    ))}
                </div>
            )}
        </section>
    )
}

export default Contribuicoes
