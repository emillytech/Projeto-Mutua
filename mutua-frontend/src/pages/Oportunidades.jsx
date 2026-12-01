import { MiniaturaTema } from '../components/ArteMutua'
import { Cabecalho, EstadoVazio } from '../components/Composicao'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, useAcao, useDados } from '../api'
import { caminhoProjetos } from '../projetos'
import { estadosCandidatura as situacoes, candidaturasDe as caminhoMinhas } from '../colaboracao'
import Etiqueta from '../components/Etiqueta'
import { Feedback, Formulario } from '../components/Acoes'
import capaFrontend from '../assets/mutua/programacao.webp'
import capaColaboracao from '../assets/mutua/programacao2.webp'

const modalidades = { REMOTA: 'Remota', PRESENCIAL: 'Presencial', HIBRIDA: 'Híbrida' }
const campo = (nome, rotulo, maxLength, longo = false) => ({ nome, rotulo, required: true, maxLength, longo })
const camposVaga = [
    campo('funcao', 'Função', 100), campo('descricao', 'Descrição da vaga', 1000, true),
    campo('tecnologias', 'Habilidades e tecnologias desejadas', 300), campo('area', 'Área', 100),
    { nome: 'quantidade', rotulo: 'Quantidade de vagas', type: 'number', min: 1, max: 2147483647, required: true },
    { nome: 'modalidade', rotulo: 'Modalidade', opcoes: Object.entries(modalidades), required: true },
    campo('condicoes', 'Condições de colaboração', 500, true),
    {
        nome: 'remunerada', rotulo: 'Remuneração', required: true,
        opcoes: [['sim', 'Remunerada'], ['nao', 'Não remunerada']]
    }
]
const camposMotivacao = [campo('motivacao', 'Motivação', 500, true)]
const normalizar = (valor) => valor.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
const identidade = (usuario) => '?idSolicitante=' + usuario
const caminhoVaga = (id) => 'oportunidades/' + id

function EstadoDados({ erro, recarregar, children }) {
    return erro ? <>
        <p role="alert">{erro}</p>
        <button onClick={recarregar}>Tentar novamente</button>
    </> : <p role="status">{children}</p>
}

function ResumoVaga({ vaga }) {
    return <div className="informacoes-vaga">
        <p><strong>Objetivo</strong> {vaga.objetivo || 'Não informado'}</p>
        <p><strong>Criador</strong> <Link to={'/pessoas/' + vaga.idCriador}>{vaga.criador}</Link></p>
        <p><strong>Área</strong> {vaga.area} · {modalidades[vaga.modalidade]}</p>
        <div><strong>Habilidades e tecnologias</strong><div className="etiquetas">
            {vaga.tecnologias.split(/[,;]/).map((item) => item.trim()).filter(Boolean)
                .map((item, indice) => <Etiqueta key={indice}>{item}</Etiqueta>)}
        </div></div>
        <p className="condicoes"><strong>Condições de colaboração</strong> {vaga.condicoes}</p>
        <Etiqueta tom={vaga.remunerada ? 'positivo' : 'neutro'}>
            {vaga.remunerada ? 'Colaboração remunerada' : 'Colaboração não remunerada'}
        </Etiqueta>
        <p className="vagas-disponiveis"><Etiqueta tom={vaga.disponiveis > 0 ? 'positivo' : 'atencao'}>{vaga.disponiveis > 0 ? `${vaga.disponiveis} de ${vaga.quantidade} vagas disponíveis` : 'Sem vagas disponíveis'}</Etiqueta></p>
    </div>
}

function ResumoVagaCatalogo({ vaga }) {
    const tecnologias = String(vaga.tecnologias ?? '')
        .split(/[,;]/)
        .map((item) => item.trim())
        .filter(Boolean)

    return (
        <div className="resumo-vaga-catalogo">
            <div className="oportunidade-dados-rapidos">
                <span>{vaga.area}</span>
                <span>{modalidades[vaga.modalidade]}</span>
            </div>

            {tecnologias.length > 0 && (
                <div className="oportunidade-tecnologias">
                    <strong>Habilidades e tecnologias</strong>

                    <div className="etiquetas">
                        {tecnologias.map((item, indice) => (
                            <Etiqueta key={`${item}-${indice}`}>
                                {item}
                            </Etiqueta>
                        ))}
                    </div>
                </div>
            )}

            <div className="oportunidade-situacao">
                <Etiqueta tom={vaga.remunerada ? 'positivo' : 'neutro'}>
                    {vaga.remunerada
                        ? 'Colaboração remunerada'
                        : 'Colaboração não remunerada'}
                </Etiqueta>

                <Etiqueta
                    tom={vaga.disponiveis > 0 ? 'positivo' : 'atencao'}
                >
                    {vaga.disponiveis > 0
                        ? `${vaga.disponiveis} de ${vaga.quantidade} vagas disponíveis`
                        : 'Sem vagas disponíveis'}
                </Etiqueta>
            </div>
        </div>
    )
}

