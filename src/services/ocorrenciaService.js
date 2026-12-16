import api, { montarQuery } from './api'

const ocorrenciaService = {
  listar: (paginacao) => api.get('/api/ocorrencias' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/ocorrencias/${id}`),
  listarPorStatus: (status) => api.get(`/api/ocorrencias/status/${status}`),
  listarPorTipo: (tipo) => api.get(`/api/ocorrencias/tipo/${tipo}`),
  // ocorrências atribuídas ao usuário logado (voluntário)
  minhas: () => api.get('/api/ocorrencias/minhas'),
  // pessoa comum: registra uma ocorrência e vê as que ela registrou
  denunciar: (ocorrencia) => api.post('/api/ocorrencias/denuncia', ocorrencia),
  registradasPorMim: () => api.get('/api/ocorrencias/registradas-por-mim'),
  cadastrar: (ocorrencia) => api.post('/api/ocorrencias', ocorrencia),
  atualizar: (id, ocorrencia) => api.put(`/api/ocorrencias/${id}`, ocorrencia),
  // o usuário logado assume o atendimento de uma ocorrência ABERTA
  registrarAtendimento: (id) => api.post(`/api/ocorrencias/${id}/atendimento`),
  excluir: (id) => api.delete(`/api/ocorrencias/${id}`),
}

export default ocorrenciaService
