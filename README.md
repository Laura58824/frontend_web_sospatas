# SOS Patas

Sistema web de gestão para abrigos e grupos de proteção animal, desenvolvido no curso de Análise e
Desenvolvimento de Sistemas do IFBA.

O sistema junta em um só lugar os animais resgatados, a saúde de cada um, as adoções, as doações, os voluntários
e as ocorrências de maus-tratos ou abandono. A equipe do abrigo usa o sistema no dia a dia, e qualquer pessoa
pode criar uma conta para conhecer os animais, pedir uma adoção, doar, ser voluntária ou denunciar um caso.

O projeto tem duas partes, cada uma no seu repositório:

| Parte | Repositório | Tecnologias |
|---|---|---|
| Frontend (este) | SOS Patas Frontend | React 19, Vite 8, React Router 7 |
| Backend (API REST) | SOS_Patas_Web (`gestaoanimal`) | Java 21, Spring Boot 3.5, Spring Security, JPA, PostgreSQL (Supabase) |

## Perfis de usuário

| Perfil | Quem é | O que faz |
|---|---|---|
| Administrador | responsável pelo abrigo | tudo: animais, saúde, pessoas, adoções, doações, necessidades, ocorrências, usuários e perfis, voluntários e logs |
| Voluntário | pessoa aprovada pelo administrador | vê animais e ocorrências, assume e atualiza a ocorrência atribuída a ele, edita seus dados |
| Pessoa comum | quem cria a conta pela tela "Criar conta" | vê os animais disponíveis, pede adoção, doa, registra ocorrência, pede para ser voluntária |

Quando o administrador aprova o pedido de voluntariado de uma pessoa comum, o perfil dela muda sozinho para
Voluntário.

## Funcionalidades

- Login com e-mail e senha; cadastro da própria pessoa ("Criar conta").
- Animais com foto (até 2 MB), filtros e status; histórico de saúde de cada animal.
- Adoção: a pessoa clica em "Quero adotar" e acompanha o pedido; o administrador analisa, conclui ou recusa.
  Quando uma adoção é concluída, os outros pedidos para o mesmo animal são recusados automaticamente.
- Doações: o administrador cadastra as necessidades do abrigo e as orientações; a pessoa avisa a doação e a
  equipe confirma quando recebe.
- Ocorrências: a pessoa denuncia (tipo, espécie do animal, urgência e endereço) e acompanha; o voluntário atende.
- Voluntariado: pedido com motivação, aprovação ou recusa pelo administrador.
- Endereço preenchido sozinho ao digitar o CEP (ViaCEP); máscaras de CPF, telefone e CEP.
- Painel inicial com números e atalhos de acordo com o perfil; log de auditoria.

## Como executar no computador

Primeiro suba o backend (veja o README do `gestaoanimal`). Ele roda em `http://localhost:8080`.

Requisito do frontend: **Node.js 20.19+ ou 22.12+**.

```bash
npm install      # só na primeira vez
npm run dev      # abre em http://localhost:5173
```

A URL do backend fica no arquivo `.env` (modelo em `.env.example`):

```
VITE_API_URL=http://localhost:8080
```

**Login do administrador:** `admin` e a senha definida em `ADMIN_SENHA` no backend (padrão `admin123`).
As outras pessoas entram com o **e-mail** cadastrado.

## Como publicar (deploy)

A Vercel hospeda só o frontend; o backend Java fica no Render (com o `Dockerfile` do `gestaoanimal`) e o banco
continua no Supabase.

1. **Backend no Render:** New › Web Service › repositório do backend › runtime **Docker**. Em *Environment*,
   cadastre `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` e `ADMIN_SENHA`. Copie a URL gerada.
2. **Frontend na Vercel:** Add New › Project › este repositório. Em *Environment Variables*, crie
   `VITE_API_URL` com a URL do Render. Copie a URL do site.
3. **CORS:** no Render, crie `CORS_ORIGINS` com a URL da Vercel (sem barra no final).

O arquivo `vercel.json` manda todas as rotas para o `index.html`. Sem ele, atualizar a página em `/animais`, por
exemplo, daria erro 404.