export function Explorar({ usuario }) {
    const consulta = useDados(usuario ? ['oportunidades', caminhoMinhas(usuario)] : ['oportunidades'])
    const [busca, setBusca] = useState('')
    const [area, setArea] = useState('')
    const [modalidade, setModalidade] = useState('')
    const [disponibilidade, setDisponibilidade] = useState('disponivel')
    const vagas = consulta.dados?.[0]
    const inscricoes = consulta.dados?.[1] ?? []
    const areas = [...new Set(vagas?.map((vaga) => vaga.area))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    const termos = normalizar(busca).trim().split(/\s+/).filter(Boolean)
    const resultados = vagas?.filter((vaga) => {
        const texto = normalizar([vaga.projeto, vaga.funcao, vaga.tecnologias].join(' '))
        return termos.every((termo) => texto.includes(termo)) &&
            (!area || vaga.area === area) && (!modalidade || vaga.modalidade === modalidade) &&
            (!disponibilidade || (vaga.disponiveis > 0) === (disponibilidade === 'disponivel'))
    })

    return <section className="catalogo-oportunidades">
        <Cabecalho titulo={<>Explorar <em>oportunidades</em></>} cena="descoberta" descricao="Encontre projetos para colaborar por área, tecnologia e modalidade de trabalho." tom="explorar" />
        {!vagas ? <EstadoDados {...consulta}>Carregando oportunidades...</EstadoDados> : <>
            <div className="formulario-perfil filtros-oportunidades painel">
                <label>Buscar por nome ou tecnologia
                    <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
                </label>
                <label>Área
                    <select value={area} onChange={(e) => setArea(e.target.value)}>
                        <option value="">Todas</option>
                        {areas.map((item) => <option key={item}>{item}</option>)}
                    </select>
                </label>
                <label>Modalidade
                    <select value={modalidade} onChange={(e) => setModalidade(e.target.value)}>
                        <option value="">Todas</option>
                        {Object.entries(modalidades).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
                    </select>
                </label>
                <label>Disponibilidade
                    <select value={disponibilidade} onChange={(e) => setDisponibilidade(e.target.value)}>
                        <option value="">Todas</option>
                        <option value="disponivel">Com vagas disponíveis</option>
                        <option value="lotada">Sem vagas disponíveis</option>
                    </select>
                </label>
            </div>
            <h3 className="faixa-resultados">{resultados.length} {resultados.length === 1 ? 'oportunidade encontrada' : 'oportunidades encontradas'}</h3>
            {resultados.length === 0 ? <EstadoVazio titulo="Nenhuma oportunidade encontrada."
                descricao="Ajuste a busca ou os filtros para procurar outras vagas.">
                <button onClick={() => { setBusca(''); setArea(''); setModalidade(''); setDisponibilidade('disponivel') }}>Limpar filtros</button>
            </EstadoVazio> :
                <ul className="lista-pessoas lista-oportunidades">{resultados.map((vaga) => <li key={vaga.id}>

                    <div className="capa-vaga">
                        <img
                            className="miniatura-tema"
                            src={
                                vaga.projeto === 'Teste Participacao Automatica'
                                    ? capaColaboracao
                                    : capaFrontend
                            }
                            alt=""
                            loading="lazy"
                            decoding="async"
                        />
                    </div>

                    <div className="conteudo-vaga"><header className="cabecalho-oportunidade">
                        <h3><Link to={'/explorar/' + vaga.id}>{vaga.projeto} · {vaga.funcao}</Link></h3>
                    </header>
                        <p className="descricao-oportunidade">{vaga.descricao}</p>
                        {inscricoes.filter((item) => item.idVaga === vaga.id).map((item) => <Etiqueta
                            key={item.id} estado={item.situacao}>Candidatura {situacoes[item.situacao].toLowerCase()}</Etiqueta>)}
                        <ResumoVagaCatalogo vaga={vaga} />
                    </div><Link className="acao" to={'/explorar/' + vaga.id}>Ver oportunidade</Link>
                </li>)}</ul>}
        </>}
    </section>
}

export function DetalheOportunidade({ usuario }) {
    const { id } = useParams()
    const caminhos = [caminhoVaga(id), ...(usuario ? [caminhoMinhas(usuario)] : [])]
    const consulta = useDados(caminhos)
    const acao = useAcao(consulta.recarregar)
    const [vaga, minhas] = consulta.dados ?? []
    const inscricao = minhas?.find((item) => item.idVaga === vaga?.id)

    return <section className="detalhe-oportunidade">
        <Link to="/explorar">Voltar para Explorar</Link>
        <Feedback acao={acao} />
        {!vaga ? <EstadoDados {...consulta}>Carregando oportunidade...</EstadoDados> : <>
            <header className="capa-detalhe-vaga">
                <div><h2>{vaga.projeto} · <em>{vaga.funcao}</em></h2><p>{vaga.area} · {modalidades[vaga.modalidade]}</p></div>
                <MiniaturaTema texto={[vaga.funcao, vaga.tecnologias, vaga.area].join(' ')} />
            </header>
            <div className="layout-oportunidade">
                <div className="painel oportunidade-apresentacao">
                    <h3>Sobre a oportunidade</h3>
                    <p>{vaga.descricao}</p>
                    <ResumoVaga vaga={vaga} />
                    <Link to={'/projetos/' + vaga.idProjeto} className="acao secundaria">Ver projeto</Link>
                </div>
                <section className="painel">
                    <h3>Candidatura</h3>
                    {inscricao ? <p>Sua candidatura está {situacoes[inscricao.situacao].toLowerCase()}.{' '}
                        <Link to="/candidaturas">Acompanhar minhas candidaturas</Link></p> :
                        usuario === vaga.idCriador ? <Link to={'/projetos/' + vaga.idProjeto + '/vagas'}>Gerenciar vagas</Link> :
                            !usuario ? <p>Selecione um usuário de demonstração para se candidatar.</p> :
                                vaga.disponiveis > 0 ? <Formulario campos={camposMotivacao} acao={acao}
                                    botao="Enviar candidatura" onSalvar={(dados) => acao.executar(
                                        () => api(caminhoVaga(id) + '/candidaturas' + identidade(usuario), 'POST', dados),
                                        'Candidatura enviada.')} /> : <p>Sem vagas disponíveis.</p>}
                </section>
            </div>
        </>}
    </section>
}

export function MinhasCandidaturas({ usuario }) {
    return <section className="central-candidaturas">
        <Cabecalho titulo="Minhas candidaturas" descricao="Acompanhe pedidos e decisões dos projetos aos quais você se candidatou." tom="registro" />
        <Link to="/explorar">Explorar oportunidades</Link>
        {usuario ? <ListaCandidaturas usuario={usuario} /> : <p>Selecione um usuário de demonstração.</p>}
    </section>
}

function ListaCandidaturas({ usuario, vaga, podeAceitar, atualizarVagas }) {
    const caminho = vaga ? caminhoVaga(vaga) + '/candidaturas' + identidade(usuario) : caminhoMinhas(usuario)
    const consulta = useDados([caminho])
    const acao = useAcao(consulta.recarregar)
    const candidaturas = consulta.dados?.[0]

    function alterar(item, acaoCandidatura, dados, mensagem) {
        const url = caminhoVaga(item.idVaga) + '/candidaturas/' + item.id + '/' + acaoCandidatura + identidade(usuario)
        acao.executar(() => api(url, 'PATCH', dados), mensagem, () => {
            consulta.recarregar()
            atualizarVagas?.()
        })
    }

    return <>
        <Feedback acao={acao} />
        {!candidaturas ? <EstadoDados {...consulta}>Carregando candidaturas...</EstadoDados> :
            candidaturas.length === 0 ? <EstadoVazio titulo="Nenhuma candidatura." /> :
                <ul className="lista-pessoas registros-candidatura">{candidaturas.map((item) => <li key={item.id}>
                    <div className="registro-identidade"><h3>{vaga ? item.candidato : item.projeto + ' · ' + item.funcao}</h3>
                        <p>Situação <Etiqueta estado={item.situacao}>{situacoes[item.situacao]}</Etiqueta></p>
                        <p>{item.motivacao}</p></div>
                    <div className="registro-controles">
                        {!vaga && item.situacao === 'ACEITA' &&
                            <Link to={'/projetos/' + item.idProjeto}>Abrir projeto</Link>}
                        {item.situacao === 'PENDENTE' && (vaga ? <>
                            <button disabled={acao.ocupado || !podeAceitar} onClick={() => alterar(
                                item, 'decisao', { aceitar: true }, 'Candidatura aceita.')}>Aceitar candidatura</button>{' '}
                            <button disabled={acao.ocupado} onClick={() => alterar(
                                item, 'decisao', { aceitar: false }, 'Candidatura recusada.')}>Recusar candidatura</button>
                        </> : <button disabled={acao.ocupado} onClick={() => alterar(
                            item, 'cancelamento', undefined, 'Candidatura cancelada.')}>Cancelar candidatura</button>)}</div>
                </li>)}</ul>}
    </>
}

export function GerenciarVagas({ usuario }) {
    const { id } = useParams()
    return <section className="central-vagas">
        <Link to={'/projetos/' + id}>Voltar ao projeto</Link>
        <Cabecalho titulo="Vagas do projeto" descricao="Organize as posições e acompanhe as candidaturas." tom="trabalho" />
        {usuario ? <VagasProjeto id={id} usuario={usuario} /> : <p>Selecione o criador do projeto.</p>}
    </section>
}

function VagasProjeto({ id, usuario }) {
    const caminho = 'oportunidades/projetos/' + id + identidade(usuario)
    const consulta = useDados([caminhoProjetos(usuario, id), caminho])
    const acao = useAcao(consulta.recarregar)
    const [selecao, selecionarVaga] = useState(null)
    const [projeto, vagas] = consulta.dados ?? []
    const selecionada = vagas?.find((vaga) => vaga.id === selecao?.id) ?? selecao
    const emAndamento = projeto?.status === 'EM_ANDAMENTO'

    return <>
        <Feedback acao={acao} />
        {!vagas ? <EstadoDados {...consulta}>Carregando vagas...</EstadoDados> : <>
            {emAndamento ? <details>
                <summary>Publicar vaga</summary>
                <Formulario campos={camposVaga} acao={acao} botao="Publicar oportunidade" onSalvar={(dados) =>
                    acao.executar(() => api(caminho, 'POST', {
                        ...dados, quantidade: Number(dados.quantidade), remunerada: dados.remunerada === 'sim'
                    }), 'Vaga publicada.')} />
            </details> : <p>Somente projetos em andamento podem publicar vagas.</p>}
            {vagas.length === 0 ? <p>Nenhuma vaga publicada.</p> :
                <ul className="lista-pessoas lista-vagas-admin">{vagas.map((vaga) => <li key={vaga.id}>
                    <div className="registro-identidade"><h3>{vaga.funcao}</h3>
                        <p>{vaga.descricao}</p>
                        <p><strong>Tecnologias</strong> {vaga.tecnologias}</p>
                        <p><strong>Modalidade</strong> {modalidades[vaga.modalidade]}</p>
                        <p className="condicoes"><strong>Condições</strong> {vaga.condicoes}</p>
                        <p>{vaga.aberta && emAndamento ? `Aberta · ${vaga.disponiveis} de ${vaga.quantidade} vagas disponíveis` : 'Encerrada'}</p>
                    </div><div className="registro-controles"><button type="button" aria-expanded={selecao?.id === vaga.id} onClick={() =>
                        selecionarVaga(selecao?.id === vaga.id ? null : vaga)}>Ver candidaturas</button>{' '}
                        {vaga.aberta && <button disabled={acao.ocupado} onClick={() => acao.executar(
                            () => api(caminhoVaga(vaga.id) + '/encerramento' + identidade(usuario), 'PATCH'),
                            'Vaga encerrada.')}>Encerrar vaga</button>}</div>
                </li>)}</ul>}
        </>}
        {selecionada && <section>
            <h3>Candidaturas para {selecionada.funcao}</h3>
            <ListaCandidaturas key={selecionada.id} usuario={usuario} vaga={selecionada.id}
                atualizarVagas={consulta.recarregar}
                podeAceitar={emAndamento && selecionada.aberta && selecionada.disponiveis > 0} />
        </section>}
    </>
}
