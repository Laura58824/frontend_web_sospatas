import { useEffect, useState } from 'react'

// Devolve o valor só depois que ele parar de mudar por "ms" milissegundos.
// Usado nos campos de busca: evita chamar a API a cada letra digitada.
function useAtraso(valor, ms = 400) {
  const [valorAtrasado, setValorAtrasado] = useState(valor)

  useEffect(() => {
    const espera = setTimeout(() => setValorAtrasado(valor), ms)
    return () => clearTimeout(espera)
  }, [valor, ms])

  return valorAtrasado
}

export default useAtraso
