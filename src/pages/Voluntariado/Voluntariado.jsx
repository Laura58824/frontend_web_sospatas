import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import pessoaService from '../../services/pessoaService'
import voluntarioService from '../../services/voluntarioService'
import Abas from '../../components/Abas/Abas'
import Button, { BotaoIcone } from '../../components/Button/Button'
import CampoBusca from '../../components/CampoBusca/CampoBusca'
import Carregando from '../../components/Carregando/Carregando'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import Pagination from '../../components/Pagination/Pagination'
import StatusBadge from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { formatarDataHora } from '../../utils/formatacao'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

const ABAS = [
  { valor: 'PENDENTE', texto: 'Pendentes' },
  { valor: 'APROVADA', texto: 'Aprovadas' },
  { valor: 'RECUSADA', texto: 'Recusadas' },
  { valor: 'TODAS', texto: 'Todas' },
]

// Nova solicitação (feita pelo administrador em nome de uma pessoa)
function FormularioSolicitacao({ onSalvo, onCancelar }) {
  const [solicitante, setSolicitante] = useState(null)
  const [motivacao, setMotivacao] = useState('')
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const salva = await voluntarioService.cadastrar({ solicitanteId: solicitante?.id ?? null, motivacao: motivacao.trim() || null })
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
      <CampoBusca label="Solicitante" name="solicitante" selecionado={solicitante} onSelecionar={setSolicitante} buscar={pessoaService.buscarPorNome} erro={erros.solicitanteId} obrigatorio />
      <Input label="Motivação" name="motivacao" tipo="textarea" value={motivacao} onChange={(e) => setMotivacao(e.target.value)} erro={erros.motivacao} obrigatorio placeholder="Por que a pessoa quer ser voluntária?" />
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          Registrar solicitação
        </Button>
      </div>
    </form>
  )
}

