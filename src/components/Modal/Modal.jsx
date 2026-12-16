import { useEffect } from 'react'
import './Modal.css'

// Janela sobre a página (formulários, detalhes, confirmação).
// Fecha no X, no fundo escuro ou com a tecla Esc. largura: "normal" | "pequena" | "grande"
function Modal({ aberto, titulo, onFechar, children, largura = 'normal' }) {
  useEffect(() => {
    if (!aberto) return
    function fecharComEsc(evento) {
      if (evento.key === 'Escape') onFechar()
    }
    document.addEventListener('keydown', fecharComEsc)
    // remove o "ouvinte" quando o modal fecha
    return () => document.removeEventListener('keydown', fecharComEsc)
  }, [aberto, onFechar])

  if (!aberto) return null

  return (
    <div className="modal-fundo" onMouseDown={onFechar}>
      {/* stopPropagation: clicar dentro da janela não fecha o modal */}
      <div
        className={`modal-janela modal-${largura}`}
        onMouseDown={(evento) => evento.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
        <div className="modal-topo">
          <h2>{titulo}</h2>
          <button type="button" className="modal-fechar" onClick={onFechar} aria-label="Fechar">
            ×
          </button>
        </div>
        <div className="modal-conteudo">{children}</div>
      </div>
    </div>
  )
}

export default Modal
