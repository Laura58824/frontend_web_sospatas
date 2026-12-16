import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import perfilService from '../../services/perfilService'
import usuarioService from '../../services/usuarioService'
import Abas from '../../components/Abas/Abas'
import Button, { BotaoIcone } from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Confirmacao from '../../components/Confirmacao/Confirmacao'
import Filtros from '../../components/Filtros/Filtros'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import Pagination from '../../components/Pagination/Pagination'
import { Etiqueta } from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { formatarDataHora } from '../../utils/formatacao'
import FormularioPerfil from './FormularioPerfil'
import FormularioUsuario from './FormularioUsuario'
import './Usuarios.css'

const TAMANHO_PAGINA = 5 // fixo: 5 itens por página

const ABAS = [
  { valor: 'usuarios', texto: 'Usuários' },
  { valor: 'perfis', texto: 'Perfis de acesso' },
]

const MOSTRAR = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'ativos', texto: 'Somente ativos' },
]

// Quantas permissões tem a String "A,B,C"
function contarPermissoes(texto) {
  return texto ? texto.split(',').filter((p) => p.trim()).length : 0
}

// Página só para quem tem GERENCIAR_USUARIO
function Usuarios() {
  const { usuario: logado } = useAuth()

  const [aba, setAba] = useState('usuarios')
  const [mostrar, setMostrar] = useState('todos')
  const [lista, setLista] = useState([])
  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [perfis, setPerfis] = useState([])
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [confirmando, setConfirmando] = useState(null)
  const [confirmandoCarregando, setConfirmandoCarregando] = useState(false)

  // Os perfis servem para as duas abas (select do usuário e lista de perfis)
  useEffect(() => {
    async function carregarPerfis() {
      try {
        const dados = await perfilService.listar({ size: 50, sort: 'descricao,asc' })
        setPerfis(dados.content)
      } catch (e) {
        setErro(e.message)
      }
    }
    carregarPerfis()
  }, [recarregar])

  useEffect(() => {
    if (aba !== 'usuarios') {
      setCarregando(false)
      return
    }
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        if (mostrar === 'ativos') {
          setLista(await usuarioService.listarAtivos())
          setPagina(null)
        } else {
          const dados = await usuarioService.listar({ page: numeroPagina, size: TAMANHO_PAGINA, sort: 'login,asc' })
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
  }, [aba, mostrar, numeroPagina, recarregar])

  function abrirForm(item) {
    setEditando(item)
    setFormAberto(true)
  }

  function handleSalvo(item) {
    setFormAberto(false)
    if (aba === 'usuarios') setSucesso(editando ? `Usuário ${item.login} atualizado.` : `Usuário ${item.login} cadastrado.`)
    else setSucesso(editando ? `Perfil ${item.descricao} atualizado.` : `Perfil ${item.descricao} cadastrado.`)
    setRecarregar(recarregar + 1)
  }

  async function confirmar() {
    setConfirmandoCarregando(true)
    try {
      if (aba === 'usuarios') {
        await usuarioService.desativar(confirmando.id)
        setSucesso(`Usuário ${confirmando.login} desativado.`)
      } else {
        await perfilService.excluir(confirmando.id)
        setSucesso(`Perfil ${confirmando.descricao} excluído.`)
      }
      setRecarregar(recarregar + 1)
    } catch (e) {
      setErro(e.message)
    } finally {
      setConfirmando(null)
      setConfirmandoCarregando(false)
    }
  }

  const colunasUsuario = [
    {
      titulo: 'Login',
      render: (u) => (
        <span>
          <strong>{u.login}</strong> {u.id === logado.id && <Etiqueta texto="Você" cor="azul" />}
        </span>
      ),
    },
    { titulo: 'Pessoa', campo: 'pessoaNome' },
    { titulo: 'Perfil', campo: 'perfilDescricao' },
    { titulo: 'Último acesso', render: (u) => formatarDataHora(u.ultimoAcesso) },
    { titulo: 'Situação', render: (u) => (u.ativo ? <Etiqueta texto="Ativo" cor="verde" /> : <Etiqueta texto="Inativo" cor="cinza" />) },
  ]

  function acoesUsuario(u) {
    const ehVoce = u.id === logado.id
    return (
      <>
        <BotaoIcone icone="editar" rotulo={`Editar ${u.login}`} onClick={() => abrirForm(u)} />
        <BotaoIcone
          icone="desativar"
          rotulo={ehVoce ? 'Você não pode desativar o seu próprio usuário' : `Desativar ${u.login}`}
          perigo
          disabled={ehVoce || !u.ativo}
          onClick={() => setConfirmando(u)}
        />
      </>
    )
  }

  const colunasPerfil = [
    {
      titulo: 'Perfil',
      render: (p) => (
        <span>
          <strong>{p.descricao}</strong> {p.id === logado.perfilId && <Etiqueta texto="Seu perfil" cor="azul" />}
        </span>
      ),
    },
    { titulo: 'Permissões', render: (p) => `${contarPermissoes(p.permissoes)} permissão(ões)` },
  ]

  function acoesPerfil(p) {
    const ehSeu = p.id === logado.perfilId
    return (
      <>
        <BotaoIcone icone="editar" rotulo={ehSeu ? 'Você não pode editar o seu próprio perfil' : `Editar ${p.descricao}`} disabled={ehSeu} onClick={() => abrirForm(p)} />
        <BotaoIcone icone="excluir" rotulo={ehSeu ? 'Você não pode excluir o seu próprio perfil' : `Excluir ${p.descricao}`} perigo disabled={ehSeu} onClick={() => setConfirmando(p)} />
      </>
    )
  }

  const emUsuarios = aba === 'usuarios'

  return (
    <div className="pagina">
      <Topo titulo="Usuários e perfis" subtitulo="Quem acessa o sistema e o que cada perfil pode fazer.">
        <Button icone="mais" onClick={() => abrirForm(null)}>
          {emUsuarios ? 'Novo usuário' : 'Novo perfil'}
        </Button>
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Abas
        abas={ABAS}
        ativa={aba}
        onTrocar={(valor) => {
          setAba(valor)
          setSucesso('')
        }}
      />

      {emUsuarios && (
        <Filtros>
          <Input
            label="Mostrar"
            name="mostrar"
            tipo="select"
            opcoes={MOSTRAR}
            textoVazio="Todos"
            value={mostrar}
            onChange={(e) => {
              setMostrar(e.target.value || 'todos')
              setNumeroPagina(0)
            }}
          />
        </Filtros>
      )}

      {carregando ? (
        <Carregando texto="Carregando..." />
      ) : emUsuarios ? (
        <Table colunas={colunasUsuario} dados={lista} acoes={acoesUsuario} mensagemVazia="Nenhum usuário encontrado." />
      ) : (
        <Table colunas={colunasPerfil} dados={perfis} acoes={acoesPerfil} mensagemVazia="Nenhum perfil cadastrado." />
      )}

      {!carregando && emUsuarios && pagina && <Pagination pagina={pagina} nome="usuários" onMudarPagina={setNumeroPagina} />}
      {!carregando && emUsuarios && !pagina && <p className="observacao">{lista.length} usuário(s) ativo(s).</p>}
      {!emUsuarios && (
        <p className="observacao">
          Você não pode editar nem excluir o seu próprio perfil, para não perder o acesso por engano.
        </p>
      )}

      <Modal
        aberto={formAberto}
        titulo={emUsuarios ? (editando ? 'Editar usuário' : 'Novo usuário') : editando ? 'Editar perfil' : 'Novo perfil'}
        onFechar={() => setFormAberto(false)}
        largura={emUsuarios ? 'normal' : 'grande'}
      >
        {emUsuarios ? (
          <FormularioUsuario usuario={editando} perfis={perfis} ehVoce={editando?.id === logado.id} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
        ) : (
          <FormularioPerfil perfil={editando} onSalvo={handleSalvo} onCancelar={() => setFormAberto(false)} />
        )}
      </Modal>

      <Confirmacao
        aberto={confirmando !== null}
        titulo={emUsuarios ? 'Desativar usuário' : 'Excluir perfil'}
        mensagem={
          emUsuarios
            ? `Desativar ${confirmando?.login}? Ele não vai mais conseguir entrar no sistema.`
            : `Excluir o perfil ${confirmando?.descricao}? Se algum usuário estiver usando este perfil, o sistema não deixa excluir.`
        }
        textoConfirmar={emUsuarios ? 'Desativar' : 'Excluir'}
        carregando={confirmandoCarregando}
        onConfirmar={confirmar}
        onCancelar={() => setConfirmando(null)}
      />
    </div>
  )
}

export default Usuarios
