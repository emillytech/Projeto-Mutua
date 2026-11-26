export function Feedback({ acao }) {
    return <>
        {acao.ocupado && <p role="status">Salvando...</p>}
        {acao.erro && <p role="alert">{acao.erro}</p>}
        {acao.mensagem && <p role="status" className="aviso-sucesso">{acao.mensagem}</p>}
    </>
}

export function Formulario({ campos, valores = {}, acao, onSalvar, botao }) {
    function enviar(evento) {
        evento.preventDefault()
        const dados = Object.fromEntries(new FormData(evento.currentTarget))
        onSalvar(Object.fromEntries(Object.entries(dados).map(([nome, valor]) => [nome, valor.trim()])))
    }

    return <form className="formulario-perfil" onSubmit={enviar}>
        <fieldset disabled={acao.ocupado}>
            {campos.map(({ nome, rotulo, opcoes, longo, ...atributos }) => {
                const valor = valores[nome] ?? ''
                return <label key={nome}>
                    {rotulo}{' '}
                    {opcoes ? <select name={nome} defaultValue={valor} {...atributos}>
                        <option value="">Selecione</option>
                        {opcoes.map(([id, texto]) => <option key={id} value={id}>{texto}</option>)}
                    </select> : longo ?
                        <textarea name={nome} defaultValue={valor} {...atributos} /> :
                        <input name={nome} defaultValue={valor} {...atributos} />}
                </label>
            })}
            <button type="submit">{botao}</button>
        </fieldset>
    </form>
}
