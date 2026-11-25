
import { useEffect, useState } from 'react'

import { Link } from 'react-router'


function Experiencias({ usuarioSelecionado }) {

    const [participacoes, setParticipacoes] = useState([])
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState('')
    const [projetos, setProjetos] = useState([])

    useEffect(() => {
        setParticipacoes([])
        setErro('')

        if (!usuarioSelecionado) {
            setCarregando(false)
            return
        }

        const controller = new AbortController()

        setCarregando(true)

        fetch('/api/participacoes', {
            signal: controller.signal
        })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao carregar participações.')
                }

                return resposta.json()
            })
            .then(async (dados) => {

                if (controller.signal.aborted) return

                const minhasParticipacoes = dados.filter(
                    (participacao) =>
                        participacao.idUsuario === Number(usuarioSelecionado) &&
                        participacao.status === 'ACEITA'
                )

                setParticipacoes(minhasParticipacoes)

                const respostaProjetos = await fetch(
                    '/api/projetos',
                    { signal: controller.signal }
                )

                if (!respostaProjetos.ok) {
                    throw new Error('Não foi possível carregar os projetos.')
                }

                const dadosProjetos = await respostaProjetos.json()

                if (!controller.signal.aborted) {
                    setProjetos(dadosProjetos)
                }
            })
            .catch((erro) => {
                if (erro.name !== 'AbortError') {
                    setErro('Não foi possível carregar suas experiências.')
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false)
                }
            })

        return () => controller.abort()
    }, [usuarioSelecionado])

    return (
        <section>
            <h2>Minhas experiências</h2>

            {!usuarioSelecionado ? (
                <p>
                    Selecione um usuário de demonstração
                    para visualizar suas experiências.
                </p>
            ) : (

                <div>
                    {carregando && (
                        <p>Carregando experiências...</p>
                    )}

                    {erro && (
                        <p role="alert">{erro}</p>
                    )}

                    {!carregando && !erro && participacoes.length === 0 && (
                        <p>Nenhuma experiência disponível para este usuário.</p>
                    )}

                    {!carregando && !erro && participacoes.length > 0 && (
                        <ul>
                            {participacoes.map((participacao) => (
                                <li key={participacao.id}>

                                    <h3>
                                        {projetos.find(
                                            (projeto) => projeto.id === participacao.idProjeto
                                        )?.titulo || `Projeto ${participacao.idProjeto}`}
                                    </h3>

                                    <p>
                                        <strong>Papel:</strong>{' '}
                                        {participacao.papel}
                                    </p>

                                    <Link to={`/experiencias/${participacao.id}`}>
                                        Visualizar Experience Card
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </section>
    )
}

export default Experiencias
