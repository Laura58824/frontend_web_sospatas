import { useEffect, useState } from 'react'
import logService from '../../services/logService'
import useAtraso from '../../hooks/useAtraso'
import Button from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Filtros from '../../components/Filtros/Filtros'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Pagination from '../../components/Pagination/Pagination'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { formatarDataHora } from '../../utils/formatacao'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

// Logs são só leitura: não há botões de ação
function Logs() {
  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [acao, setAcao] = useState('')
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const acaoBusca = useAtraso(acao.trim(), 400)
  const temPeriodo = inicio !== '' && fim !== ''

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (temPeriodo) {
          // datetime-local não tem segundos; o backend espera ISO completo
          let dados = await logService.listarPorPeriodo(inicio + ':00', fim + ':00')
          if (acaoBusca) dados = dados.filter((l) => l.acao.toLowerCase().includes(acaoBusca.toLowerCase()))
          setLista(dados)
          setPagina(null)
        } else if (acaoBusca) {
          setLista(await logService.buscarPorAcao(acaoBusca))
          setPagina(null)
        } else {
          const dados = await logService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: 'dataHora,desc' })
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
  }, [numeroPagina, acaoBusca, inicio, fim, temPeriodo])

  const colunas = [
    { titulo: 'Data e hora', render: (l) => <strong>{formatarDataHora(l.dataHora)}</strong> },
    { titulo: 'Usuário', render: (l) => l.usuarioLogin || '—' },
    { titulo: 'Ação', campo: 'acao' },
  ]

  return (
    <div className="pagina">
      <Topo titulo="Logs de auditoria" subtitulo="Registro do que foi feito no sistema e por quem." />

      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Filtros>
        <Input
          label="Buscar ação"
          name="acao"
          value={acao}
          placeholder="Ex.: login, cadastrou"
          onChange={(e) => {
            setAcao(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Input label="De" name="inicio" tipo="datetime-local" value={inicio} max={fim || undefined} onChange={(e) => setInicio(e.target.value)} />
        <Input label="Até" name="fim" tipo="datetime-local" value={fim} min={inicio || undefined} onChange={(e) => setFim(e.target.value)} />
        <Button
          variante="secundario"
          onClick={() => {
            setAcao('')
            setInicio('')
            setFim('')
            setNumeroPagina(0)
          }}
        >
          Limpar filtros
        </Button>
      </Filtros>

      {carregando ? (
        <Carregando texto="Carregando logs..." />
      ) : (
        <Table colunas={colunas} dados={lista} mensagemVazia="Nenhum registro encontrado." />
      )}

      {!carregando && pagina && <Pagination pagina={pagina} nome="registros" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && <p className="observacao">{lista.length} registro(s) encontrado(s).</p>}
    </div>
  )
}

export default Logs
