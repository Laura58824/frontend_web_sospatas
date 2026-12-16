// Itens do menu lateral e das rotas.
// "icone": nome do desenho em components/Icone.
// "permissoes": o item aparece se o usuário tiver PELO MENOS UMA delas (vazio = todo usuário logado).
// As permissões são as mesmas do backend (DataSeeder).
const menuItens = [
  { caminho: '/', titulo: 'Início', icone: 'inicio', permissoes: [] },
  { caminho: '/animais', titulo: 'Animais', icone: 'animais', permissoes: ['VISUALIZAR_ANIMAL'] },
  // pessoa comum
  { caminho: '/adotar', titulo: 'Animais para adoção', icone: 'animais', permissoes: ['VISUALIZAR_ANIMAL_DISPONIVEL'] },
  { caminho: '/minhas-adocoes', titulo: 'Minhas adoções', icone: 'adocoes', permissoes: ['SOLICITAR_ADOCAO'] },
  { caminho: '/como-doar', titulo: 'Como doar', icone: 'doacoes', permissoes: ['VISUALIZAR_NECESSIDADE'] },
  { caminho: '/registrar-ocorrencia', titulo: 'Registrar ocorrência', icone: 'ocorrencias', permissoes: ['REGISTRAR_PROPRIA_OCORRENCIA'] },
  { caminho: '/pessoas', titulo: 'Pessoas', icone: 'pessoas', permissoes: ['VISUALIZAR_PESSOA'] },
  { caminho: '/adocoes', titulo: 'Adoções', icone: 'adocoes', permissoes: ['VISUALIZAR_ADOCAO'] },
  { caminho: '/doacoes', titulo: 'Doações', icone: 'doacoes', permissoes: ['GERENCIAR_DOACAO'] },
  { caminho: '/ocorrencias', titulo: 'Ocorrências', icone: 'ocorrencias', permissoes: ['VISUALIZAR_OCORRENCIA'] },
  { caminho: '/registros-saude', titulo: 'Registros de saúde', icone: 'saude', permissoes: ['VISUALIZAR_REGISTRO_SAUDE'] },
  {
    caminho: '/voluntariado',
    titulo: 'Voluntariado',
    icone: 'voluntariado',
    permissoes: ['APROVAR_VOLUNTARIO', 'VISUALIZAR_PROPRIA_SOLICITACAO', 'SOLICITAR_VOLUNTARIADO'],
  },
  { caminho: '/necessidades', titulo: 'Necessidades', icone: 'necessidades', permissoes: ['GERENCIAR_NECESSIDADE'] },
  { caminho: '/usuarios', titulo: 'Usuários e perfis', icone: 'usuarios', permissoes: ['GERENCIAR_USUARIO'] },
  { caminho: '/logs', titulo: 'Logs de auditoria', icone: 'logs', permissoes: ['VISUALIZAR_LOG_AUDITORIA'] },
  { caminho: '/meus-dados', titulo: 'Meus dados', icone: 'meusDados', permissoes: [] },
]

export default menuItens
