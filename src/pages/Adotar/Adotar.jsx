import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import adocaoService from '../../services/adocaoService'
import animalService from '../../services/animalService'
import Button from '../../components/Button/Button'
import Carregando from '../../components/Carregando/Carregando'
import Filtros from '../../components/Filtros/Filtros'
import FotoAnimal from '../../components/FotoAnimal/FotoAnimal'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import Modal from '../../components/Modal/Modal'
import Pagination from '../../components/Pagination/Pagination'
import { Etiqueta } from '../../components/StatusBadge/StatusBadge'
import Topo from '../../components/Topo/Topo'
import { opcoes, rotulo } from '../../utils/rotulos'
import { formatarIdade } from '../../utils/formatacao'
import './Adotar.css'

const TAMANHO_PAGINA = 8 // cartões: 8 por página (4 por linha)

// Pedido ainda em andamento (não deixa pedir o mesmo animal de novo)
const EM_ANDAMENTO = ['PENDENTE', 'ABERTA', 'EM_ANALISE', 'APROVADA']

// Página da pessoa comum: conhecer os animais disponíveis e demonstrar interesse em adotar
function Adotar() {
  const { temPermissao } = useAuth()
  const podePedir = temPermissao('SOLICITAR_ADOCAO')

  const [pagina, setPagina] = useState(null)
  const [numeroPagina, setNumeroPagina] = useState(0)
  const [especie, setEspecie] = useState('')
  const [porte, setPorte] = useState('')
  const [sexo, setSexo] = useState('')
  const [pedidos, setPedidos] = useState([]) // ids dos animais que a pessoa já pediu
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState(false)

  const [escolhido, setEscolhido] = useState(null) // animal do "Quero adotar"
  const [mensagem, setMensagem] = useState('')
  const [erroPedido, setErroPedido] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        const dados = await animalService.disponiveis({
          especie: especie || undefined,
          porte: porte || undefined,
          sexo: sexo || undefined,
          page: numeroPagina,
          size: TAMANHO_PAGINA,
          sort: 'nome,asc',
        })
        setPagina(dados)
      } catch (e) {
        setErro(e.message)
        setPagina(null)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [especie, porte, sexo, numeroPagina, recarregar])

  // Pedidos que a pessoa já fez, para marcar "Pedido enviado" no cartão
  useEffect(() => {
    if (!podePedir) return
    adocaoService
      .minhas()
      .then((lista) => setPedidos(lista.filter((a) => EM_ANDAMENTO.includes(a.status)).map((a) => a.animalId)))
      .catch(() => setPedidos([]))
  }, [podePedir, recarregar])

  function abrirPedido(animal) {
    setEscolhido(animal)
    setMensagem('')
    setErroPedido('')
  }

  async function enviarPedido(evento) {
    evento.preventDefault()
    setErroPedido('')
    setEnviando(true)
    try {
      await adocaoService.demonstrarInteresse({ animalId: escolhido.id, mensagem: mensagem.trim() })
      setSucesso(true)
      setEscolhido(null)
      setRecarregar(recarregar + 1)
      window.scrollTo(0, 0)
    } catch (e) {
      // erro de campo (mensagem vazia) ou regra do backend (ex.: já pediu esse animal)
      setErroPedido(e.campos?.mensagem || e.message)
    } finally {
      setEnviando(false)
    }
  }

  const animais = pagina ? pagina.content : []

  return (
    <div className="pagina">
      <Topo titulo="Animais para adoção" subtitulo="Conheça quem está esperando por um lar." />

      <Mensagem
        tipo="sucesso"
        texto={
          sucesso && (
            <span className="adotar-sucesso">
              Pedido enviado! A equipe vai analisar e você acompanha em <Link to="/minhas-adocoes">Minhas adoções</Link>.
            </span>
          )
        }
        onFechar={() => setSucesso(false)}
      />
      <Mensagem tipo="erro" texto={erro} onFechar={() => setErro('')} />

      <Filtros>
        <Input
          label="Espécie"
          name="filtroEspecie"
          tipo="select"
          opcoes={opcoes('especie')}
          textoVazio="Todas"
          value={especie}
          onChange={(e) => {
            setEspecie(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Input
          label="Porte"
          name="filtroPorte"
          tipo="select"
          opcoes={opcoes('porte')}
          textoVazio="Todos"
          value={porte}
          onChange={(e) => {
            setPorte(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Input
          label="Sexo"
          name="filtroSexo"
          tipo="select"
          opcoes={opcoes('sexo')}
          textoVazio="Todos"
          value={sexo}
          onChange={(e) => {
            setSexo(e.target.value)
            setNumeroPagina(0)
          }}
        />
        <Button
          variante="secundario"
          onClick={() => {
            setEspecie('')
            setPorte('')
            setSexo('')
            setNumeroPagina(0)
          }}
        >
          Limpar filtros
        </Button>
      </Filtros>

      {carregando && <Carregando texto="Carregando animais..." />}

      {!carregando && animais.length === 0 && (
        <div className="caixa adotar-vazio">Nenhum animal disponível com esses filtros no momento.</div>
      )}

      {!carregando && animais.length > 0 && (
        <div className="adotar-grade">
          {animais.map((animal) => {
            const jaPediu = pedidos.includes(animal.id)
            return (
              <article key={animal.id} className="adotar-cartao">
                <FotoAnimal animalId={animal.id} temFoto={animal.temFoto} nome={animal.nome} tamanho="cartao" />
                <div className="adotar-corpo">
                  <h2>{animal.nome || 'Sem nome'}</h2>
                  <div className="adotar-etiquetas">
                    <Etiqueta texto={rotulo('especie', animal.especie)} cor="azul" />
                    <Etiqueta texto={rotulo('sexo', animal.sexo)} cor="cinza" />
                    {animal.porte && <Etiqueta texto={`Porte ${rotulo('porte', animal.porte).toLowerCase()}`} cor="verde" />}
                  </div>
                  <dl className="adotar-dados">
                    <dt>Idade</dt>
                    <dd>{formatarIdade(animal.idadeEstimada)}</dd>
                    <dt>Raça</dt>
                    <dd>{animal.raca || 'Desconhecida'}</dd>
                    {animal.temperamento && (
                      <>
                        <dt>Jeito</dt>
                        <dd>{animal.temperamento}</dd>
                      </>
                    )}
                    {animal.necessidadesEspeciais && (
                      <>
                        <dt>Cuidados</dt>
                        <dd>{animal.necessidadesEspeciais}</dd>
                      </>
                    )}
                  </dl>
                  {podePedir && (
                    <Button disabled={jaPediu} variante={jaPediu ? 'secundario' : 'primario'} onClick={() => abrirPedido(animal)}>
                      {jaPediu ? 'Pedido enviado' : 'Quero adotar'}
                    </Button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {!carregando && pagina && pagina.totalElements > 0 && (
        <Pagination pagina={pagina} nome="animais" onMudarPagina={setNumeroPagina} />
      )}

      <Modal aberto={escolhido !== null} titulo={`Quero adotar ${escolhido?.nome || ''}`} onFechar={() => setEscolhido(null)}>
        {escolhido && (
          <form onSubmit={enviarPedido} noValidate>
            <p className="adotar-explicacao">
              Conte um pouco sobre você e onde {escolhido.nome || 'o animal'} vai morar. A equipe vai analisar o pedido e
              entrar em contato pelo seu telefone ou e-mail.
            </p>
            <Input
              label="Por que você quer adotar?"
              name="mensagem"
              tipo="textarea"
              rows={4}
              maxLength={500}
              value={mensagem}
              onChange={(e) => {
                setMensagem(e.target.value)
                setErroPedido('')
              }}
              erro={erroPedido}
              obrigatorio
              placeholder="Ex.: Moro em casa com quintal e já tive cachorro..."
              ajuda={`${mensagem.length}/500`}
            />
            <div className="form-botoes">
              <Button variante="secundario" onClick={() => setEscolhido(null)}>
                Cancelar
              </Button>
              <Button type="submit" carregando={enviando}>
                Enviar pedido
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}

export default Adotar
