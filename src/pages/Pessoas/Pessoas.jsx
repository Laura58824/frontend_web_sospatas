import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import pessoaService from '../../services/pessoaService'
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
import useAtraso from '../../hooks/useAtraso'
import { cpfMascarado, formatarCpf, formatarData, formatarEndereco } from '../../utils/formatacao'
import FormularioPessoa from './FormularioPessoa'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

const ORDENACOES = [
  { valor: 'nome,asc', texto: 'Nome (A–Z)' },
  { valor: 'dataCadastro,desc', texto: 'Data de cadastro' },
]

function Pessoas() {
  const { temPermissao } = useAuth()

  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [busca, setBusca] = useState('')
  const [ordem, setOrdem] = useState('nome,asc')
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [desativando, setDesativando] = useState(null)
  const [desativandoCarregando, setDesativandoCarregando] = useState(false)

  const buscaAtrasada = useAtraso(busca)

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (buscaAtrasada.trim()) {
          // a busca por nome não é paginada e traz também os desativados: mostramos só os ativos
          const dados = await pessoaService.buscarPorNome(buscaAtrasada.trim())
          setLista(dados.filter((p) => p.ativo))
          setPagina(null)
        } else {
          const dados = await pessoaService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: ordem })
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
  }, [numeroPagina, buscaAtrasada, ordem, recarregar])

  function abrirCadastro() {
    setEditando(null)
    setFormAberto(true)
  }

  function handleSalvo(pessoa) {
    setFormAberto(false)
    setSucesso(editando ? `Dados de ${pessoa.nome} atualizados.` : `${pessoa.nome} cadastrada com sucesso.`)
    setRecarregar(recarregar + 1)
  }

  async function confirmarDesativacao() {
    setDesativandoCarregando(true)
    try {
      await pessoaService.excluir(desativando.id)
      setSucesso(`${desativando.nome} foi desativada.`)
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setDesativando(null)
      setDesativandoCarregando(false)
    }
  }

  const colunas = [
    {
      titulo: 'Nome',
      render: (p) => (
        <div className="celula-dupla">
          <strong>{p.nome}</strong>
          <span>CPF {cpfMascarado(p.cpf)}</span>
        </div>
      ),
    },
    { titulo: 'E-mail', render: (p) => p.email || '—' },
    { titulo: 'Telefone', render: (p) => p.telefone || '—' },
    { titulo: 'Cadastro', render: (p) => formatarData(p.dataCadastro) },
    {
      titulo: 'Voluntário',
      render: (p) => (p.statusVoluntario ? <StatusBadge grupo="statusVoluntario" valor={p.statusVoluntario} /> : '—'),
    },
  ]

  function acoes(pessoa) {
    return (
      <>
        <BotaoIcone icone="ver" rotulo={`Ver detalhes de ${pessoa.nome}`} onClick={() => setDetalhe(pessoa)} />
        {temPermissao('EDITAR_PESSOA') && (
          <BotaoIcone
            icone="editar"
            rotulo={`Editar ${pessoa.nome}`}
            onClick={() => {
              setEditando(pessoa)
              setFormAberto(true)
            }}
          />
        )}
        {temPermissao('DESATIVAR_PESSOA') && (
          <BotaoIcone icone="desativar" rotulo={`Desativar ${pessoa.nome}`} perigo onClick={() => setDesativando(pessoa)} />
        )}
      </>
    )
  }

  return (
    <div className="pagina">
      <Topo titulo="Pessoas" subtitulo="Adotantes, doadores, voluntários e responsáveis cadastrados.">
        {temPermissao('CADASTRAR_PESSOA') && (
          <Button icone="mais" onClick={abrirCadastro}>
            Cadastrar pessoa
          </Button>
        )}
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Filtros>
        <Input label="Buscar por nome" name="busca" tipo="search" placeholder="Ex.: Ana" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <Input
          label="Ordenar por"
          name="ordem"
          tipo="select"
          opcoes={ORDENACOES}
          textoVazio="Padrão"
          value={ordem}
          disabled={Boolean(buscaAtrasada.trim())}
          onChange={(e) => {
            setOrdem(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Button
          variante="secundario"
          onClick={() => {
            setBusca('')
            setOrdem('nome,asc')
            setNumeroPagina(0)
          }}
        >
          Limpar filtros
        </Button>
      </Filtros>

      {carregando ? (
        <Carregando texto="Carregando pessoas..." />
      ) : (
        <Table colunas={colunas} dados={lista} acoes={acoes} mensagemVazia="Nenhuma pessoa encontrada." />
      )}

      {!carregando && pagina && <Pagination pagina={pagina} nome="pessoas" onMudarPagina={setNumeroPagina} />}
      {!carregando && !pagina && <p className="observacao">{lista.length} pessoa(s) encontrada(s).</p>}

      <Modal aberto={formAberto} titulo={editando ? 'Editar pessoa' : 'Cadastrar pessoa'} onFechar={() => setFormAberto(false)} largura="grande">
        <FormularioPessoa pessoa={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
      </Modal>

      <Modal aberto={detalhe !== null} titulo={detalhe?.nome || 'Pessoa'} onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <dl className="detalhes">
            <dt>CPF</dt>
            <dd>{formatarCpf(detalhe.cpf)}</dd>
            <dt>E-mail</dt>
            <dd>{detalhe.email || '-'}</dd>
            <dt>Telefone</dt>
            <dd>{detalhe.telefone || '-'}</dd>
            <dt>Nascimento</dt>
            <dd>{formatarData(detalhe.dataNascimento)}</dd>
            <dt>Endereço</dt>
            <dd>{formatarEndereco(detalhe)}</dd>
            <dt>Cadastrada em</dt>
            <dd>{formatarData(detalhe.dataCadastro)}</dd>
            <dt>Voluntário</dt>
            <dd>{detalhe.statusVoluntario ? <StatusBadge grupo="statusVoluntario" valor={detalhe.statusVoluntario} /> : 'Não'}</dd>
          </dl>
        )}
      </Modal>

      <Confirmacao
        aberto={desativando !== null}
        titulo="Desativar pessoa"
        mensagem={`Desativar ${desativando?.nome}? O cadastro continua no histórico (adoções, doações), mas sai da listagem.`}
        textoConfirmar="Desativar"
        carregando={desativandoCarregando}
        onConfirmar={confirmarDesativacao}
        onCancelar={() => setDesativando(null)}
      />
    </div>
  )
}

export default Pessoas
