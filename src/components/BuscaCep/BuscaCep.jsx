import { useEffect, useState } from 'react'
import cepService from '../../services/cepService'
import { mascaraCep } from '../../utils/formatacao'

// Campo de CEP: quando a pessoa termina de digitar os 8 números, o endereço é buscado sozinho.
// O backend consulta o ViaCEP (WebClient) e devolve { logradouro, bairro, cidade, uf }.
// O CEP não é salvo: só ajuda a preencher o endereço.
function BuscaCep({ onEncontrado }) {
  const [cep, setCep] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [erro, setErro] = useState('')
  const [achou, setAchou] = useState(false)

  const numeros = cep.replace(/\D/g, '')

  useEffect(() => {
    if (numeros.length !== 8) return
    let cancelado = false // se a pessoa mudar o CEP no meio da busca, ignora a resposta antiga
    async function buscar() {
      setErro('')
      setBuscando(true)
      try {
        const endereco = await cepService.buscar(numeros)
        if (!cancelado) {
          onEncontrado(endereco)
          setAchou(true)
        }
      } catch (e) {
        if (!cancelado) setErro(e.message)
      } finally {
        if (!cancelado) setBuscando(false)
      }
    }
    buscar()
    return () => {
      cancelado = true
    }
    // onEncontrado fica de fora de propósito: só busca quando o CEP muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numeros])

  function handleChange(evento) {
    setCep(mascaraCep(evento.target.value))
    setErro('')
    setAchou(false)
  }

  let ajuda = 'Digite o CEP e o endereço é preenchido sozinho.'
  if (buscando) ajuda = 'Buscando endereço...'
  else if (achou) ajuda = 'Endereço encontrado. Complete com o número.'

  return (
    <div className={`campo ${erro ? 'campo-com-erro' : ''}`}>
      <label htmlFor="campo-cep">CEP</label>
      <input id="campo-cep" value={cep} onChange={handleChange} placeholder="00000-000" inputMode="numeric" autoComplete="postal-code" />
      {erro ? <span className="campo-erro">{erro}</span> : <span className="campo-ajuda">{ajuda}</span>}
    </div>
  )
}

export default BuscaCep
