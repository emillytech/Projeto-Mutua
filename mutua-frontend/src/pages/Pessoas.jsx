import { useState } from 'react'
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { useDados } from '../api'

function normalizar(texto) {
    return (texto ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

export default function Pessoas() {
    const [parametros, definirParametros] = useSearchParams()
    const { key } = useLocation()
    const navegacao = useNavigationType()
    const buscaDaUrl = parametros.get('busca') ?? ''
    const [entrada, definirEntrada] = useState({ key, busca: buscaDaUrl })
    const busca = key !== entrada.key && navegacao !== 'REPLACE' ? buscaDaUrl : entrada.busca

    // Voltar e avançar restauram a URL. Os replaces da própria edição preservam a digitação.
    if (key !== entrada.key) definirEntrada({ key, busca })
    const { dados, erro, recarregar } = useDados(['pessoas'])
    const termos = normalizar(busca).trim().split(/\s+/).filter(Boolean)
    const pessoas = dados?.[0].filter((pessoa) => {
        const campos = [pessoa.nome, pessoa.tituloProfissional, pessoa.areaInteresse,
            pessoa.habilidades, ...pessoa.tecnologiasUsadas]
        return termos.every((termo) => campos.some((campo) => normalizar(campo).includes(termo)))
    })

    return <section>
        <h2>Pessoas</h2>
        <p>Perfis da demonstração</p>
        <label className="busca-pessoas">
            Buscar por nome, título, área, habilidade informada ou tecnologia usada em projetos
            <input type="search" value={busca} onChange={(evento) => {
                const valor = evento.target.value
                definirEntrada({ key, busca: valor })
                definirParametros(valor ? { busca: valor } : {}, { replace: true })
            }} />
        </label>
        {erro ? <>
            <p role="alert">{erro}</p>
            <button onClick={recarregar}>Tentar novamente</button>
        </> : !pessoas ? <p role="status">Carregando pessoas...</p> :
            pessoas.length === 0 ? <p role="status">
                {termos.length ? 'Nenhuma pessoa encontrada.' : 'Nenhum perfil cadastrado.'}
            </p> :
                <ul className="lista-pessoas">
                    {pessoas.map((pessoa) => <li key={pessoa.id}>
                        <h3><Link to={'/pessoas/' + pessoa.id} state={{ busca }}>{pessoa.nome}</Link></h3>
                        {pessoa.tituloProfissional && <p>{pessoa.tituloProfissional}</p>}
                        {pessoa.areaInteresse && <p>{pessoa.areaInteresse}</p>}
                    </li>)}
                </ul>}
    </section>
}
