import { MiniaturaTema } from '../components/ArteMutua'
import { Cabecalho, EstadoVazio } from '../components/Composicao'
import { Link } from 'react-router'
import { useDados } from '../api'
import Etiqueta from '../components/Etiqueta'
import { aguardaConfirmacao, documentadas } from '../colaboracao'
import { rotuloContextoProjeto } from '../projetos'

function GrupoExperiencias({ titulo, itens, projetos, evidencias, validacoes, semEntregas = false }) {
    if (!itens.length) return null
    return <section className={semEntregas ? 'portfolio-grupo sem-entregas' : 'portfolio-grupo'}>
        <h4>{titulo}</h4>
        <ul className="lista-pessoas">{itens.map(({ item, entregas }) => {
            const projeto = projetos.find((projeto) => projeto.id === item.idProjeto)
            return <li key={item.idParticipacao}>
                {!semEntregas && <MiniaturaTema texto={[item.titulo, projeto?.descricao, ...entregas.map(({ tecnologias }) => tecnologias)].join(' ')} />}
                <div className="portfolio-contexto"><h5><Link to={'/projetos/' + item.idProjeto}>{item.titulo}</Link></h5>
                {projeto?.contexto && <p><strong>Contexto</strong> {rotuloContextoProjeto(projeto.contexto)}</p>}
                {projeto?.objetivo && <p><strong>Objetivo</strong> {projeto.objetivo}</p>}
                {item.papel && <p><strong>Papel</strong> {item.papel}</p>}
                {(projeto?.dataInicio || projeto?.dataFim) && <p><strong>Período</strong>{' '}
                    {projeto.dataInicio?.split('-').reverse().join('/') || 'Início não informado'} ·{' '}
                    {projeto.dataFim?.split('-').reverse().join('/') || 'Término não informado'}</p>}
                </div>
                <div className="portfolio-detalhes">{semEntregas ? <p>Nenhuma contribuição submetida.</p> :
                    <ul className="portfolio-entregas">{entregas.map((entrega) => {
                        const provas = evidencias.filter((prova) => prova.idContribuicao === entrega.id)
                        const aguardando = aguardaConfirmacao(entrega, validacoes)
                        return <li key={entrega.id}>
                            <h6>{entrega.titulo}</h6>
                            {entrega.tecnologias && <p><strong>Tecnologias</strong> {entrega.tecnologias}</p>}
                            <Etiqueta tom={aguardando ? 'pendente' : 'positivo'}>
                                {aguardando ? 'Aguardando confirmação' : 'Com confirmação na revisão atual'}
                            </Etiqueta>
                            {provas.length > 0 && <p><strong>Evidências</strong> {provas.map((prova) => prova.titulo).join(', ')}</p>}
                        </li>
                    })}</ul>}
                <Link className="acao secundaria" to={'/experiencias/' + item.idParticipacao}>Visualizar Experience Card</Link></div>
            </li>
        })}</ul>
    </section>
}

function Portfolio({ usuario }) {
    const consulta = useDados(['pessoas/' + usuario, 'projetos', 'contribuicoes', 'evidencias', 'validacoes'])
    if (consulta.erro) return <><p role="alert">{consulta.erro}</p>
        <button onClick={consulta.recarregar}>Recarregar experiências</button></>
    if (!consulta.dados) return <p role="status">Carregando experiências...</p>

    const [perfil, projetos, contribuicoes, evidencias, validacoes] = consulta.dados
    const experiencias = perfil.experiencias.map((item) => ({
        item, entregas: documentadas(contribuicoes, new Set([item.idParticipacao]))
    }))
    if (!experiencias.length) return <EstadoVazio titulo="Nenhuma experiência disponível para este usuário." />
    const contexto = { projetos, evidencias, validacoes }
    const comEntregas = experiencias.filter(({ entregas }) => entregas.length > 0)
    const semEntregas = experiencias.filter(({ entregas }) => entregas.length === 0)
    return <><dl className="resumo-portfolio">
        <div><dt>Experiências elegíveis</dt><dd>{experiencias.length}</dd></div>
        <div><dt>Com entregas documentadas</dt><dd>{comEntregas.length}</dd></div>
        <div><dt>Participações sem entregas</dt><dd>{semEntregas.length}</dd></div>
    </dl><div className="layout-portfolio">
        <GrupoExperiencias {...contexto} titulo="Experiências com entregas"
            itens={comEntregas} />
        <GrupoExperiencias {...contexto} titulo="Participações sem entregas submetidas" semEntregas
            itens={semEntregas} />
    </div></>
}

export default function Experiencias({ usuarioSelecionado }) {
    return <section className="area-interna area-experiencias">
        <Cabecalho titulo={<>Minhas <em>experiências</em></>} cena="experiencias" descricao="Reúna o trabalho que você documentou e os projetos de que participou." tom="registro" />
        {usuarioSelecionado ? <>
            <div className="etiquetas">
                <Link className="acao" to="/contribuicoes">Minhas contribuições</Link>
                <Link className="acao secundaria" to={'/pessoas/' + usuarioSelecionado}>Ver meu perfil visitável</Link>
            </div>
            <h3>Meu portfólio</h3>
            <Portfolio usuario={usuarioSelecionado} />
        </> : <p className="aviso">Selecione um usuário de demonstração para visualizar suas experiências.</p>}
    </section>
}
