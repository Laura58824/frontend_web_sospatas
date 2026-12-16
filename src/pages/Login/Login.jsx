import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import Mensagem from '../../components/Mensagem/Mensagem'
import patinha from '../../assets/patinha.svg'
import './Login.css'

function Login() {
  const { usuario, entrar } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ login: '', senha: '', lembrar: false })
  const [errosCampos, setErrosCampos] = useState({})
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  // Já está logado: não precisa ver a tela de login
  if (usuario) {
    return <Navigate to="/" replace />
  }

  function handleChange(evento) {
    const { name, value, type, checked } = evento.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  // Validação simples só para ajudar o usuário; o backend valida de novo
  function validar() {
    const novosErros = {}
    if (!form.login.trim()) novosErros.login = 'Informe o e-mail'
    if (!form.senha) novosErros.senha = 'Informe a senha'
    setErrosCampos(novosErros)
    return Object.keys(novosErros).length === 0
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    if (!validar()) return

    setCarregando(true)
    try {
      // O backend aceita o e-mail, o CPF (login de quem foi cadastrado) ou "admin".
      // Se a pessoa digitar o CPF com pontos e traço (153.509.460-56), tiramos a pontuação.
      let login = form.login.trim()
      if (/^[\d.\-\s]+$/.test(login) && login.replace(/\D/g, '').length === 11) {
        login = login.replace(/\D/g, '')
      }
      await entrar(login, form.senha, form.lembrar)
      navigate('/')
    } catch (e) {
      setErro(e.message)
      setErrosCampos(e.campos)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="login-pagina">
      <section className="login-painel">
        <div className="login-marca">
          <span className="login-marca-circulo">
            <img src={patinha} alt="" />
          </span>
          <span>SOS Patas</span>
        </div>
        <div className="login-frase">
          <h1>Cuidar, proteger e encontrar um lar.</h1>
          <p>Conectando pessoas e organizando ações em prol da proteção animal.</p>
        </div>
      </section>

      <section className="login-lado-form">
        <div className="login-conteudo">
          <div>
            <h2 className="login-titulo">Entrar</h2>
            <p className="login-subtitulo">Use seu e-mail e senha para acessar o sistema.</p>
          </div>

          <form className="login-cartao" onSubmit={handleSubmit} noValidate>
            <Mensagem tipo="erro" texto={erro} />

            <div className={`login-campo ${errosCampos.login ? 'com-erro' : ''}`}>
              <label htmlFor="login">E-mail</label>
              <input
                id="login"
                name="login"
                value={form.login}
                onChange={handleChange}
                placeholder="nome@email.com"
                autoComplete="username"
              />
              {errosCampos.login && <span className="campo-erro">{errosCampos.login}</span>}
            </div>

            <div className={`login-campo ${errosCampos.senha ? 'com-erro' : ''}`}>
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                name="senha"
                type="password"
                value={form.senha}
                onChange={handleChange}
                placeholder="Mínimo 6 caracteres"
                autoComplete="current-password"
              />
              {errosCampos.senha && <span className="campo-erro">{errosCampos.senha}</span>}
            </div>

            {/* marcado: o login continua salvo mesmo fechando o navegador */}
            <label className="login-lembrar" htmlFor="lembrar">
              <input id="lembrar" name="lembrar" type="checkbox" checked={form.lembrar} onChange={handleChange} />
              Lembrar meu acesso
            </label>

            <button type="submit" className="login-botao" disabled={carregando}>
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>

            <p className="login-ajuda">
              Entre com o <strong>e-mail</strong> da sua conta. Também dá para entrar com o CPF ou, no caso do
              administrador, com o login <strong>admin</strong>.
            </p>

            <p className="login-criar-conta">
              Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  )
}

export default Login
