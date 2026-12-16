import api from './api'

const cepService = {
  // Consulta o endereço pelo CEP (o backend chama o ViaCEP com WebClient)
  buscar: (cep) => api.get(`/api/cep/${cep.replace(/\D/g, '')}`),
}

export default cepService
