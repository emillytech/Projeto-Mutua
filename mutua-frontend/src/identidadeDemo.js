import { useEffect, useState } from 'react'
import { api } from './api'

const chave = 'mutua.usuarioDemo'

function lerId() {
    try {
        const id = Number(sessionStorage.getItem(chave))
        return Number.isSafeInteger(id) && id > 0 ? id : null
    } catch {
        return null
    }
}

function guardarId(id) {
    try {
        if (id === null) sessionStorage.removeItem(chave)
        else sessionStorage.setItem(chave, String(id))
    } catch {
        // O seletor também funciona em memória quando o navegador bloqueia armazenamento.
    }
}

export function useIdentidadeDemo() {
    const [identidade, definir] = useState(() => ({ id: lerId(), usuarios: null }))
    const [erro, definirErro] = useState('')
    const [versao, atualizar] = useState(0)

    useEffect(() => {
        const controller = new AbortController()
        api('pessoas/nomes', 'GET', undefined, controller.signal)
            .then((usuarios) => {
                if (controller.signal.aborted) return
                definir((atual) => ({
                    usuarios,
                    id: usuarios.some((pessoa) => pessoa.id === atual.id) ? atual.id : null
                }))
                definirErro('')
            })
            .catch(() => {
                if (!controller.signal.aborted) definirErro('Não foi possível carregar os usuários.')
            })
        return () => controller.abort()
    }, [versao])

    useEffect(() => {
        if (identidade.usuarios !== null) guardarId(identidade.id)
    }, [identidade])

    function selecionar(id) {
        guardarId(id)
        definir((atual) => ({ ...atual, id }))
    }

    function atualizarUsuario(usuario) {
        guardarId(usuario.id)
        definir((atual) => ({
            id: usuario.id,
            usuarios: [
                ...(atual.usuarios ?? []).filter((pessoa) => pessoa.id !== usuario.id),
                { id: usuario.id, nome: usuario.nome }
            ]
        }))
        atualizar((valor) => valor + 1)
    }

    return {
        usuarioSelecionado: identidade.usuarios ? identidade.id : null,
        verificando: identidade.usuarios === null,
        restaurando: identidade.usuarios === null && identidade.id !== null && !erro,
        usuarios: identidade.usuarios ?? [],
        erro, selecionar, atualizarUsuario,
        tentarNovamente: () => atualizar((valor) => valor + 1)
    }
}
