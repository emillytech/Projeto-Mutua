export function validacoesAtuais(contribuicao, validacoes) {
    return validacoes.filter((validacao) => validacao.idContribuicao === contribuicao.id &&
        validacao.revisaoContribuicao === contribuicao.revisao && validacao.revogadaEm == null)
}
