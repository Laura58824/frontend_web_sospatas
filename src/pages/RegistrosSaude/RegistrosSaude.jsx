import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import animalService from '../../services/animalService'
import registroSaudeService from '../../services/registroSaudeService'
import Button, { BotaoIcone } from '../../components/Button/Button'
import CampoBusca from '../../components/CampoBusca/CampoBusca'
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
import { diasAte, formatarData } from '../../utils/formatacao'
import FormularioRegistro from './FormularioRegistro'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

// Próxima dose: amarelo se vence em até 7 dias, vermelho se já passou
function ProximaDose({ data }) {
  if (!data) return '—'
  const dias = diasAte(data)
  if (dias < 0) return <strong style={{ color: '#a23a29' }}>{formatarData(data)} (vencida)</strong>
  if (dias <= 7) return <strong style={{ color: '#7a5400' }}>{formatarData(data)}</strong>
  return formatarData(data)
}

function RegistrosSaude() {
  const { temPermissao } = useAuth()

  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [animal, setAnimal] = useState(null) // { id, nome } para ver o histórico de um animal
  const [tipo, setTipo] = useState('')
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const [excluindoCarregando, setExcluindoCarregando] = useState(false)

  const animalId = animal ? animal.id : null

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (animalId) {
          // histórico de saúde de um animal
          let dados = await registroSaudeService.listarPorAnimal(animalId)
          if (tipo) dados = dados.filter((r) => r.tipo === tipo)
          setLista(dados)
          setPagina(null)
        } else if (tipo) {
          setLista(await registroSaudeService.listarPorTipo(tipo))
          setPagina(null)
        } else {
          const dados = await registroSaudeService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: 'dataRealizacao,desc' })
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
  }, [numeroPagina, animalId, tipo, recarregar])

  function handleSalvo(registro) {
    setFormAberto(false)
    setSucesso(editando ? 'Registro atualizado.' : `Registro de ${registro.animalNome} cadastrado.`)
    setRecarregar(recarregar + 1)
  }

  async function confirmarExclusao() {
    setExcluindoCarregando(true)
    try {
      await registroSaudeService.excluir(excluindo.id)
      setSucesso('Registro excluído.')
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setExcluindo(null)
      setExcluindoCarregando(false)
    }
  }

  const colunas = [
    { titulo: 'Animal', render: (r) => <strong>{r.animalNome}</strong> },
    { titulo: 'Procedimento', render: (r) => <StatusBadge grupo="tipoProcedimento" valor={r.tipo} /> },
    { titulo: 'Descrição', render: (r) => r.descricao || '—' },
    { titulo: 'Realizado em', render: (r) => formatarData(r.dataRealizacao) },
    { titulo: 'Próxima dose', render: (r) => <ProximaDose data={r.dataProximaDose} /> },
    { titulo: 'Responsável', render: (r) => r.responsavelNome || '—' },
  ]

  function acoes(r) {
    return (
      <>
        <BotaoIcone icone="ver" rotulo={`Ver o registro de ${r.animalNome}`} onClick={() => setDetalhe(r)} />
        {temPermissao('EDITAR_REGISTRO_SAUDE') && (
          <BotaoIcone
            icone="editar"
            rotulo={`Editar o registro de ${r.animalNome}`}
            onClick={() => {
              setEditando(r)
              setFormAberto(true)
            }}
          />
        )}
        {temPermissao('DESATIVAR_REGISTRO_SAUDE') && (
          <BotaoIcone icone="excluir" rotulo={`Excluir o registro de ${r.animalNome}`} perigo onClick={() => setExcluindo(r)} />
        )}
      </>
    )
  }

  return (
    <div className="pagina">
      <Topo titulo="Registros de saúde" subtitulo="Vacinas, consultas e procedimentos feitos nos animais.">
        {temPermissao('CADASTRAR_REGISTRO_SAUDE') && (
          <Button
            icone="mais"
            onClick={() => {
              setEditando(null)
              setFormAberto(true)
            }}
          >
            Novo registro
          </Button>
        )}
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Filtros>
        <CampoBusca
          label="Histórico do animal"
          name="filtroAnimal"
          selecionado={animal}
          onSelecionar={(a) => {
            setAnimal(a)
            setNumeroPagina(0)
          }}
          buscar={animalService.buscarPorNome}
          placeholder="Digite o nome do animal"
        />
        <Input
          label="Procedimento"
          name="filtroTipo"
          tipo="select"
          opcoes={opcoes('tipoProcedimento')}
          textoVazio="Todos"
          value={tipo}
          onChange={(e) => {
            setTipo(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Button
          variante="secundario"
          onClick={() => {
            setAnimal(null)
            setTipo('')
            setNumeroPagina(0)
          }}
        >
          Limpar filtros
        </Button>
      </Filtros>

      {carregando ? (
        <Carregando texto="Carregando registros..." />
      ) : (
        <Table colunas={colunas} dados={lista} acoes={acoes} mensagemVazia="Nenhum registro de saúde encontrado." />
      )}
      <p className="observacao" style={{ marginTop: 0 }}>
        Datas em destaque na coluna <strong>Próxima dose</strong> vencem nos próximos 7 dias.
      </p>

      {!carregando && pagina && <Pagination pagina={pagina} nome="registros" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && <p className="observacao">{lista.length} registro(s) encontrado(s).</p>}

      <Modal aberto={formAberto} titulo={editando ? 'Editar registro de saúde' : 'Novo registro de saúde'} onFechar={() => setFormAberto(false)} largura="grande">
        <FormularioRegistro registro={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
      </Modal>

      <Modal aberto={detalhe !== null} titulo={`Saúde de ${detalhe?.animalNome}`} onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <dl className="detalhes">
            <dt>Procedimento</dt>
            <dd>{rotulo('tipoProcedimento', detalhe.tipo)}</dd>
            <dt>Descrição</dt>
            <dd>{detalhe.descricao || '-'}</dd>
            <dt>Realizado em</dt>
            <dd>{formatarData(detalhe.dataRealizacao)}</dd>
            <dt>Próxima dose</dt>
            <dd><ProximaDose data={detalhe.dataProximaDose} /></dd>
            <dt>Responsável</dt>
            <dd>{detalhe.responsavelNome || '-'}</dd>
            <dt>Observações</dt>
            <dd>{detalhe.observacoes || '-'}</dd>
          </dl>
        )}
      </Modal>

      <Confirmacao
        aberto={excluindo !== null}
        titulo="Excluir registro"
        mensagem={`Excluir o registro de ${rotulo('tipoProcedimento', excluindo?.tipo)} de ${excluindo?.animalNome}?`}
        carregando={excluindoCarregando}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default RegistrosSaude
