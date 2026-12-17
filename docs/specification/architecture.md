# Arquitetura - Shorter

## Resumo

Aplicação web com três componentes: um frontend SPA (o dashboard e as telas de acesso), uma API REST, que também responde pelo redirecionamento dos links curtos, e um banco de dados relacional.

## Stack

1. **Frontend:** Angular (versão moderna, 17 ou superior), TypeScript.
2. **Backend:** NestJS (Node.js, TypeScript).
3. **Banco de dados:** PostgreSQL.

- Inclua no detalhamento as versões mínimas e as bibliotecas necessárias (ORM, validação e hash de senha incluídos).
- Local do código: `./codebase/frontend` e `./codebase/backend` (padrão do template; confirmar).

## Runtime

- Containers orquestrados por **Docker Compose** no ambiente local: frontend, backend e PostgreSQL.
- Use somente o necessário para o funcionamento da aplicação.
- Documente build e execução.

## Comunicação

- Frontend → backend via **REST/JSON**.
- O redirecionamento `GET /{slug}` é atendido pelo backend. Como o domínio do link curto se relaciona com a origem do frontend (mesmo host via proxy ou hosts separados): A DEFINIR no detalhamento.
- **URL base do link curto:** configurável por variável de ambiente. Local por enquanto, `https://shorter.app` no futuro.
- **APIs externas:** nenhuma.

## Segurança

- É proibido deixar usuários, senhas, configurações ou endpoints fixos no código. Use `.env`, ignorado pelo Git.
- **Autenticação:** e-mail + senha. A sessão vale 24 horas e é mantida em cookie `HttpOnly`. Formato do token (JWT assinado ou sessão no banco), atributos do cookie e proteção CSRF: A DEFINIR no detalhamento.
- **Senhas:** algoritmo próprio para senhas, com salt (Argon2id ou bcrypt).
- **Sessão web:** preferir cookie `HttpOnly`, não `localStorage`.
- **Autorização:** cada usuário só lista e exclui os próprios links. O redirecionamento é público.
- **Rate limiting:** fora do escopo (a página 429 não será construída).

## Observabilidade e falhas

- Trate e registre WARN e ERROR; INFO apenas registre.
- **Destino dos logs:** A DEFINIR.
- Erros 500 exibem ao usuário um ID do erro (como no protótipo), que deve aparecer também no log do servidor.

## Particularidades por componente

1. **Frontend:** SPA renderizada no cliente, com as rotas:
    - **Acesso:** abas Entrar / Criar conta. Pública.
    - **Dashboard:** encurtar e listar links. Exige sessão. Sem sessão, ou com a sessão vencida, vai para o login.
    - **Erro 500** e **Sem conexão (offline):** exibidas quando a API falha ou não responde.
2. **Backend:**
    - Endpoints de cadastro, login, logout, usuário atual, criar link, listar links (paginado) e excluir link, além do redirecionamento público `GET /{slug}`, que incrementa o contador e responde a página 404 quando o slug não existe.
    - **Unicidade global do slug** garantida no banco (índice único, case-sensitive). E-mail único sem diferenciar maiúsculas de minúsculas.
    - Exclusão de link é física (sem soft delete).
    - Documentação da API (ex.: Swagger/OpenAPI): A DEFINIR.
    - CORS: necessário se frontend e API ficarem em origens diferentes; A DEFINIR junto com a decisão de domínio acima.
    - Cache: nenhum.

## DETALHAMENTO

Crie o `architecture-details.md` com todos os pontos descritos aqui, em profundidade suficiente para iniciar o desenvolvimento: versões, modelagem de dados, contrato da API e segurança. Qualquer dúvida, conflito ou risco deve ser apontado nesse documento.
