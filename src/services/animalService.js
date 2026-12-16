import api, { montarQuery } from './api'

const animalService = {
  // paginacao = { page, size, sort } -> resposta { content, totalElements, totalPages, ... }
  listar: (paginacao) => api.get('/api/animais' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/animais/${id}`),
  buscarPorNome: (nome) => api.get('/api/animais/buscar' + montarQuery({ nome })),
  listarPorStatus: (status) => api.get(`/api/animais/status/${status}`),
  cadastrar: (animal) => api.post('/api/animais', animal),
  atualizar: (id, animal) => api.put(`/api/animais/${id}`, animal),
  excluir: (id) => api.delete(`/api/animais/${id}`), // exclusão lógica no backend
  // só os disponíveis para adoção (pessoa comum); filtros: especie, porte, page, size
  disponiveis: (filtros) => api.get('/api/animais/disponiveis' + montarQuery(filtros)),
  // foto: arquivo vem de um <input type="file">
  enviarFoto: (id, arquivo) => {
    const formData = new FormData()
    formData.append('arquivo', arquivo)
    return api.enviarArquivo(`/api/animais/${id}/foto`, formData)
  },
  removerFoto: (id) => api.delete(`/api/animais/${id}/foto`),
  baixarFoto: (id) => api.baixarArquivo(`/api/animais/${id}/foto`),
}

export default animalService
