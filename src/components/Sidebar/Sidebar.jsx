import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import menuItens from '../../routes/menuItens'
import Icone from '../Icone/Icone'
import patinha from '../../assets/patinha.svg'
import './Sidebar.css'

// Menu lateral: mostra só os itens que o perfil do usuário pode acessar. O "Sair" fica no rodapé.
function Sidebar({ aberto, onFechar }) {
  const { temAlgumaPermissao, sair } = useAuth()
  const navigate = useNavigate()

  const itensVisiveis = menuItens.filter(
    (item) => item.permissoes.length === 0 || temAlgumaPermissao(item.permissoes),
  )

  function handleSair() {
    sair()
    navigate('/login')
  }

  return (
    <>
      {/* fundo escuro atrás do menu no celular */}
      {aberto && <div className="sidebar-fundo" onClick={onFechar} />}

      <aside className={`sidebar ${aberto ? 'sidebar-aberta' : ''}`}>
        <div className="sidebar-logo">
          <span className="sidebar-logo-circulo">
            <img src={patinha} alt="" />
          </span>
          <span>SOS Patas</span>
        </div>

        <nav aria-label="Menu principal">
          {itensVisiveis.map((item) => (
            <NavLink
              key={item.caminho}
              to={item.caminho}
              end={item.caminho === '/'}
              className={({ isActive }) => (isActive ? 'sidebar-link ativo' : 'sidebar-link')}
              onClick={onFechar}
            >
              <Icone nome={item.icone} />
              <span>{item.titulo}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="sidebar-sair" onClick={handleSair}>
          <Icone nome="sair" />
          Sair
        </button>
      </aside>
    </>
  )
}

export default Sidebar
