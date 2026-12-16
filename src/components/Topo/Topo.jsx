import './Topo.css'

// Cabeçalho de cada página: título, subtítulo e (opcional) botões à direita
function Topo({ titulo, subtitulo, children }) {
  return (
    <div className="topo">
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p className="topo-subtitulo">{subtitulo}</p>}
      </div>
      {children && <div className="topo-botoes">{children}</div>}
    </div>
  )
}

export default Topo
