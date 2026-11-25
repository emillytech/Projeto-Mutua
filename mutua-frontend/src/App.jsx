
import { Link, Routes, Route } from 'react-router'
import './App.css'
import { useState } from 'react'
import SeletorUsuario from './components/SeletorUsuario'
import Perfil from './pages/Perfil'
import Projetos from './pages/Projetos'
import DetalheProjeto from './pages/DetalheProjeto'
import Participacoes from './pages/Participacoes'
import Contribuicoes from './pages/Contribuicoes'
import ExperienceCard from './pages/ExperienceCard'
import Experiencias from './pages/Experiencias'


function PaginaTemporaria({ titulo }) {
  return (
    <section>
      <h2>{titulo}</h2>
      <p>Esta área será desenvolvida nas próximas etapas.</p>
    </section>
  )
}

function App() {
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null)

  return (
    <div className="mutua-app">

      <header className="mutua-header">
        <h1>Mútua</h1>
        <p>Conecte talentos. Crie oportunidades.</p>

        <SeletorUsuario
          usuarioSelecionado={usuarioSelecionado}
          onSelecionar={setUsuarioSelecionado}
        />

        <nav>
          <Link to="/">Início</Link>
          <Link to="/perfil">Perfil</Link>
          <Link to="/projetos">Projetos</Link>
          <Link to="/participacoes">Participações</Link>
          <Link to="/contribuicoes">Contribuições</Link>
          <Link to="/experiencias">Experience Card</Link>
        </nav>
      </header>

      <main>
        <Routes>

          <Route
            path="/"
            element={
              <section>
                <h2>Suas experiências merecem ser vistas.</h2>
                <p>
                  Organize projetos colaborativos, registre
                  suas contribuições, adicione evidências
                  e receba confirmações dos participantes.
                </p>
              </section>
            }
          />

          <Route
            path="/perfil"
            element={
              <Perfil usuarioSelecionado={usuarioSelecionado} />
            }
          />

          <Route
            path="/projetos"
            element={<Projetos />}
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
