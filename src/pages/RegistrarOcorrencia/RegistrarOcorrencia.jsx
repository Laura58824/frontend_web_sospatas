import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ocorrenciaService from '../../services/ocorrenciaService'
import Button, { BotaoIcone } from '../../components/Button/Button'
import CamposEndereco, { juntarEndereco } from '../../components/CamposEndereco/CamposEndereco'
import Carregando from '../../components/Carregando/Carregando'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import StatusBadge from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { opcoes, rotulo } from '../../utils/rotulos'
import { formatarData, formatarDataHora, formatarEndereco, vazioParaNull } from '../../utils/formatacao'

// Formulário da pessoa comum: só o que aconteceu e onde.
// Status, voluntário e atendimento ficam com a equipe (o backend ignora esses campos aqui).
function FormularioDenuncia({ onSalvo, onCancelar }) {
  const [form, setForm] = useState({ tipo: '', especieAnimal: '', urgencia: '', descricao: '', rua: '', numero: '', bairro: '', cidade: '', estado: '' })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  function handleChange(evento) {
    const { name, value } = evento.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    // ajuda de tela; o backend também exige o animal
    if (!form.especieAnimal) {
      setErros({ especieAnimal: 'Informe qual é o animal' })
      return
    }
    setErros({})
    setSalvando(true)
    try {
      onSalvo(await ocorrenciaService.denunciar(vazioParaNull(form)))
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
        <Input label="O que aconteceu?" name="tipo" tipo="select" opcoes={opcoes('tipoOcorrencia')} value={form.tipo} onChange={handleChange} erro={erros.tipo} obrigatorio />
        <Input label="Qual animal?" name="especieAnimal" tipo="select" opcoes={opcoes('especie')} value={form.especieAnimal} onChange={handleChange} erro={erros.especieAnimal} obrigatorio />
        <Input label="Urgência" name="urgencia" tipo="select" opcoes={opcoes('urgencia')} value={form.urgencia} onChange={handleChange} erro={erros.urgencia} obrigatorio />
        <div />
        <Input label="Descrição" name="descricao" tipo="textarea" value={form.descricao} onChange={handleChange} erro={erros.descricao} className="inteiro" placeholder="Conte o que você viu: o animal, a situação, um ponto de referência..." />
        <CamposEndereco valores={form} erros={erros} onChange={handleChange} onPreencher={(end) => setForm((atual) => juntarEndereco(atual, end))} />
      </div>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          Enviar ocorrência
        </Button>
      </div>
    </form>
  )
}

// Página da pessoa comum: registrar ocorrência (maus-tratos, abandono...) e acompanhar as que registrou
function RegistrarOcorrencia() {
  const location = useLocation()
  const navigate = useNavigate()
  const [lista, setLista] = useState([])
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [formAberto, setFormAberto] = useState(false)
  const [detalhe, setDetalhe] = useState(null)

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      try {
        // as mais recentes primeiro
        const dados = await ocorrenciaService.registradasPorMim()
        setLista([...dados].sort((a, b) => (a.dataRegistro < b.dataRegistro ? 1 : -1)))
      } catch (e) {
        setErro(e.message)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [recarregar])

  // Veio pelo atalho "Registrar ocorrência" do início
  useEffect(() => {
    if (location.state?.novo) {
      setFormAberto(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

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
    { titulo: 'Situação', render: (o) => <StatusBadge grupo="statusOcorrencia" valor={o.status} /> },
    { titulo: 'Registrada em', render: (o) => formatarData(o.dataRegistro) },
  ]

  return (
    <div className="pagina">
      <Topo titulo="Registrar ocorrência" subtitulo="Viu um animal em perigo? Avise a equipe e acompanhe o atendimento aqui.">
        <Button icone="mais" onClick={() => setFormAberto(true)}>
          Registrar ocorrência
        </Button>
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      {carregando ? (
        <Carregando texto="Carregando suas ocorrências..." />
      ) : (
        <Table
          colunas={colunas}
          dados={lista}
          acoes={(o) => <BotaoIcone icone="ver" rotulo="Ver detalhes da ocorrência" onClick={() => setDetalhe(o)} />}
          mensagemVazia="Você ainda não registrou nenhuma ocorrência."
        />
      )}
      {!carregando && <p className="observacao">{lista.length} ocorrência(s) registrada(s) por você.</p>}

      <Modal aberto={formAberto} titulo="Registrar ocorrência" onFechar={() => setFormAberto(false)} largura="grande">
        <FormularioDenuncia
          onSalvo={() => {
            setFormAberto(false)
            setSucesso('Ocorrência enviada! A equipe vai analisar e a situação aparece aqui.')
            setRecarregar(recarregar + 1)
          }}
          onCancelar={() => setFormAberto(false)}
        />
      </Modal>

      <Modal aberto={detalhe !== null} titulo="Ocorrência" onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <dl className="detalhes">
            <dt>Tipo</dt>
            <dd>{rotulo('tipoOcorrencia', detalhe.tipo)}</dd>
            <dt>Animal</dt>
            <dd>{detalhe.especieAnimal ? rotulo('especie', detalhe.especieAnimal) : '-'}</dd>
            <dt>Situação</dt>
            <dd><StatusBadge grupo="statusOcorrencia" valor={detalhe.status} /></dd>
            <dt>Urgência</dt>
            <dd><StatusBadge grupo="urgencia" valor={detalhe.urgencia} /></dd>
            <dt>Descrição</dt>
            <dd>{detalhe.descricao || '-'}</dd>
            <dt>Endereço</dt>
            <dd>{formatarEndereco(detalhe)}</dd>
            <dt>Registrada em</dt>
            <dd>{formatarDataHora(detalhe.dataRegistro)}</dd>
            <dt>Atendimento</dt>
            <dd>{detalhe.voluntarioId ? 'Um voluntário está cuidando' : 'Aguardando um voluntário'}</dd>
          </dl>
        )}
      </Modal>
    </div>
  )
}

export default RegistrarOcorrencia
