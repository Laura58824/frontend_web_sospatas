import './Abas.css'

// Abas para trocar o que a tela mostra. abas = [{ valor, texto }]
function Abas({ abas, ativa, onTrocar }) {
  return (
    <div className="abas" role="tablist">
      {abas.map((aba) => (
        <button
          key={aba.valor}
          type="button"
          role="tab"
          aria-selected={aba.valor === ativa}
          className={aba.valor === ativa ? 'aba ativa' : 'aba'}
          onClick={() => onTrocar(aba.valor)}
        >
          {aba.texto}
        </button>
      ))}
    </div>
  )
}

export default Abas
