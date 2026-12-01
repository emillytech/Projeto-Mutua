import Etiqueta from './Etiqueta'
import { api } from '../api'
import { Formulario } from './Acoes'
import { validacoesAtuais } from '../validacoes'

const camposContribuicao = [
    { nome: 'titulo', rotulo: 'Título da contribuição', required: true, maxLength: 150 },
    { nome: 'descricao', rotulo: 'Descrição da contribuição', longo: true, maxLength: 1500 },
    { nome: 'tecnologias', rotulo: 'Tecnologias', maxLength: 500 }
]

const tipos = [
    ['REPOSITORIO', 'Repositório'], ['DEPLOY', 'Deploy'], ['FIGMA', 'Figma'],
    ['DOCUMENTO', 'Documento'], ['APRESENTACAO', 'Apresentação'], ['VIDEO', 'Vídeo'], ['OUTRO', 'Outro']
]

const camposEvidencia = [
    { nome: 'tipo', rotulo: 'Tipo de evidência', required: true, opcoes: tipos },
    { nome: 'titulo', rotulo: 'Título da evidência', required: true, maxLength: 150 },
    { nome: 'url', rotulo: 'URL da evidência', required: true, type: 'url', pattern: 'https?://.+', maxLength: 1000 },
    { nome: 'descricao', rotulo: 'Descrição da evidência', longo: true, maxLength: 300 }
]

export function NovaContribuicao({ participacoes, idUsuario, acao }) {
    const campos = [
        { nome: 'idParticipacao', rotulo: 'Projeto', required: true,
            opcoes: participacoes.map((item) => [item.id, item.tituloProjeto]) },
        ...camposContribuicao
    ]
    return <details>
        <summary>Nova contribuição</summary>
        <Formulario campos={campos} valores={{ idParticipacao: participacoes.length === 1 ? participacoes[0].id : '' }}
            acao={acao} botao="Cadastrar contribuição" onSalvar={({ idParticipacao, ...dados }) =>
                acao.executar(() => api('contribuicoes?idUsuario=' + idUsuario, 'POST',
                    { ...dados, idParticipacao: Number(idParticipacao) }), 'Rascunho cadastrado.')} />
    </details>
}

function FormularioEvidencia({ evidencia, acao, onSalvar }) {
    const legado = evidencia?.tipo && !tipos.some(([id]) => id === evidencia.tipo)
    const campos = legado ? [{ ...camposEvidencia[0], opcoes: [...tipos, [evidencia.tipo, evidencia.tipo]] },
        ...camposEvidencia.slice(1)] : camposEvidencia
    return <Formulario campos={campos} valores={evidencia} acao={acao}
        botao={evidencia ? 'Salvar evidência' : 'Cadastrar evidência'} onSalvar={onSalvar} />
}

