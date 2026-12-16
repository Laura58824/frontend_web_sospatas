import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Protege uma rota: sem login -> vai para /login; sem permissão -> volta para o início.
// permissoes vazio = basta estar logado.
function RotaPrivada({ permissoes = [], children }) {
  const { usuario, temAlgumaPermissao } = useAuth()

  if (!usuario) {
    return <Navigate to="/login" replace />
  }
  if (permissoes.length > 0 && !temAlgumaPermissao(permissoes)) {
    return <Navigate to="/" replace />
  }
  return children
}

export default RotaPrivada
