import './Pagination.css'

// Usa a resposta paginada do backend (Spring Data):
// { totalElements, totalPages, number (página atual, começa em 0), size, first, last }
// "nome" é o que está sendo contado no plural, ex: "animais"
function Pagination({ pagina, nome = 'registros', onMudarPagina }) {
  if (!pagina || pagina.totalElements === 0) return null

  return (
    <div className="paginacao">
      <p className="paginacao-info">
        {pagina.totalElements} {nome} · página {pagina.number + 1} de {pagina.totalPages}
      </p>
      <div className="paginacao-botoes">
        <button type="button" disabled={pagina.first} onClick={() => onMudarPagina(pagina.number - 1)}>
          Anterior
        </button>
        <button type="button" disabled={pagina.last} onClick={() => onMudarPagina(pagina.number + 1)}>
          Próxima
        </button>
      </div>
    </div>
  )
}

export default Pagination
