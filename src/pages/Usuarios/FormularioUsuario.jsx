import { useState } from 'react'
import pessoaService from '../../services/pessoaService'
import usuarioService from '../../services/usuarioService'
import Button from '../../components/Button/Button'
import CampoBusca from '../../components/CampoBusca/CampoBusca'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'

// perfis: lista já carregada pela página ([{ id, descricao }])
// ehVoce: editando o próprio usuário -> o backend não deixa trocar o próprio perfil
function FormularioUsuario({ usuario, perfis, ehVoce, onSalvo, onCancelar }) {
  const [pessoa, setPessoa] = useState(usuario ? { id: usuario.pessoaId, nome: usuario.pessoaNome } : null)
  const [form, setForm] = useState({
    login: usuario?.login ?? '',
    senha: '',
    perfilId: usuario?.perfilId ?? '',
  })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  function handleChange(evento) {
    const { name, value } = evento.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = {
        login: form.login.trim(),
        // senha vazia na edição = o backend mantém a atual
        senha: form.senha === '' ? null : form.senha,
        pessoaId: pessoa?.id ?? null,
        perfilId: form.perfilId === '' ? null : Number(form.perfilId),
      }
      const salvo = usuario ? await usuarioService.atualizar(usuario.id, dados) : await usuarioService.cadastrar(dados)
      onSalvo(salvo)
    } catch (e) {
      setErro(e.message)
      setErros(e.campos)
    } finally {
      setSalvando(false)
    }
  }

  const opcoesPerfil = perfis.map((p) => ({ valor: p.id, texto: p.descricao }))

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Mensagem tipo="erro" texto={erro} />
      <div className="form-grade">
        <Input label="Login" name="login" value={form.login} onChange={handleChange} erro={erros.login} obrigatorio autoComplete="off" />
        <Input
          label="Senha"
          name="senha"
          tipo="password"
          value={form.senha}
          onChange={handleChange}
          erro={erros.senha}
          obrigatorio={!usuario}
          autoComplete="new-password"
          placeholder="Mínimo 6 caracteres"
          ajuda={usuario ? 'Deixe vazio para manter a senha atual.' : undefined}
        />
        <div className="inteiro">
          <CampoBusca label="Pessoa" name="pessoa" selecionado={pessoa} onSelecionar={setPessoa} buscar={pessoaService.buscarPorNome} erro={erros.pessoaId} obrigatorio />
        </div>
        <Input
          label="Perfil de acesso"
          name="perfilId"
          tipo="select"
          opcoes={opcoesPerfil}
          value={form.perfilId}
          onChange={handleChange}
          erro={erros.perfilId}
          obrigatorio
          disabled={ehVoce}
          ajuda={ehVoce ? 'Você não pode alterar o seu próprio perfil.' : undefined}
        />
      </div>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {usuario ? 'Salvar alterações' : 'Cadastrar usuário'}
        </Button>
      </div>
    </form>
  )
}

export default FormularioUsuario
