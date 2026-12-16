import { useState } from 'react'
import animalService from '../../services/animalService'
import pessoaService from '../../services/pessoaService'
import registroSaudeService from '../../services/registroSaudeService'
import Button from '../../components/Button/Button'
import CampoBusca from '../../components/CampoBusca/CampoBusca'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import { opcoes } from '../../utils/rotulos'
import { hojeISO, vazioParaNull } from '../../utils/formatacao'

// Campos do RegistroSaudeRequestDTO
function FormularioRegistro({ registro, onSalvo, onCancelar }) {
  const [animal, setAnimal] = useState(registro ? { id: registro.animalId, nome: registro.animalNome } : null)
  const [responsavel, setResponsavel] = useState(
    registro?.responsavelId ? { id: registro.responsavelId, nome: registro.responsavelNome } : null,
  )
  const [form, setForm] = useState({
    tipo: registro?.tipo ?? '',
    descricao: registro?.descricao ?? '',
    dataRealizacao: registro?.dataRealizacao ?? hojeISO(),
    dataProximaDose: registro?.dataProximaDose ?? '',
    observacoes: registro?.observacoes ?? '',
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
      const dados = vazioParaNull({ ...form, animalId: animal?.id ?? '', responsavelId: responsavel?.id ?? '' })
      const salvo = registro
        ? await registroSaudeService.atualizar(registro.id, dados)
        : await registroSaudeService.cadastrar(dados)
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
        <div className="inteiro">
          <CampoBusca label="Animal" name="animal" selecionado={animal} onSelecionar={setAnimal} buscar={animalService.buscarPorNome} erro={erros.animalId} obrigatorio placeholder="Digite o nome do animal" />
        </div>
        <Input label="Procedimento" name="tipo" tipo="select" opcoes={opcoes('tipoProcedimento')} value={form.tipo} onChange={handleChange} erro={erros.tipo} obrigatorio />
        <Input label="Descrição" name="descricao" value={form.descricao} onChange={handleChange} erro={erros.descricao} placeholder="Ex.: Antirrábica" />
        <Input label="Realizado em" name="dataRealizacao" tipo="date" max={hojeISO()} value={form.dataRealizacao} onChange={handleChange} erro={erros.dataRealizacao} />
        <Input label="Próxima dose" name="dataProximaDose" tipo="date" min={form.dataRealizacao || undefined} value={form.dataProximaDose} onChange={handleChange} erro={erros.dataProximaDose} ajuda="Deixe vazio se não houver." />
        <div className="inteiro">
          <CampoBusca label="Responsável (veterinário ou voluntário)" name="responsavel" selecionado={responsavel} onSelecionar={setResponsavel} buscar={pessoaService.buscarPorNome} erro={erros.responsavelId} placeholder="Opcional: digite o nome" />
        </div>
        <Input label="Observações" name="observacoes" tipo="textarea" value={form.observacoes} onChange={handleChange} erro={erros.observacoes} className="inteiro" />
      </div>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {registro ? 'Salvar alterações' : 'Cadastrar registro'}
        </Button>
      </div>
    </form>
  )
}

export default FormularioRegistro
