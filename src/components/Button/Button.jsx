import Icone from '../Icone/Icone'
import './Button.css'

// Botão padrão do sistema.
// variante: "primario" | "secundario" | "perigo" | "perigo-contorno" | "texto"
// icone: nome de um ícone de components/Icone (opcional)
function Button({ children, variante = 'primario', type = 'button', carregando = false, disabled, onClick, icone, pequeno }) {
  return (
    <button
      type={type}
      className={`btn btn-${variante} ${pequeno ? 'btn-pequeno' : ''}`}
      onClick={onClick}
      disabled={disabled || carregando}
    >
      {icone && !carregando && <Icone nome={icone} tamanho={18} />}
      {carregando ? 'Aguarde...' : children}
    </button>
  )
}

// Botão quadrado só com ícone, usado na coluna "Ações" das tabelas
export function BotaoIcone({ icone, rotulo, onClick, perigo = false, disabled = false }) {
  return (
    <button
      type="button"
      className={`btn-icone ${perigo ? 'btn-icone-perigo' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={rotulo}
      title={rotulo}
    >
      <Icone nome={icone} tamanho={18} />
    </button>
  )
}

export default Button
