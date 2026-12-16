import './Filtros.css'

// Caixa branca que agrupa os campos de filtro de uma listagem
function Filtros({ children }) {
  return <div className="filtros">{children}</div>
}

export default Filtros
