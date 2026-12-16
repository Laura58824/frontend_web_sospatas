import api, { montarQuery } from './api'

// Orientações de como doar (Pix, onde entregar, horários...)
const orientacaoService = {
  listar: (paginacao) => api.get('/api/orientacoes-doacao' + montarQuery(paginacao)),
  cadastrar: (orientacao) => api.post('/api/orientacoes-doacao', orientacao),
  atualizar: (id, orientacao) => api.put(`/api/orientacoes-doacao/${id}`, orientacao),
  excluir: (id) => api.delete(`/api/orientacoes-doacao/${id}`),
}

export default orientacaoService
