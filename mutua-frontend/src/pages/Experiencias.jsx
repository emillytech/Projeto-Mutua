import { Link } from 'react-router'
import { useDados } from '../api'
import { aguardaConfirmacao, documentadas } from '../colaboracao'

function Portfolio({ usuario }) {
    const consulta = useDados(['pessoas/' + usuario, 'projetos', 'contribuicoes', 'evidencias', 'validacoes'])
    if (consulta.erro) return <><p role="alert">{consulta.erro}</p>
        <button onClick={consulta.recarregar}>Recarregar experiências</button></>
    if (!consulta.dados) return <p role="status">Carregando experiências...</p>

    const [perfil, projetos, contribuicoes, evidencias, validacoes] = consulta.dados
    return perfil.experiencias.length === 0 ? <p>Nenhuma experiência disponível para este usuário.</p> :
        <ul className="lista-pessoas">{perfil.experiencias.map((item) => {
            const projeto = projetos.find((projeto) => projeto.id === item.idProjeto)
            const entregas = documentadas(contribuicoes, new Set([item.idParticipacao]))
            return <li key={item.idParticipacao}>
                <h3><Link to={'/projetos/' + item.idProjeto}>{item.titulo}</Link></h3>
                {projeto?.contexto && <p><strong>Contexto</strong> {projeto.contexto}</p>}
                {projeto?.objetivo && <p><strong>Objetivo</strong> {projeto.objetivo}</p>}
                {item.papel && <p><strong>Papel</strong> {item.papel}</p>}
                {entregas.length === 0 ? <p>Nenhuma contribuição submetida.</p> : <ul>{entregas.map((entrega) => {
                    const provas = evidencias.filter((prova) => prova.idContribuicao === entrega.id)
                    return <li key={entrega.id}>
                        <h4>{entrega.titulo}</h4>
                        {entrega.tecnologias && <p><strong>Tecnologias</strong> {entrega.tecnologias}</p>}
                        <p>{aguardaConfirmacao(entrega, validacoes) ? 'Aguardando confirmação' : 'Com confirmação na revisão atual'}</p>
                        {provas.length > 0 && <p><strong>Evidências</strong> {provas.map((prova) => prova.titulo).join(', ')}</p>}
                    </li>
                })}</ul>}
                <Link to={'/experiencias/' + item.idParticipacao}>Visualizar Experience Card</Link>
            </li>
        })}</ul>
}

export default function Experiencias({ usuarioSelecionado }) {
    return <section>
        <h2>Minhas experiências</h2>
        {usuarioSelecionado ? <>
            <p><Link to="/contribuicoes">Minhas contribuições</Link>{' · '}
                <Link to={'/pessoas/' + usuarioSelecionado}>Ver meu perfil visitável</Link></p>
            <h3>Meu portfólio</h3>
            <Portfolio usuario={usuarioSelecionado} />
        </> : <p>Selecione um usuário de demonstração para visualizar suas experiências.</p>}
    </section>
}
