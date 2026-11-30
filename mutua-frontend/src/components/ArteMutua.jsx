import comunidade from '../assets/mutua/comunidade.webp'
import descoberta from '../assets/mutua/descoberta.webp'
import design from '../assets/mutua/design.webp'
import entrada from '../assets/mutua/entrada.webp'
import educacao from '../assets/mutua/educacao.webp'
import experiencia from '../assets/mutua/experiencia.webp'
import painel from '../assets/mutua/painel.webp'
import programacao from '../assets/mutua/programacao.webp'
import trilha from '../assets/mutua/trilha.webp'
import imagemProjetos from '../assets/mutua/projetos.webp'
import imagemExperiencias from '../assets/mutua/experiencias.webp'

const cenas = {
    projetos: imagemProjetos, entrada, comunidade, descoberta, design, educacao, experiencia,
    painel, programacao, trilha, experiencias: imagemExperiencias
}

export function CenaMutua({ nome }) {
    return <img className="cena-mutua" src={cenas[nome]} alt="" decoding="async" />
}

export function Iniciais({ nome }) {
    const letras = nome.trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('')
    return <span className="iniciais-pessoa" aria-hidden="true">{letras}</span>
}

export function MiniaturaTema({ texto }) {
    const tema = texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    const nome = /educa|aprendiz|ensino|curso/.test(tema) ? 'educacao' :
        /design|figma|prototip|\bux\b|\bui\b/.test(tema) ? 'design' :
            /react|desenvolv|programa|software|java|\bapi\b|codigo/.test(tema) ? 'programacao' : null

    return nome ? <img className="miniatura-tema" src={cenas[nome]} alt="" loading="lazy" decoding="async" /> :
        <div className="miniatura-tema tema-conexoes" aria-hidden="true"><span /><span /><span /></div>
}
