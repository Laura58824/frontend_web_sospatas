import { useState } from 'react'
import adocaoService from '../../services/adocaoService'
import animalService from '../../services/animalService'
import pessoaService from '../../services/pessoaService'
import Button from '../../components/Button/Button'
import CampoBusca from '../../components/CampoBusca/CampoBusca'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import { opcoes } from '../../utils/rotulos'
import { hojeISO, vazioParaNull } from '../../utils/formatacao'

// Dois usos:
// - adocao = null: abrir uma adoção nova (escolhe animal, adotante e responsável)
// - adocao preenchida: atualizar o status (aprovar, concluir, recusar...)
function FormularioAdocao({ adocao, onSalvo, onCancelar }) {
  const ehNova = adocao === null

  const [animal, setAnimal] = useState(ehNova ? null : { id: adocao.animalId, nome: adocao.animalNome })
  const [adotante, setAdotante] = useState(ehNova ? null : { id: adocao.adotanteId, nome: adocao.adotanteNome })
  const [responsavel, setResponsavel] = useState(ehNova ? null : { id: adocao.responsavelId, nome: adocao.responsavelNome })
  const [form, setForm] = useState({
    status: adocao?.status ?? 'PENDENTE',
    dataConclusao: adocao?.dataConclusao ?? '',
    observacoesEntrevista: adocao?.observacoesEntrevista ?? '',
    motivoRecusa: adocao?.motivoRecusa ?? '',
  })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  function handleChange(evento) {
    const { name, value } = evento.target
    const novo = { ...form, [name]: value }
    // ao marcar como concluída, já sugere a data de hoje
    if (name === 'status' && value === 'CONCLUIDA' && !form.dataConclusao) novo.dataConclusao = hojeISO()
    setForm(novo)
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = vazioParaNull({
        ...form,
        animalId: animal?.id ?? '',
        adotanteId: adotante?.id ?? '',
        responsavelId: responsavel?.id ?? '',
      })
      const salva = ehNova ? await adocaoService.cadastrar(dados) : await adocaoService.atualizar(adocao.id, dados)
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
        {ehNova ? (
          <>
            <div className="inteiro">
              <CampoBusca label="Animal" name="animal" selecionado={animal} onSelecionar={setAnimal} buscar={animalService.buscarPorNome} erro={erros.animalId} obrigatorio placeholder="Digite o nome do animal" />
            </div>
            <CampoBusca label="Adotante" name="adotante" selecionado={adotante} onSelecionar={setAdotante} buscar={pessoaService.buscarPorNome} erro={erros.adotanteId} obrigatorio />
            <CampoBusca label="Responsável pela adoção" name="responsavel" selecionado={responsavel} onSelecionar={setResponsavel} buscar={pessoaService.buscarPorNome} erro={erros.responsavelId} obrigatorio />
          </>
        ) : (
          <dl className="detalhes inteiro" style={{ marginBottom: 18 }}>
            <dt>Animal</dt>
            <dd>{adocao.animalNome}</dd>
            <dt>Adotante</dt>
            <dd>{adocao.adotanteNome}</dd>
            <dt>Responsável</dt>
            {/* pedido feito pelo site chega sem responsável: quem salvar vira o responsável */}
            <dd>{adocao.responsavelNome || 'Você (definido ao salvar)'}</dd>
            {adocao.mensagemInteresse && (
              <>
                <dt>Mensagem do adotante</dt>
                <dd>{adocao.mensagemInteresse}</dd>
              </>
            )}
          </dl>
        )}

        {!ehNova && (
          <>
            <Input label="Status" name="status" tipo="select" opcoes={opcoes('statusAdocao')} value={form.status} onChange={handleChange} erro={erros.status} obrigatorio />
            {form.status === 'CONCLUIDA' ? (
              <Input label="Data de conclusão" name="dataConclusao" tipo="date" max={hojeISO()} value={form.dataConclusao} onChange={handleChange} erro={erros.dataConclusao} />
            ) : (
              <div />
            )}
          </>
        )}

        <Input label="Observações da entrevista" name="observacoesEntrevista" tipo="textarea" value={form.observacoesEntrevista} onChange={handleChange} erro={erros.observacoesEntrevista} className="inteiro" />
        {!ehNova && form.status === 'RECUSADA' && (
          <Input label="Motivo da recusa" name="motivoRecusa" tipo="textarea" value={form.motivoRecusa} onChange={handleChange} erro={erros.motivoRecusa} className="inteiro" />
        )}
      </div>

      {!ehNova && form.status === 'CONCLUIDA' && adocao.status !== 'CONCLUIDA' && (
        <Mensagem tipo="info" texto={`Ao salvar, ${adocao.animalNome} passa a ter o status "Adotado".`} />
      )}

      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {ehNova ? 'Abrir adoção' : 'Salvar status'}
        </Button>
      </div>
    </form>
  )
}

export default FormularioAdocao
