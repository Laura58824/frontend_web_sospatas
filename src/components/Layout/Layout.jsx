import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import Header from '../Header/Header'
import Sidebar from '../Sidebar/Sidebar'
import './Layout.css'

// Estrutura das telas internas: menu lateral + cabeçalho + conteúdo da página (Outlet)
function Layout() {
  // No celular o menu fica escondido e abre pelo botão ☰ do cabeçalho
  const [menuAberto, setMenuAberto] = useState(false)
  const { atualizarUsuario } = useAuth()

  // Ao abrir o sistema, busca o usuário de novo: se o perfil mudou (ex.: pedido de voluntariado
  // aprovado), o menu já aparece com as permissões novas. Se falhar, segue com o que está salvo.
  useEffect(() => {
    atualizarUsuario().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="layout">
      <Sidebar aberto={menuAberto} onFechar={() => setMenuAberto(false)} />
      <div className="layout-principal">
        <Header onAbrirMenu={() => setMenuAberto(true)} />
        <main className="layout-conteudo">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
