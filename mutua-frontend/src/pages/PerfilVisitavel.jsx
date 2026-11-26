import { Iniciais, MiniaturaTema } from '../components/ArteMutua'
import { Link, useLocation, useParams } from 'react-router'
import Etiqueta from '../components/Etiqueta'
import { useDados } from '../api'

export default function PerfilVisitavel({ usuarioSelecionado }) {
    const { id } = useParams()
    const { state } = useLocation()
    const caminho = 'pessoas/' + encodeURIComponent(id) +
        (usuarioSelecionado === null ? '' : '?idSolicitante=' + usuarioSelecionado)
    const { dados, erro, recarregar } = useDados([caminho])
    const perfil = dados?.[0]
    const pessoa = perfil?.pessoa
    const lista = state?.busca ? '/pessoas?' + new URLSearchParams({ busca: state.busca }) : '/pessoas'

    return <section className="perfil-profissional">
        <Link to={lista}>Voltar para pessoas</Link>
        {erro ? <>
            <p role="alert">{erro}</p>
            <button onClick={recarregar}>Tentar novamente</button>
        </> : !perfil ? <p role="status">Carregando perfil...</p> : <>
            <header className="destaque perfil-destaque">
                <div className="perfil-identidade"><Iniciais nome={pessoa.nome} /><div><h2>{pessoa.nome}</h2>
                {pessoa.tituloProfissional && <p><strong>{pessoa.tituloProfissional}</strong></p>}</div></div>
                <p>{perfil.bio || 'Apresentação ainda não informada.'}</p>
                <p><strong>Área de interesse:</strong> {pessoa.areaInteresse || 'Não informada'}</p>
                {(perfil.cidade || perfil.estado) &&
                    <p>{[perfil.cidade, perfil.estado].filter(Boolean).join(' · ')}</p>}
                {pessoa.id === usuarioSelecionado && <Link to="/perfil" className="acao">Editar meu perfil</Link>}
            </header>
            <div className="grade-paineis">
                <section className="painel">
                    <h3>Habilidades informadas pela pessoa</h3>
                    {pessoa.habilidades ? <div className="etiquetas">
                        {pessoa.habilidades.split(/[,;]/).map((item) => item.trim()).filter(Boolean)
                            .map((item, indice) => <Etiqueta key={indice}>{item}</Etiqueta>)}
                    </div> : <p>Nenhuma habilidade informada.</p>}
                </section>

                <section className="painel">
                    <h3>Tecnologias usadas em projetos</h3>
                    {pessoa.tecnologiasUsadas.length === 0 ? <p>Nenhuma tecnologia registrada nas contribuições disponíveis.</p> : <>
                        <p>Registros de contribuições submetidas, sem valor de certificação profissional.</p>
                        <ul className="lista-competencias">
                            {pessoa.tecnologiasUsadas.map(tecnologia => <li key={tecnologia}><Etiqueta>{tecnologia}</Etiqueta></li>)}
                        </ul>
                    </>}

                </section>
            </div>
            <h3>Projetos e experiências</h3>
            {perfil.experiencias.length === 0 ? <p>Nenhuma experiência disponível.</p> :
                <ul className="lista-pessoas">
                    {perfil.experiencias.map((item) => <li key={item.idParticipacao}>
                        <MiniaturaTema texto={item.titulo} />
                        <h4><Link to={'/projetos/' + item.idProjeto}>{item.titulo}</Link></h4>
                        {item.papel && <p>{item.papel}</p>}
                        <Link to={'/experiencias/' + item.idParticipacao} className="acao secundaria">Ver Experience Card</Link>
                    </li>)}
                </ul>}

            {perfil.projetosParaConvite.length > 0 && <>
                <h3>Convidar para um projeto</h3>
                <ul>
                    {perfil.projetosParaConvite.map((projeto) => <li key={projeto.id}>
                        <Link to={'/projetos/' + projeto.id + '?convidar=' + pessoa.id + '#convite'}>
                            Convidar para {projeto.titulo}
                        </Link>
                    </li>)}
                </ul>
            </>}
        </>}
    </section>
}
