import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import authService from '../../services/authService'
import Mensagem from '../../components/Mensagem/Mensagem'
import patinha from '../../assets/patinha.svg'
import { mascaraCpf, mascaraTelefone } from '../../utils/formatacao'
import '../Login/Login.css'

// "Criar conta": a própria pessoa se cadastra e entra com o perfil Pessoa comum.
// Depois ela entra com o e-mail (o backend também aceita o CPF).
function Cadastro() {
  const { usuario, entrar } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ nome: '', cpf: '', email: '', telefone: '', senha: '', confirmar: '' })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [contaCriada, setContaCriada] = useState(false)

  if (usuario) {
    return <Navigate to="/" replace />
  }

  function handleChange(evento) {
    let { name, value } = evento.target
    if (name === 'cpf') value = mascaraCpf(value)
    if (name === 'telefone') value = mascaraTelefone(value)
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    // conferir se digitou a senha igual duas vezes é só ajuda de tela; o resto o backend valida
    if (form.senha !== form.confirmar) {
      setErros({ confirmar: 'As senhas não são iguais.' })
      return
    }
    setErros({})
    setCarregando(true)
    const cpf = form.cpf.replace(/\D/g, '')
    try {
      await authService.cadastrar({
        nome: form.nome.trim(),
        cpf,
        email: form.email.trim(),
        telefone: form.telefone,
        senha: form.senha,
      })
    } catch (e) {
      setErro(e.message)
      setErros(e.campos)
      setCarregando(false)
      return
    }

    // Conta criada: já entra no sistema. Usa o CPF, que é o login gravado
    // (o e-mail também funciona na tela de login).
    try {
      await entrar(cpf, form.senha, false)
      navigate('/')
    } catch {
      // A conta existe: não deixa clicar de novo (daria "CPF já cadastrado")
      setContaCriada(true)
      setCarregando(false)
    }
  }

  // campo do cartão (mesmo estilo do login)
  function campo(name, label, props = {}) {
    return (
      <div className={`login-campo ${erros[name] ? 'com-erro' : ''}`}>
        <label htmlFor={name}>
          {label} <span className="campo-obrigatorio">*</span>
        </label>
        <input id={name} name={name} value={form[name]} onChange={handleChange} {...props} />
        {erros[name] && <span className="campo-erro">{erros[name]}</span>}
      </div>
    )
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
          <p>Crie sua conta para conhecer os animais, pedir uma adoção, doar ou ser voluntário.</p>
        </div>
      </section>

      <section className="login-lado-form">
        <div className="login-conteudo">
          <div>
            <h2 className="login-titulo">Criar conta</h2>
            <p className="login-subtitulo">Depois, você entra com o seu e-mail e a senha que escolher aqui.</p>
          </div>

          {contaCriada ? (
            <div className="login-cartao">
              <Mensagem tipo="sucesso" texto="Sua conta foi criada!" />
              <p>Não foi possível entrar automaticamente. Vá para a tela de entrada e use o seu e-mail (ou CPF) e a senha que você escolheu.</p>
              <Link to="/login" className="login-botao login-botao-link">
                Ir para Entrar
              </Link>
            </div>
          ) : (
          <form className="login-cartao cadastro-cartao" onSubmit={handleSubmit} noValidate>
            <Mensagem tipo="erro" texto={erro} />
            {campo('nome', 'Nome completo', { autoComplete: 'name', placeholder: 'Seu nome' })}
            {campo('cpf', 'CPF', { inputMode: 'numeric', placeholder: '000.000.000-00' })}
            {campo('email', 'E-mail', { type: 'email', autoComplete: 'username', placeholder: 'nome@email.com' })}
            {campo('telefone', 'Telefone', { type: 'tel', autoComplete: 'tel', placeholder: '(74) 99999-0000' })}
            {campo('senha', 'Senha', { type: 'password', autoComplete: 'new-password', placeholder: 'Mínimo 6 caracteres' })}
            {campo('confirmar', 'Confirmar senha', { type: 'password', autoComplete: 'new-password' })}

            <button type="submit" className="login-botao" disabled={carregando}>
              {carregando ? 'Criando conta...' : 'Criar conta'}
            </button>

            <p className="login-ajuda">
              Já tem conta? <Link to="/login">Entrar</Link>
            </p>
          </form>
          )}
        </div>
      </section>
    </div>
  )
}

export default Cadastro
