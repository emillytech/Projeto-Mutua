
import { useEffect, useState } from 'react'

function SeletorUsuario({ usuarioSelecionado, onSelecionar }) {
  const [usuarios, setUsuarios] = useState([])
  const [erro, setErro] = useState('')

  useEffect(() => {
    fetch('/api/pessoas/nomes')
      .then((resposta) => {
        if (!resposta.ok) {
          throw new Error('Erro ao buscar usuários')
        }

        return resposta.json()
      })
      .then((dados) => setUsuarios(dados))
      .catch(() => {
        setErro('Não foi possível carregar os usuários.')
      })
  }, [])

  return (
    <div className="seletor-usuario">
      <label htmlFor="usuario-demo">
        Usuário de demonstração
      </label>

      <select
        id="usuario-demo"
        value={usuarioSelecionado ?? ''}
        onChange={(evento) => {
          const valor = evento.target.value
          onSelecionar(valor === '' ? null : Number(valor))
        }}
      >
        <option value="">Selecione um usuário</option>

        {usuarios.map((usuario) => (
          <option key={usuario.id} value={usuario.id}>
            {usuario.nome}
          </option>
        ))}
      </select>

      {erro && <p role="alert">{erro}</p>}
    </div>
  )
}

export default SeletorUsuario
