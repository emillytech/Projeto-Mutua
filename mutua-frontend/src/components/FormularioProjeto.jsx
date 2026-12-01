import { contextosProjeto, salvarProjeto } from '../projetos'
import { Formulario } from './Acoes'

const campos = [
    { nome: 'titulo', rotulo: 'Título do projeto', required: true, maxLength: 150 },
    { nome: 'descricao', rotulo: 'Descrição', required: true, maxLength: 1000, longo: true },
    { nome: 'objetivo', rotulo: 'Objetivo', maxLength: 500, longo: true },
    { nome: 'contexto', rotulo: 'Contexto', required: true, opcoes: contextosProjeto },
    { nome: 'dataInicio', rotulo: 'Data de início', type: 'date' },
    { nome: 'dataFim', rotulo: 'Data de término', type: 'date' }
]

export default function FormularioProjeto({ projeto, idUsuario, acao }) {
    const legado = projeto?.contexto && !contextosProjeto.some(([id]) => id === projeto.contexto)
    const camposProjeto = legado ? campos.map((campo) => campo.nome === 'contexto'
        ? { ...campo, opcoes: [...contextosProjeto, [projeto.contexto, projeto.contexto]] } : campo) : campos
    return <Formulario campos={camposProjeto} valores={projeto} acao={acao}
        botao={projeto ? 'Salvar projeto' : 'Cadastrar projeto'}
        onSalvar={(dados) => acao.executar(
            () => salvarProjeto(projeto, idUsuario, { ...dados, status: projeto?.status ?? 'RASCUNHO' }),
            projeto ? 'Projeto atualizado.' : 'Projeto cadastrado.'
        )} />
}
