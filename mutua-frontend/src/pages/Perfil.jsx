import { Link } from 'react-router'
import { api, useAcao, useDados } from '../api'
import { Feedback, Formulario } from '../components/Acoes'

const camposIdentificacao = [
    { nome: 'nome', rotulo: 'Nome', maxLength: 100, required: true },
    { nome: 'email', rotulo: 'E-mail', type: 'email', maxLength: 150, required: true }
]

const camposPerfil = [
    ...camposIdentificacao,
    { nome: 'tituloProfissional', rotulo: 'Título profissional', maxLength: 100 },
    { nome: 'bio', rotulo: 'Biografia', longo: true, maxLength: 500 },
    { nome: 'areaInteresse', rotulo: 'Área de interesse', maxLength: 100 },
    { nome: 'habilidades', rotulo: 'Habilidades informadas por você', longo: true, maxLength: 300 },
    { nome: 'cidade', rotulo: 'Cidade', maxLength: 100 },
    { nome: 'estado', rotulo: 'Estado (UF)', maxLength: 2 }
]

export default function Perfil({ usuarioSelecionado, onSalvar }) {
    const cadastro = useAcao(onSalvar)
    return <section>
        <h2>Meu perfil</h2>
        <details>
            <summary>Cadastrar usuário de demonstração</summary>
            <Formulario campos={camposIdentificacao} acao={cadastro} botao="Cadastrar usuário"
                onSalvar={(dados) => cadastro.executar(() => api('usuarios', 'POST', dados), 'Usuário cadastrado.')} />
            <Feedback acao={cadastro} />
        </details>
        {usuarioSelecionado === null ? <p>Selecione um usuário de demonstração para visualizar seu perfil.</p> :
            <PerfilSelecionado idUsuario={usuarioSelecionado} onSalvar={onSalvar} />}
    </section>
}

function PerfilSelecionado({ idUsuario, onSalvar }) {
    const path = 'usuarios/' + idUsuario
    const { dados, erro, recarregar } = useDados([path])
    const edicao = useAcao((usuario) => {
        onSalvar(usuario)
        recarregar()
    })
    if (erro) return <p role="alert">{erro}</p>
    if (!dados) return <p role="status">Carregando perfil...</p>
    const [usuario] = dados

    return <>
        <Link to={'/pessoas/' + idUsuario}>Ver perfil na demonstração</Link>
        <dl>
            {camposPerfil.map(({ nome, rotulo }) => <div key={nome}>
                <dt>{rotulo}</dt>
                <dd>{usuario[nome] || 'Não informado'}</dd>
            </div>)}
        </dl>
        <Feedback acao={edicao} />
        <details>
            <summary>Editar perfil</summary>
            <Formulario campos={camposPerfil} valores={usuario} acao={edicao}
                botao="Salvar alterações" onSalvar={(dadosPerfil) => edicao.executar(
                    () => api(path + '?idUsuario=' + idUsuario, 'PUT',
                        { ...dadosPerfil, estado: dadosPerfil.estado.toUpperCase() }),
                    'Perfil atualizado.'
                )} />
        </details>
    </>
}
