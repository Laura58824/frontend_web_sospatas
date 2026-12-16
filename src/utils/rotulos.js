// A API devolve os enums pelo nome (ex: "CACHORRO", "EM_ATENDIMENTO").
// Aqui ficam os textos para mostrar na tela — os mesmos do toString() dos enums do backend.

export const rotulos = {
  especie: { CACHORRO: 'Cachorro', GATO: 'Gato', CAVALO: 'Cavalo', REPTIL: 'Réptil', OUTRO: 'Outro' },
  sexo: { MACHO: 'Macho', FEMEA: 'Fêmea' },
  porte: { PEQUENO: 'Pequeno', MEDIO: 'Médio', GRANDE: 'Grande' },
  statusAnimal: {
    DISPONIVEL: 'Disponível',
    ADOTADO: 'Adotado',
    EM_TRATAMENTO: 'Em tratamento',
    OBITO: 'Óbito',
    APADRINHADO: 'Apadrinhado',
  },
  statusAdocao: {
    PENDENTE: 'Pendente',
    ABERTA: 'Aberta',
    EM_ANALISE: 'Em análise',
    APROVADA: 'Aprovada',
    CONCLUIDA: 'Concluída',
    RECUSADA: 'Recusada',
    CANCELADA: 'Cancelada',
  },
  tipoDoacao: { FINANCEIRA: 'Financeira', MATERIAL: 'Material', ALIMENTO: 'Alimento', MEDICAMENTO: 'Medicamento' },
  statusDoacao: { AGUARDANDO: 'Aguardando', RECEBIDA: 'Recebida', CANCELADA: 'Cancelada' },
  tipoOcorrencia: {
    MAUS_TRATOS: 'Maus tratos',
    ABANDONO: 'Abandono',
    ACIDENTE: 'Acidente',
    RESGATE: 'Resgate',
    OUTRO: 'Outro',
  },
  urgencia: { BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta', CRITICA: 'Crítica' },
  statusOcorrencia: {
    ABERTA: 'Aberta',
    EM_ATENDIMENTO: 'Em atendimento',
    CONCLUIDA: 'Concluída',
    CANCELADA: 'Cancelada',
  },
  tipoProcedimento: {
    VACINA: 'Vacina',
    CASTRACAO: 'Castração',
    CONSULTA: 'Consulta',
    CIRURGIA: 'Cirurgia',
    EXAME: 'Exame',
    VERMIFUGACAO: 'Vermifugação',
  },
  statusSolicitacao: { PENDENTE: 'Pendente', APROVADA: 'Aprovada', RECUSADA: 'Recusada' },
  statusVoluntario: { ATIVO: 'Ativo', INATIVO: 'Inativo', SUSPENSO: 'Suspenso' },
}

// rotulo('especie', 'GATO') -> "Gato"
export function rotulo(grupo, valor) {
  if (!valor) return '-'
  return (rotulos[grupo] && rotulos[grupo][valor]) || valor
}

// Opções para um <select>: [{ valor: 'GATO', texto: 'Gato' }, ...]
export function opcoes(grupo) {
  return Object.entries(rotulos[grupo]).map(([valor, texto]) => ({ valor, texto }))
}
