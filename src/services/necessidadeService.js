import api, { montarQuery } from './api'

// Necessidades da organização (o que está faltando receber)
const necessidadeService = {
  listar: (paginacao) => api.get('/api/necessidades' + montarQuery(paginacao)),
  cadastrar: (necessidade) => api.post('/api/necessidades', necessidade),
  atualizar: (id, necessidade) => api.put(`/api/necessidades/${id}`, necessidade),
  excluir: (id) => api.delete(`/api/necessidades/${id}`),
}

export default necessidadeService
