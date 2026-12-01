import { Iniciais } from '../components/ArteMutua'
import { Cabecalho } from '../components/Composicao'
import { Link } from 'react-router'
import { api, useAcao, useDados } from '../api'
import { Feedback, Formulario } from '../components/Acoes'
import perfilCadastro from '../assets/mutua/perfil-cadastro.webp'

const campoNome = { nome: 'nome', rotulo: 'Nome', maxLength: 100, required: true }
const campoEmail = { nome: 'email', rotulo: 'E-mail', type: 'email', maxLength: 150 }
const camposIdentificacao = [campoNome, { ...campoEmail, required: true }]

const camposPerfil = [
    campoNome,
    { ...campoEmail, rotulo: 'Novo e-mail (opcional)' },
    { nome: 'tituloProfissional', rotulo: 'Título profissional', maxLength: 100 },
    { nome: 'bio', rotulo: 'Biografia', longo: true, maxLength: 500 },
    { nome: 'areaInteresse', rotulo: 'Área de interesse', maxLength: 100 },
    { nome: 'habilidades', rotulo: 'Habilidades informadas por você', longo: true, maxLength: 300 },
    { nome: 'cidade', rotulo: 'Cidade', maxLength: 100 },
    { nome: 'estado', rotulo: 'Estado (UF)', maxLength: 2 }
]

export default function Perfil({ usuarioSelecionado, onSalvar }) {
    const cadastro = useAcao(onSalvar)

    return <section className="area-interna area-perfil">

        {usuarioSelecionado === null ? (
            <header className="perfil-cadastro-hero">
                <div className="perfil-cadastro-intro">
                    <span className="perfil-cadastro-etiqueta">
                        SUA JORNADA COMEÇA AQUI
                    </span>

                    <h1>
                        Seu talento merece <em>ser descoberto.</em>
                    </h1>

                    <p>
                        Crie seu perfil, compartilhe suas habilidades
                        e encontre pessoas e projetos para colaborar.
                    </p>
                </div>

                <img
                    className="perfil-cadastro-imagem"
                    src={perfilCadastro}
                    alt="Personagem da Mútua criando um perfil profissional holográfico com a ajuda do robô."
                />
            </header>
        ) : (
            <Cabecalho
                titulo="Meu perfil"
                descricao="Organize sua apresentação profissional e mantenha seus dados atualizados."
                tom="rede"
            />
        )}

        {usuarioSelecionado === null ? (
            <section className="perfil-cadastro-formulario">
                <div className="perfil-cadastro-formulario-intro">
                    <span className="perfil-cadastro-etiqueta">
                        PRIMEIRO PASSO
                    </span>

                    <h2>Crie seu perfil na Mútua</h2>

                    <p>
                        Comece com seu nome e e-mail.
                        Depois, personalize sua apresentação profissional
                        com habilidades, interesses e experiências.
                    </p>
                </div>

                <div className="perfil-cadastro-campos">
                    <Formulario
                        campos={camposIdentificacao}
                        acao={cadastro}
                        botao="Criar perfil de demonstração"
                        onSalvar={(dados) =>
                            cadastro.executar(
                                () => api('usuarios', 'POST', dados),
                                'Usuário cadastrado.'
                            )
                        }
                    />

                    <Feedback acao={cadastro} />

                    <p className="perfil-cadastro-aviso">
                        Ambiente demonstrativo. O cadastro não cria
                        uma conta com login e senha.
                    </p>
                </div>
            </section>
        ) : (
            <PerfilSelecionado
                idUsuario={usuarioSelecionado}
                onSalvar={onSalvar}
            />
        )}

    </section>
}

