# SOS Patas — Frontend (React + Vite)

Interface web do sistema SOS Patas. Consome a API REST do backend Spring Boot (`gestaoanimal`).

## Como executar

Requisitos: **Node.js 20.19+ ou 22.12+** e o backend rodando em `http://localhost:8080`.

```bash
npm install      # só na primeira vez
npm run dev      # abre em http://localhost:5173
```

A URL do backend fica no arquivo `.env`:

```
VITE_API_URL=http://localhost:8080
```

O backend já libera o CORS para `http://localhost:5173`. Se mudar a porta do frontend, configure a variável
`CORS_ORIGINS` no backend.

**Login:** `admin` / `admin123` (ou a senha definida em `ADMIN_SENHA` no backend).
Voluntários entram com o **CPF** e a senha `voluntario123` (criada quando a solicitação é aprovada).

## Como funciona a autenticação

O backend usa **HTTP Basic**. No login, o React chama `POST /api/auth/login`, que confere a senha e devolve o
usuário com a lista de `permissoes`. As credenciais ficam no `sessionStorage` (apagado ao fechar a aba), ou no `localStorage` se a pessoa marcar
"Lembrar meu acesso". O
`services/api.js` envia o cabeçalho `Authorization` em todas as requisições. Se o backend responder 401
(senha trocada, usuário desativado), o sistema volta para a tela de login.

O menu e as rotas são montados a partir das permissões (`routes/menuItens.js`). Isso só esconde o que o usuário
não pode usar: **quem bloqueia de verdade é o backend**.

## Estrutura

```
src/
├── assets/            imagens (patinha.svg)
├── components/        componentes reutilizáveis, cada um com seu CSS
│   ├── Layout/        Sidebar + Header + conteúdo da página
│   ├── Header/  Sidebar/  Button/  Input/  Modal/  Table/
│   ├── Pagination/    usa a resposta paginada do Spring Data
│   ├── StatusBadge/   etiqueta colorida de status
│   ├── Mensagem/  Carregando/  CardEstatistica/  Icone/
│   ├── Topo/  Filtros/  Abas/  Confirmacao/
│   ├── CampoBusca/    busca uma pessoa ou animal pelo nome (para formulários)
│   ├── BuscaCep/      preenche o endereço pelo CEP (ViaCEP, via backend)
├── contexts/          AuthContext.jsx (usuário logado e permissões)
├── pages/             uma pasta por tela
├── routes/            AppRoutes.jsx, RotaPrivada.jsx, menuItens.js
├── services/          api.js (fetch + login + erros) e um service por módulo do backend
├── hooks/             useAtraso.js (espera a pessoa parar de digitar)
├── utils/             rotulos.js (texto dos enums), formatacao.js (datas e dinheiro), permissoes.js
├── App.jsx  main.jsx  index.css
```

## Tratamento de erros

O `api.js` transforma as respostas de erro do backend em mensagens para o usuário:

| Situação | O que aparece |
|---|---|
| Backend desligado / sem conexão | "Não foi possível conectar ao servidor..." |
| 400 com erros de campo | a mensagem de cada campo embaixo do campo (`erro.campos`) |
| 401 | volta para o login |
| 403, 404, 409 | a mensagem enviada pelo backend |
| 500 | "Erro no servidor. Tente novamente mais tarde." (nunca mostra detalhe técnico) |

## Telas

| Tela | O que faz | Quem vê |
|---|---|---|
| Login | entrar com login e senha, opção "Lembrar meu acesso" | todos |
| Início | indicadores do backend (`/api/dashboard`) e atalhos | todos (cada um vê os seus números) |
| Animais | lista paginada, busca por nome, filtro por status, cadastro, edição, exclusão | `VISUALIZAR_ANIMAL` |
| Pessoas | lista paginada, cadastro com busca de CEP, edição, desativação | `VISUALIZAR_PESSOA` |
| Adoções | abrir adoção, mudar status (concluir / recusar com motivo) | `VISUALIZAR_ADOCAO` |
| Doações | filtro por tipo e período; valor ou quantidade conforme o tipo | `GERENCIAR_DOACAO` |
| Ocorrências | abas Todas / Minhas, "Assumir" atendimento, voluntário atualiza só a atribuída a ele | `VISUALIZAR_OCORRENCIA` |
| Registros de saúde | histórico por animal, próxima dose em destaque (7 dias / vencida) | `VISUALIZAR_REGISTRO_SAUDE` |
| Voluntariado | administrador aprova/recusa; voluntário vê as próprias solicitações | `APROVAR_VOLUNTARIO` ou `VISUALIZAR_PROPRIA_SOLICITACAO` |
| Usuários e perfis | usuários (ativos/todos) e perfis com as permissões marcadas | `GERENCIAR_USUARIO` |
| Logs de auditoria | só leitura, busca por ação e período | `VISUALIZAR_LOG_AUDITORIA` |
| Meus dados | dados pessoais, conta e troca de senha | todos (salvar exige `EDITAR_PROPRIOS_DADOS`) |

Todas as listas usam **10 itens por página** (paginação do backend). Quando um filtro está ativo, a tela usa o
endpoint filtrado do backend, que devolve uma lista sem paginação, e mostra quantos registros foram encontrados.

Regras que ficam **só no backend** (o frontend apenas esconde ou desabilita o botão): não desativar o próprio
usuário, não alterar nem excluir o próprio perfil, voluntário só atualiza a ocorrência atribuída a ele.

## Andamento

| Etapa | Situação |
|---|---|
| 1. Análise | concluída |
| 2. Configuração (Vite, pastas, `.env`) | concluída |
| 3. Estrutura visual (layout, Sidebar, Header, componentes) | concluída |
| 4. Comunicação com o backend (`api.js` e services) | concluída |
| 5. Autenticação e permissões (login, sessão, menu e rotas por perfil) | concluída |
| 6. Funcionalidades (todas as telas acima) | concluída |
| 7. Paginação, formulários, modais e mensagens | concluída |
| 8. Testes e ajustes | concluída |

## Testes feitos

- `npm run build` sem erros.
- Teste no navegador (Chrome) de todas as telas com os dois perfis, simulando as respostas do backend:
  paginação, filtros, cadastro e edição, mensagens de erro de validação vindas do backend, "Assumir"
  ocorrência, aprovar voluntário, criar perfil com permissões, trocar senha, menu e rotas por perfil.
- Tela de celular (390 px): sem rolagem lateral; tabelas viram cartões e o menu vira gaveta.

Para testar com o backend de verdade: suba o `gestaoanimal`, rode `npm run dev` e entre com `admin` e a senha
definida em `ADMIN_SENHA` (padrão `admin123`).
