import './Mensagem.css'

// Aviso de sucesso, erro ou informação. Não mostra nada se "texto" estiver vazio.
function Mensagem({ tipo = 'info', texto, onFechar }) {
  if (!texto) return null
  return (
    <div className={`mensagem mensagem-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <span>{texto}</span>
      {onFechar && (
        <button className="mensagem-fechar" onClick={onFechar} aria-label="Fechar mensagem">
          ×
        </button>
      )}
    </div>
  )
}

export default Mensagem
