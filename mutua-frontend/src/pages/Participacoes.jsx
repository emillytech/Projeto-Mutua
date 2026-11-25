
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

function Participacoes({ usuarioSelecionado }) {
    const [participacoes, setParticipacoes] = useState([])
    const [projetos, setProjetos] = useState([])
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState('')

    useEffect(() => {
        if (usuarioSelecionado === null) {
            setParticipacoes([])
            setCarregando(false)
            setErro('')
            return
        }

        let cancelado = false

        setCarregando(true)
        setErro('')

        fetch('/api/participacoes')
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar participações')
                }

                return resposta.json()
            })
            .then((dados) => {
                if (!cancelado) {
                    const minhasParticipacoes = dados.filter(
                        (participacao) =>
                            participacao.idUsuario === usuarioSelecionado
                    )

                    setParticipacoes(minhasParticipacoes)
                }
            })
            .catch(() => {
                if (!cancelado) {
                    setErro('Não foi possível carregar as participações.')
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

        fetch('/api/projetos')
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar projetos')
                }

                return resposta.json()
            })
            .then((dados) => {
                if (!cancelado) {
                    setProjetos(dados)
                }
            })
            .catch(() => {
                if (!cancelado) {
                    setProjetos([])
                }
            })

        return () => {
            cancelado = true
        }
    }, [])

    if (usuarioSelecionado === null) {
        return (
            <section>
                <h2>Minhas participações</h2>
                <p>Selecione um usuário de demonstração.</p>
            </section>
        )
    }

    if (carregando) {
        return <section><p>Carregando participações...</p></section>
    }

    if (erro) {
        return <section><p role="alert">{erro}</p></section>
    }

    return (
        <section>
            <h2>Minhas participações</h2>

            {participacoes.length === 0 ? (
                <p>Você ainda não possui participações registradas.</p>
            ) : (
                <div className="lista-participacoes">
                    {participacoes.map((participacao) => (
                        <article key={participacao.id}>
                            <h3>{participacao.papel}</h3>

                            <p>
                                <strong>Projeto:</strong>{' '}
                                <Link to={`/projetos/${participacao.idProjeto}`}>
                                    {projetos.find(
                                        (projeto) => projeto.id === participacao.idProjeto
                                    )?.titulo ?? `Projeto ${participacao.idProjeto}`}
                                </Link>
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
        </section>
    )
}

export default Participacoes
