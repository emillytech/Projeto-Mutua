import { useEffect, useRef, useState } from 'react'

export async function api(path, method = 'GET', body, signal) {
    const response = await fetch('/api/' + path, {
        method, signal,
        ...(method === 'GET' && (path === 'contribuicoes' || path === 'evidencias') ? { cache: 'no-store' } : {}),
        ...(body === undefined ? {} : {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        })
    })
    if (response.status === 204) return null
    const data = await response.json().catch(() => null)
    if (!response.ok) {
        const messages = {
            400: 'Verifique os dados e o estado atual do registro.',
            403: 'O usuário selecionado não tem permissão para esta ação.',
            404: 'O registro não está mais disponível.',
            409: 'A ação conflita com um registro existente.'
        }
        const erro = new Error(data?.detail || data?.message || messages[response.status] ||
            'Não foi possível concluir a operação.')
        erro.status = response.status
        throw erro
    }
    if (data === null) throw new Error('A API retornou uma resposta inválida.')
    return data
}

export function useDados(paths) {
    const chave = paths.join(',')
    const [estado, setEstado] = useState({})
    const [versao, setVersao] = useState(0)

    useEffect(() => {
        const controller = new AbortController()
        const caminhos = chave.split(',')
        const buscar = (path) => api(path, 'GET', undefined, controller.signal)
        const contribuicoes = caminhos.includes('contribuicoes') ? buscar('contribuicoes') : null
        // Uma revisão exibida nunca acompanha evidências lidas antes daquela revisão.
        Promise.all(caminhos.map((path) => {
            if (path === 'contribuicoes') return contribuicoes
            if (path === 'evidencias' && contribuicoes) return contribuicoes.then(() => buscar(path))
            return buscar(path)
        }))
            .then((dados) => {
                if (!controller.signal.aborted) setEstado({ chave, versao, dados })
            })
            .catch((erro) => {
                if (!controller.signal.aborted) setEstado({ chave, versao, erro: erro.message })
            })
        return () => controller.abort()
    }, [chave, versao])

    return {
        ...(estado.chave === chave && estado.versao === versao ? estado : {}),
        recarregar: () => setVersao((anterior) => anterior + 1)
    }
}

export function useAcao(recarregar) {
    const montado = useRef(false)
    useEffect(() => {
        montado.current = true
        return () => { montado.current = false }
    }, [])
    const emCurso = useRef(false)
    const [ocupado, setOcupado] = useState(false)
    const [erro, setErro] = useState('')
    const [mensagem, setMensagem] = useState('')

    async function executar(operacao, sucesso, depois = recarregar, mensagemConflito) {
        if (emCurso.current) return
        emCurso.current = true
        setOcupado(true)
        setErro('')
        setMensagem('')
        try {
            const resultado = await operacao()
            if (!montado.current) return
            setMensagem(sucesso)
            depois?.(resultado)
        } catch (falha) {
            if (montado.current) {
                if (falha.status === 409 && mensagemConflito) {
                    setErro(mensagemConflito)
                    recarregar()
                } else {
                    setErro(falha.message)
                }
            }
        } finally {
            emCurso.current = false
            if (montado.current) setOcupado(false)
        }
    }
    return { ocupado, erro, mensagem, executar }
}

