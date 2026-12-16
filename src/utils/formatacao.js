// Funções para mostrar datas e valores no padrão brasileiro

// "2026-12-15" -> "15/12/2026" (sem usar new Date, para não ter problema de fuso horário)
export function formatarData(data) {
  if (!data) return '-'
  const [ano, mes, dia] = data.substring(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

// "2026-12-15T10:20:30" -> "15/12/2026 10:20"
export function formatarDataHora(dataHora) {
  if (!dataHora) return '-'
  const hora = dataHora.substring(11, 16)
  return `${formatarData(dataHora)} ${hora}`
}

// 1500.5 -> "R$ 1.500,50"
export function formatarDinheiro(valor) {
  if (valor === null || valor === undefined) return '-'
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// CPF escondido na listagem: "52998224725" -> "•••.982.247-••" (não expõe o CPF inteiro)
export function cpfMascarado(cpf) {
  if (!cpf || cpf.length !== 11) return cpf || '-'
  return `•••.${cpf.substring(3, 6)}.${cpf.substring(6, 9)}-••`
}

// CPF completo formatado: "52998224725" -> "529.982.247-25"
export function formatarCpf(cpf) {
  if (!cpf || cpf.length !== 11) return cpf || '-'
  return `${cpf.substring(0, 3)}.${cpf.substring(3, 6)}.${cpf.substring(6, 9)}-${cpf.substring(9)}`
}

// Idade estimada (em anos) em texto
export function formatarIdade(anos) {
  if (anos === null || anos === undefined) return '-'
  if (anos === 0) return 'Menos de 1 ano'
  return anos === 1 ? '1 ano' : `${anos} anos`
}

// Hoje no formato aaaa-mm-dd (para campos de data)
export function hojeISO() {
  const hoje = new Date()
  const mes = String(hoje.getMonth() + 1).padStart(2, '0')
  const dia = String(hoje.getDate()).padStart(2, '0')
  return `${hoje.getFullYear()}-${mes}-${dia}`
}

// Quantos dias faltam até uma data aaaa-mm-dd (negativo = já passou)
export function diasAte(data) {
  if (!data) return null
  const [ano, mes, dia] = data.split('-').map(Number)
  const alvo = new Date(ano, mes - 1, dia)
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  return Math.round((alvo - hoje) / 86400000)
}

// Converte o que veio do formulário: texto vazio vira null (o backend espera null, não "")
export function vazioParaNull(objeto) {
  const resultado = {}
  Object.entries(objeto).forEach(([chave, valor]) => {
    resultado[chave] = valor === '' ? null : valor
  })
  return resultado
}

// ---------- Máscaras para usar enquanto a pessoa digita ----------
// Elas só arrumam o texto na tela; quem valida de verdade é o backend.

// 000.000.000-00
export function mascaraCpf(valor) {
  const n = (valor || '').replace(/\D/g, '').slice(0, 11)
  if (n.length <= 3) return n
  if (n.length <= 6) return `${n.slice(0, 3)}.${n.slice(3)}`
  if (n.length <= 9) return `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6)}`
  return `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6, 9)}-${n.slice(9)}`
}

// (74) 99999-0000 para celular (11 números) ou (74) 3641-0000 para fixo (10 números)
export function mascaraTelefone(valor) {
  const n = (valor || '').replace(/\D/g, '').slice(0, 11)
  if (n.length === 0) return ''
  if (n.length <= 2) return `(${n}`
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
}

// 00000-000
export function mascaraCep(valor) {
  const n = (valor || '').replace(/\D/g, '').slice(0, 8)
  return n.length <= 5 ? n : `${n.slice(0, 5)}-${n.slice(5)}`
}

// Siglas dos estados para o select de endereço
export const ESTADOS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'].map((uf) => ({ valor: uf, texto: uf }))

// Junta as partes do endereço em uma linha: "Rua A, 10 - Centro - Irecê/BA"
export function formatarEndereco(p) {
  if (!p) return '-'
  const ruaNumero = [p.rua, p.numero].filter(Boolean).join(', ')
  const cidadeUf = [p.cidade, p.estado].filter(Boolean).join('/')
  const texto = [ruaNumero, p.bairro, cidadeUf].filter(Boolean).join(' - ')
  return texto || '-'
}
