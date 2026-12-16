import api, { montarQuery } from './api'

const doacaoService = {
  listar: (paginacao) => api.get('/api/doacoes' + montarQuery(paginacao)),
  buscarPorId: (id) => api.get(`/api/doacoes/${id}`),
  listarPorDoador: (doadorId) => api.get(`/api/doacoes/doador/${doadorId}`),
  listarPorTipo: (tipo) => api.get(`/api/doacoes/tipo/${tipo}`),
  // datas no formato aaaa-mm-dd
  listarPorPeriodo: (inicio, fim) => api.get('/api/doacoes/periodo' + montarQuery({ inicio, fim })),
  cadastrar: (doacao) => api.post('/api/doacoes', doacao),
  atualizar: (id, doacao) => api.put(`/api/doacoes/${id}`, doacao),
  excluir: (id) => api.delete(`/api/doacoes/${id}`),
  listarPorStatus: (status) => api.get(`/api/doacoes/status/${status}`),
  // a equipe recebeu a doação avisada pelo site
  confirmar: (id) => api.post(`/api/doacoes/${id}/confirmar`),
  // pessoa comum: "Quero doar" e as doações dela
  doar: (doacao) => api.post('/api/doacoes/minhas', doacao),
  minhas: () => api.get('/api/doacoes/minhas'),
}

export default doacaoService
