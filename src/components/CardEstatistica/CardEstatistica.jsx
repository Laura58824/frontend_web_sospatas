import Icone from '../Icone/Icone'
import './CardEstatistica.css'

// Cartão com um número do dashboard. cor: "verde" | "azul" | "amarelo" | "laranja" | "vermelho"
function CardEstatistica({ titulo, valor, icone, descricao, cor = 'verde' }) {
  return (
    <div className="card-estatistica">
      <div className={`card-icone card-${cor}`}>
        <Icone nome={icone} tamanho={24} />
      </div>
      <div className="card-textos">
        <span className="card-titulo">{titulo}</span>
        <span className="card-valor">{valor}</span>
        {descricao && <span className="card-descricao">{descricao}</span>}
      </div>
    </div>
  )
}

export default CardEstatistica
