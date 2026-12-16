import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import ocorrenciaService from '../../services/ocorrenciaService'
import Abas from '../../components/Abas/Abas'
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
import { opcoes, rotulo } from '../../utils/rotulos'
import { formatarData, formatarDataHora, formatarEndereco } from '../../utils/formatacao'
import FormularioOcorrencia, { FormularioAtualizacaoVoluntario } from './FormularioOcorrencia'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

const ORDENACOES = [
  { valor: 'dataRegistro,desc', texto: 'Mais recentes' },
  { valor: 'dataRegistro,asc', texto: 'Mais antigas' },
]

function Ocorrencias() {
  const { usuario, temPermissao } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const podeVerMinhas = temPermissao('ATUALIZAR_OCORRENCIA_ATRIBUIDA')

  const [aba, setAba] = useState('todas')
  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [status, setStatus] = useState('')
  const [tipo, setTipo] = useState('')
  const [ordem, setOrdem] = useState('dataRegistro,desc')
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [atualizandoVoluntario, setAtualizandoVoluntario] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const [excluindoCarregando, setExcluindoCarregando] = useState(false)
  const [assumindoId, setAssumindoId] = useState(null)

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (aba === 'minhas') {
          // ocorrências atribuídas ao usuário logado
          setLista(await ocorrenciaService.minhas())
          setPagina(null)
        } else if (status) {
          let dados = await ocorrenciaService.listarPorStatus(status)
          if (tipo) dados = dados.filter((o) => o.tipo === tipo)
          setLista(dados)
          setPagina(null)
        } else if (tipo) {
          setLista(await ocorrenciaService.listarPorTipo(tipo))
          setPagina(null)
        } else {
          const dados = await ocorrenciaService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: ordem })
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
  }, [aba, numeroPagina, status, tipo, ordem, recarregar])

  // Veio pelo atalho "Registrar ocorrência" do início
  useEffect(() => {
    if (location.state?.novo) {
      setEditando(null)
      setFormAberto(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  function handleSalvo(ocorrencia) {
    setFormAberto(false)
    setAtualizandoVoluntario(null)
    setSucesso(editando || atualizandoVoluntario ? 'Ocorrência atualizada.' : 'Ocorrência registrada.')
    setRecarregar(recarregar + 1)
  }

  // O usuário logado assume o atendimento (a ocorrência passa para "Em atendimento")
  async function assumir(ocorrencia) {
    setAssumindoId(ocorrencia.id)
    setErro('')
    try {
      await ocorrenciaService.registrarAtendimento(ocorrencia.id)
      setSucesso(`Você assumiu o atendimento: ${rotulo('tipoOcorrencia', ocorrencia.tipo)} no bairro ${ocorrencia.bairro || '-'}.`)
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setAssumindoId(null)
    }
  }

  async function confirmarExclusao() {
    setExcluindoCarregando(true)
    try {
      await ocorrenciaService.excluir(excluindo.id)
      setSucesso('Ocorrência excluída.')
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setExcluindo(null)
      setExcluindoCarregando(false)
    }
  }

  // A ocorrência está atribuída ao usuário logado?
  function ehMinha(ocorrencia) {
    return ocorrencia.voluntarioId !== null && ocorrencia.voluntarioId === usuario.pessoaId
  }

  function colunaVoluntario(o) {
    if (o.voluntarioNome) return o.voluntarioNome
    if (o.status === 'ABERTA' && temPermissao('ATENDER_OCORRENCIA')) {
      return (
        <Button variante="secundario" pequeno carregando={assumindoId === o.id} onClick={() => assumir(o)}>
          Assumir
        </Button>
      )
    }
    return <span style={{ color: '#8a8a8a' }}>Sem voluntário</span>
  }

  const colunas = [
    {
      titulo: 'Ocorrência',
      render: (o) => (
        <div className="celula-dupla">
          <strong>
            {rotulo('tipoOcorrencia', o.tipo)}
            {o.especieAnimal && ` · ${rotulo('especie', o.especieAnimal)}`}
          </strong>
          <span>{o.descricao || 'Sem descrição'}</span>
        </div>
      ),
    },
    { titulo: 'Bairro', render: (o) => o.bairro || '—' },
    { titulo: 'Urgência', render: (o) => <StatusBadge grupo="urgencia" valor={o.urgencia} /> },
    { titulo: 'Status', render: (o) => <StatusBadge grupo="statusOcorrencia" valor={o.status} /> },
    {
      titulo: 'Registrada em',
      render: (o) => (
        <div className="celula-dupla">
          <span style={{ fontSize: 14, color: 'inherit' }}>{formatarData(o.dataRegistro)}</span>
          <span>{o.dataRegistro ? o.dataRegistro.substring(11, 16) : ''}</span>
        </div>
      ),
    },
    { titulo: 'Voluntário', render: colunaVoluntario },
  ]

  function acoes(o) {
    const podeEditarTudo = temPermissao('EDITAR_OCORRENCIA')
    const podeAtualizarAtribuida = !podeEditarTudo && podeVerMinhas && ehMinha(o)
    return (
      <>
        <BotaoIcone icone="ver" rotulo="Ver detalhes da ocorrência" onClick={() => setDetalhe(o)} />
        {podeEditarTudo && (
          <BotaoIcone
            icone="editar"
            rotulo="Editar ocorrência"
            onClick={() => {
              setEditando(o)
              setFormAberto(true)
            }}
          />
        )}
        {podeAtualizarAtribuida && (
          <BotaoIcone icone="editar" rotulo="Atualizar o meu atendimento" onClick={() => setAtualizandoVoluntario(o)} />
        )}
        {temPermissao('DESATIVAR_OCORRENCIA') && (
          <BotaoIcone icone="excluir" rotulo="Excluir ocorrência" perigo onClick={() => setExcluindo(o)} />
        )}
      </>
    )
  }

  const abas = [{ valor: 'todas', texto: 'Todas' }]
  if (podeVerMinhas) abas.push({ valor: 'minhas', texto: 'Minhas ocorrências' })

  return (
    <div className="pagina">
      <Topo titulo="Ocorrências" subtitulo="Denúncias e resgates registrados e quem está atendendo.">
        {temPermissao('CADASTRAR_OCORRENCIA') && (
          <Button
            icone="mais"
            onClick={() => {
              setEditando(null)
              setFormAberto(true)
            }}
          >
            Registrar ocorrência
          </Button>
        )}
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      {abas.length > 1 && (
        <Abas
          abas={abas}
          ativa={aba}
          onTrocar={(valor) => {
            setAba(valor)
            setNumeroPagina(0)
          }}
        />
      )}

      {aba === 'todas' && (
        <Filtros>
          <Input
            label="Status"
            name="filtroStatus"
            tipo="select"
            opcoes={opcoes('statusOcorrencia')}
            textoVazio="Todos"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setNumeroPagina(0)
            }}
          />
          <Input
            label="Tipo"
            name="filtroTipo"
            tipo="select"
            opcoes={opcoes('tipoOcorrencia')}
            textoVazio="Todos"
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value)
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
            disabled={Boolean(status || tipo)}
            onChange={(e) => {
              setOrdem(e.target.value)
              setNumeroPagina(0)
            }}
          />
          <Button
            variante="secundario"
            onClick={() => {
              setStatus('')
              setTipo('')
              setOrdem('dataRegistro,desc')
              setNumeroPagina(0)
            }}
          >
            Limpar filtros
          </Button>
        </Filtros>
      )}

      {carregando ? (
        <Carregando texto="Carregando ocorrências..." />
      ) : (
        <Table
          colunas={colunas}
          dados={lista}
          acoes={acoes}
          mensagemVazia={aba === 'minhas' ? 'Nenhuma ocorrência atribuída a você.' : 'Nenhuma ocorrência encontrada.'}
        />
      )}

      {!carregando && pagina && <Pagination pagina={pagina} nome="ocorrências" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && <p className="observacao">{lista.length} ocorrência(s) encontrada(s).</p>}

      <Modal aberto={formAberto} titulo={editando ? 'Editar ocorrência' : 'Registrar ocorrência'} onFechar={() => setFormAberto(false)} largura="grande">
        <FormularioOcorrencia ocorrencia={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
      </Modal>

      <Modal aberto={atualizandoVoluntario !== null} titulo="Atualizar atendimento" onFechar={() => setAtualizandoVoluntario(null)}>
        {atualizandoVoluntario && (
          <FormularioAtualizacaoVoluntario ocorrencia={atualizandoVoluntario} onSalvo={handleSalvo} onCancelar={() => setAtualizandoVoluntario(null)} />
        )}
      </Modal>

      <Modal aberto={detalhe !== null} titulo="Ocorrência" onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <dl className="detalhes">
            <dt>Tipo</dt>
            <dd>{rotulo('tipoOcorrencia', detalhe.tipo)}</dd>
            <dt>Animal</dt>
            <dd>{detalhe.especieAnimal ? rotulo('especie', detalhe.especieAnimal) : '-'}</dd>
            <dt>Urgência</dt>
            <dd><StatusBadge grupo="urgencia" valor={detalhe.urgencia} /></dd>
            <dt>Status</dt>
            <dd><StatusBadge grupo="statusOcorrencia" valor={detalhe.status} /></dd>
            <dt>Descrição</dt>
            <dd>{detalhe.descricao || '-'}</dd>
            <dt>Endereço</dt>
            <dd>{formatarEndereco(detalhe)}</dd>
            <dt>Registrada em</dt>
            <dd>{formatarDataHora(detalhe.dataRegistro)}</dd>
            <dt>Registrada por</dt>
            <dd>{detalhe.registradaPorNome || '-'}</dd>
            <dt>Voluntário</dt>
            <dd>{detalhe.voluntarioNome || 'Sem voluntário'}</dd>
            <dt>Atendimento</dt>
            <dd>{formatarDataHora(detalhe.dataAtendimento)}</dd>
          </dl>
        )}
      </Modal>

      <Confirmacao
        aberto={excluindo !== null}
        titulo="Excluir ocorrência"
        mensagem="Excluir esta ocorrência? Essa ação não pode ser desfeita."
        carregando={excluindoCarregando}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default Ocorrencias
