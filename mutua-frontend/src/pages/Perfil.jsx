
import { useEffect, useState } from 'react'

function Perfil({ usuarioSelecionado }) {
    const [usuario, setUsuario] = useState(null)
    const [editando, setEditando] = useState(false)
    const [formulario, setFormulario] = useState({
        nome: '',
        email: '',
        tituloProfissional: '',
        bio: '',
        areaInteresse: '',
        cidade: '',
        estado: ''
    })
    const [salvando, setSalvando] = useState(false)
    const [erroSalvar, setErroSalvar] = useState('')
    const [mensagemSucesso, setMensagemSucesso] = useState('')
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState('')

    useEffect(() => {
        if (usuarioSelecionado === null) {
            setUsuario(null)
            setErro('')
            return
        }

        let cancelado = false
        setCarregando(true)

        fetch(`/api/usuarios/${usuarioSelecionado}`)
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Não foi possível carregar o perfil')
                }

                return resposta.json()
            })

            .then((dados) => {
                if (!cancelado) {
                    setUsuario(dados)

                    setFormulario({
                        nome: dados.nome ?? '',
                        email: dados.email ?? '',
                        tituloProfissional: dados.tituloProfissional ?? '',
                        bio: dados.bio ?? '',
                        areaInteresse: dados.areaInteresse ?? '',
                        cidade: dados.cidade ?? '',
                        estado: dados.estado ?? ''
                    })

                    setEditando(false)
                    setErro('')
                }
            })

            .catch(() => {
                if (!cancelado) {
                    setErro('Erro ao carregar o perfil.')
                    setUsuario(null)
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

    async function salvarPerfil() {
        setSalvando(true)
        setErroSalvar('')
        setMensagemSucesso('')

        try {
            const resposta = await fetch(
                `/api/usuarios/${usuarioSelecionado}?idUsuario=${usuarioSelecionado}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formulario)
                }
            )

            if (!resposta.ok) {
                if (resposta.status === 409) {
                    throw new Error('Este e-mail já está cadastrado.')
                }

                if (resposta.status === 400) {
                    throw new Error('Verifique os dados preenchidos.')
                }

                if (resposta.status === 403) {
                    throw new Error('Você não pode editar este perfil.')
                }

                throw new Error('Não foi possível salvar o perfil.')
            }

            await resposta.json()

            setUsuario((usuarioAtual) => ({
                ...usuarioAtual,
                ...formulario
            }))

            setEditando(false)
            setMensagemSucesso('Perfil atualizado com sucesso!')


        } catch (erro) {
            setErroSalvar(erro.message)
        } finally {
            setSalvando(false)
        }
    }

    if (usuarioSelecionado === null) {
        return (
            <section>
                <h2>Meu perfil</h2>
                <p>Selecione um usuário de demonstração para visualizar seu perfil.</p>
            </section>
        )
    }

    if (carregando) {
        return <section><p>Carregando perfil...</p></section>
    }

    if (erro) {
        return <section><p role="alert">{erro}</p></section>
    }

    return (
        <section>
            <h2>Meu perfil</h2>

            {usuario && (
                <div>
                    <p><strong>Nome:</strong> {usuario.nome}</p>
                    <p><strong>E-mail:</strong> {usuario.email}</p>
                    <p><strong>Título profissional:</strong> {usuario.tituloProfissional || 'Não informado'}</p>
                    <p><strong>Biografia:</strong> {usuario.bio || 'Não informada'}</p>
                    <p><strong>Área de interesse:</strong> {usuario.areaInteresse || 'Não informada'}</p>
                    <p><strong>Cidade:</strong> {usuario.cidade || 'Não informada'}</p>

                    <button
                        type="button"
                        onClick={() => setEditando(!editando)}
                    >
                        {editando ? 'Fechar edição' : 'Editar perfil'}
                    </button>

                    {mensagemSucesso && (
                        <p role="status" className="mensagem-sucesso">
                            {mensagemSucesso}
                        </p>
                    )}

                    {editando && (
                        <div className="formulario-perfil">
                            <h3>Editar informações</h3>

                            <label htmlFor="nome">Nome</label>
                            <input
                                id="nome"
                                type="text"
                                maxLength={100}
                                value={formulario.nome}
                                onChange={(evento) =>
                                    setFormulario({
                                        ...formulario,
                                        nome: evento.target.value
                                    })
                                }
                            />

                            <label htmlFor="email">E-mail</label>
                            <input
                                id="email"
                                type="email"
                                maxLength={150}
                                value={formulario.email}
                                onChange={(evento) =>
                                    setFormulario({
                                        ...formulario,
                                        email: evento.target.value
                                    })
                                }
                            />

                            <label htmlFor="tituloProfissional">
                                Título profissional
                            </label>
                            <input
                                id="tituloProfissional"
                                type="text"
                                maxLength={100}
                                value={formulario.tituloProfissional}
                                onChange={(evento) =>
                                    setFormulario({
                                        ...formulario,
                                        tituloProfissional: evento.target.value
                                    })
                                }
                            />

                            <label htmlFor="bio">Biografia</label>
                            <textarea
                                id="bio"
                                maxLength={500}
                                rows={4}
                                value={formulario.bio}
                                onChange={(evento) =>
                                    setFormulario({
                                        ...formulario,
                                        bio: evento.target.value
                                    })
                                }
                            />

                            <label htmlFor="areaInteresse">
                                Área de interesse
                            </label>
                            <input
                                id="areaInteresse"
                                type="text"
                                maxLength={100}
                                value={formulario.areaInteresse}
                                onChange={(evento) =>
                                    setFormulario({
                                        ...formulario,
                                        areaInteresse: evento.target.value
                                    })
                                }
                            />

                            <label htmlFor="cidade">Cidade</label>
                            <input
                                id="cidade"
                                type="text"
                                maxLength={100}
                                value={formulario.cidade}
                                onChange={(evento) =>
                                    setFormulario({
                                        ...formulario,
                                        cidade: evento.target.value
                                    })
                                }
                            />

                            <label htmlFor="estado">Estado (UF)</label>
                            <input
                                id="estado"
                                type="text"
                                maxLength={2}
                                value={formulario.estado}
                                onChange={(evento) =>
                                    setFormulario({
                                        ...formulario,
                                        estado: evento.target.value.toUpperCase()
                                    })
                                }
                            />

                            <button
                                type="button"
                                onClick={salvarPerfil}
                                disabled={salvando}
                            >
                                {salvando ? 'Salvando...' : 'Salvar alterações'}
                            </button>

                            {erroSalvar && (
                                <p role="alert">{erroSalvar}</p>
                            )}

                        </div>
                    )}

                </div>
            )}
        </section>
    )
}

export default Perfil
