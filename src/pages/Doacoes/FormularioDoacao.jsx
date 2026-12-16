import { useState } from 'react'
import doacaoService from '../../services/doacaoService'
import pessoaService from '../../services/pessoaService'
import Button from '../../components/Button/Button'
import CampoBusca from '../../components/CampoBusca/CampoBusca'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import { opcoes } from '../../utils/rotulos'
import { hojeISO, vazioParaNull } from '../../utils/formatacao'

// Campos do DoacaoRequestDTO. Doação FINANCEIRA usa "valor"; as outras usam "quantidade" e "unidade".
// (A regra de verdade fica no backend; aqui só mostramos os campos certos.)
function FormularioDoacao({ doacao, onSalvo, onCancelar }) {
  const [doador, setDoador] = useState(doacao ? { id: doacao.doadorId, nome: doacao.doadorNome } : null)
  const [form, setForm] = useState({
    tipo: doacao?.tipo ?? 'FINANCEIRA',
    data: doacao?.data ?? hojeISO(),
    descricao: doacao?.descricao ?? '',
    valor: doacao?.valor ?? '',
    quantidade: doacao?.quantidade ?? '',
    unidade: doacao?.unidade ?? '',
    status: doacao?.status ?? '',
  })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const financeira = form.tipo === 'FINANCEIRA'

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
      const dados = vazioParaNull({ ...form, doadorId: doador?.id ?? '' })
      // manda só os campos do tipo escolhido
      if (financeira) {
        dados.quantidade = null
        dados.unidade = null
        dados.valor = dados.valor === null ? null : Number(dados.valor)
      } else {
        dados.valor = null
        dados.quantidade = dados.quantidade === null ? null : Number(dados.quantidade)
      }
      const salva = doacao ? await doacaoService.atualizar(doacao.id, dados) : await doacaoService.cadastrar(dados)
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
        <Input label="Tipo de doação" name="tipo" tipo="select" opcoes={opcoes('tipoDoacao')} value={form.tipo} onChange={handleChange} erro={erros.tipo} obrigatorio />
        <Input label="Data" name="data" tipo="date" max={hojeISO()} value={form.data} onChange={handleChange} erro={erros.data} obrigatorio />
        <div className="inteiro">
          <CampoBusca label="Doador" name="doador" selecionado={doador} onSelecionar={setDoador} buscar={pessoaService.buscarPorNome} erro={erros.doadorId} obrigatorio />
        </div>
        {financeira ? (
          <Input label="Valor (R$)" name="valor" tipo="number" min="0.01" step="0.01" value={form.valor} onChange={handleChange} erro={erros.valor} obrigatorio />
        ) : (
          <>
            <Input label="Quantidade" name="quantidade" tipo="number" min="0.01" step="0.01" value={form.quantidade} onChange={handleChange} erro={erros.quantidade} obrigatorio />
            <Input label="Unidade" name="unidade" value={form.unidade} onChange={handleChange} erro={erros.unidade} obrigatorio placeholder="kg, unidades, pacotes..." />
          </>
        )}
        {doacao && (
          <Input label="Situação" name="status" tipo="select" opcoes={opcoes('statusDoacao')} value={form.status} onChange={handleChange} erro={erros.status} className="inteiro" />
        )}
        <Input label="Descrição" name="descricao" value={form.descricao} onChange={handleChange} erro={erros.descricao} className="inteiro" placeholder={financeira ? 'Ex.: Pix mensal' : 'Ex.: Ração para filhotes'} />
      </div>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {doacao ? 'Salvar alterações' : 'Registrar doação'}
        </Button>
      </div>
    </form>
  )
}

export default FormularioDoacao
