import api, { montarQuery } from './api'

const usuarioService = {
  listar: (paginacao) => api.get('/api/usuarios' + montarQuery(paginacao)),
  listarAtivos: () => api.get('/api/usuarios/ativos'),
  buscarPorId: (id) => api.get(`/api/usuarios/${id}`),
  cadastrar: (usuario) => api.post('/api/usuarios', usuario),
  // senha vazia = mantém a senha atual
  atualizar: (id, usuario) => api.put(`/api/usuarios/${id}`, usuario),
  desativar: (id) => api.delete(`/api/usuarios/${id}`), // exclusão lógica no backend
}

export default usuarioService
