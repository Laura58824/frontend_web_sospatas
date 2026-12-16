import api, { montarQuery } from './api'

// Solicitações de voluntariado
const voluntarioService = {
  listar: (paginacao) => api.get('/api/solicitacoes-voluntario' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/solicitacoes-voluntario/${id}`),
  listarPorStatus: (status) => api.get(`/api/solicitacoes-voluntario/status/${status}`),
  // solicitações da própria pessoa logada
  minhas: () => api.get('/api/solicitacoes-voluntario/minhas'),
  // "Quero ser voluntário": a pessoa logada pede para si
  solicitar: (motivacao) => api.post('/api/solicitacoes-voluntario/minhas', { motivacao }),
  cadastrar: (solicitacao) => api.post('/api/solicitacoes-voluntario', solicitacao),
  atualizar: (id, solicitacao) => api.put(`/api/solicitacoes-voluntario/${id}`, solicitacao),
  aprovar: (id, observacaoAdmin) => api.post(`/api/solicitacoes-voluntario/${id}/aprovar`, { observacaoAdmin }),
  recusar: (id, observacaoAdmin) => api.post(`/api/solicitacoes-voluntario/${id}/recusar`, { observacaoAdmin }),
}

export default voluntarioService
