import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import adocaoService from '../../services/adocaoService'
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
import { formatarData } from '../../utils/formatacao'
import FormularioAdocao from './FormularioAdocao'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

const ORDENACOES = [
  { valor: 'dataAbertura,desc', texto: 'Mais recentes' },
  { valor: 'dataAbertura,asc', texto: 'Mais antigas' },
]

function Adocoes() {
  const { temPermissao } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [status, setStatus] = useState('')
  const [ordem, setOrdem] = useState('dataAbertura,desc')
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null) // null = abrir adoção nova
  const [detalhe, setDetalhe] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const [excluindoCarregando, setExcluindoCarregando] = useState(false)

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (status) {
          setLista(await adocaoService.listarPorStatus(status))
          setPagina(null)
        } else {
          const dados = await adocaoService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: ordem })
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
  }, [numeroPagina, status, ordem, recarregar])

  // Veio pelo atalho "Abrir adoção" do início
  useEffect(() => {
    if (location.state?.novo) {
      setEditando(null)
      setFormAberto(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  function handleSalvo(adocao) {
    setFormAberto(false)
    setSucesso(editando ? `Adoção de ${adocao.animalNome} atualizada.` : `Adoção de ${adocao.animalNome} aberta.`)
    setRecarregar(recarregar + 1)
  }

  async function confirmarExclusao() {
    setExcluindoCarregando(true)
    try {
      await adocaoService.excluir(excluindo.id)
      setSucesso(`Adoção de ${excluindo.animalNome} excluída.`)
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setExcluindo(null)
      setExcluindoCarregando(false)
    }
  }

  const colunas = [
    { titulo: 'Animal', render: (a) => <strong>{a.animalNome}</strong> },
    { titulo: 'Adotante', campo: 'adotanteNome' },
    { titulo: 'Responsável', render: (a) => a.responsavelNome || <span style={{ color: '#8a8a8a' }}>Pedido pelo site</span> },
    { titulo: 'Abertura', render: (a) => formatarData(a.dataAbertura) },
    { titulo: 'Conclusão', render: (a) => (a.dataConclusao ? formatarData(a.dataConclusao) : '—') },
    { titulo: 'Status', render: (a) => <StatusBadge grupo="statusAdocao" valor={a.status} /> },
  ]

  function acoes(adocao) {
    return (
      <>
        <BotaoIcone icone="ver" rotulo={`Ver a adoção de ${adocao.animalNome}`} onClick={() => setDetalhe(adocao)} />
        {temPermissao('EDITAR_ADOCAO') && (
          <BotaoIcone
            icone="editar"
            rotulo={`Atualizar status da adoção de ${adocao.animalNome}`}
            onClick={() => {
              setEditando(adocao)
              setFormAberto(true)
            }}
          />
        )}
        {temPermissao('DESATIVAR_ADOCAO') && (
          <BotaoIcone icone="excluir" rotulo={`Excluir a adoção de ${adocao.animalNome}`} perigo onClick={() => setExcluindo(adocao)} />
        )}
      </>
    )
  }

  return (
    <div className="pagina">
      <Topo titulo="Adoções" subtitulo="Pedidos de adoção e o andamento de cada um.">
        {temPermissao('CADASTRAR_ADOCAO') && (
          <Button
            icone="mais"
            onClick={() => {
              setEditando(null)
              setFormAberto(true)
            }}
          >
            Abrir adoção
          </Button>
        )}
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Filtros>
        <Input
          label="Status"
          name="filtroStatus"
          tipo="select"
          opcoes={opcoes('statusAdocao')}
          textoVazio="Todos"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Input
          label="Ordenar por"
          name="ordem"
          tipo="select"
          opcoes={ORDENACOES}
          textoVazio="Padrão"
          value={ordem}
          disabled={Boolean(status)}
          onChange={(e) => {
            setOrdem(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Button
          variante="secundario"
          onClick={() => {
            setStatus('')
            setOrdem('dataAbertura,desc')
            setNumeroPagina(0)
          }}
        >
          Limpar filtros
        </Button>
      </Filtros>

      {carregando ? (
        <Carregando texto="Carregando adoções..." />
      ) : (
        <Table colunas={colunas} dados={lista} acoes={acoes} mensagemVazia="Nenhuma adoção encontrada." />
      )}
      <p className="observacao" style={{ marginTop: 0 }}>
        Ao mudar o status para <strong>Concluída</strong>, o animal passa automaticamente para <strong>Adotado</strong>.
      </p>

      {!carregando && pagina && <Pagination pagina={pagina} nome="adoções" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && <p className="observacao">{lista.length} adoção(ões) encontrada(s).</p>}

      <Modal aberto={formAberto} titulo={editando ? `Adoção de ${editando.animalNome}` : 'Abrir adoção'} onFechar={() => setFormAberto(false)}>
        <FormularioAdocao adocao={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
      </Modal>

      <Modal aberto={detalhe !== null} titulo={`Adoção de ${detalhe?.animalNome}`} onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <dl className="detalhes">
            <dt>Status</dt>
            <dd><StatusBadge grupo="statusAdocao" valor={detalhe.status} /></dd>
            <dt>Animal</dt>
            <dd>{detalhe.animalNome}</dd>
            <dt>Adotante</dt>
            <dd>{detalhe.adotanteNome}</dd>
            <dt>Responsável</dt>
            <dd>{detalhe.responsavelNome || 'Ainda não analisado (pedido pelo site)'}</dd>
            <dt>Mensagem do adotante</dt>
            <dd>{detalhe.mensagemInteresse || '-'}</dd>
            <dt>Aberta em</dt>
            <dd>{formatarData(detalhe.dataAbertura)}</dd>
            <dt>Concluída em</dt>
            <dd>{formatarData(detalhe.dataConclusao)}</dd>
            <dt>Entrevista</dt>
            <dd>{detalhe.observacoesEntrevista || '-'}</dd>
            <dt>Motivo da recusa</dt>
            <dd>{detalhe.motivoRecusa || '-'}</dd>
          </dl>
        )}
      </Modal>

      <Confirmacao
        aberto={excluindo !== null}
        titulo="Excluir adoção"
        mensagem={`Excluir a adoção de ${excluindo?.animalNome}? Essa ação não pode ser desfeita.`}
        carregando={excluindoCarregando}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default Adocoes
