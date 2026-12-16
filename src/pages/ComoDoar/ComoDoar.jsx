import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import doacaoService from '../../services/doacaoService'
import necessidadeService from '../../services/necessidadeService'
import orientacaoService from '../../services/orientacaoService'
import Button from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import StatusBadge, { Etiqueta } from '../../components/StatusBadge/StatusBadge'
import Table from '../../components/Table/Table'
import Topo from '../../components/Topo/Topo'
import { opcoes } from '../../utils/rotulos'
import { formatarData, formatarDinheiro, vazioParaNull } from '../../utils/formatacao'
import './ComoDoar.css'

// "R$ 50,00" para dinheiro, "5 kg" para o resto
function valorOuQuantidade(d) {
  if (d.tipo === 'FINANCEIRA') return formatarDinheiro(d.valor)
  if (d.quantidade === null || d.quantidade === undefined) return '-'
  return `${d.quantidade.toLocaleString('pt-BR')} ${d.unidade || ''}`.trim()
}

// "Quero doar": a pessoa avisa o que vai doar. A equipe confirma quando receber.
// necessidade = a necessidade escolhida (ou null para uma doação geral)
function FormularioMinhaDoacao({ necessidade, onSalvo, onCancelar }) {
  const [form, setForm] = useState({
    tipo: necessidade?.tipo ?? '',
    valor: '',
    quantidade: '',
    unidade: '',
    descricao: necessidade?.titulo ?? '',
  })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const financeira = form.tipo === 'FINANCEIRA'

  function handleChange(evento) {
    const { name, value } = evento.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = vazioParaNull(form)
      // manda só os campos do tipo escolhido
      if (financeira) {
        dados.quantidade = null
        dados.unidade = null
        dados.valor = dados.valor === null ? null : Number(dados.valor)
      } else {
        dados.valor = null
        dados.quantidade = dados.quantidade === null ? null : Number(dados.quantidade)
      }
      dados.necessidadeId = necessidade ? necessidade.id : null
      onSalvo(await doacaoService.doar(dados))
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
      {necessidade && (
        <p className="doar-para">
          Doação para: <strong>{necessidade.titulo}</strong>
        </p>
      )}
      <div className="form-grade">
        <Input label="O que você vai doar?" name="tipo" tipo="select" opcoes={opcoes('tipoDoacao')} value={form.tipo} onChange={handleChange} erro={erros.tipo} obrigatorio className="inteiro" />
        {form.tipo &&
          (financeira ? (
            <Input label="Valor (R$)" name="valor" tipo="number" min="0.01" step="0.01" value={form.valor} onChange={handleChange} erro={erros.valor} obrigatorio />
          ) : (
            <>
              <Input label="Quantidade" name="quantidade" tipo="number" min="0.01" step="0.01" value={form.quantidade} onChange={handleChange} erro={erros.quantidade} obrigatorio />
              <Input label="Unidade" name="unidade" value={form.unidade} onChange={handleChange} erro={erros.unidade} obrigatorio placeholder="kg, unidades, pacotes..." maxLength={20} />
            </>
          ))}
        <Input label="Detalhes" name="descricao" value={form.descricao} onChange={handleChange} erro={erros.descricao} className="inteiro" placeholder="Ex.: Ração seca para filhotes" maxLength={255} />
      </div>
      <p className="doar-aviso">
        O sistema não recebe pagamentos: veja em <strong>Como fazer a doação</strong> como entregar ou transferir. Quando a equipe receber, a sua doação
        aparece como <strong>Recebida</strong>.
      </p>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          Avisar doação
        </Button>
      </div>
    </form>
  )
}

