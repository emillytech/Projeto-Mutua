
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

function Projetos() {
    const [projetos, setProjetos] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')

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
                    setErro('Não foi possível carregar os projetos.')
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
    }, [])

    if (carregando) {
        return <section><p>Carregando projetos...</p></section>
    }

    if (erro) {
        return <section><p role="alert">{erro}</p></section>
    }

    return (
        <section>
            <h2>Projetos colaborativos</h2>
            <p>Conheça os projetos registrados no Mútua.</p>

            {projetos.length === 0 ? (
                <p>Nenhum projeto cadastrado.</p>
            ) : (
                <div className="lista-projetos">
                    {projetos.map((projeto) => (
                        <article className="cartao-projeto" key={projeto.id}>
                            <h3>{projeto.titulo}</h3>

                            <p>
                                <strong>Descrição:</strong> {projeto.descricao}
                            </p>

                            <p>
                                <strong>Objetivo:</strong> {projeto.objetivo}
                            </p>

                            <p>
                                <strong>Contexto:</strong> {projeto.contexto}
                            </p>

                            <p>
                                <strong>Status:</strong>{' '}
                                {projeto.status === 'EM_ANDAMENTO'
                                    ? 'Em andamento'
                                    : projeto.status === 'CONCLUIDO'
                                        ? 'Concluído'
                                        : 'Rascunho'}
                            </p>

                            <Link
                                to={`/projetos/${projeto.id}`}
                                className="link-detalhes"
                            >
                                Ver detalhes
                            </Link>

                        </article>
                    ))}
                </div>
            )}
        </section>
    )
}

export default Projetos
