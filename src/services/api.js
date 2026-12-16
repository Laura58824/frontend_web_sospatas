// Comunicação com o backend Spring Boot.
// Todas as requisições passam por aqui: monta a URL, envia o login (HTTP Basic) e trata os erros.

const API_URL = import.meta.env.VITE_API_URL

// Função chamada quando o backend responde 401 para um usuário que estava logado
// (senha trocada ou usuário desativado). O AuthContext registra o logout aqui.
let aoSessaoExpirar = null

export function definirAoSessaoExpirar(funcao) {
  aoSessaoExpirar = funcao
}

// Onde o login fica guardado:
// - sessionStorage: apagado quando a aba fecha (padrão)
// - localStorage: continua salvo ("Lembrar meu acesso" marcado)
function armazenamento(lembrar) {
  return lembrar ? localStorage : sessionStorage
}

// Lê um valor guardado em qualquer um dos dois
export function lerGuardado(chave) {
  return sessionStorage.getItem(chave) || localStorage.getItem(chave)
}

// O backend usa HTTP Basic: "Basic " + base64("login:senha").
// O TextEncoder garante que acentos na senha sejam enviados em UTF-8.
export function salvarCredenciais(login, senha, usuario, lembrar) {
  const bytes = new TextEncoder().encode(login + ':' + senha)
  let texto = ''
  bytes.forEach((b) => (texto += String.fromCharCode(b)))
  const local = armazenamento(lembrar)
  local.setItem('auth', 'Basic ' + btoa(texto))
  local.setItem('usuario', JSON.stringify(usuario))
}

// Atualiza os dados do usuário guardados (ex: depois de editar "Meus dados")
export function atualizarUsuarioGuardado(usuario) {
  const local = localStorage.getItem('auth') ? localStorage : sessionStorage
  local.setItem('usuario', JSON.stringify(usuario))
}

export function limparCredenciais() {
  ;[sessionStorage, localStorage].forEach((local) => {
    local.removeItem('auth')
    local.removeItem('usuario')
  })
}

// Mensagens padrão quando o backend não mandar uma mensagem própria
const MENSAGENS_PADRAO = {
  0: 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.',
  400: 'Verifique os dados informados.',
  401: 'Login ou senha inválidos. Entre novamente.',
  403: 'Você não tem permissão para realizar esta operação.',
  404: 'Registro não encontrado.',
  409: 'A operação não pôde ser concluída por causa de uma regra do sistema.',
  500: 'Erro no servidor. Tente novamente mais tarde.',
  503: 'Serviço externo indisponível no momento. Tente novamente mais tarde.',
}

// Cria o erro que as telas recebem: status, mensagem amigável e erros de cada campo (validação)
function criarErro(status, mensagemBackend, camposBackend) {
  const erro = new Error()
  erro.status = status
  // No 500 nunca mostramos a mensagem do servidor (pode ter detalhe técnico)
  const podeUsarMensagemDoBackend = status !== 500 && mensagemBackend
  erro.message = podeUsarMensagemDoBackend
    ? mensagemBackend
    : MENSAGENS_PADRAO[status] || 'Ocorreu um erro inesperado.'
  erro.campos = camposBackend || {} // ex: { nome: "O nome é obrigatório" }
  return erro
}

// comoArquivo = true: devolve a resposta como Blob (usado para baixar a foto do animal)
async function requisicao(metodo, caminho, corpo, comoArquivo = false) {
  // ngrok-skip-browser-warning: o ngrok gratuito mostra uma página de aviso antes da API; esse cabeçalho pula o aviso
  const opcoes = { method: metodo, headers: { 'ngrok-skip-browser-warning': 'true' } }

  const auth = lerGuardado('auth')
  if (auth) {
    opcoes.headers.Authorization = auth
  }
  if (corpo instanceof FormData) {
    // upload de arquivo: o navegador monta o Content-Type (multipart) sozinho
    opcoes.body = corpo
  } else if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json'
    opcoes.body = JSON.stringify(corpo)
  }

  let resposta
  try {
    resposta = await fetch(API_URL + caminho, opcoes)
  } catch {
    // fetch só dá erro aqui quando não chega no servidor (backend desligado, sem rede, CORS)
    throw criarErro(0)
  }

  // 204 No Content (DELETE, troca de senha): não tem corpo
  if (resposta.status === 204) {
    return null
  }

  if (resposta.ok && comoArquivo) {
    return resposta.blob()
  }

  const texto = await resposta.text()
  let dados = null
  if (texto) {
    try {
      dados = JSON.parse(texto)
    } catch {
      dados = null
    }
  }

  if (resposta.ok) {
    return dados
  }

  // Estava logado e o backend recusou o login: encerra a sessão no frontend
  if (resposta.status === 401 && auth && aoSessaoExpirar) {
    aoSessaoExpirar()
  }

  // Formato de erro do backend: { status, erro, mensagem } ou { status, erro, mensagens: {...} }
  const mensagem = dados ? dados.mensagem : null
  const campos = dados ? dados.mensagens : null
  throw criarErro(resposta.status, mensagem || (campos ? 'Verifique os campos destacados.' : null), campos)
}

// Monta "?page=0&size=10&sort=nome,asc" ignorando valores vazios
export function montarQuery(parametros) {
  const busca = new URLSearchParams()
  Object.entries(parametros || {}).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') {
      busca.append(chave, valor)
    }
  })
  const query = busca.toString()
  return query ? '?' + query : ''
}

const api = {
  get: (caminho) => requisicao('GET', caminho),
  post: (caminho, corpo) => requisicao('POST', caminho, corpo),
  put: (caminho, corpo) => requisicao('PUT', caminho, corpo),
  delete: (caminho) => requisicao('DELETE', caminho),
  // envia um arquivo (FormData) com PUT
  enviarArquivo: (caminho, formData) => requisicao('PUT', caminho, formData),
  // baixa um arquivo (ex.: imagem) e devolve um Blob
  baixarArquivo: (caminho) => requisicao('GET', caminho, undefined, true),
}

export default api
