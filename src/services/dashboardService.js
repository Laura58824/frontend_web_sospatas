import api from './api'

const dashboardService = {
  // Indicadores da tela inicial (os que o perfil não pode ver vêm null)
  buscarResumo: () => api.get('/api/dashboard'),
}

export default dashboardService
