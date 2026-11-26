export default function SeletorUsuario({ usuarioSelecionado, selecionar, usuarios,
    verificando, erro, tentarNovamente }) {
    return <div className="seletor-usuario">
        <label htmlFor="usuario-demo">Usuário de demonstração</label>
        <select id="usuario-demo" value={usuarioSelecionado ?? ''} disabled={verificando}
            onChange={(evento) => selecionar(Number(evento.target.value) || null)}>
            <option value="">Selecione um usuário</option>
            {usuarios.map((usuario) => <option key={usuario.id} value={usuario.id}>
                {usuario.nome}
            </option>)}
        </select>
        {erro ? <><p role="alert">{erro}</p>
            <button onClick={tentarNovamente}>Recarregar usuários</button></> :
            verificando && <p role="status">Verificando identidade de demonstração...</p>}
    </div>
}
