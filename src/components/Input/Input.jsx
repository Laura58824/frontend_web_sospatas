import './Input.css'

// Campo de formulário com rótulo e mensagem de erro.
// tipo "select" usa a lista "opcoes" ([{ valor, texto }]); tipo "textarea" vira caixa de texto.
// "textoVazio" é a primeira opção do select (ex: "Todos" nos filtros).
// "ajuda" mostra uma dica embaixo do campo; "erro" mostra a mensagem de validação do backend.
function Input({ label, name, value, onChange, tipo = 'text', erro, ajuda, opcoes = [], textoVazio = 'Selecione...', obrigatorio = false, className = '', ...outros }) {
  const id = 'campo-' + name

  function renderizarCampo() {
    if (tipo === 'select') {
      return (
        <select id={id} name={name} value={value ?? ''} onChange={onChange} {...outros}>
          <option value="">{textoVazio}</option>
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.texto}
            </option>
          ))}
        </select>
      )
    }
    if (tipo === 'textarea') {
      return <textarea id={id} name={name} value={value ?? ''} onChange={onChange} rows={3} {...outros} />
    }
    return <input id={id} name={name} type={tipo} value={value ?? ''} onChange={onChange} {...outros} />
  }

  return (
    <div className={`campo ${erro ? 'campo-com-erro' : ''} ${className}`}>
      {label && (
        <label htmlFor={id}>
          {label}
          {obrigatorio && <span className="campo-obrigatorio"> *</span>}
        </label>
      )}
      {renderizarCampo()}
      {ajuda && !erro && <span className="campo-ajuda">{ajuda}</span>}
      {erro && <span className="campo-erro">{erro}</span>}
    </div>
  )
}

export default Input
