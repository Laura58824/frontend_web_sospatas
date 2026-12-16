import { useAuth } from '../../contexts/AuthContext'
import Icone from '../Icone/Icone'
import './Header.css'

// Data de hoje por extenso: "Terça-feira, 15 de dezembro de 2026"
function dataDeHoje() {
  const texto = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Iniciais do nome para o avatar: "Maria Souza" -> "MS"
function iniciais(nome) {
  const partes = nome.trim().split(' ').filter(Boolean)
  const primeira = partes[0] ? partes[0][0] : ''
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : ''
  return (primeira + ultima).toUpperCase()
}

// Cabeçalho: botão do menu (celular), data, nome e perfil do usuário
function Header({ onAbrirMenu }) {
  const { usuario } = useAuth()
  const nome = usuario.pessoaNome || usuario.login

  return (
    <header className="header">
      <button className="header-menu" onClick={onAbrirMenu} aria-label="Abrir menu">
        <Icone nome="menu" tamanho={24} />
      </button>
      <p className="header-data">{dataDeHoje()}</p>
      <div className="header-usuario">
        <div className="header-dados">
          <span className="header-nome">{nome}</span>
          {/* para o público ("Pessoa comum") o nome do perfil não aparece */}
          {usuario.perfilDescricao !== 'Pessoa comum' && <span className="header-perfil">{usuario.perfilDescricao}</span>}
        </div>
        <div className="header-avatar" aria-hidden="true">
          {iniciais(nome)}
        </div>
      </div>
    </header>
  )
}

export default Header