// "Quero ser voluntário": a pessoa logada pede para si (perfil Pessoa comum)
function FormularioQueroSer({ onSalvo, onCancelar }) {
  const [motivacao, setMotivacao] = useState('')
  const [erro, setErro] = useState('')
  const [erroCampo, setErroCampo] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErroCampo('')
    setSalvando(true)
    try {
      onSalvo(await voluntarioService.solicitar(motivacao.trim()))
    } catch (e) {
      if (e.campos?.motivacao) setErroCampo(e.campos.motivacao)
      else setErro(e.message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Mensagem tipo="erro" texto={erro} />
      <p style={{ marginTop: 0, color: 'var(--texto-suave)' }}>
        Voluntários ajudam nos resgates, nos cuidados com os animais e nos eventos de adoção. A equipe vai analisar o seu
        pedido e responder por aqui.
      </p>
      <Input
        label="Por que você quer ser voluntário(a)?"
        name="motivacao"
        tipo="textarea"
        rows={4}
        maxLength={500}
        value={motivacao}
        onChange={(e) => setMotivacao(e.target.value)}
        erro={erroCampo}
        obrigatorio
        placeholder="Ex.: Tenho tempo livre aos sábados e gosto de cuidar de animais."
        ajuda={`${motivacao.length}/500`}
      />
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          Enviar pedido
        </Button>
      </div>
    </form>
  )
}

function Voluntariado() {
  const { temPermissao, atualizarUsuario } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  // quem aprova vê todas; o voluntário e a pessoa comum veem só as próprias
  const ehAdmin = temPermissao('APROVAR_VOLUNTARIO')
  const podeSolicitar = temPermissao('SOLICITAR_VOLUNTARIADO')
  const [queroSerAberto, setQueroSerAberto] = useState(false)

  const [aba, setAba] = useState('PENDENTE')
  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [detalhe, setDetalhe] = useState(null)
  // { solicitacao, acao: 'aprovar' | 'recusar' }
  const [analise, setAnalise] = useState(null)
  const [observacao, setObservacao] = useState('')
  const [analisando, setAnalisando] = useState(false)

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (!ehAdmin) {
          const minhas = await voluntarioService.minhas()
          setLista(minhas)
          setPagina(null)
          // pedido aprovado: o backend já trocou o perfil para Voluntário; atualiza o menu
          if (podeSolicitar && minhas.some((s) => s.status === 'APROVADA')) atualizarUsuario().catch(() => {})
        } else if (aba === 'TODAS') {
          const dados = await voluntarioService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: 'dataSolicitacao,desc' })
          setLista(dados.content)
          setPagina(dados)
        } else {
          setLista(await voluntarioService.listarPorStatus(aba))
          setPagina(null)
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
  }, [ehAdmin, aba, numeroPagina, recarregar]) // eslint-disable-line react-hooks/exhaustive-deps

  // Veio pelo atalho "Quero ser voluntário" do início
  useEffect(() => {
    if (location.state?.novo) {
      if (podeSolicitar) setQueroSerAberto(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate, podeSolicitar])

  // Só pode pedir de novo se não tiver pedido esperando resposta
  const temPendente = lista.some((s) => s.status === 'PENDENTE')

  function abrirAnalise(solicitacao, acao) {
    setObservacao('')
    setAnalise({ solicitacao, acao })
  }

  async function confirmarAnalise() {
    setAnalisando(true)
    setErro('')
    try {
      const { solicitacao, acao } = analise
      const texto = observacao.trim() || null
      if (acao === 'aprovar') {
        await voluntarioService.aprovar(solicitacao.id, texto)
        setSucesso(`Solicitação de ${solicitacao.solicitanteNome} aprovada. A pessoa agora é voluntária.`)
      } else {
        await voluntarioService.recusar(solicitacao.id, texto)
        setSucesso(`Solicitação de ${solicitacao.solicitanteNome} recusada.`)
      }
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setAnalise(null)
      setAnalisando(false)
    }
  }

  const colunas = [
    { titulo: 'Solicitante', render: (s) => <strong>{s.solicitanteNome}</strong> },
    { titulo: 'Data', render: (s) => formatarDataHora(s.dataSolicitacao) },
    { titulo: 'Motivação', render: (s) => s.motivacao },
    { titulo: 'Status', render: (s) => <StatusBadge grupo="statusSolicitacao" valor={s.status} /> },
  ]
  if (!ehAdmin || aba !== 'PENDENTE') {
    colunas.push({ titulo: 'Resposta', render: (s) => s.observacaoAdmin || '—' })
  }

  function acoes(s) {
    return (
      <>
        <BotaoIcone icone="ver" rotulo={`Ver a solicitação de ${s.solicitanteNome}`} onClick={() => setDetalhe(s)} />
        {ehAdmin && s.status === 'PENDENTE' && (
          <>
            <Button pequeno onClick={() => abrirAnalise(s, 'aprovar')}>
              Aprovar
            </Button>
            <Button pequeno variante="perigo-contorno" onClick={() => abrirAnalise(s, 'recusar')}>
              Recusar
            </Button>
          </>
        )}
      </>
    )
  }

  return (
    <div className="pagina">
      <Topo
        titulo={ehAdmin ? 'Voluntariado' : podeSolicitar ? 'Quero ser voluntário' : 'Minhas solicitações'}
        subtitulo={ehAdmin ? 'Pedidos de pessoas que querem ser voluntárias.' : 'Acompanhe o andamento do seu pedido de voluntariado.'}
      >
        {ehAdmin && (
          <Button icone="mais" onClick={() => setFormAberto(true)}>
            Nova solicitação
          </Button>
        )}
        {!ehAdmin && podeSolicitar && !carregando && !temPendente && (
          <Button icone="mais" onClick={() => setQueroSerAberto(true)}>
            Quero ser voluntário
          </Button>
        )}
      </Topo>

      {!ehAdmin && podeSolicitar && temPendente && (
        <Mensagem tipo="info" texto="Seu pedido está com a equipe. Assim que for analisado, a resposta aparece aqui." />
      )}

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      {ehAdmin && (
        <Abas
          abas={ABAS}
          ativa={aba}
          onTrocar={(valor) => {
            setAba(valor)
            setNumeroPagina(0)
          }}
        />
      )}

      {carregando ? (
        <Carregando texto="Carregando solicitações..." />
      ) : (
        <Table colunas={colunas} dados={lista} acoes={acoes} mensagemVazia="Nenhuma solicitação encontrada." />
      )}

      {!carregando && pagina && <Pagination pagina={pagina} nome="solicitações" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && <p className="observacao">{lista.length} solicitação(ões) encontrada(s).</p>}

      <Modal aberto={queroSerAberto} titulo="Quero ser voluntário(a)" onFechar={() => setQueroSerAberto(false)}>
        <FormularioQueroSer
          onSalvo={() => {
            setQueroSerAberto(false)
            setSucesso('Pedido enviado! A equipe vai analisar e a resposta aparece aqui.')
            setRecarregar(recarregar + 1)
          }}
          onCancelar={() => setQueroSerAberto(false)}
        />
      </Modal>

      <Modal aberto={formAberto} titulo="Nova solicitação de voluntariado" onFechar={() => setFormAberto(false)}>
        <FormularioSolicitacao
          onSalvo={(s) => {
            setFormAberto(false)
            setSucesso(`Solicitação de ${s.solicitanteNome} registrada.`)
            setRecarregar(recarregar + 1)
          }}
          onCancelar={() => setFormAberto(false)}
        />
      </Modal>

      <Modal aberto={detalhe !== null} titulo="Solicitação de voluntariado" onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <dl className="detalhes">
            <dt>Solicitante</dt>
            <dd>{detalhe.solicitanteNome}</dd>
            <dt>Data</dt>
            <dd>{formatarDataHora(detalhe.dataSolicitacao)}</dd>
            <dt>Status</dt>
            <dd><StatusBadge grupo="statusSolicitacao" valor={detalhe.status} /></dd>
            <dt>Motivação</dt>
            <dd>{detalhe.motivacao}</dd>
            <dt>Respondida em</dt>
            <dd>{formatarDataHora(detalhe.dataResposta)}</dd>
            <dt>Analisada por</dt>
            <dd>{detalhe.analisadoPorNome || '-'}</dd>
            <dt>Observação</dt>
            <dd>{detalhe.observacaoAdmin || '-'}</dd>
          </dl>
        )}
      </Modal>

      <Modal
        aberto={analise !== null}
        titulo={analise?.acao === 'aprovar' ? 'Aprovar solicitação' : 'Recusar solicitação'}
        onFechar={() => setAnalise(null)}
        largura="pequena"
      >
        {analise && (
          <>
            <p style={{ marginTop: 0 }}>
              {analise.acao === 'aprovar'
                ? `Aprovar ${analise.solicitacao.solicitanteNome} como voluntário(a)?`
                : `Recusar o pedido de ${analise.solicitacao.solicitanteNome}?`}
            </p>
            <Input label="Observação" name="observacaoAdmin" tipo="textarea" value={observacao} onChange={(e) => setObservacao(e.target.value)} ajuda="Opcional. A pessoa verá esta mensagem." />
            <div className="form-botoes">
              <Button variante="secundario" onClick={() => setAnalise(null)}>
                Cancelar
              </Button>
              <Button variante={analise.acao === 'aprovar' ? 'primario' : 'perigo'} carregando={analisando} onClick={confirmarAnalise}>
                {analise.acao === 'aprovar' ? 'Aprovar' : 'Recusar'}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}

export default Voluntariado
