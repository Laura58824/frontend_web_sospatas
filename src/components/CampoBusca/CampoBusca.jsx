import { useEffect, useState } from 'react'
import './CampoBusca.css'

// Campo para escolher uma pessoa ou um animal digitando o nome.
// Usa os endpoints /buscar?nome= do backend (não carrega a lista inteira).
// selecionado = { id, nome } ou null | buscar = função do service que recebe o texto
// IMPORTANTE: passe o método do service direto (ex: buscar={pessoaService.buscarPorNome}).
// Uma arrow function nova a cada render faria o useEffect rodar sem parar.
function CampoBusca({ label, name, selecionado, onSelecionar, buscar, erro, obrigatorio, placeholder = 'Digite o nome' }) {
  const [texto, setTexto] = useState('')
  const [resultados, setResultados] = useState([])
  const [buscando, setBuscando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  // Espera a pessoa parar de digitar (300 ms) antes de chamar a API
  useEffect(() => {
    if (texto.trim().length < 1) {
      setResultados([])
      setMensagem('')
      return
    }
    const espera = setTimeout(async () => {
      setBuscando(true)
      try {
        // a busca do backend também traz cadastros desativados: esses não aparecem para escolher
        const lista = (await buscar(texto.trim())).filter((item) => item.ativo !== false)
        setResultados(lista.slice(0, 8))
        setMensagem(lista.length === 0 ? 'Nenhum resultado.' : '')
      } catch (e) {
        setResultados([])
        setMensagem(e.message)
      } finally {
        setBuscando(false)
      }
    }, 300)
    // se a pessoa digitar de novo antes dos 300 ms, cancela a busca anterior
    return () => clearTimeout(espera)
  }, [texto, buscar])

  function escolher(item) {
    onSelecionar({ id: item.id, nome: item.nome })
    setTexto('')
    setResultados([])
  }

  const id = 'campo-' + name

  return (
    <div className={`campo campo-busca ${erro ? 'campo-com-erro' : ''}`}>
      <label htmlFor={id}>
        {label}
        {obrigatorio && <span className="campo-obrigatorio"> *</span>}
      </label>

      {selecionado ? (
        <div className="campo-busca-escolhido">
          <span>{selecionado.nome}</span>
          <button type="button" onClick={() => onSelecionar(null)}>
            Trocar
          </button>
        </div>
      ) : (
        <>
          <input
            id={id}
            type="search"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder={placeholder}
            autoComplete="off"
          />
          {(resultados.length > 0 || buscando || mensagem) && (
            <ul className="campo-busca-lista">
              {buscando && <li className="campo-busca-info">Buscando...</li>}
              {!buscando && mensagem && <li className="campo-busca-info">{mensagem}</li>}
              {!buscando &&
                resultados.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => escolher(item)}>
                      {item.nome || 'Sem nome'}
                      {item.cpf && <small> · CPF final {item.cpf.slice(-4)}</small>}
                      {item.especie && <small> · {item.especie.toLowerCase()}</small>}
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </>
      )}
      {erro && <span className="campo-erro">{erro}</span>}
    </div>
  )
}

export default CampoBusca
