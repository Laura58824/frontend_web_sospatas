import './Table.css'

// Tabela genérica.
// colunas: [{ titulo: 'Nome', campo: 'nome' }] ou com "render" para mostrar algo personalizado
// acoes: função que recebe o item e devolve os botões da última coluna
function Table({ colunas, dados, acoes, mensagemVazia = 'Nenhum registro encontrado.' }) {
  if (!dados || dados.length === 0) {
    return (
      <div className="tabela-container">
        <p className="tabela-vazia">{mensagemVazia}</p>
      </div>
    )
  }

  return (
    <div className="tabela-container">
      <table className="tabela">
        <thead>
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna.titulo}>{coluna.titulo}</th>
            ))}
            {acoes && <th className="coluna-acoes">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {dados.map((item) => (
            <tr key={item.id}>
              {colunas.map((coluna) => (
                // data-titulo é usado no CSS do celular para mostrar o nome da coluna
                <td key={coluna.titulo} data-titulo={coluna.titulo}>
                  {coluna.render ? coluna.render(item) : item[coluna.campo] ?? '-'}
                </td>
              ))}
              {acoes && (
                <td data-titulo="Ações">
                  <div className="tabela-acoes">{acoes(item)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Table