// Página da pessoa comum: o que a organização está precisando, como doar e as doações dela.
// As necessidades e orientações são cadastradas pelo administrador na tela "Necessidades".
function ComoDoar() {
  const { temPermissao } = useAuth()
  const podeDoar = temPermissao('REALIZAR_DOACAO')

  const [necessidades, setNecessidades] = useState([])
  const [orientacoes, setOrientacoes] = useState([])
  const [minhas, setMinhas] = useState([])
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [escolhida, setEscolhida] = useState(null) // necessidade do "Quero doar" (null = doação geral)

  useEffect(() => {
    async function carregar() {
      try {
        // as listas são pequenas: busca até 50 de cada (o backend já manda as urgentes primeiro)
        const [n, o] = await Promise.all([necessidadeService.listar({ size: 50 }), orientacaoService.listar({ size: 50 })])
        setNecessidades(n.content)
        setOrientacoes(o.content)
        if (podeDoar) setMinhas(await doacaoService.minhas())
      } catch (e) {
        setErro(e.message)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [podeDoar, recarregar])

  function abrirDoacao(necessidade) {
    setEscolhida(necessidade)
    setFormAberto(true)
  }

  const colunasMinhas = [
    { titulo: 'Data', render: (d) => formatarData(d.data) },
    { titulo: 'Tipo', render: (d) => <StatusBadge grupo="tipoDoacao" valor={d.tipo} /> },
    {
      titulo: 'Doação',
      render: (d) => (
        <div className="celula-dupla">
          <strong>{valorOuQuantidade(d)}</strong>
          <span>{d.necessidadeTitulo ? `Para: ${d.necessidadeTitulo}` : d.descricao || 'Doação geral'}</span>
        </div>
      ),
    },
    { titulo: 'Situação', render: (d) => <StatusBadge grupo="statusDoacao" valor={d.status} /> },
  ]

  return (
    <div className="pagina">
      <Topo titulo="Como doar" subtitulo="Veja do que os animais estão precisando e como fazer a sua doação.">
        {podeDoar && (
          <Button icone="doacoes" onClick={() => abrirDoacao(null)}>
            Quero doar
          </Button>
        )}
      </Topo>

      <Mensagem tipo="sucesso" texto={sucesso} onFechar={() => setSucesso('')} />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />
      {carregando && <Carregando texto="Carregando..." />}

      {!carregando && (
        <div className="doar-grade">
          <section className="caixa">
            <h2 className="doar-titulo">Do que estamos precisando</h2>
            {necessidades.length === 0 && <p className="doar-vazio">Nenhuma necessidade cadastrada no momento.</p>}
            <ul className="doar-lista">
              {necessidades.map((n) => (
                <li key={n.id} className={n.urgente ? 'doar-item doar-urgente' : 'doar-item'}>
                  <div className="doar-item-topo">
                    <strong>{n.titulo}</strong>
                    <div className="doar-etiquetas">
                      {n.urgente && <Etiqueta texto="Urgente" cor="vermelho" />}
                      <StatusBadge grupo="tipoDoacao" valor={n.tipo} />
                    </div>
                  </div>
                  {n.descricao && <p>{n.descricao}</p>}
                  {podeDoar && (
                    <div className="doar-item-acao">
                      <Button pequeno variante="secundario" onClick={() => abrirDoacao(n)}>
                        Quero doar
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="caixa">
            <h2 className="doar-titulo">Como fazer a doação</h2>
            {orientacoes.length === 0 && <p className="doar-vazio">Em breve a organização vai publicar as orientações.</p>}
            {orientacoes.map((o) => (
              <div key={o.id} className="doar-orientacao">
                <h3>{o.titulo}</h3>
                <p>{o.texto}</p>
              </div>
            ))}
          </section>
        </div>
      )}

      {!carregando && podeDoar && (
        <section className="doar-minhas">
          <h2 className="doar-titulo">Suas doações</h2>
          <Table colunas={colunasMinhas} dados={minhas} mensagemVazia="Você ainda não avisou nenhuma doação." />
        </section>
      )}

      <Modal aberto={formAberto} titulo="Quero doar" onFechar={() => setFormAberto(false)}>
        {formAberto && (
          <FormularioMinhaDoacao
            necessidade={escolhida}
            onSalvo={() => {
              setFormAberto(false)
              setSucesso('Obrigado! Sua doação foi avisada. Quando a equipe receber, ela aparece como Recebida.')
              setRecarregar(recarregar + 1)
              window.scrollTo(0, 0)
            }}
            onCancelar={() => setFormAberto(false)}
          />
        )}
      </Modal>
    </div>
  )
}

export default ComoDoar
