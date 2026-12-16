import api, { montarQuery } from './api'

const registroSaudeService = {
  listar: (paginacao) => api.get('/api/registros-saude' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/registros-saude/${id}`),
  // histórico de saúde de um animal
  listarPorAnimal: (animalId) => api.get(`/api/registros-saude/animal/${animalId}`),
  listarPorTipo: (tipo) => api.get(`/api/registros-saude/tipo/${tipo}`),
  cadastrar: (registro) => api.post('/api/registros-saude', registro),
  atualizar: (id, registro) => api.put(`/api/registros-saude/${id}`, registro),
  excluir: (id) => api.delete(`/api/registros-saude/${id}`),
}

export default registroSaudeService
