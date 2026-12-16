import './Carregando.css'

// Indicador de carregamento enquanto a API responde
function Carregando({ texto = 'Carregando...' }) {
  return (
    <div className="carregando">
      <span className="carregando-bolinha" />
      {texto}
    </div>
  )
}

export default Carregando
