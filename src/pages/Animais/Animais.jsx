import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import animalService from '../../services/animalService'
import Button, { BotaoIcone } from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Confirmacao from '../../components/Confirmacao/Confirmacao'
import FotoAnimal from '../../components/FotoAnimal/FotoAnimal'
import Filtros from '../../components/Filtros/Filtros'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import Pagination from '../../components/Pagination/Pagination'
import StatusBadge from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import useAtraso from '../../hooks/useAtraso'
import { opcoes, rotulo } from '../../utils/rotulos'
import { formatarData, formatarIdade } from '../../utils/formatacao'
import FormularioAnimal from './FormularioAnimal'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

const ORDENACOES = [
  { valor: 'nome,asc', texto: 'Nome (A–Z)' },
  { valor: 'dataEntrada,desc', texto: 'Data de entrada' },
  { valor: 'idadeEstimada,asc', texto: 'Idade' },
]

function Animais() {
  const { temPermissao } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  // listagem
  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null) // resposta paginada (null quando há filtro)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState('')
  const [ordem, setOrdem] = useState('nome,asc')
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  // modais
  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null) // null = cadastro novo
  const [detalhe, setDetalhe] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const [excluindoCarregando, setExcluindoCarregando] = useState(false)

  const buscaAtrasada = useAtraso(busca)

  // Carrega os animais sempre que a página, os filtros ou a ordenação mudarem
  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (buscaAtrasada.trim()) {
          // busca por nome: o backend devolve a lista sem paginação (inclui inativos, que escondemos)
          let dados = await animalService.buscarPorNome(buscaAtrasada.trim())
          dados = dados.filter((a) => a.ativo && (!status || a.status === status))
          setLista(dados)
          setPagina(null)
        } else if (status) {
          const dados = await animalService.listarPorStatus(status)
          setLista(dados)
          setPagina(null)
        } else {
          // sem filtro: paginação feita pelo backend (Spring Data)
          const dados = await animalService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: ordem })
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
  }, [numeroPagina, buscaAtrasada, status, ordem, recarregar])

  // Veio pelo atalho "Cadastrar animal" do início: abre o formulário
  useEffect(() => {
    if (location.state?.novo) {
      abrirCadastro()
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  function abrirCadastro() {
    setEditando(null)
    setFormAberto(true)
  }

  function abrirEdicao(animal) {
    setEditando(animal)
    setFormAberto(true)
  }

  // avisoFoto: o animal salvou, mas o envio da foto falhou
  function handleSalvo(animal, avisoFoto) {
    setFormAberto(false)
    setErro(avisoFoto || '')
    setSucesso(editando ? `Animal "${animal.nome || 'sem nome'}" atualizado.` : `Animal "${animal.nome || 'sem nome'}" cadastrado.`)
    setRecarregar(recarregar + 1)
  }

  async function confirmarExclusao() {
    setExcluindoCarregando(true)
    try {
      await animalService.excluir(excluindo.id)
      setSucesso(`Animal "${excluindo.nome || 'sem nome'}" excluído.`)
      setExcluindo(null)
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
      setExcluindo(null)
    } finally {
      setExcluindoCarregando(false)
    }
  }

  function limparFiltros() {
    setBusca('')
    setStatus('')
    setOrdem('nome,asc')
    setNumeroPagina(0)
  }

  const colunas = [
    {
      titulo: 'Nome',
      render: (a) => (
        <div className="celula-com-foto">
          <FotoAnimal animalId={a.id} temFoto={a.temFoto} nome={a.nome} tamanho="mini" versao={recarregar} />
          <div className="celula-dupla">
            <strong>{a.nome || 'Sem nome'}</strong>
            <span>Entrada em {formatarData(a.dataEntrada)}</span>
          </div>
        </div>
      ),
    },
    { titulo: 'Espécie', render: (a) => rotulo('especie', a.especie) },
    { titulo: 'Raça', campo: 'raca' },
    { titulo: 'Sexo', render: (a) => rotulo('sexo', a.sexo) },
    { titulo: 'Porte', render: (a) => rotulo('porte', a.porte) },
    { titulo: 'Idade', render: (a) => formatarIdade(a.idadeEstimada) },
    { titulo: 'Status', render: (a) => <StatusBadge grupo="statusAnimal" valor={a.status} /> },
  ]

  // Botões de cada linha: o voluntário só vê os detalhes
  function acoes(animal) {
    return (
      <>
        <BotaoIcone icone="ver" rotulo={`Ver detalhes de ${animal.nome || 'animal'}`} onClick={() => setDetalhe(animal)} />
        {temPermissao('EDITAR_ANIMAL') && (
          <BotaoIcone icone="editar" rotulo={`Editar ${animal.nome || 'animal'}`} onClick={() => abrirEdicao(animal)} />
        )}
        {temPermissao('DESATIVAR_ANIMAL') && (
          <BotaoIcone icone="excluir" rotulo={`Excluir ${animal.nome || 'animal'}`} perigo onClick={() => setExcluindo(animal)} />
        )}
      </>
    )
  }

  const temFiltro = buscaAtrasada.trim() || status

  return (
    <div className="pagina">
      <Topo titulo="Animais" subtitulo="Animais ativos sob os cuidados da organização.">
        {temPermissao('CADASTRAR_ANIMAL') && (
          <Button icone="mais" onClick={abrirCadastro}>
            Cadastrar animal
          </Button>
        )}
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Filtros>
        <Input label="Buscar por nome" name="busca" tipo="search" placeholder="Ex.: Thor" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <Input
          label="Status"
          name="filtroStatus"
          tipo="select"
          opcoes={opcoes('statusAnimal')}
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
          disabled={Boolean(temFiltro)}
          onChange={(e) => {
            setOrdem(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Button variante="secundario" onClick={limparFiltros}>
          Limpar filtros
        </Button>
      </Filtros>

      {carregando ? (
        <Carregando texto="Carregando animais..." />
      ) : (
        <Table colunas={colunas} dados={lista} acoes={acoes} mensagemVazia="Nenhum animal encontrado." />
      )}

      {!carregando && pagina && <Pagination pagina={pagina} nome="animais" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && temFiltro && <p className="observacao">{lista.length} animal(is) encontrado(s).</p>}

      {/* Cadastro / edição */}
      <Modal aberto={formAberto} titulo={editando ? 'Editar animal' : 'Cadastrar animal'} onFechar={() => setFormAberto(false)} largura="grande">
        <FormularioAnimal animal={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
      </Modal>

      {/* Detalhes */}
      <Modal aberto={detalhe !== null} titulo={detalhe?.nome || 'Animal'} onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <>
          <div className="detalhe-foto">
            <FotoAnimal animalId={detalhe.id} temFoto={detalhe.temFoto} nome={detalhe.nome} versao={recarregar} />
          </div>
          <dl className="detalhes">
            <dt>Status</dt>
            <dd><StatusBadge grupo="statusAnimal" valor={detalhe.status} /></dd>
            <dt>Espécie</dt>
            <dd>{rotulo('especie', detalhe.especie)}</dd>
            <dt>Raça</dt>
            <dd>{detalhe.raca || '-'}</dd>
            <dt>Sexo</dt>
            <dd>{rotulo('sexo', detalhe.sexo)}</dd>
            <dt>Porte</dt>
            <dd>{rotulo('porte', detalhe.porte)}</dd>
            <dt>Idade estimada</dt>
            <dd>{formatarIdade(detalhe.idadeEstimada)}</dd>
            <dt>Data de entrada</dt>
            <dd>{formatarData(detalhe.dataEntrada)}</dd>
            <dt>Temperamento</dt>
            <dd>{detalhe.temperamento || '-'}</dd>
            <dt>Necessidades especiais</dt>
            <dd>{detalhe.necessidadesEspeciais || '-'}</dd>
            <dt>Ocorrência de origem</dt>
            <dd>{detalhe.ocorrenciaId ? `Nº ${detalhe.ocorrenciaId}` : '-'}</dd>
          </dl>
          </>
        )}
      </Modal>

      <Confirmacao
        aberto={excluindo !== null}
        titulo="Excluir animal"
        mensagem={`Tem certeza que deseja excluir "${excluindo?.nome || 'animal sem nome'}"? Ele deixa de aparecer na listagem.`}
        carregando={excluindoCarregando}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default Animais
