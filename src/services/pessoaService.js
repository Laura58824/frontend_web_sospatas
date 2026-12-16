import api, { montarQuery } from './api'

const pessoaService = {
  listar: (paginacao) => api.get('/api/pessoas' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/pessoas/${id}`),
  buscarPorNome: (nome) => api.get('/api/pessoas/buscar' + montarQuery({ nome })),
  cadastrar: (pessoa) => api.post('/api/pessoas', pessoa),
  atualizar: (id, pessoa) => api.put(`/api/pessoas/${id}`, pessoa),
  excluir: (id) => api.delete(`/api/pessoas/${id}`), // exclusão lógica no backend
  // dados da própria pessoa logada
  meusDados: () => api.get('/api/pessoas/me'),
  atualizarMeusDados: (pessoa) => api.put('/api/pessoas/me', pessoa),
}

export default pessoaService
