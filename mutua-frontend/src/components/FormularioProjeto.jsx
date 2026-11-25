import { salvarProjeto } from '../projetos'
import { Formulario } from './Acoes'

const contextos = [
    ['ACADEMICO', 'Acadêmico'], ['BOOTCAMP', 'Bootcamp'], ['HACKATHON', 'Hackathon'],
    ['PESSOAL', 'Pessoal'], ['VOLUNTARIO', 'Voluntário'], ['OUTRO', 'Outro']
]

const campos = [
    { nome: 'titulo', rotulo: 'Título do projeto', required: true, maxLength: 150 },
    { nome: 'descricao', rotulo: 'Descrição', required: true, maxLength: 1000, longo: true },
    { nome: 'objetivo', rotulo: 'Objetivo', maxLength: 500, longo: true },
    { nome: 'contexto', rotulo: 'Contexto', required: true, opcoes: contextos },
    { nome: 'dataInicio', rotulo: 'Data de início', type: 'date' },
    { nome: 'dataFim', rotulo: 'Data de término', type: 'date' }
]

export default function FormularioProjeto({ projeto, idUsuario, acao }) {
    const legado = projeto?.contexto && !contextos.some(([id]) => id === projeto.contexto)
    const camposProjeto = legado ? campos.map((campo) => campo.nome === 'contexto'
        ? { ...campo, opcoes: [...contextos, [projeto.contexto, projeto.contexto]] } : campo) : campos
    return <Formulario campos={camposProjeto} valores={projeto} acao={acao}
        botao={projeto ? 'Salvar projeto' : 'Cadastrar projeto'}
        onSalvar={(dados) => acao.executar(
            () => salvarProjeto(projeto, idUsuario, { ...dados, status: projeto?.status ?? 'RASCUNHO' }),
            projeto ? 'Projeto atualizado.' : 'Projeto cadastrado.'
        )} />
}
