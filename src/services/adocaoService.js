import api, { montarQuery } from './api'

const adocaoService = {
  listar: (paginacao) => api.get('/api/adocoes' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/adocoes/${id}`),
  listarPorStatus: (status) => api.get(`/api/adocoes/status/${status}`),
  cadastrar: (adocao) => api.post('/api/adocoes', adocao),
  // a aprovação/conclusão é feita mudando o status (CONCLUIDA marca o animal como ADOTADO)
  atualizar: (id, adocao) => api.put(`/api/adocoes/${id}`, adocao),
  excluir: (id) => api.delete(`/api/adocoes/${id}`),
  // "Quero adotar" da pessoa comum: { animalId, mensagem }
  demonstrarInteresse: (dados) => api.post('/api/adocoes/interesse', dados),
  minhas: () => api.get('/api/adocoes/minhas'),
}

export default adocaoService
