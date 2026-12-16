import api, { montarQuery } from './api'

// Perfis de acesso (permissões separadas por vírgula)
const perfilService = {
  listar: (paginacao) => api.get('/api/perfis' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/perfis/${id}`),
  cadastrar: (perfil) => api.post('/api/perfis', perfil),
  atualizar: (id, perfil) => api.put(`/api/perfis/${id}`, perfil),
  excluir: (id) => api.delete(`/api/perfis/${id}`),
}

export default perfilService
