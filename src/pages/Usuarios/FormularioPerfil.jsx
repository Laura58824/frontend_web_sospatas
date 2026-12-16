import { useState } from 'react'
import perfilService from '../../services/perfilService'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Mensagem from '../../components/Mensagem/Mensagem'
import permissoes from '../../utils/permissoes'

// Agrupa a lista de permissões por "grupo" para mostrar em blocos
function agrupar() {
  const grupos = {}
  permissoes.forEach((p) => {
    if (!grupos[p.grupo]) grupos[p.grupo] = []
    grupos[p.grupo].push(p)
  })
  return grupos
}

const GRUPOS = agrupar()

// No backend as permissões ficam numa String separada por vírgula
function FormularioPerfil({ perfil, onSalvo, onCancelar }) {
  const [descricao, setDescricao] = useState(perfil?.descricao ?? '')
  const [marcadas, setMarcadas] = useState(perfil?.permissoes ? perfil.permissoes.split(',').map((p) => p.trim()).filter(Boolean) : [])
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  function alternar(codigo) {
    if (marcadas.includes(codigo)) setMarcadas(marcadas.filter((c) => c !== codigo))
    else setMarcadas([...marcadas, codigo])
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setErros({})
    setSalvando(true)
    try {
      // mantém a ordem da lista para a String ficar sempre igual
      const lista = permissoes.map((p) => p.codigo).filter((c) => marcadas.includes(c))
      const dados = { descricao: descricao.trim() || null, permissoes: lista.join(',') }
      const salvo = perfil ? await perfilService.atualizar(perfil.id, dados) : await perfilService.cadastrar(dados)
      onSalvo(salvo)
    } catch (e) {
      setErro(e.message)
      setErros(e.campos)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Mensagem tipo="erro" texto={erro} />
      <Input label="Nome do perfil" name="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} erro={erros.descricao} obrigatorio placeholder="Ex.: Veterinário" />
      <p className="perfil-permissoes-titulo">
        Permissões <span>({marcadas.length} de {permissoes.length})</span>
      </p>
      {erros.permissoes && <span className="campo-erro">{erros.permissoes}</span>}
      <div className="perfil-grupos">
        {Object.keys(GRUPOS).map((grupo) => (
          <fieldset key={grupo} className="perfil-grupo">
            <legend>{grupo}</legend>
            {GRUPOS[grupo].map((p) => (
              <label key={p.codigo} className="perfil-check">
                <input type="checkbox" checked={marcadas.includes(p.codigo)} onChange={() => alternar(p.codigo)} />
                {p.texto}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div className="form-botoes">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={salvando}>
          {perfil ? 'Salvar alterações' : 'Cadastrar perfil'}
        </Button>
      </div>
    </form>
  )
}

export default FormularioPerfil
