import Button from '../Button/Button'
import Modal from '../Modal/Modal'

// Pergunta "tem certeza?" antes de excluir ou desativar algo
function Confirmacao({ aberto, titulo, mensagem, textoConfirmar = 'Excluir', carregando, onConfirmar, onCancelar }) {
  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onCancelar} largura="pequena">
      <p>{mensagem}</p>
      <div className="form-botoes" style={{ marginTop: 20 }}>
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button variante="perigo" carregando={carregando} onClick={onConfirmar}>
          {textoConfirmar}
        </Button>
      </div>
    </Modal>
  )
}

export default Confirmacao
