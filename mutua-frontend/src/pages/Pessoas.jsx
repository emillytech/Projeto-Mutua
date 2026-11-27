import { Cabecalho, EstadoVazio } from '../components/Composicao'
import { useState } from 'react'
import Etiqueta from '../components/Etiqueta'
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { useDados } from '../api'

function normalizar(texto) {
    return (texto ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function tomHabilidade(valor) {
    const cores = {
        react: 'react',
        javascript: 'javascript',
        html: 'html',
        css: 'css',
        java: 'java',
        mysql: 'mysql',
        'spring boot': 'spring',
        'apis rest': 'api',
        git: 'git',
        figma: 'design',
        prototipacao: 'prototipacao',
        'design de interfaces': 'design',
        'pesquisa ux': 'ux',
        acessibilidade: 'acessibilidade',
        'logica de programacao': 'fundamento',
        'resolucao de problemas': 'fundamento'
    }

    return cores[normalizar(valor).trim()]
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

    return <section className="area-interna rede-profissional">
        <Cabecalho titulo={"Pessoas"} cena="comunidade" descricao="Encontre habilidades complementares e faça novas conexões." tom="rede" />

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
            pessoas.length === 0 ? <EstadoVazio titulo={termos.length ? 'Nenhuma pessoa encontrada.' : 'Nenhum perfil cadastrado.'} /> :
                <><h3 className="faixa-resultados">Conheça a comunidade da Mútua</h3>
                    <ul className="lista-pessoas diretorio-pessoas">
                        {pessoas.map((pessoa) => <li key={pessoa.id}>

                            <header className="identidade-pessoa">
                                <div className="iniciais-pessoa" aria-hidden="true">
                                    {pessoa.nome.trim().split(/\s+/).slice(0, 2)
                                        .map(parte => parte[0]).join('')}
                                </div>

                                <div className="apresentacao-pessoa">
                                    <h3>
                                        <Link
                                            className="nome-link-pessoa"
                                            to={'/pessoas/' + pessoa.id}
                                            state={{ busca }}
                                        >
                                            {pessoa.nome}
                                        </Link>
                                    </h3>

                                    {pessoa.tituloProfissional && (
                                        <p className="titulo-profissional-pessoa">
                                            {pessoa.tituloProfissional}
                                        </p>
                                    )}
                                </div>
                            </header>

                            {pessoa.areaInteresse && (
                                <div className="area-interesse-pessoa">
                                    <strong>Área de interesse</strong>
                                    <Etiqueta>{pessoa.areaInteresse}</Etiqueta>
                                </div>
                            )}

                            {pessoa.habilidades && (
                                <div className="habilidades-pessoa">
                                    <strong>Habilidades</strong>

                                    <div className="etiquetas">
                                        {String(pessoa.habilidades)
                                            .split(/[,;]/)
                                            .map(item => item.trim())
                                            .filter(Boolean)
                                            .map(habilidade => (
                                                <Etiqueta key={habilidade} tom={tomHabilidade(habilidade)}>
                                                    {habilidade}
                                                </Etiqueta>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {pessoa.tecnologiasUsadas?.length > 0 && (
                                <div className="tecnologias-pessoa">
                                    <strong>Tecnologias utilizadas em projetos</strong>

                                    <div className="etiquetas">

                                        {[...new Set(
                                            pessoa.tecnologiasUsadas
                                                .flatMap(item => String(item).split(/[,;]/))
                                                .map(item => item.trim())
                                                .filter(Boolean)
                                        )].map(tecnologia => (
                                            <Etiqueta key={tecnologia} tom={tomHabilidade(tecnologia)}>
                                                {tecnologia}
                                            </Etiqueta>
                                        ))}

                                    </div>
                                </div>
                            )}

                            <Link className="acao secundaria" to={'/pessoas/' + pessoa.id} state={{ busca }}>Ver perfil</Link>
                        </li>)}
                    </ul></>}
    </section>
}
