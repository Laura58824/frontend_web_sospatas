import { createContext, useContext, useEffect, useState } from 'react'
import authService from '../services/authService'
import {
  atualizarUsuarioGuardado,
  definirAoSessaoExpirar,
  lerGuardado,
  limparCredenciais,
  salvarCredenciais,
} from '../services/api'

// Guarda o usuário logado e as permissões dele para todo o sistema.
// O backend usa HTTP Basic: as credenciais ficam no navegador e o api.js
// envia o cabeçalho Authorization em todas as requisições.
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Se a página for recarregada, recupera o usuário que já estava logado
  const [usuario, setUsuario] = useState(() => {
    const salvo = lerGuardado('usuario')
    return salvo ? JSON.parse(salvo) : null
  })

  // Se o backend responder 401 no meio do uso (ex: senha trocada), volta para o login
  useEffect(() => {
    definirAoSessaoExpirar(() => {
      limparCredenciais()
      setUsuario(null)
    })
  }, [])

  // Chama POST /api/auth/login. Se der certo, guarda as credenciais e o usuário (com as permissões)
  async function entrar(login, senha, lembrar) {
    const dados = await authService.login(login, senha)
    salvarCredenciais(login, senha, dados, lembrar)
    setUsuario(dados)
  }

  function sair() {
    limparCredenciais()
    setUsuario(null)
  }

  // Recarrega os dados do usuário logado (nome, perfil, último acesso)
  async function atualizarUsuario() {
    const dados = await authService.meusDados()
    atualizarUsuarioGuardado(dados)
    setUsuario(dados)
  }

  // Usado para esconder menus e botões. Quem bloqueia de verdade é o backend.
  function temPermissao(permissao) {
    return usuario !== null && usuario.permissoes.includes(permissao)
  }

  // true se tiver pelo menos uma das permissões da lista
  function temAlgumaPermissao(lista) {
    return lista.some((permissao) => temPermissao(permissao))
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, sair, atualizarUsuario, temPermissao, temAlgumaPermissao }}>
      {children}
    </AuthContext.Provider>
  )
}

// Atalho para usar o contexto nos componentes: const { usuario } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}
