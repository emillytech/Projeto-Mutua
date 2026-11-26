import { Link, Routes, Route } from 'react-router'
import './App.css'
import { useState } from 'react'
import SeletorUsuario from './components/SeletorUsuario'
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


function App() {
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null)
  const [versaoUsuarios, setVersaoUsuarios] = useState(0)

  function atualizarUsuario(usuario) {
    setUsuarioSelecionado(usuario.id)
    setVersaoUsuarios((versao) => versao + 1)
  }

  return (
    <div className="mutua-app">

      <header className="mutua-header">
        <h1>Mútua</h1>
        <p>Conecte talentos. Crie oportunidades.</p>

        <SeletorUsuario
          key={versaoUsuarios}
          usuarioSelecionado={usuarioSelecionado}
          onSelecionar={setUsuarioSelecionado}
        />

        <nav>
          <Link to="/">Início</Link>
          <Link to="/perfil">Meu perfil</Link>
          <Link to="/pessoas">Pessoas</Link>
          <Link to="/projetos">Projetos</Link>
          <Link to="/explorar">Explorar</Link>
          <Link to="/candidaturas">Minhas candidaturas</Link>
          <Link to="/participacoes">Participações</Link>
          <Link to="/contribuicoes">Contribuições</Link>
          <Link to="/experiencias">Experience Card</Link>
        </nav>
      </header>

      <main>
        <Routes key={usuarioSelecionado ?? 'visitante'}>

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

          <Route path="/explorar" element={<Explorar />} />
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

        </Routes>
      </main>

    </div>
  )
}

export default App
