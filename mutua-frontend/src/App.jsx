import { Link, NavLink, Routes, Route } from 'react-router'
import './App.css'
import './IdentidadeIlustrada.css'
import './ComposicoesMutua.css'
import { useIdentidadeDemo } from './identidadeDemo'
import SeletorUsuario from './components/SeletorUsuario'
import { Cabecalho } from './components/Composicao'
import Perfil from './pages/Perfil'
import Pessoas from './pages/Pessoas'
import PerfilVisitavel from './pages/PerfilVisitavel'
import Projetos from './pages/Projetos'
import DetalheProjeto from './pages/DetalheProjeto'
import Participacoes from './pages/Participacoes'
import Contribuicoes from './pages/Contribuicoes'
import ExperienceCard from './pages/ExperienceCard'
import Experiencias from './pages/Experiencias'
import Inicio from './pages/Inicio'
import { Explorar, DetalheOportunidade, MinhasCandidaturas, GerenciarVagas } from './pages/Oportunidades'
import { useRef, useState } from 'react'

function App() {
  const identidade = useIdentidadeDemo()
  const { usuarioSelecionado, atualizarUsuario } = identidade
  const [menuAberto, setMenuAberto] = useState(false)
  const botaoMenu = useRef(null)

  function fecharMenu() {
    setMenuAberto(false)
    if (menuAberto && botaoMenu.current?.getClientRects().length) botaoMenu.current.focus()
  }

  return (
    <div className="mutua-app" onKeyDown={(evento) => {
      if (evento.key === 'Escape' && menuAberto && botaoMenu.current?.getClientRects().length) {
        evento.preventDefault()
        fecharMenu()
      }
    }}>
      <a className="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>

      <header className="mutua-header">
        <div className="barra-mutua">
          <h1><Link to="/" className="marca-mutua">Mútua</Link></h1>

          <button
            type="button"
            className="menu-mobile"
            ref={botaoMenu}
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            <span aria-hidden="true">
              {menuAberto ? '✕' : '☰'}
            </span>
          </button>

          <nav
            id="menu-principal"
            className={`menu-principal ${menuAberto ? 'aberto' : ''}`}
            aria-label="Menu principal"
          >
            <NavLink to="/" end onClick={fecharMenu}>
              Início
            </NavLink>

            <NavLink to="/explorar" onClick={fecharMenu}>
              Explorar
            </NavLink>

            <NavLink to="/pessoas" onClick={fecharMenu}>
              Pessoas
            </NavLink>

            <NavLink to="/projetos" onClick={fecharMenu}>
              Projetos
            </NavLink>

            <NavLink to="/experiencias" onClick={fecharMenu}>
              Minhas experiências
            </NavLink>

            <NavLink to="/perfil" onClick={fecharMenu}>
              Meu perfil
            </NavLink>
          </nav>

          {!identidade.restaurando && usuarioSelecionado === null && (
            <Link
              to="/perfil"
              className="acao cadastro-navbar"
            >
              Criar meu perfil
            </Link>
          )}

          <SeletorUsuario {...identidade} />

        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        {!identidade.restaurando && <Routes key={usuarioSelecionado ?? 'visitante'}>

          <Route
            path="/"
            element={
              <Inicio usuarioSelecionado={usuarioSelecionado} />
            }
          />

          <Route
            path="/perfil"
            element={
              <Perfil usuarioSelecionado={usuarioSelecionado} onSalvar={atualizarUsuario} />
            }
          />

          <Route path="/explorar" element={<Explorar usuario={usuarioSelecionado} />} />
          <Route path="/explorar/:id" element={<DetalheOportunidade usuario={usuarioSelecionado} />} />
          <Route path="/candidaturas" element={<MinhasCandidaturas usuario={usuarioSelecionado} />} />
          <Route path="/projetos/:id/vagas" element={<GerenciarVagas usuario={usuarioSelecionado} />} />
          <Route path="/pessoas" element={<Pessoas />} />
          <Route path="/pessoas/:id" element={<PerfilVisitavel usuarioSelecionado={usuarioSelecionado} />} />

          <Route
            path="/projetos"
            element={<Projetos usuarioSelecionado={usuarioSelecionado} />}
          />

          <Route
            path="/projetos/:id"
            element={
              <DetalheProjeto usuarioSelecionado={usuarioSelecionado} />
            }
          />

          <Route
            path="/participacoes"
            element={
              <Participacoes usuarioSelecionado={usuarioSelecionado} />
            }
          />

          <Route
            path="/contribuicoes"
            element={
              <Contribuicoes usuarioSelecionado={usuarioSelecionado} />
            }
          />

          <Route
            path="/experiencias"
            element={<Experiencias usuarioSelecionado={usuarioSelecionado} />}
          />

          <Route
            path="/experiencias/:id"
            element={<ExperienceCard />}
          />

          <Route path="*" element={
            <section className="area-interna">
              <Cabecalho titulo="Página não encontrada"
                descricao="Confira o endereço ou volte ao início para continuar." />
              <Link to="/" className="acao">Voltar ao início</Link>
            </section>
          } />
        </Routes>}
      </main>

    </div>
  )
}

export default App
