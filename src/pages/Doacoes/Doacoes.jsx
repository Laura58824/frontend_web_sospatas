import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import doacaoService from '../../services/doacaoService'
import Button, { BotaoIcone } from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Confirmacao from '../../components/Confirmacao/Confirmacao'
import Filtros from '../../components/Filtros/Filtros'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import Pagination from '../../components/Pagination/Pagination'
import StatusBadge from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { opcoes } from '../../utils/rotulos'
import { formatarData, formatarDinheiro } from '../../utils/formatacao'
import FormularioDoacao from './FormularioDoacao'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

// "R$ 150,00" para dinheiro, "20 kg" para o resto
function valorOuQuantidade(doacao) {
  if (doacao.tipo === 'FINANCEIRA') return formatarDinheiro(doacao.valor)
  if (doacao.quantidade === null || doacao.quantidade === undefined) return '-'
  return `${doacao.quantidade.toLocaleString('pt-BR')} ${doacao.unidade || ''}`.trim()
}

// Esta página inteira só aparece para quem tem GERENCIAR_DOACAO (ver routes/menuItens.js)
function Doacoes() {
  const location = useLocation()
  const navigate = useNavigate()

  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [tipo, setTipo] = useState('')
  const [status, setStatus] = useState('')
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const [excluindoCarregando, setExcluindoCarregando] = useState(false)

  // o filtro por período só vale com as duas datas preenchidas
  const temPeriodo = inicio !== '' && fim !== ''

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (status) {
          // avisadas pelo site esperando confirmação, recebidas ou canceladas
          let dados = await doacaoService.listarPorStatus(status)
          if (tipo) dados = dados.filter((d) => d.tipo === tipo)
          setLista(dados)
          setPagina(null)
        } else if (temPeriodo) {
          let dados = await doacaoService.listarPorPeriodo(inicio, fim)
          if (tipo) dados = dados.filter((d) => d.tipo === tipo)
          setLista(dados)
          setPagina(null)
        } else if (tipo) {
          setLista(await doacaoService.listarPorTipo(tipo))
          setPagina(null)
        } else {
          const dados = await doacaoService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: 'data,desc' })
          setLista(dados.content)
          setPagina(dados)
        }
      } catch (e) {
        setErro(e.message)
        setLista([])
        setPagina(null)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [numeroPagina, tipo, status, inicio, fim, temPeriodo, recarregar])

  // Veio pelo atalho "Registrar doação" do início
  useEffect(() => {
    if (location.state?.novo) {
      setEditando(null)
      setFormAberto(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  function handleSalvo(doacao) {
    setFormAberto(false)
    setSucesso(editando ? 'Doação atualizada.' : `Doação de ${doacao.doadorNome} registrada.`)
    setRecarregar(recarregar + 1)
  }

  async function confirmarExclusao() {
    setExcluindoCarregando(true)
    try {
      await doacaoService.excluir(excluindo.id)
      setSucesso('Doação excluída.')
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setExcluindo(null)
      setExcluindoCarregando(false)
    }
  }

  const colunas = [
    { titulo: 'Data', render: (d) => <strong>{formatarData(d.data)}</strong> },
    { titulo: 'Doador', campo: 'doadorNome' },
    { titulo: 'Tipo', render: (d) => <StatusBadge grupo="tipoDoacao" valor={d.tipo} /> },
    { titulo: 'Descrição', render: (d) => d.descricao || '—' },
    { titulo: 'Valor / Quantidade', render: (d) => <strong>{valorOuQuantidade(d)}</strong> },
    { titulo: 'Situação', render: (d) => <StatusBadge grupo="statusDoacao" valor={d.status} /> },
  ]

  // A doação avisada pelo site chegou: passa para Recebida
  async function confirmar(doacao) {
    setErro('')
    try {
      await doacaoService.confirmar(doacao.id)
      setSucesso(`Doação de ${doacao.doadorNome} confirmada como recebida.`)
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    }
  }

  function acoes(doacao) {
    return (
      <>
        {doacao.status === 'AGUARDANDO' && (
          <Button pequeno onClick={() => confirmar(doacao)}>
            Confirmar
          </Button>
        )}
        <BotaoIcone icone="ver" rotulo={`Ver a doação de ${doacao.doadorNome}`} onClick={() => setDetalhe(doacao)} />
        <BotaoIcone
          icone="editar"
          rotulo={`Editar a doação de ${doacao.doadorNome}`}
          onClick={() => {
            setEditando(doacao)
            setFormAberto(true)
          }}
        />
        <BotaoIcone icone="excluir" rotulo={`Excluir a doação de ${doacao.doadorNome}`} perigo onClick={() => setExcluindo(doacao)} />
      </>
    )
  }

  return (
    <div className="pagina">
      <Topo titulo="Doações" subtitulo="Doações em dinheiro, alimentos, medicamentos e materiais.">
        <Button
          icone="mais"
          onClick={() => {
            setEditando(null)
            setFormAberto(true)
          }}
        >
          Registrar doação
        </Button>
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Filtros>
        <Input
          label="Tipo"
          name="filtroTipo"
          tipo="select"
          opcoes={opcoes('tipoDoacao')}
          textoVazio="Todos"
          value={tipo}
          onChange={(e) => {
            setTipo(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Input
          label="Situação"
          name="filtroStatus"
          tipo="select"
          opcoes={opcoes('statusDoacao')}
          textoVazio="Todas"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Input label="De" name="inicio" tipo="date" value={inicio} max={fim || undefined} onChange={(e) => setInicio(e.target.value)} />
        <Input label="Até" name="fim" tipo="date" value={fim} min={inicio || undefined} onChange={(e) => setFim(e.target.value)} />
        <Button
          variante="secundario"
          onClick={() => {
            setTipo('')
            setStatus('')
            setInicio('')
            setFim('')
            setNumeroPagina(0)
          }}
        >
          Limpar filtros
        </Button>
      </Filtros>

      {carregando ? (
        <Carregando texto="Carregando doações..." />
      ) : (
        <Table colunas={colunas} dados={lista} acoes={acoes} mensagemVazia="Nenhuma doação encontrada." />
      )}

      {!carregando && pagina && <Pagination pagina={pagina} nome="doações" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && <p className="observacao">{lista.length} doação(ões) encontrada(s).</p>}

      <Modal aberto={formAberto} titulo={editando ? 'Editar doação' : 'Registrar doação'} onFechar={() => setFormAberto(false)}>
        <FormularioDoacao doacao={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
      </Modal>

      <Modal aberto={detalhe !== null} titulo="Doação" onFechar={() => setDetalhe(null)} largura="pequena">
        {detalhe && (
          <dl className="detalhes">
            <dt>Tipo</dt>
            <dd><StatusBadge grupo="tipoDoacao" valor={detalhe.tipo} /></dd>
            <dt>Data</dt>
            <dd>{formatarData(detalhe.data)}</dd>
            <dt>Doador</dt>
            <dd>{detalhe.doadorNome}</dd>
            <dt>{detalhe.tipo === 'FINANCEIRA' ? 'Valor' : 'Quantidade'}</dt>
            <dd>{valorOuQuantidade(detalhe)}</dd>
            <dt>Descrição</dt>
            <dd>{detalhe.descricao || '-'}</dd>
            <dt>Situação</dt>
            <dd><StatusBadge grupo="statusDoacao" valor={detalhe.status} /></dd>
            <dt>Para a necessidade</dt>
            <dd>{detalhe.necessidadeTitulo || '-'}</dd>
          </dl>
        )}
      </Modal>

      <Confirmacao
        aberto={excluindo !== null}
        titulo="Excluir doação"
        mensagem={`Excluir a doação de ${excluindo?.doadorNome} (${excluindo ? valorOuQuantidade(excluindo) : ''})?`}
        carregando={excluindoCarregando}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default Doacoes