function PerfilSelecionado({ idUsuario, onSalvar }) {
    const path = 'usuarios/' + idUsuario
    const { dados, erro, recarregar } = useDados([path])
    const edicao = useAcao((usuario) => {
        onSalvar(usuario)
        recarregar()
    })
    if (erro) return <p role="alert">{erro}</p>
    if (!dados) return <p role="status">Carregando perfil...</p>
    const [usuario] = dados
    const listaHabilidades = String(usuario.habilidades ?? '')
        .split(',')
        .map((habilidade) => habilidade.trim())
        .filter(Boolean)
    const mensagensCampoVazio = {
        tituloProfissional: 'Adicione seu título profissional.',
        bio: 'Conte um pouco sobre você.',
        areaInteresse: 'Informe sua área de interesse.',
        habilidades: 'Adicione suas habilidades.',
        cidade: 'Informe sua cidade.',
        estado: 'Informe seu estado.'
    }
    const perfilIncompleto = [
        'tituloProfissional',
        'bio',
        'areaInteresse',
        'habilidades'
    ].some((campo) => !String(usuario[campo] ?? '').trim())

    return <>

        <header className="destaque perfil-destaque perfil-cabecalho">
            <div className="perfil-cabecalho-conteudo">
                <span className="perfil-cabecalho-etiqueta">
                    MEU ESPAÇO PROFISSIONAL
                </span>

                <div className="perfil-identidade">
                    <Iniciais nome={usuario.nome} />

                    <div>
                        <h3>{usuario.nome}</h3>

                        <p>
                            {usuario.tituloProfissional?.trim() ||
                                'Seu espaço para apresentar seus talentos.'}
                        </p>
                    </div>
                </div>

                {perfilIncompleto && (
                    <p className="perfil-cabecalho-orientacao">
                        Seu perfil está começando! Adicione uma apresentação,
                        suas habilidades e seus interesses para que outras
                        pessoas conheçam melhor você.
                    </p>
                )}
            </div>

            <div className="etiquetas perfil-cabecalho-acoes">
                <Link
                    className="acao"
                    to={'/pessoas/' + idUsuario}
                >
                    Ver meu perfil visitável
                </Link>

                <Link
                    className="acao secundaria"
                    to="/experiencias"
                >
                    Minhas experiências
                </Link>
            </div>
        </header>

        <Feedback acao={edicao} />
        <details className="perfil-edicao">
            <summary className="acao">
                {perfilIncompleto ? 'Completar meu perfil' : 'Editar perfil'}
            </summary>

            <div className="perfil-edicao-intro">
                <h4>Apresente seus talentos</h4>
                <p>
                    Conte um pouco sobre você, suas habilidades e
                    os projetos dos quais gostaria de participar.
                    Essas informações ajudarão outras pessoas
                    a conhecer seu perfil na Mútua.
                </p>
            </div>
            <Formulario campos={camposPerfil} valores={usuario} acao={edicao}
                botao="Salvar alterações" onSalvar={(dadosPerfil) => edicao.executar(
                    () => api(path + '?idUsuario=' + idUsuario, 'PUT',
                        { ...dadosPerfil, estado: dadosPerfil.estado.toUpperCase() }),
                    'Perfil atualizado.'
                )} />
        </details>
        <div className="grade-paineis perfil-dados">
            {[
                ['Sobre mim', ['bio']],
                ['Habilidades e interesses', ['areaInteresse', 'habilidades']],
                ['Informações do perfil', ['nome', 'cidade', 'estado']]
            ].map(([titulo, nomes]) => <section key={titulo} className="painel">
                <h3>{titulo}</h3>
                <dl>
                    {camposPerfil.filter(({ nome }) => nomes.includes(nome)).map(({ nome, rotulo }) =>

                        <div key={nome}>
                            <dt>{rotulo}</dt>

                            <dd>
                                {nome === 'habilidades' && listaHabilidades.length > 0 ? (
                                    <ul className="lista-competencias">
                                        {listaHabilidades.map((habilidade, indice) => (
                                            <li
                                                key={`${habilidade}-${indice}`}
                                                className="etiqueta"
                                            >
                                                {habilidade}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    String(usuario[nome] ?? '').trim() ||
                                    mensagensCampoVazio[nome] ||
                                    'Não informado'
                                )}
                            </dd>
                        </div>
                    )}
                </dl>
            </section>)}
        </div>
    </>
}
