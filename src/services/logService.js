import api, { montarQuery } from './api'

// Logs de auditoria (somente leitura)
const logService = {
  listar: (paginacao) => api.get('/api/logs-auditoria' + montarQuery(paginacao)),
  listarPorUsuario: (usuarioId) => api.get(`/api/logs-auditoria/usuario/${usuarioId}`),
  buscarPorAcao: (acao) => api.get('/api/logs-auditoria/buscar' + montarQuery({ acao })),
  // inicio e fim no formato 2026-12-15T08:00:00
  listarPorPeriodo: (inicio, fim) => api.get('/api/logs-auditoria/periodo' + montarQuery({ inicio, fim })),
}

export default logService
