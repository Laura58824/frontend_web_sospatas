import { useEffect, useState } from 'react'
import necessidadeService from '../../services/necessidadeService'
import orientacaoService from '../../services/orientacaoService'
import Abas from '../../components/Abas/Abas'
import Button, { BotaoIcone } from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Confirmacao from '../../components/Confirmacao/Confirmacao'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import Pagination from '../../components/Pagination/Pagination'
import StatusBadge, { Etiqueta } from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { opcoes } from '../../utils/rotulos'
import { vazioParaNull } from '../../utils/formatacao'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

const ABAS = [
  { valor: 'necessidades', texto: 'Necessidades' },
  { valor: 'orientacoes', texto: 'Orientações de doação' },
]

// Formulário de necessidade (campos do NecessidadeRequestDTO)
function FormularioNecessidade({ item, onSalvo, onCancelar }) {
  const [form, setForm] = useState({
    titulo: item?.titulo ?? '',
    tipo: item?.tipo ?? '',
    descricao: item?.descricao ?? '',
    urgente: item?.urgente ?? false,
  })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  function handleChange(evento) {
    const { name, value, type, checked } = evento.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = vazioParaNull(form)
      dados.urgente = form.urgente
      onSalvo(item ? await necessidadeService.atualizar(item.id, dados) : await necessidadeService.cadastrar(dados))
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
        <Input label="O que está faltando" name="titulo" value={form.titulo} onChange={handleChange} erro={erros.titulo} obrigatorio placeholder="Ex.: Ração para filhotes" maxLength={100} />
        <Input label="Tipo" name="tipo" tipo="select" opcoes={opcoes('tipoDoacao')} value={form.tipo} onChange={handleChange} erro={erros.tipo} obrigatorio />
        <Input label="Detalhes" name="descricao" tipo="textarea" value={form.descricao} onChange={handleChange} erro={erros.descricao} className="inteiro" placeholder="Ex.: Ração seca, qualquer marca" maxLength={500} />
      </div>
      <label className="perfil-check">
        <input type="checkbox" name="urgente" checked={form.urgente} onChange={handleChange} />
        Urgente (aparece primeiro e em destaque para quem vai doar)
      </label>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {item ? 'Salvar alterações' : 'Cadastrar necessidade'}
        </Button>
      </div>
    </form>
  )
}

// Formulário de orientação (campos do OrientacaoDoacaoRequestDTO)
function FormularioOrientacao({ item, onSalvo, onCancelar }) {
  const [form, setForm] = useState({ titulo: item?.titulo ?? '', texto: item?.texto ?? '' })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = vazioParaNull(form)
      onSalvo(item ? await orientacaoService.atualizar(item.id, dados) : await orientacaoService.cadastrar(dados))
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
      <Input label="Título" name="titulo" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} erro={erros.titulo} obrigatorio placeholder="Ex.: Pix, Onde entregar, Horário" maxLength={100} />
      <Input label="Texto" name="texto" tipo="textarea" rows={5} value={form.texto} onChange={(e) => setForm({ ...form, texto: e.target.value })} erro={erros.texto} obrigatorio placeholder="Ex.: Entregue as doações na sede, de segunda a sexta, das 8h às 17h." maxLength={1000} />
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {item ? 'Salvar alterações' : 'Cadastrar orientação'}
        </Button>
      </div>
    </form>
  )
}

// Tela do administrador: o que aparece para a pessoa comum em "Como doar"
function Necessidades() {
  const [aba, setAba] = useState('necessidades')
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const [excluindoCarregando, setExcluindoCarregando] = useState(false)

  const emNecessidades = aba === 'necessidades'
  const service = emNecessidades ? necessidadeService : orientacaoService

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        const servico = aba === 'necessidades' ? necessidadeService : orientacaoService
        setPagina(await servico.listar({ page: numeroPagina, size: TAMANHO_PAGINA }))
      } catch (e) {
        setErro(e.message)
        setPagina(null)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [aba, numeroPagina, recarregar])

  function handleSalvo(item) {
    setFormAberto(false)
    setSucesso(`"${item.titulo}" ${editando ? 'atualizado' : 'cadastrado'}.`)
    setRecarregar(recarregar + 1)
  }

  async function confirmarExclusao() {
    setExcluindoCarregando(true)
    try {
      await service.excluir(excluindo.id)
      setSucesso(`"${excluindo.titulo}" excluído.`)
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setExcluindo(null)
      setExcluindoCarregando(false)
    }
  }

  const colunasNecessidade = [
    {
      titulo: 'Necessidade',
      render: (n) => (
        <div className="celula-dupla">
          <strong>{n.titulo}</strong>
          <span>{n.descricao || 'Sem detalhes'}</span>
        </div>
      ),
    },
    { titulo: 'Tipo', render: (n) => <StatusBadge grupo="tipoDoacao" valor={n.tipo} /> },
    { titulo: 'Urgente', render: (n) => (n.urgente ? <Etiqueta texto="Urgente" cor="vermelho" /> : '—') },
  ]

  const colunasOrientacao = [
    { titulo: 'Título', render: (o) => <strong>{o.titulo}</strong> },
    { titulo: 'Texto', render: (o) => (o.texto.length > 120 ? o.texto.slice(0, 120) + '...' : o.texto) },
  ]

  function acoes(item) {
    return (
      <>
        <BotaoIcone
          icone="editar"
          rotulo={`Editar ${item.titulo}`}
          onClick={() => {
            setEditando(item)
            setFormAberto(true)
          }}
        />
        <BotaoIcone icone="excluir" rotulo={`Excluir ${item.titulo}`} perigo onClick={() => setExcluindo(item)} />
      </>
    )
  }

  return (
    <div className="pagina">
      <Topo titulo="Necessidades" subtitulo="O que aparece para quem quer doar, na página Como doar.">
        <Button
          icone="mais"
          onClick={() => {
            setEditando(null)
            setFormAberto(true)
          }}
        >
          {emNecessidades ? 'Nova necessidade' : 'Nova orientação'}
        </Button>
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Abas
        abas={ABAS}
        ativa={aba}
        onTrocar={(valor) => {
          setAba(valor)
          setNumeroPagina(0)
          setPagina(null)
          setSucesso('')
        }}
      />

      {carregando ? (
        <Carregando texto="Carregando..." />
      ) : (
        <Table
          colunas={emNecessidades ? colunasNecessidade : colunasOrientacao}
          dados={pagina ? pagina.content : []}
          acoes={acoes}
          mensagemVazia={emNecessidades ? 'Nenhuma necessidade cadastrada.' : 'Nenhuma orientação cadastrada.'}
        />
      )}
      {!carregando && pagina && <Pagination pagina={pagina} nome={emNecessidades ? 'necessidades' : 'orientações'} onMudarPagina={setNumeroPagina} />}
      {emNecessidades && <p className="observacao">Quando uma necessidade for atendida, é só excluir.</p>}

      <Modal
        aberto={formAberto}
        titulo={emNecessidades ? (editando ? 'Editar necessidade' : 'Nova necessidade') : editando ? 'Editar orientação' : 'Nova orientação'}
        onFechar={() => setFormAberto(false)}
      >
        {emNecessidades ? (
          <FormularioNecessidade item={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
        ) : (
          <FormularioOrientacao item={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
        )}
      </Modal>

      <Confirmacao
        aberto={excluindo !== null}
        titulo={emNecessidades ? 'Excluir necessidade' : 'Excluir orientação'}
        mensagem={`Excluir "${excluindo?.titulo}"? Ela deixa de aparecer em Como doar.`}
        carregando={excluindoCarregando}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default Necessidades
