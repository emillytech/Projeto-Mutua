import capa1 from '../assets/mutua/projeto1.webp'
import capa2 from '../assets/mutua/projeto2.webp'
import capa3 from '../assets/mutua/projeto3.webp'
import capa4 from '../assets/mutua/projeto4.webp'
import capa5 from '../assets/mutua/projeto5.webp'
import { Cabecalho, EstadoVazio } from '../components/Composicao'
import { Link, useNavigate } from 'react-router'
import { useDados, useAcao } from '../api'
import { Feedback } from '../components/Acoes'
import Etiqueta from '../components/Etiqueta'
import FormularioProjeto from '../components/FormularioProjeto'
import { caminhoProjetos, rotuloContextoProjeto, statusProjeto } from '../projetos'
import { useState } from 'react'

const capasProjetos = [capa1, capa2, capa3, capa4, capa5]

function capaDoProjeto(id) {
    const indice = (Number(id) - 1) % capasProjetos.length
    return capasProjetos[indice]
}

export default function Projetos({ usuarioSelecionado }) {
    const navegar = useNavigate()
    const acao = useAcao((projeto) => navegar('/projetos/' + projeto.id))
    const [abaProjetos, setAbaProjetos] = useState('meus')
    const [filtroComunidade, setFiltroComunidade] = useState('todos')
    const exibindoComunidade = !usuarioSelecionado || abaProjetos === 'comunidade'
    const caminho = caminhoProjetos(exibindoComunidade ? null : usuarioSelecionado)
    const { dados, erro } = useDados(usuarioSelecionado ? [caminho, 'participacoes'] : [caminho])
    const [projetos, participacoes] = dados ?? []
    const meus = new Set(participacoes?.filter((item) =>
        item.idUsuario === usuarioSelecionado && item.status === 'ACEITA').map((item) => item.idProjeto))

    const visiveis = projetos?.filter(projeto => {
        if (!exibindoComunidade) {
            return projeto.idUsuario === usuarioSelecionado ||
                meus.has(projeto.id)
        }

        if (filtroComunidade === 'andamento') {
            return projeto.status === 'EM_ANDAMENTO'
        }

        if (filtroComunidade === 'concluidos') {
            return projeto.status === 'CONCLUIDO'
        }

        return true
    })

    return <section className="area-interna area-projetos">

        <Cabecalho
            titulo={
                !usuarioSelecionado || abaProjetos === 'comunidade'
                    ? 'Projetos colaborativos'
                    : 'Meus projetos'
            }
            cena="projetos"
            descricao={
                exibindoComunidade
                    ? 'Conheça projetos da comunidade, acompanhe ideias e descubra novas colaborações.'
                    : 'Acompanhe os projetos que você cria e as equipes de que participa.'
            }
            tom="trabalho"
        />

        <div className="acoes-projetos">
            {usuarioSelecionado === null ? <p>Selecione um usuário para cadastrar um projeto.</p> : <details>
                <summary>Novo projeto</summary>
                <FormularioProjeto idUsuario={usuarioSelecionado} acao={acao} />
                <Feedback acao={acao} />
            </details>}
            <Link className="acao secundaria" to="/explorar">Explorar oportunidades</Link>
            {usuarioSelecionado && <Link className="acao secundaria acao-convites" to="/participacoes">Convites e participações</Link>}
        </div>

        {usuarioSelecionado && (
            <div className="etiquetas" role="group" aria-label="Visualização dos projetos">
                <button
                    type="button"
                    className={abaProjetos === 'meus' ? 'acao' : 'acao secundaria'}
                    aria-pressed={abaProjetos === 'meus'}
                    onClick={() => setAbaProjetos('meus')}
                >
                    Meus projetos
                </button>

                <button
                    type="button"
                    className={abaProjetos === 'comunidade' ? 'acao' : 'acao secundaria'}
                    aria-pressed={abaProjetos === 'comunidade'}
                    onClick={() => setAbaProjetos('comunidade')}
                >
                    Comunidade
                </button>
            </div>
        )}

        {exibindoComunidade && (
            <div
                className="etiquetas"
                role="group"
                aria-label="Filtrar projetos da comunidade"
            >
                {[
                    { valor: 'todos', texto: 'Todos' },
                    { valor: 'andamento', texto: 'Em andamento' },
                    { valor: 'concluidos', texto: 'Concluídos' }
                ].map(filtro => (
                    <button
                        key={filtro.valor}
                        type="button"
                        className={
                            filtroComunidade === filtro.valor
                                ? 'acao'
                                : 'acao secundaria'
                        }
                        aria-pressed={
                            filtroComunidade === filtro.valor
                        }
                        onClick={() =>
                            setFiltroComunidade(filtro.valor)
                        }
                    >
                        {filtro.texto}
                    </button>
                ))}
            </div>
        )}

        {erro && <p role="alert">{erro}</p>}
        {!erro && !dados && <p role="status">Carregando projetos...</p>}
        {visiveis?.length === 0 && (
            <EstadoVazio
                titulo={
                    exibindoComunidade
                        ? filtroComunidade === 'andamento'
                            ? 'Nenhum projeto em andamento encontrado.'
                            : filtroComunidade === 'concluidos'
                                ? 'Nenhum projeto concluído encontrado.'
                                : 'Nenhum projeto público encontrado.'
                        : 'Você ainda não tem projetos ou participações.'
                }
            />
        )}
        {visiveis?.length > 0 && <h3 className="faixa-resultados">{visiveis.length} {visiveis.length === 1 ? 'projeto' : 'projetos'}</h3>}
        <div className="lista-projetos">
            {visiveis?.map((projeto) => <article key={projeto.id} className="cartao-projeto" data-estado={projeto.status}>

                <img
                    className="miniatura-tema"
                    src={capaDoProjeto(projeto.id)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                />

                <div className="projeto-dados"><h3>{projeto.titulo}</h3>
                    <p><strong>Descrição:</strong> {projeto.descricao}</p>
                </div><div className="projeto-contexto"><p><strong>Objetivo:</strong> {projeto.objetivo}</p>
                    <p><strong>Contexto:</strong> {rotuloContextoProjeto(projeto.contexto)}</p>

                    {usuarioSelecionado && (
                        <p>
                            <strong>Equipe:</strong>{' '}
                            {participacoes?.filter(item =>
                                item.idProjeto === projeto.id &&
                                item.status === 'ACEITA'
                            ).length ?? 0}

                            {(projeto.idUsuario === usuarioSelecionado ||
                                meus.has(projeto.id)) && (
                                    <>
                                        {' · '}
                                        <strong>Seu papel:</strong>{' '}
                                        {participacoes?.find(item =>
                                            item.idProjeto === projeto.id &&
                                            item.idUsuario === usuarioSelecionado &&
                                            item.status === 'ACEITA'
                                        )?.papel ||
                                            (projeto.idUsuario === usuarioSelecionado
                                                ? 'Criador'
                                                : 'Participante')}
                                    </>
                                )}
                        </p>
                    )}
                </div><div className="projeto-acao"><Etiqueta estado={projeto.status}>{statusProjeto[projeto.status] ?? projeto.status}</Etiqueta>
                    <Link to={'/projetos/' + projeto.id} className="link-detalhes">Ver detalhes</Link></div>
            </article>)}
        </div>
    </section>
}
