import BuscaCep from '../BuscaCep/BuscaCep'
import Input from '../Input/Input'
import { ESTADOS } from '../../utils/formatacao'

// Campos de endereço usados em Pessoa e em Ocorrência: CEP, rua, número, bairro, cidade e estado.
// valores = objeto do formulário (com rua, numero, bairro, cidade, estado)
// onChange = o handleChange do formulário | onPreencher = recebe { rua, bairro, cidade, estado } vindos do CEP
// Fica dentro de um .form-grade (ocupa as duas colunas).
function CamposEndereco({ valores, erros = {}, onChange, onPreencher }) {
  function encontrou(end) {
    onPreencher({ rua: end.logradouro, bairro: end.bairro, cidade: end.cidade, estado: end.uf })
    document.getElementById('campo-numero')?.focus() // o número a pessoa digita
  }

  return (
    <>
      <BuscaCep onEncontrado={encontrou} />
      <div />
      <div className="inteiro form-linha form-linha-rua">
        <Input label="Rua" name="rua" value={valores.rua} onChange={onChange} erro={erros.rua} placeholder="Ex.: Rua das Flores" />
        <Input label="Número" name="numero" value={valores.numero} onChange={onChange} erro={erros.numero} placeholder="Ex.: 120 ou S/N" maxLength={10} />
      </div>
      <div className="inteiro form-linha form-linha-cidade">
        <Input label="Bairro" name="bairro" value={valores.bairro} onChange={onChange} erro={erros.bairro} placeholder="Ex.: Centro" />
        <Input label="Cidade" name="cidade" value={valores.cidade} onChange={onChange} erro={erros.cidade} placeholder="Ex.: Irecê" />
        <Input label="Estado" name="estado" tipo="select" opcoes={ESTADOS} textoVazio="UF" value={valores.estado} onChange={onChange} erro={erros.estado} />
      </div>
    </>
  )
}

// Junta só o que veio preenchido do CEP, sem apagar o que a pessoa já digitou
export function juntarEndereco(atual, doCep) {
  return {
    ...atual,
    rua: doCep.rua || atual.rua,
    bairro: doCep.bairro || atual.bairro,
    cidade: doCep.cidade || atual.cidade,
    estado: doCep.estado || atual.estado,
  }
}

export default CamposEndereco
