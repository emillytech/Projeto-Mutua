import { CenaMutua } from './ArteMutua'

export function Cabecalho({ titulo, descricao, tom = 'trabalho', cena }) {
    return <header className="cabecalho-area" data-tom={tom} data-cena={cena}>
        <div className="cabecalho-texto"><h2>{titulo}</h2>
        {descricao && <p>{descricao}</p>}</div>
        {cena && <CenaMutua nome={cena} />}
    </header>
}

export function EstadoVazio({ titulo, descricao, children }) {
    return <div className="estado-vazio">
        <span aria-hidden="true">◇</span>
        <div><p role="status">{titulo}</p>{descricao && <p>{descricao}</p>}{children}</div>
    </div>
}
