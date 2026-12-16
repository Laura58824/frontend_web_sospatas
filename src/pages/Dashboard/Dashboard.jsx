import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import dashboardService from '../../services/dashboardService'
import CardEstatistica from '../../components/CardEstatistica/CardEstatistica'
import Carregando from '../../components/Carregando/Carregando'
import Icone from '../../components/Icone/Icone'
import Mensagem from '../../components/Mensagem/Mensagem'
import Topo from '../../components/Topo/Topo'
import { formatarDinheiro } from '../../utils/formatacao'
import './Dashboard.css'

// Indicadores que podem aparecer. O backend manda null nos que o perfil não pode ver,
// então cada usuário vê só os cartões do que ele tem acesso.
const INDICADORES = [
  { campo: 'totalAnimais', titulo: 'Animais cadastrados', icone: 'animais', cor: 'verde' },
  { campo: 'animaisDisponiveis', titulo: 'Disponíveis para adoção', icone: 'adocoes', cor: 'verde' },
  { campo: 'animaisAdotados', titulo: 'Animais adotados', icone: 'inicio', cor: 'azul' },
  { campo: 'adocoesPendentes', titulo: 'Adoções pendentes', icone: 'adocoes', cor: 'amarelo' },
  { campo: 'totalDoacoes', titulo: 'Doações recebidas', icone: 'doacoes', cor: 'laranja' },
  { campo: 'doacoesAguardando', titulo: 'Doações aguardando confirmação', icone: 'doacoes', cor: 'amarelo' },
  { campo: 'ocorrenciasAbertas', titulo: 'Ocorrências em aberto', icone: 'ocorrencias', cor: 'vermelho' },
  { campo: 'solicitacoesPendentes', titulo: 'Voluntários aguardando aprovação', icone: 'voluntariado', cor: 'amarelo' },
]

// Atalhos: abrem a página já com o formulário de cadastro aberto
const ATALHOS = [
  { texto: 'Cadastrar animal', caminho: '/animais', icone: 'animais', permissao: 'CADASTRAR_ANIMAL' },
  { texto: 'Registrar ocorrência', caminho: '/ocorrencias', icone: 'ocorrencias', permissao: 'CADASTRAR_OCORRENCIA' },
  { texto: 'Abrir adoção', caminho: '/adocoes', icone: 'adocoes', permissao: 'CADASTRAR_ADOCAO' },
  { texto: 'Registrar doação', caminho: '/doacoes', icone: 'doacoes', permissao: 'GERENCIAR_DOACAO' },
  // pessoa comum
  { texto: 'Conhecer os animais', caminho: '/adotar', icone: 'animais', permissao: 'VISUALIZAR_ANIMAL_DISPONIVEL' },
  { texto: 'Minhas adoções', caminho: '/minhas-adocoes', icone: 'adocoes', permissao: 'SOLICITAR_ADOCAO' },
  { texto: 'Como doar', caminho: '/como-doar', icone: 'doacoes', permissao: 'VISUALIZAR_NECESSIDADE' },
  { texto: 'Registrar ocorrência', caminho: '/registrar-ocorrencia', icone: 'ocorrencias', permissao: 'REGISTRAR_PROPRIA_OCORRENCIA' },
  { texto: 'Quero ser voluntário', caminho: '/voluntariado', icone: 'voluntariado', permissao: 'SOLICITAR_VOLUNTARIADO' },
]

function Dashboard() {
  const { usuario, temPermissao } = useAuth()
  const navigate = useNavigate()
  const [resumo, setResumo] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // Busca os números uma vez, quando a página abre
  useEffect(() => {
    async function carregar() {
      try {
        const dados = await dashboardService.buscarResumo()
        setResumo(dados)
      } catch (e) {
        setErro(e.message)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [])

  // Texto extra embaixo de alguns cartões
  function descricao(campo) {
    if (campo === 'totalDoacoes') {
      return formatarDinheiro(resumo.valorDoacoesFinanceiras) + ' em dinheiro'
    }
    return null
  }

  const indicadoresVisiveis = resumo
    ? INDICADORES.filter((indicador) => resumo[indicador.campo] !== null && resumo[indicador.campo] !== undefined)
    : []
  const atalhosVisiveis = ATALHOS.filter((atalho) => temPermissao(atalho.permissao))
  const primeiroNome = (usuario.pessoaNome || usuario.login).split(' ')[0]

  return (
    <div className="pagina">
      <Topo
        titulo={`Olá, ${primeiroNome}!`}
        subtitulo={
          temPermissao('VISUALIZAR_ANIMAL')
            ? 'Acompanhe os números da organização.'
            : 'Que bom ter você aqui. Veja como você pode ajudar os animais.'
        }
      />

      {carregando && <Carregando texto="Carregando indicadores..." />}
      <Mensagem tipo="erro" texto={erro} />

      {resumo && (
        <div className="dashboard-grade">
          {indicadoresVisiveis.map((indicador) => (
            <CardEstatistica
              key={indicador.campo}
              titulo={indicador.titulo}
              valor={resumo[indicador.campo]}
              icone={indicador.icone}
              cor={indicador.cor}
              descricao={descricao(indicador.campo)}
            />
          ))}
        </div>
      )}

      {atalhosVisiveis.length > 0 && (
        <section className="dashboard-atalhos">
          <h2>Atalhos</h2>
          <div className="dashboard-atalhos-grade">
            {atalhosVisiveis.map((atalho) => (
              <button
                key={atalho.texto}
                type="button"
                className="dashboard-atalho"
                // state.novo avisa a página para abrir o formulário de cadastro
                onClick={() => navigate(atalho.caminho, { state: { novo: true } })}
              >
                <Icone nome={atalho.icone} />
                {atalho.texto}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default Dashboard
