import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import authService from '../../services/authService'
import pessoaService from '../../services/pessoaService'
import Button from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Topo from '../../components/Topo/Topo'
import { cpfMascarado, formatarData, formatarDataHora, formatarEndereco } from '../../utils/formatacao'
import FormularioPessoa from '../Pessoas/FormularioPessoa'
import './MeusDados.css'

// Troca de senha da própria conta
function FormularioSenha() {
  const [form, setForm] = useState({ senhaAtual: '', novaSenha: '', confirmar: '' })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [salvando, setSalvando] = useState(false)

  function handleChange(evento) {
    const { name, value } = evento.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setSucesso('')
    setErros({})
    // conferir se digitou igual duas vezes é só ajuda de tela; o resto o backend valida
    if (form.novaSenha !== form.confirmar) {
      setErros({ confirmar: 'As senhas não são iguais.' })
      return
    }
    setSalvando(true)
    try {
      await authService.alterarSenha(form.senhaAtual, form.novaSenha)
      setSucesso('Senha alterada. Use a nova senha no próximo login.')
      setForm({ senhaAtual: '', novaSenha: '', confirmar: '' })
    } catch (e) {
      setErro(e.message)
      setErros(e.campos)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Mensagem tipo="erro" texto={erro} />
      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Input label="Senha atual" name="senhaAtual" tipo="password" value={form.senhaAtual} onChange={handleChange} erro={erros.senhaAtual} obrigatorio autoComplete="current-password" />
      <Input label="Nova senha" name="novaSenha" tipo="password" value={form.novaSenha} onChange={handleChange} erro={erros.novaSenha} obrigatorio autoComplete="new-password" placeholder="Mínimo 6 caracteres" />
      <Input label="Confirmar nova senha" name="confirmar" tipo="password" value={form.confirmar} onChange={handleChange} erro={erros.confirmar} obrigatorio autoComplete="new-password" />
      <div className="form-botoes">
        <Button type="submit" carregando={salvando}>
          Alterar senha
        </Button>
      </div>
    </form>
  )
}

function MeusDados() {
  const { usuario, temPermissao, atualizarUsuario } = useAuth()
  const podeEditar = temPermissao('EDITAR_PROPRIOS_DADOS')

  const [pessoa, setPessoa] = useState(null)
  const [versao, setVersao] = useState(0) // muda depois de salvar para o formulário recomeçar com os dados novos
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      try {
        setPessoa(await pessoaService.meusDados())
      } catch (e) {
        setErro(e.message)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [])

  async function handleSalvo(salva) {
    setPessoa(salva)
    setVersao(versao + 1)
    setSucesso('Seus dados foram atualizados.')
    window.scrollTo(0, 0)
    try {
      await atualizarUsuario() // o nome no topo da tela pode ter mudado
    } catch {
      // se falhar, os dados já foram salvos; o nome atualiza no próximo login
    }
  }

  return (
    <div className="pagina">
      <Topo titulo="Meus dados" subtitulo="Seus dados pessoais e a sua conta de acesso." />

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <div className="meus-dados-grade">
        <section className="caixa">
          <h2 className="meus-dados-titulo">Dados pessoais</h2>
          {carregando && <Carregando texto="Carregando seus dados..." />}
          {!carregando && pessoa && podeEditar && (
            <FormularioPessoa key={versao} pessoa={pessoa} salvar={pessoaService.atualizarMeusDados} cpfSomenteLeitura textoBotao="Salvar meus dados" onSalvo={handleSalvo} />
          )}
          {!carregando && pessoa && !podeEditar && (
            <dl className="detalhes">
              <dt>Nome</dt>
              <dd>{pessoa.nome}</dd>
              <dt>CPF</dt>
              <dd>{cpfMascarado(pessoa.cpf)}</dd>
              <dt>Nascimento</dt>
              <dd>{formatarData(pessoa.dataNascimento)}</dd>
              <dt>E-mail</dt>
              <dd>{pessoa.email || '-'}</dd>
              <dt>Telefone</dt>
              <dd>{pessoa.telefone || '-'}</dd>
              <dt>Endereço</dt>
              <dd>{formatarEndereco(pessoa)}</dd>
            </dl>
          )}
        </section>

        <div className="meus-dados-lateral">
          <section className="caixa">
            <h2 className="meus-dados-titulo">Minha conta</h2>
            <dl className="detalhes">
              <dt>Login</dt>
              <dd>{usuario.login}</dd>
              {usuario.perfilDescricao !== 'Pessoa comum' && (
                <>
                  <dt>Perfil</dt>
                  <dd>{usuario.perfilDescricao}</dd>
                </>
              )}
              <dt>Último acesso</dt>
              <dd>{formatarDataHora(usuario.ultimoAcesso)}</dd>
            </dl>
          </section>
          <section className="caixa">
            <h2 className="meus-dados-titulo">Alterar senha</h2>
            <FormularioSenha />
          </section>
        </div>
      </div>
    </div>
  )
}

export default MeusDados
