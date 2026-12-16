import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from '../components/Layout/Layout'
import Login from '../pages/Login/Login'
import Cadastro from '../pages/Cadastro/Cadastro'
import Dashboard from '../pages/Dashboard/Dashboard'
import Animais from '../pages/Animais/Animais'
import Pessoas from '../pages/Pessoas/Pessoas'
import Adocoes from '../pages/Adocoes/Adocoes'
import Doacoes from '../pages/Doacoes/Doacoes'
import Ocorrencias from '../pages/Ocorrencias/Ocorrencias'
import RegistrosSaude from '../pages/RegistrosSaude/RegistrosSaude'
import Voluntariado from '../pages/Voluntariado/Voluntariado'
import Usuarios from '../pages/Usuarios/Usuarios'
import Logs from '../pages/Logs/Logs'
import MeusDados from '../pages/MeusDados/MeusDados'
import Adotar from '../pages/Adotar/Adotar'
import MinhasAdocoes from '../pages/MinhasAdocoes/MinhasAdocoes'
import ComoDoar from '../pages/ComoDoar/ComoDoar'
import Necessidades from '../pages/Necessidades/Necessidades'
import RegistrarOcorrencia from '../pages/RegistrarOcorrencia/RegistrarOcorrencia'
import RotaPrivada from './RotaPrivada'
import menuItens from './menuItens'

// Cada caminho do menu (routes/menuItens.js) e a página que ele abre
const paginas = {
  '/': Dashboard,
  '/animais': Animais,
  '/pessoas': Pessoas,
  '/adocoes': Adocoes,
  '/doacoes': Doacoes,
  '/ocorrencias': Ocorrencias,
  '/registros-saude': RegistrosSaude,
  '/voluntariado': Voluntariado,
  '/usuarios': Usuarios,
  '/logs': Logs,
  '/meus-dados': MeusDados,
  '/adotar': Adotar,
  '/minhas-adocoes': MinhasAdocoes,
  '/como-doar': ComoDoar,
  '/necessidades': Necessidades,
  '/registrar-ocorrencia': RegistrarOcorrencia,
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />

      {/* Rotas com o layout (Sidebar + Header). Todas exigem login. */}
      <Route
        element={
          <RotaPrivada>
            <Layout />
          </RotaPrivada>
        }
      >
        {menuItens.map((item) => {
          const Pagina = paginas[item.caminho]
          return (
            <Route
              key={item.caminho}
              path={item.caminho}
              element={
                <RotaPrivada permissoes={item.permissoes}>
                  <Pagina />
                </RotaPrivada>
              }
            />
          )
        })}
      </Route>

      {/* Qualquer endereço desconhecido volta para o início */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
