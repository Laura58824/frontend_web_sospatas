import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import adocaoService from '../../services/adocaoService'
import Button, { BotaoIcone } from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import FotoAnimal from '../../components/FotoAnimal/FotoAnimal'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import StatusBadge from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { formatarData } from '../../utils/formatacao'

// Explica para a pessoa o que cada status quer dizer
function andamento(adocao) {
  switch (adocao.status) {
    case 'PENDENTE':
    case 'ABERTA':
      return 'Aguardando a equipe analisar.'
    case 'EM_ANALISE':
      return 'A equipe está analisando o seu pedido.'
    case 'APROVADA':
      return 'Pedido aprovado! A equipe vai combinar com você a entrega.'
    case 'CONCLUIDA':
      return `Adoção concluída${adocao.dataConclusao ? ' em ' + formatarData(adocao.dataConclusao) : ''}.`
    case 'RECUSADA':
      return adocao.motivoRecusa ? `Não aprovado: ${adocao.motivoRecusa}` : 'Pedido não aprovado.'
    case 'CANCELADA':
      return 'Pedido cancelado.'
    default:
      return '-'
  }
}

// Pedidos de adoção feitos pela pessoa logada (perfil Pessoa comum)
function MinhasAdocoes() {
  const navigate = useNavigate()
  const [lista, setLista] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [detalhe, setDetalhe] = useState(null)

  useEffect(() => {
    async function carregar() {
      try {
        setLista(await adocaoService.minhas())
      } catch (e) {
        setErro(e.message)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [])

  const colunas = [
    {
      titulo: 'Animal',
      render: (a) => (
        <div className="celula-com-foto">
          <FotoAnimal animalId={a.animalId} nome={a.animalNome} tamanho="mini" />
          <strong>{a.animalNome || 'Sem nome'}</strong>
        </div>
      ),
    },
    { titulo: 'Pedido em', render: (a) => formatarData(a.dataAbertura) },
    { titulo: 'Status', render: (a) => <StatusBadge grupo="statusAdocao" valor={a.status} /> },
    { titulo: 'Andamento', render: (a) => andamento(a) },
  ]

  return (
    <div className="pagina">
      <Topo titulo="Minhas adoções" subtitulo="Acompanhe os pedidos de adoção que você fez.">
        <Button icone="animais" onClick={() => navigate('/adotar')}>
          Ver animais para adoção
        </Button>
      </Topo>

      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      {carregando ? (
        <Carregando texto="Carregando seus pedidos..." />
      ) : (
        <Table
          colunas={colunas}
          dados={lista}
          acoes={(a) => <BotaoIcone icone="ver" rotulo={`Ver o pedido de ${a.animalNome}`} onClick={() => setDetalhe(a)} />}
          mensagemVazia="Você ainda não pediu nenhuma adoção. Que tal conhecer os animais disponíveis?"
        />
      )}
      {!carregando && <p className="observacao">{lista.length} pedido(s).</p>}

      <Modal aberto={detalhe !== null} titulo={`Pedido de adoção: ${detalhe?.animalNome || ''}`} onFechar={() => setDetalhe(null)}>
        {detalhe && (
          <dl className="detalhes">
            <dt>Status</dt>
            <dd><StatusBadge grupo="statusAdocao" valor={detalhe.status} /></dd>
            <dt>Andamento</dt>
            <dd>{andamento(detalhe)}</dd>
            <dt>Pedido em</dt>
            <dd>{formatarData(detalhe.dataAbertura)}</dd>
            <dt>Sua mensagem</dt>
            <dd>{detalhe.mensagemInteresse || '-'}</dd>
            <dt>Responsável</dt>
            <dd>{detalhe.responsavelNome || 'Ainda não analisado'}</dd>
          </dl>
        )}
      </Modal>
    </div>
  )
}

export default MinhasAdocoes
