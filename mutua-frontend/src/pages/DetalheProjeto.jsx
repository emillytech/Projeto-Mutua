
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'


function DetalheProjeto({ usuarioSelecionado }) {

    const { id } = useParams()
    const [projeto, setProjeto] = useState(null)
    const [participacoes, setParticipacoes] = useState([])
    const [contribuicoes, setContribuicoes] = useState([])
    const [usuarios, setUsuarios] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')
    const [validandoId, setValidandoId] = useState(null)
    const [mensagemValidacao, setMensagemValidacao] = useState('')
    const [validacoes, setValidacoes] = useState([])
    const [carregandoValidacoes, setCarregandoValidacoes] = useState(true)
    const [erroValidacoes, setErroValidacoes] = useState('')

    useEffect(() => {
        let cancelado = false

        setCarregando(true)
        setErro('')

        fetch(`/api/projetos/${id}`)
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Não foi possível carregar o projeto.')
                }

                return resposta.json()
            })
            .then((dados) => {
                if (!cancelado) {
                    setProjeto(dados)
                }
            })
            .catch(() => {
                if (!cancelado) {
                    setErro('Erro ao carregar os detalhes do projeto.')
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
    }, [id])

    useEffect(() => {
        let cancelado = false

        setParticipacoes([])

        fetch('/api/participacoes')
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar participações')
                }

                return resposta.json()
            })
            .then((dados) => {
                if (!cancelado) {
                    const participantesDoProjeto = dados.filter(
                        (participacao) =>
                            participacao.idProjeto === Number(id)
                    )

                    setParticipacoes(participantesDoProjeto)
                }
            })
            .catch((erro) => {
                if (!cancelado) {
                    console.error('Erro ao carregar participações:', erro)
                }
            })

        return () => {
            cancelado = true
        }
    }, [id])

    useEffect(() => {
        let cancelado = false

        fetch('/api/usuarios')
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar usuários')
                }

                return resposta.json()
            })
            .then((dados) => {
                if (!cancelado) {
                    setUsuarios(dados)
                }
            })
            .catch((erro) => {
                console.error('Erro ao carregar usuários:', erro)
            })

        return () => {
            cancelado = true
        }
    }, [])

    useEffect(() => {
        const controller = new AbortController()

        setContribuicoes([])

        fetch('/api/contribuicoes', {
            signal: controller.signal
        })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar contribuições')
                }

                return resposta.json()
            })
            .then((dados) => {
                setContribuicoes(dados)
            })
            .catch((erro) => {
                if (erro.name !== 'AbortError') {
                    console.error('Erro ao carregar contribuições:', erro)
                }
            })

        return () => {
            controller.abort()
        }
    }, [id])

    useEffect(() => {
        const controller = new AbortController()

        setCarregandoValidacoes(true)
        setErroValidacoes('')
        setValidacoes([])

        fetch('/api/validacoes', {
            signal: controller.signal
        })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar validações')
                }

                return resposta.json()
            })
            .then((dados) => {
                setValidacoes(dados)
            })
            .catch((erro) => {
                if (erro.name !== 'AbortError') {
                    setErroValidacoes(
                        'Não foi possível carregar as validações.'
                    )
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregandoValidacoes(false)
                }
            })

        return () => {
            controller.abort()
        }
    }, [id])

    const participacaoUsuarioAtual = participacoes.find(
        (participacao) =>
            participacao.idUsuario === usuarioSelecionado &&
            participacao.status === 'ACEITA'
    )

    const idsParticipacoes = participacoes.map(
        (participacao) => participacao.id
    )

    const contribuicoesDoProjeto = contribuicoes.filter(
        (contribuicao) =>
            idsParticipacoes.includes(contribuicao.idParticipacao)
    )

    const podeValidarContribuicao = (contribuicao) => {
        const usuarioJaValidou = validacoes.some(
            (validacao) =>
                validacao.idContribuicao === contribuicao.id &&
                validacao.idUsuario === usuarioSelecionado &&
                validacao.revisaoContribuicao === contribuicao.revisao
        )

        return (
            usuarioSelecionado !== null &&
            participacaoUsuarioAtual !== undefined &&
            contribuicao.idParticipacao !== participacaoUsuarioAtual.id &&
            contribuicao.situacao === 'SUBMETIDA' &&
            !carregandoValidacoes &&
            !erroValidacoes &&
            !usuarioJaValidou
        )
    }

    const validarContribuicao = async (idContribuicao) => {
        if (validandoId !== null || usuarioSelecionado === null) {
            return
        }

        setValidandoId(idContribuicao)
        setMensagemValidacao('')

        try {
            const resposta = await fetch('/api/validacoes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    idContribuicao: idContribuicao,
                    idUsuario: usuarioSelecionado
                })
            })

            if (!resposta.ok) {
                throw new Error('Não foi possível validar a contribuição.')
            }

            const novaValidacao = await resposta.json()

            setValidacoes((validacoesAnteriores) => [
                ...validacoesAnteriores,
                novaValidacao
            ])

            setMensagemValidacao('Contribuição validada com sucesso.')

        } catch (erro) {
            setMensagemValidacao(erro.message)
        } finally {
            setValidandoId(null)
        }
    }

    if (carregando) {
        return <section><p>Carregando projeto...</p></section>
    }

    if (erro) {
        return <section><p role="alert">{erro}</p></section>
    }

    if (!projeto) {
        return <section><p>Projeto não encontrado.</p></section>
    }

    return (
        <section>
            <Link to="/projetos">Voltar para projetos</Link>

            <h2>{projeto.titulo}</h2>

            {mensagemValidacao && (
                <p role="status">
                    {mensagemValidacao}
                </p>
            )}

            <p><strong>Descrição:</strong> {projeto.descricao}</p>
            <p><strong>Objetivo:</strong> {projeto.objetivo}</p>
            <p><strong>Contexto:</strong> {projeto.contexto}</p>

            <p>
                <strong>Status:</strong>{' '}
                {projeto.status === 'EM_ANDAMENTO'
                    ? 'Em andamento'
                    : projeto.status === 'CONCLUIDO'
                        ? 'Concluído'
                        : 'Rascunho'}
            </p>

            <p>
                <strong>ID do criador:</strong> {projeto.idUsuario}
            </p>

            <div className="participantes-projeto">
                <h3>Participações no projeto</h3>

                {participacoes.length === 0 ? (
                    <p>Nenhuma participação encontrada.</p>
                ) : (
                    <div className="lista-participantes">
                        {participacoes.map((participacao) => (
                            <article key={participacao.id}>

                                <h4>
                                    {usuarios.find(
                                        (usuario) => usuario.id === participacao.idUsuario
                                    )?.nome ?? `Usuário ${participacao.idUsuario}`}
                                </h4>

                                <p>
                                    <strong>Função:</strong> {participacao.papel}
                                </p>

                                <p>
                                    <strong>Responsabilidades:</strong>{' '}
                                    {participacao.descricaoPapel}
                                </p>

                                <p>
                                    <strong>Status:</strong>{' '}
                                    {participacao.status === 'ACEITA'
                                        ? 'Aceita'
                                        : participacao.status === 'RECUSADA'
                                            ? 'Recusada'
                                            : participacao.status === 'PENDENTE'
                                                ? 'Pendente'
                                                : participacao.status}
                                </p>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            <div className="contribuicoes-projeto">
                <h3>Contribuições do projeto</h3>

                {contribuicoesDoProjeto.length === 0 ? (
                    <p>Nenhuma contribuição encontrada neste projeto.</p>
                ) : (
                    <div className="lista-contribuicoes">
                        {contribuicoesDoProjeto.map((contribuicao) => (
                            <article key={contribuicao.id}>
                                <h4>{contribuicao.titulo}</h4>

                                <p>
                                    <strong>Descrição:</strong>{' '}
                                    {contribuicao.descricao}
                                </p>

                                <p>
                                    <strong>Tecnologias:</strong>{' '}
                                    {contribuicao.tecnologias || 'Não informadas'}
                                </p>

                                <p>
                                    <strong>Situação:</strong>{' '}
                                    {contribuicao.situacao}
                                </p>

                                <p>
                                    <strong>Revisão:</strong>{' '}
                                    {contribuicao.revisao}
                                </p>

                                {podeValidarContribuicao(contribuicao) && (
                                    <button
                                        type="button"
                                        disabled={validandoId !== null}
                                        onClick={() => validarContribuicao(contribuicao.id)}
                                    >
                                        {validandoId === contribuicao.id
                                            ? 'Validando...'
                                            : 'Validar contribuição'}
                                    </button>
                                )}

                            </article>
                        ))}
                    </div>
                )}
            </div>

        </section>
    )
}

export default DetalheProjeto
