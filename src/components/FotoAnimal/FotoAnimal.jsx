import { useEffect, useState } from 'react'
import animalService from '../../services/animalService'
import patinha from '../../assets/patinha.svg'
import './FotoAnimal.css'

// Mostra a foto do animal. Como a API pede login (HTTP Basic), o <img> não consegue
// buscar a foto sozinho: baixamos com o fetch e criamos um endereço temporário (blob:).
// temFoto = false: nem busca, mostra a patinha. versao: mude para recarregar depois de trocar a foto.
function FotoAnimal({ animalId, temFoto = true, nome = '', tamanho = 'medio', versao = 0 }) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    if (!animalId || !temFoto) {
      setUrl(null)
      return
    }
    let enderecoCriado = null
    let cancelado = false
    animalService
      .baixarFoto(animalId)
      .then((blob) => {
        if (cancelado) return
        enderecoCriado = URL.createObjectURL(blob)
        setUrl(enderecoCriado)
      })
      .catch(() => {
        if (!cancelado) setUrl(null) // sem foto (404) ou erro: fica a patinha
      })
    // ao sair da tela, libera a memória da imagem
    return () => {
      cancelado = true
      if (enderecoCriado) URL.revokeObjectURL(enderecoCriado)
    }
  }, [animalId, temFoto, versao])

  return (
    <div className={`foto-animal foto-animal-${tamanho}`}>
      {url ? <img src={url} alt={`Foto de ${nome}`} /> : <img className="foto-animal-vazia" src={patinha} alt="" />}
    </div>
  )
}

export default FotoAnimal
