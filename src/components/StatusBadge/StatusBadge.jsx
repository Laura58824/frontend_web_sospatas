import { rotulo } from '../../utils/rotulos'
import './StatusBadge.css'

// Cor de cada valor, separada por grupo (o mesmo valor pode ter cor diferente em outro grupo)
const CORES = {
  statusAnimal: { DISPONIVEL: 'verde', ADOTADO: 'azul', EM_TRATAMENTO: 'amarelo', APADRINHADO: 'roxo', OBITO: 'cinza' },
  statusAdocao: {
    PENDENTE: 'amarelo',
    ABERTA: 'amarelo',
    EM_ANALISE: 'azul',
    APROVADA: 'verde',
    CONCLUIDA: 'verde',
    RECUSADA: 'vermelho',
    CANCELADA: 'cinza',
  },
  statusOcorrencia: { ABERTA: 'amarelo', EM_ATENDIMENTO: 'azul', CONCLUIDA: 'verde', CANCELADA: 'cinza' },
  urgencia: { BAIXA: 'cinza', MEDIA: 'amarelo', ALTA: 'laranja', CRITICA: 'vermelho' },
  tipoDoacao: { FINANCEIRA: 'verde', ALIMENTO: 'laranja', MEDICAMENTO: 'roxo', MATERIAL: 'azul' },
  statusDoacao: { AGUARDANDO: 'amarelo', RECEBIDA: 'verde', CANCELADA: 'cinza' },
  tipoProcedimento: {
    VACINA: 'verde',
    CASTRACAO: 'roxo',
    CONSULTA: 'azul',
    EXAME: 'cinza',
    VERMIFUGACAO: 'laranja',
    CIRURGIA: 'vermelho',
  },
  statusSolicitacao: { PENDENTE: 'amarelo', APROVADA: 'verde', RECUSADA: 'vermelho' },
  statusVoluntario: { ATIVO: 'verde', INATIVO: 'cinza', SUSPENSO: 'vermelho' },
}

// Etiqueta colorida de um enum. grupo = nome do grupo em utils/rotulos.js (ex: "statusAnimal")
function StatusBadge({ grupo, valor }) {
  if (!valor) return <span>—</span>
  const cor = (CORES[grupo] && CORES[grupo][valor]) || 'cinza'
  return <span className={`status status-${cor}`}>{rotulo(grupo, valor)}</span>
}

// Etiqueta com texto livre (ex: nome do perfil, "Ativo"/"Inativo")
export function Etiqueta({ texto, cor = 'cinza' }) {
  return <span className={`status status-${cor}`}>{texto}</span>
}

export default StatusBadge
