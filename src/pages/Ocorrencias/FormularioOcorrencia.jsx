import { useState } from 'react'
import ocorrenciaService from '../../services/ocorrenciaService'
import pessoaService from '../../services/pessoaService'
import CamposEndereco, { juntarEndereco } from '../../components/CamposEndereco/CamposEndereco'
import Button from '../../components/Button/Button'
import CampoBusca from '../../components/CampoBusca/CampoBusca'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import { opcoes } from '../../utils/rotulos'
import { vazioParaNull } from '../../utils/formatacao'

// Formulário completo (administrador): cadastra ou edita qualquer ocorrência.
// "Quem registrou" é preenchido pelo backend com o usuário logado.
function FormularioOcorrencia({ ocorrencia, onSalvo, onCancelar }) {
  const [voluntario, setVoluntario] = useState(
    ocorrencia?.voluntarioId ? { id: ocorrencia.voluntarioId, nome: ocorrencia.voluntarioNome } : null,
  )
  const [form, setForm] = useState({
    tipo: ocorrencia?.tipo ?? '',
    especieAnimal: ocorrencia?.especieAnimal ?? '',
    urgencia: ocorrencia?.urgencia ?? '',
    status: ocorrencia?.status ?? '',
    descricao: ocorrencia?.descricao ?? '',
    rua: ocorrencia?.rua ?? '',
    numero: ocorrencia?.numero ?? '',
    bairro: ocorrencia?.bairro ?? '',
    cidade: ocorrencia?.cidade ?? '',
    estado: ocorrencia?.estado ?? '',
    dataAtendimento: ocorrencia?.dataAtendimento ? ocorrencia.dataAtendimento.substring(0, 16) : '',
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
      const dados = vazioParaNull({ ...form, voluntarioId: voluntario?.id ?? '' })
      // datetime-local vem sem segundos ("2026-12-15T10:30"); o backend aceita com ":00"
      if (dados.dataAtendimento && dados.dataAtendimento.length === 16) dados.dataAtendimento += ':00'
      const salva = ocorrencia
        ? await ocorrenciaService.atualizar(ocorrencia.id, dados)
        : await ocorrenciaService.cadastrar(dados)
      onSalvo(salva)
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
        <Input label="Tipo" name="tipo" tipo="select" opcoes={opcoes('tipoOcorrencia')} value={form.tipo} onChange={handleChange} erro={erros.tipo} obrigatorio />
        <Input label="Urgência" name="urgencia" tipo="select" opcoes={opcoes('urgencia')} value={form.urgencia} onChange={handleChange} erro={erros.urgencia} obrigatorio />
        <Input label="Animal" name="especieAnimal" tipo="select" opcoes={opcoes('especie')} textoVazio="Não informado" value={form.especieAnimal} onChange={handleChange} erro={erros.especieAnimal} />
        <div />
        <Input label="Descrição" name="descricao" tipo="textarea" value={form.descricao} onChange={handleChange} erro={erros.descricao} className="inteiro" placeholder="O que aconteceu?" />
        <CamposEndereco valores={form} erros={erros} onChange={handleChange} onPreencher={(end) => setForm((atual) => juntarEndereco(atual, end))} />
        {ocorrencia && (
          <>
            <Input label="Status" name="status" tipo="select" opcoes={opcoes('statusOcorrencia')} value={form.status} onChange={handleChange} erro={erros.status} />
            <Input label="Data do atendimento" name="dataAtendimento" tipo="datetime-local" value={form.dataAtendimento} onChange={handleChange} erro={erros.dataAtendimento} />
          </>
        )}
        <div className="inteiro">
          <CampoBusca label="Voluntário responsável" name="voluntario" selecionado={voluntario} onSelecionar={setVoluntario} buscar={pessoaService.buscarPorNome} erro={erros.voluntarioId} placeholder="Opcional: digite o nome" />
        </div>
      </div>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {ocorrencia ? 'Salvar alterações' : 'Registrar ocorrência'}
        </Button>
      </div>
    </form>
  )
}

// Formulário do voluntário: só muda status e descrição da ocorrência atribuída a ele.
// O backend exige tipo e urgência no corpo, então mandamos os valores que a ocorrência já tem.
export function FormularioAtualizacaoVoluntario({ ocorrencia, onSalvo, onCancelar }) {
  const [form, setForm] = useState({ status: ocorrencia.status, descricao: ocorrencia.descricao ?? '' })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = vazioParaNull({ ...form, tipo: ocorrencia.tipo, urgencia: ocorrencia.urgencia, especieAnimal: ocorrencia.especieAnimal })
      onSalvo(await ocorrenciaService.atualizar(ocorrencia.id, dados))
    } catch (e) {
      setErro(e.message)
      setErros(e.campos)
    } finally {
      setSalvando(false)
    }
  }

  const statusPermitidos = opcoes('statusOcorrencia').filter((o) => o.valor !== 'ABERTA')

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Mensagem tipo="erro" texto={erro} />
      <Input label="Status" name="status" tipo="select" opcoes={statusPermitidos} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} erro={erros.status} obrigatorio />
      <Input label="Descrição" name="descricao" tipo="textarea" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} erro={erros.descricao} ajuda="Conte o que foi feito no atendimento." />
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          Salvar
        </Button>
      </div>
    </form>
  )
}

export default FormularioOcorrencia
