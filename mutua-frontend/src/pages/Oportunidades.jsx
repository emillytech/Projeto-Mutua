import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, useAcao, useDados } from '../api'
import { estadosCandidatura as situacoes, candidaturasDe as caminhoMinhas } from '../colaboracao'
import { Feedback, Formulario } from '../components/Acoes'

const modalidades = { REMOTA: 'Remota', PRESENCIAL: 'Presencial', HIBRIDA: 'Híbrida' }
const campo = (nome, rotulo, maxLength, longo = false) => ({ nome, rotulo, required: true, maxLength, longo })
const camposVaga = [
    campo('funcao', 'Função', 100), campo('descricao', 'Descrição da vaga', 1000, true),
    campo('tecnologias', 'Habilidades e tecnologias desejadas', 300), campo('area', 'Área', 100),
    { nome: 'quantidade', rotulo: 'Quantidade de vagas', type: 'number', min: 1, max: 2147483647, required: true },
    { nome: 'modalidade', rotulo: 'Modalidade', opcoes: Object.entries(modalidades), required: true },
    campo('condicoes', 'Condições de colaboração', 500, true),
    { nome: 'remunerada', rotulo: 'Remuneração', required: true,
        opcoes: [['sim', 'Remunerada'], ['nao', 'Não remunerada']] }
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
    return <>
        <p><strong>Objetivo</strong> {vaga.objetivo || 'Não informado'}</p>
        <p><strong>Criador</strong> <Link to={'/pessoas/' + vaga.idCriador}>{vaga.criador}</Link></p>
        <p><strong>Área</strong> {vaga.area} · {modalidades[vaga.modalidade]}</p>
        <p><strong>Habilidades e tecnologias</strong> {vaga.tecnologias}</p>
        <p><strong>Condições de colaboração</strong> {vaga.condicoes}</p>
        <p><strong>{vaga.remunerada ? 'Colaboração remunerada' : 'Colaboração não remunerada'}</strong></p>
        <p>{vaga.disponiveis > 0 ? `${vaga.disponiveis} de ${vaga.quantidade} vagas disponíveis` : 'Sem vagas disponíveis'}</p>
    </>
}

export function Explorar() {
    const consulta = useDados(['oportunidades'])
    const [busca, setBusca] = useState('')
    const [area, setArea] = useState('')
    const [modalidade, setModalidade] = useState('')
    const [disponibilidade, setDisponibilidade] = useState('')
    const vagas = consulta.dados?.[0]
    const areas = [...new Set(vagas?.map((vaga) => vaga.area))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    const termos = normalizar(busca).trim().split(/\s+/).filter(Boolean)
    const resultados = vagas?.filter((vaga) => {
        const texto = normalizar([vaga.projeto, vaga.funcao, vaga.tecnologias].join(' '))
        return termos.every((termo) => texto.includes(termo)) &&
            (!area || vaga.area === area) && (!modalidade || vaga.modalidade === modalidade) &&
            (!disponibilidade || (vaga.disponiveis > 0) === (disponibilidade === 'disponivel'))
    })

    return <section>
        <h2>Explorar oportunidades</h2>
        {!vagas ? <EstadoDados {...consulta}>Carregando oportunidades...</EstadoDados> : <>
            <div className="formulario-perfil">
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
            {resultados.length === 0 ? <p role="status">Nenhuma oportunidade encontrada.</p> :
                <ul className="lista-pessoas">{resultados.map((vaga) => <li key={vaga.id}>
                    <h3><Link to={'/explorar/' + vaga.id}>{vaga.projeto} · {vaga.funcao}</Link></h3>
                    <ResumoVaga vaga={vaga} />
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

    return <section>
        <Link to="/explorar">Voltar para Explorar</Link>
        <Feedback acao={acao} />
        {!vaga ? <EstadoDados {...consulta}>Carregando oportunidade...</EstadoDados> : <>
            <h2>{vaga.projeto} · {vaga.funcao}</h2>
            <p>{vaga.descricao}</p>
            <ResumoVaga vaga={vaga} />
            <p><Link to={'/projetos/' + vaga.idProjeto}>Ver projeto</Link></p>
            {inscricao ? <p>Sua candidatura está {situacoes[inscricao.situacao].toLowerCase()}.{' '}
                <Link to="/candidaturas">Acompanhar minhas candidaturas</Link></p> :
                usuario === vaga.idCriador ? <Link to={'/projetos/' + vaga.idProjeto + '/vagas'}>Gerenciar vagas</Link> :
                    !usuario ? <p>Selecione um usuário de demonstração para se candidatar.</p> :
                        vaga.disponiveis > 0 && <Formulario campos={camposMotivacao} acao={acao}
                            botao="Enviar candidatura" onSalvar={(dados) => acao.executar(
                                () => api(caminhoVaga(id) + '/candidaturas' + identidade(usuario), 'POST', dados),
                                'Candidatura enviada.')} />}
        </>}
    </section>
}

export function MinhasCandidaturas({ usuario }) {
    return <section>
        <h2>Minhas candidaturas</h2>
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
            candidaturas.length === 0 ? <p>Nenhuma candidatura.</p> :
                <ul className="lista-pessoas">{candidaturas.map((item) => <li key={item.id}>
                    <h3>{vaga ? item.candidato : item.projeto + ' · ' + item.funcao}</h3>
                    <p>Situação <strong>{situacoes[item.situacao]}</strong></p>
                    <p>{item.motivacao}</p>
                    {!vaga && item.situacao === 'ACEITA' &&
                        <Link to={'/projetos/' + item.idProjeto}>Abrir projeto</Link>}
                    {item.situacao === 'PENDENTE' && (vaga ? <>
                        <button disabled={acao.ocupado || !podeAceitar} onClick={() => alterar(
                            item, 'decisao', { aceitar: true }, 'Candidatura aceita.')}>Aceitar candidatura</button>{' '}
                        <button disabled={acao.ocupado} onClick={() => alterar(
                            item, 'decisao', { aceitar: false }, 'Candidatura recusada.')}>Recusar candidatura</button>
                    </> : <button disabled={acao.ocupado} onClick={() => alterar(
                        item, 'cancelamento', undefined, 'Candidatura cancelada.')}>Cancelar candidatura</button>)}
                </li>)}</ul>}
    </>
}

export function GerenciarVagas({ usuario }) {
    const { id } = useParams()
    return <section>
        <Link to={'/projetos/' + id}>Voltar ao projeto</Link>
        <h2>Vagas do projeto</h2>
        {usuario ? <VagasProjeto id={id} usuario={usuario} /> : <p>Selecione o criador do projeto.</p>}
    </section>
}

function VagasProjeto({ id, usuario }) {
    const caminho = 'oportunidades/projetos/' + id + identidade(usuario)
    const consulta = useDados(['projetos/' + id, caminho])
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
                <ul className="lista-pessoas">{vagas.map((vaga) => <li key={vaga.id}>
                    <h3>{vaga.funcao}</h3>
                    <p>{vaga.aberta && emAndamento ? `Aberta · ${vaga.disponiveis} de ${vaga.quantidade} vagas disponíveis` : 'Encerrada'}</p>
                    <button type="button" aria-expanded={selecao?.id === vaga.id} onClick={() =>
                        selecionarVaga(selecao?.id === vaga.id ? null : vaga)}>Ver candidaturas</button>{' '}
                    {vaga.aberta && <button disabled={acao.ocupado} onClick={() => acao.executar(
                        () => api(caminhoVaga(vaga.id) + '/encerramento' + identidade(usuario), 'PATCH'),
                        'Vaga encerrada.')}>Encerrar vaga</button>}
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
