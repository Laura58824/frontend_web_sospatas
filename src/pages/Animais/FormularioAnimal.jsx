import { useEffect, useState } from 'react'
import animalService from '../../services/animalService'
import Button from '../../components/Button/Button'
import FotoAnimal from '../../components/FotoAnimal/FotoAnimal'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import { opcoes } from '../../utils/rotulos'
import { hojeISO, vazioParaNull } from '../../utils/formatacao'

// Formulário de cadastro/edição. Os campos são os do AnimalRequestDTO do backend.
// animal = animal sendo editado (null quando é cadastro)
function FormularioAnimal({ animal, onSalvo, onCancelar }) {
  const [form, setForm] = useState({
    nome: animal?.nome ?? '',
    especie: animal?.especie ?? '',
    raca: animal?.raca ?? '',
    sexo: animal?.sexo ?? '',
    idadeEstimada: animal?.idadeEstimada ?? '',
    porte: animal?.porte ?? '',
    temperamento: animal?.temperamento ?? '',
    necessidadesEspeciais: animal?.necessidadesEspeciais ?? '',
    status: animal?.status ?? 'DISPONIVEL',
    dataEntrada: animal?.dataEntrada ?? hojeISO(),
    ocorrenciaId: animal?.ocorrenciaId ?? '',
  })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  // Foto: arquivo escolhido (ainda não enviado) e se a foto atual deve ser removida
  const [arquivo, setArquivo] = useState(null)
  const [previa, setPrevia] = useState(null)
  const [removerFoto, setRemoverFoto] = useState(false)
  const [erroFoto, setErroFoto] = useState('')

  // Prévia da imagem escolhida (endereço temporário que precisa ser liberado depois)
  useEffect(() => {
    if (!arquivo) {
      setPrevia(null)
      return
    }
    const endereco = URL.createObjectURL(arquivo)
    setPrevia(endereco)
    return () => URL.revokeObjectURL(endereco)
  }, [arquivo])

  // Ajuda rápida antes de enviar; o backend confere de novo (tipo e 2 MB)
  function escolherFoto(evento) {
    const escolhido = evento.target.files[0]
    evento.target.value = '' // permite escolher o mesmo arquivo de novo
    setErroFoto('')
    if (!escolhido) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(escolhido.type)) {
      setErroFoto('A foto deve ser JPG, PNG ou WEBP.')
      return
    }
    if (escolhido.size > 2 * 1024 * 1024) {
      setErroFoto('A foto deve ter no máximo 2 MB.')
      return
    }
    setArquivo(escolhido)
    setRemoverFoto(false)
  }

  function handleChange(evento) {
    const { name, value } = evento.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      const dados = vazioParaNull(form)
      // números vão como número para o backend
      dados.idadeEstimada = dados.idadeEstimada === null ? null : Number(dados.idadeEstimada)
      dados.ocorrenciaId = dados.ocorrenciaId === null ? null : Number(dados.ocorrenciaId)
      // raça em branco é salva como "Desconhecida" (o backend faz o mesmo)
      if (dados.raca === null || dados.raca.trim() === '') dados.raca = 'Desconhecida'
      const salvo = animal ? await animalService.atualizar(animal.id, dados) : await animalService.cadastrar(dados)

      // A foto vai depois, porque precisa do id do animal já salvo
      let avisoFoto = ''
      try {
        if (arquivo) await animalService.enviarFoto(salvo.id, arquivo)
        else if (removerFoto) await animalService.removerFoto(salvo.id)
      } catch (e) {
        avisoFoto = 'O animal foi salvo, mas a foto não: ' + e.message
      }
      onSalvo(salvo, avisoFoto)
    } catch (e) {
      setErro(e.message)
      setErros(e.campos) // erros de validação de cada campo, vindos do backend
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Mensagem tipo="erro" texto={erro} />
      <div className="form-foto">
        {previa ? (
          <div className="foto-animal foto-animal-medio">
            <img src={previa} alt="Prévia da foto escolhida" />
          </div>
        ) : (
          <FotoAnimal animalId={animal?.id} temFoto={Boolean(animal?.temFoto) && !removerFoto} nome={form.nome} />
        )}
        <div className="form-foto-acoes">
          <strong>Foto do animal</strong>
          <span className="campo-ajuda">JPG, PNG ou WEBP, até 2 MB. Aparece para quem quer adotar.</span>
          <div className="form-foto-botoes">
            <label className="btn btn-secundario btn-pequeno form-foto-escolher">
              {arquivo || animal?.temFoto ? 'Trocar foto' : 'Escolher foto'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherFoto} />
            </label>
            {(arquivo || (animal?.temFoto && !removerFoto)) && (
              <Button
                variante="perigo-contorno"
                pequeno
                onClick={() => {
                  setArquivo(null)
                  setRemoverFoto(Boolean(animal?.temFoto))
                }}
              >
                Remover foto
              </Button>
            )}
          </div>
          {erroFoto && <span className="campo-erro">{erroFoto}</span>}
        </div>
      </div>

      <div className="form-grade">
        <Input label="Nome" name="nome" value={form.nome} onChange={handleChange} erro={erros.nome} className="inteiro" />
        <Input label="Espécie" name="especie" tipo="select" opcoes={opcoes('especie')} value={form.especie} onChange={handleChange} erro={erros.especie} obrigatorio />
        <Input label="Raça" name="raca" value={form.raca} onChange={handleChange} erro={erros.raca} placeholder="Desconhecida" ajuda="Se ficar vazio, será salva como Desconhecida." />
        <Input label="Sexo" name="sexo" tipo="select" opcoes={opcoes('sexo')} value={form.sexo} onChange={handleChange} erro={erros.sexo} obrigatorio />
        <Input label="Porte" name="porte" tipo="select" opcoes={opcoes('porte')} value={form.porte} onChange={handleChange} erro={erros.porte} />
        <Input label="Idade estimada (anos)" name="idadeEstimada" tipo="number" min="0" max="50" value={form.idadeEstimada} onChange={handleChange} erro={erros.idadeEstimada} />
        <Input label="Status" name="status" tipo="select" opcoes={opcoes('statusAnimal')} value={form.status} onChange={handleChange} erro={erros.status} obrigatorio />
        <Input label="Data de entrada" name="dataEntrada" tipo="date" max={hojeISO()} value={form.dataEntrada} onChange={handleChange} erro={erros.dataEntrada} />
        <Input label="Nº da ocorrência de origem" name="ocorrenciaId" tipo="number" min="1" value={form.ocorrenciaId} onChange={handleChange} erro={erros.ocorrenciaId} ajuda="Opcional: o animal veio de um resgate registrado?" />
        <Input label="Temperamento" name="temperamento" value={form.temperamento} onChange={handleChange} erro={erros.temperamento} className="inteiro" />
        <Input label="Necessidades especiais" name="necessidadesEspeciais" tipo="textarea" value={form.necessidadesEspeciais} onChange={handleChange} erro={erros.necessidadesEspeciais} className="inteiro" />
      </div>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {animal ? 'Salvar alterações' : 'Cadastrar animal'}
        </Button>
      </div>
    </form>
  )
}

export default FormularioAnimal
