import { Link } from 'react-router'
import { CenaMutua } from './ArteMutua'
import './EntradaMutua.css'


const jornada = [
    ['busca', 'Oportunidade', 'Descubra projetos que combinam com suas habilidades.'],
    ['equipe', 'Equipe', 'Conecte-se com pessoas e faça parte de uma equipe.'],
    ['contribuicao', 'Contribuição', 'Colabore, desenvolva entregas e registre resultados.'],
    ['experiencia', 'Experiência', 'Apresente suas entregas em um portfólio com evidências.']
]

const beneficios = [
    ['⌘', 'Experiência real', 'Atue em projetos colaborativos e desenvolva habilidades na prática.'],
    ['◎', 'Rede de colaboração', 'Conecte-se com pessoas com interesses e objetivos complementares.'],
    ['✦', 'Portfólio com evidências', 'Registre as contribuições que você fez e mostre seu trabalho.']
]

function IconeJornada({ tipo }) {
    const desenhos = {
        busca: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        equipe: (
            <>
                <circle cx="9" cy="7" r="4" />
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
        contribuicao: (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                <path d="M14 2v6h6" />
                <path d="m9 15 2 2 4-4" />
            </>
        ),
        experiencia: (
            <>
                <circle cx="12" cy="8" r="6" />
                <path d="m8.21 13.89-1 8L12 19l4.79 2.89-1-8" />
            </>
        )
    }

    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {desenhos[tipo]}
        </svg>
    )
}

export default function EntradaMutua() {
    return <div className="entrada-mutua entrada-ilustrada">
        <section className="entrada-hero" aria-labelledby="titulo-entrada">
            <div className="entrada-intro">
                <h2 id="titulo-entrada">Conecte talentos.<br /><em>Crie oportunidades.</em></h2>
                <p className="entrada-resumo">Encontre projetos, integre equipes e construa experiências que valorizam sua jornada.</p>

                <div className="etiquetas">
                    <Link to="/perfil?cadastro=1" className="acao">
                        Criar meu perfil
                    </Link>

                    <Link to="/explorar" className="acao secundaria">
                        Explorar oportunidades
                    </Link>
                </div>

            </div>
            <CenaMutua nome="entrada" />
        </section>

        <section className="entrada-jornada" aria-labelledby="titulo-jornada-publica">
            <h3 id="titulo-jornada-publica">Da oportunidade <em>à experiência</em></h3>
            <ol className="entrada-marcos">
                {jornada.map(([icone, titulo, texto]) => <li key={titulo} className="entrada-no">
                    <span aria-hidden="true">
                        <IconeJornada tipo={icone} />
                    </span>
                    <h4>{titulo}</h4><p>{texto}</p>
                </li>)}
            </ol>
        </section>


        <section
            id="como-funciona"
            className="entrada-direcoes"
            aria-labelledby="titulo-direcoes"
        >
            <div className="entrada-direcoes-intro">
                <span className="direcoes-kicker">
                    DÊ O PRIMEIRO PASSO
                </span>

                <h3 id="titulo-direcoes">
                    Seu talento pode ir mais longe.
                </h3>

                <p>
                    Toda conexão começa com uma iniciativa.
                    Escolha por onde quer começar.
                </p>
            </div>

            <div className="entrada-direcoes-links">
                <Link
                    to="/explorar"
                    className="direcao direcao-explorar"
                >
                    <span className="direcao-icone" aria-hidden="true">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <path d="m16.2 7.8-2.4 6-6 2.4 2.4-6 6-2.4Z" />
                        </svg>
                    </span>

                    <div>
                        <h4>Descobrir oportunidades</h4>

                        <p>
                            Encontre projetos que precisam das
                            suas habilidades.
                        </p>

                        <strong>Explorar projetos ↗</strong>
                    </div>
                </Link>

                <Link
                    to="/pessoas"
                    className="direcao direcao-pessoas"
                >
                    <span className="direcao-icone" aria-hidden="true">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                    </span>

                    <div>
                        <h4>Conhecer talentos</h4>

                        <p>
                            Descubra pessoas com quem compartilhar
                            ideias e colaborar.
                        </p>

                        <strong>Conhecer pessoas ↗</strong>
                    </div>
                </Link>
            </div>
        </section>


        <section
            className="entrada-proposito"
            aria-labelledby="titulo-proposito"
        >
            <div className="proposito-conteudo">
                <span className="proposito-kicker">
                    O PROPÓSITO DA MÚTUA
                </span>
                <h3 id="titulo-proposito">
                    Grandes oportunidades
                    <br />
                    começam com <em>conexões reais.</em>
                </h3>
            </div>

            <p>
                A Mútua nasceu para ampliar o acesso a conexões
                profissionais. Por meio de projetos colaborativos,
                pessoas podem demonstrar suas habilidades,
                construir relações e dar visibilidade ao seu trabalho.
            </p>
        </section>

        <section
            className="entrada-chamada entrada-chamada-final"
            aria-labelledby="titulo-chamada-final"
        >
            <CenaMutua nome="trilha" />

            <div className="chamada-final-conteudo">
                <h3 id="titulo-chamada-final">
                    Tem uma habilidade para colocar em prática?
                </h3>

                <p>
                    Descubra projetos colaborativos e encontre
                    onde você pode contribuir.
                </p>
            </div>

            <Link to="/explorar" className="acao">
                Explorar projetos ↗
            </Link>
        </section>

        <footer className="entrada-rodape">
            <div><Link to="/" className="marca-mutua">Mútua</Link><p>Conecte talentos. Crie oportunidades.</p></div>
            <nav aria-label="Navegação do rodapé">
                <Link to="/explorar">Explorar</Link><Link to="/pessoas">Pessoas</Link>
                <Link to="/projetos">Projetos</Link><Link to="/experiencias">Minhas experiências</Link>
            </nav>
            <p>Projeto acadêmico demonstrativo de conexão profissional e colaboração em projetos.</p>
        </footer>
    </div>
}