export default function Contribuicao({ item, autor, projeto, usuario, evidencias, validacoes, usuarios, acao }) {
    const idUsuario = usuario.id
    const propria = idUsuario === autor.idUsuario
    const podeEditar = propria && autor.status === 'ACEITA' && projeto.status === 'EM_ANDAMENTO'
    const submetida = item.situacao === 'SUBMETIDA'
    const manterUltimaEvidencia = submetida && evidencias.length === 1
    const atuais = validacoesAtuais(item, validacoes)
    const podeConfirmar = submetida && usuario.aceito && !propria &&
        !atuais.some((validacao) => validacao.idUsuario === idUsuario)
    const reconfirmacao = validacoes.some((validacao) => validacao.idUsuario === idUsuario &&
        validacao.revisaoContribuicao === item.revisao && validacao.revogadaEm != null)
    const caminho = 'contribuicoes/' + item.id
    const identidade = '?idUsuario=' + idUsuario
    const nome = (id) => usuarios.find((pessoa) => pessoa.id === id)?.nome ?? 'Usuário ' + id

    function excluir(path, pergunta, sucesso) {
        if (window.confirm(pergunta)) acao.executar(() => api(path + identidade, 'DELETE'), sucesso)
    }

    return <article className="cartao-projeto">
        <h4>{item.titulo}</h4>
        <p>Autor: {nome(autor.idUsuario)} · Revisão {item.revisao}</p>
        <p>{item.descricao}</p>
        {item.tecnologias && <p>Tecnologias: {item.tecnologias}</p>}
        <p>Estado: <Etiqueta tom={submetida ? (atuais.length ? 'positivo' : 'pendente') : 'neutro'}>
            {submetida ? (atuais.length ? 'Validada' : 'Pendente de validação') : 'Rascunho'}
        </Etiqueta></p>
        {podeEditar && <details>
            <summary>Editar contribuição</summary>
            {submetida && <p>Salvar o conteúdo inicia uma revisão e as confirmações anteriores ficam no histórico.</p>}
            <Formulario campos={camposContribuicao} valores={item} acao={acao}
                botao="Salvar contribuição" onSalvar={(dados) => acao.executar(
                    () => api(caminho + identidade, 'PUT', dados), 'Contribuição atualizada.')} />
        </details>}
        <h5>Evidências</h5>
        {!evidencias.length && <p>Nenhuma evidência cadastrada.</p>}
        {evidencias.map((evidencia) => <div key={evidencia.id}>
            <p>{/^https?:\/\//i.test(evidencia.url)
                ? <a href={evidencia.url} target="_blank" rel="noreferrer">{evidencia.titulo}</a> : evidencia.titulo}
                {' · '}{tipos.find(([id]) => id === evidencia.tipo)?.[1] ?? evidencia.tipo}</p>
            {evidencia.descricao && <p>{evidencia.descricao}</p>}
            {podeEditar && <>
                <details>
                    <summary>Editar evidência</summary>
                    <FormularioEvidencia evidencia={evidencia} acao={acao} onSalvar={(dados) => acao.executar(
                        () => api('evidencias/' + evidencia.id + identidade, 'PUT', dados), 'Evidência atualizada.')} />
                </details>
                {manterUltimaEvidencia
                    ? <p>Adicione outra evidência antes de excluir esta. Uma contribuição submetida precisa manter pelo menos uma evidência ativa.</p>
                    : <button disabled={acao.ocupado} onClick={() => excluir('evidencias/' + evidencia.id,
                        'Excluir esta evidência?', 'Evidência excluída.')}>Excluir evidência</button>}
            </>}
        </div>)}
        {podeEditar && <>
            <details>
                <summary>Adicionar evidência</summary>
                {submetida && <p>Alterações nas evidências iniciam uma revisão.</p>}
                <FormularioEvidencia acao={acao} onSalvar={(dados) => acao.executar(
                    () => api('evidencias' + identidade, 'POST', { ...dados, idContribuicao: item.id }),
                    'Evidência cadastrada.')} />
            </details>
            {!submetida && <>
                <button disabled={acao.ocupado || !item.descricao?.trim() || !evidencias.length}
                    onClick={() => acao.executar(() => api(caminho + '/submeter', 'POST', { idUsuario }),
                        'Contribuição submetida.')}>Submeter contribuição</button>
                {(!item.descricao?.trim() || !evidencias.length) && <p>Informe a descrição e adicione uma evidência para submeter.</p>}
            </>}
            <button disabled={acao.ocupado} onClick={() => excluir(caminho,
                'Excluir esta contribuição?', 'Contribuição excluída.')}>Excluir contribuição</button>
        </>}
        {submetida && <p>Confirmações da revisão atual: {atuais.length}</p>}
        {validacoes.length > 0 && <details>
            <summary>Histórico de confirmações</summary>
            <ul>{validacoes.map((validacao) => <li key={validacao.id}>
                {nome(validacao.idUsuario)} · Revisão {validacao.revisaoContribuicao} ·{' '}
                {validacao.revogadaEm ? 'Revogada' : atuais.includes(validacao) ? 'Ativa' : 'Revisão anterior'}
                {validacao.idUsuario === idUsuario && validacao.revogadaEm == null && <>
                    {' '}<button disabled={acao.ocupado} onClick={() => acao.executar(
                        () => api('validacoes/' + validacao.id + '/revogacao', 'PATCH', { idUsuario }),
                        'Confirmação revogada.')}>Revogar confirmação</button>
                </>}
            </li>)}</ul>
        </details>}
        {podeConfirmar && <button disabled={acao.ocupado} onClick={() => acao.executar(
            () => api('validacoes', 'POST', { idContribuicao: item.id, idUsuario, revisaoEsperada: item.revisao }),
            'Contribuição confirmada.', undefined,
            'A confirmação não foi registrada. Confira a revisão atualizada e, se estiver de acordo, confirme novamente.'
        )}>{reconfirmacao ? 'Reconfirmar contribuição' : 'Confirmar contribuição'}</button>}
    </article>
}
