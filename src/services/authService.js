import api from './api'

const authService = {
  // Confere login e senha e devolve o usuário com a lista de permissões
  login: (login, senha) => api.post('/api/auth/login', { login, senha }),
  // "Criar conta": { nome, cpf, email, telefone, senha } -> perfil Pessoa comum
  cadastrar: (dados) => api.post('/api/auth/cadastro', dados),
  meusDados: () => api.get('/api/usuarios/me'),
  alterarSenha: (senhaAtual, novaSenha) => api.put('/api/usuarios/me/senha', { senhaAtual, novaSenha }),
}

export default authService
