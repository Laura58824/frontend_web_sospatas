import { useState } from 'react'
import pessoaService from '../../services/pessoaService'
import CamposEndereco, { juntarEndereco } from '../../components/CamposEndereco/CamposEndereco'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import { hojeISO, mascaraCpf, mascaraTelefone, vazioParaNull } from '../../utils/formatacao'

// Formulário de pessoa (campos do PessoaRequestDTO).
// pessoa = pessoa sendo editada (null = cadastro) | salvar = função que envia (permite reaproveitar em "Meus dados")
function FormularioPessoa({ pessoa, onSalvo, onCancelar, salvar, cpfSomenteLeitura = false, textoBotao }) {
  const [form, setForm] = useState({
    nome: pessoa?.nome ?? '',
    cpf: mascaraCpf(pessoa?.cpf),
    email: pessoa?.email ?? '',
    telefone: mascaraTelefone(pessoa?.telefone),
    dataNascimento: pessoa?.dataNascimento ?? '',
    rua: pessoa?.rua ?? '',
    numero: pessoa?.numero ?? '',
    bairro: pessoa?.bairro ?? '',
    cidade: pessoa?.cidade ?? '',
    estado: pessoa?.estado ?? '',
  })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  function handleChange(evento) {
    let { name, value } = evento.target
    // CPF e telefone ganham pontos, parênteses e traço enquanto a pessoa digita
    if (name === 'cpf') value = mascaraCpf(value)
    if (name === 'telefone') value = mascaraTelefone(value)
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = vazioParaNull(form)
      // o backend espera o CPF só com os 11 números
      dados.cpf = form.cpf.replace(/\D/g, '')
      let salvo
      if (salvar) salvo = await salvar(dados)
      else if (pessoa) salvo = await pessoaService.atualizar(pessoa.id, dados)
      else salvo = await pessoaService.cadastrar(dados)
      onSalvo(salvo)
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
      <div className="form-grade">
        <Input label="Nome completo" name="nome" value={form.nome} onChange={handleChange} erro={erros.nome} obrigatorio className="inteiro" />
        <Input
          label="CPF"
          name="cpf"
          value={form.cpf}
          onChange={handleChange}
          erro={erros.cpf}
          obrigatorio
          readOnly={cpfSomenteLeitura}
          placeholder="000.000.000-00"
          inputMode="numeric"
          maxLength={14}
        />
        <Input label="Data de nascimento" name="dataNascimento" tipo="date" max={hojeISO()} value={form.dataNascimento} onChange={handleChange} erro={erros.dataNascimento} />
        <Input label="E-mail" name="email" tipo="email" value={form.email} onChange={handleChange} erro={erros.email} obrigatorio placeholder="nome@email.com" />
        <Input label="Telefone" name="telefone" tipo="tel" value={form.telefone} onChange={handleChange} erro={erros.telefone} obrigatorio placeholder="(74) 99999-0000" />

        <CamposEndereco valores={form} erros={erros} onChange={handleChange} onPreencher={(end) => setForm((atual) => juntarEndereco(atual, end))} />
      </div>
      <div className="form-botoes">
        {onCancelar && (
          <Button variante="secundario" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
        <Button type="submit" carregando={salvando}>
          {textoBotao || (pessoa ? 'Salvar alterações' : 'Cadastrar pessoa')}
        </Button>
      </div>
    </form>
  )
}

export default FormularioPessoa