No plano gratuito do Render a API "dorme" depois de 15 minutos sem uso, e a primeira requisição depois disso
demora cerca de um minuto.

## Como funciona a autenticação

O backend usa **HTTP Basic**. No login, o React chama `POST /api/auth/login`, que confere a senha e devolve o
usuário com a lista de `permissoes`. As credenciais ficam no `sessionStorage` (apagado ao fechar a aba), ou no
`localStorage` se a pessoa marcar "Lembrar meu acesso". O `services/api.js` envia o cabeçalho `Authorization` em
todas as requisições. Se o backend responder 401, o sistema volta para a tela de login.

O menu e as rotas são montados a partir das permissões (`routes/menuItens.js`). Isso só esconde o que o usuário
não pode usar: **quem bloqueia de verdade é o backend**.

## Estrutura

```
src/
├── assets/        imagens
├── components/    componentes reutilizáveis (Layout, Sidebar, Header, Table, Modal, Pagination,
│                  Filtros, CamposEndereco, BuscaCep, FotoAnimal, ...), cada um com seu CSS
├── contexts/      AuthContext.jsx (usuário logado e permissões)
├── pages/         uma pasta por tela
├── routes/        AppRoutes.jsx, RotaPrivada.jsx, menuItens.js
├── services/      api.js (fetch, login e erros) e um service por módulo do backend
├── hooks/         useAtraso.js (espera a pessoa parar de digitar)
├── utils/         rotulos.js, formatacao.js, permissoes.js
├── App.jsx  main.jsx  index.css
```

## Telas

| Tela | O que faz | Quem vê |
|---|---|---|
| Login | entrar com e-mail e senha, "Lembrar meu acesso" e link "Criar conta" | todos |
| Criar conta | a pessoa se cadastra e entra como Pessoa comum | público |
| Início | números do painel e atalhos | todos |
| Meus dados | dados pessoais, endereço e troca de senha | todos |
| Animais | cadastro com foto, busca, filtro por status | administrador (voluntário só consulta) |
| Registros de saúde | histórico por animal, próxima dose em destaque | administrador |
| Pessoas | cadastro com máscaras e endereço pelo CEP | administrador |
| Adoções | abrir adoção, mudar status, recusar com motivo | administrador |
| Doações | filtros por tipo, período e status; confirmar recebimento | administrador |
| Necessidades | necessidades e orientações que aparecem em "Como doar" | administrador |
| Ocorrências | abas Todas / Minhas, "Assumir" atendimento | administrador e voluntário |
| Voluntariado | aprovar/recusar pedidos ou pedir para ser voluntário | todos |
| Usuários e perfis | contas e permissões de cada perfil | administrador |
| Logs de auditoria | só leitura, busca por ação e período | administrador |
| Animais para adoção | cards com foto, filtros de espécie, porte e sexo, "Quero adotar" | pessoa comum |
| Minhas adoções | andamento dos próprios pedidos | pessoa comum |
| Como doar | necessidades, orientações e "Suas doações" | pessoa comum |
| Registrar ocorrência | denúncia e acompanhamento das próprias ocorrências | pessoa comum |

As tabelas mostram **5 itens por página** e os cards de adoção, 8.

**Foto do animal:** a API exige login para devolver a imagem, e o `<img>` não envia o cabeçalho
`Authorization`. Por isso o componente `FotoAnimal` baixa a foto com `fetch` e mostra por um endereço temporário
(`URL.createObjectURL`).

## Tratamento de erros

| Situação | O que aparece |
|---|---|
| Backend desligado ou sem conexão | "Não foi possível conectar ao servidor..." |
| 400 com erros de campo | a mensagem de cada campo embaixo dele |
| 401 | volta para o login |
| 403, 404, 409 | a mensagem enviada pelo backend |
| 500 | "Erro no servidor. Tente novamente mais tarde." |

## Documentação

- Documento descritivo do projeto (requisitos, regras de negócio, arquitetura e modelo de dados).
- Diagrama de classes (`Diagrama_de_classes_SOS_Patas.drawio`).
- README do backend: endpoints, padrão de erros, paginação e coleção do Postman.
