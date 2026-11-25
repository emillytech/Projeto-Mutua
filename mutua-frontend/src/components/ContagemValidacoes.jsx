
import { useEffect, useState } from 'react'

function ContagemValidacoes({ idContribuicao }) {
    const [total, setTotal] = useState(null)
    const [erro, setErro] = useState(false)

    useEffect(() => {
        const controller = new AbortController()

        setTotal(null)
        setErro(false)

        fetch(
            `/api/validacoes/contribuicao/${idContribuicao}/ativas/contagem`,
            { signal: controller.signal }
        )
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao consultar validações')
                }

                return resposta.json()
            })
            .then((dados) => {
                setTotal(dados)
            })
            .catch((erro) => {
                if (erro.name !== 'AbortError') {
                    setErro(true)
                }
            })

        return () => {
            controller.abort()
        }
    }, [idContribuicao])

    if (erro) {
        return <p>Não foi possível consultar as validações.</p>
    }

    return (
        <p>
            <strong>Validações ativas:</strong>{' '}
            {total === null ? 'Carregando...' : total}
        </p>
    )
}

export default ContagemValidacoes
