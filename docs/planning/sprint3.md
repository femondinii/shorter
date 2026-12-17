# Sprint 3: Autenticação e gestão de sessão

## Objetivo

Substituir o estado simulado de autenticação pela implementação real no NestJS e no Angular, permitindo que usuários criem contas, façam login por e-mail/senha, mantenham sessão de 24 horas via cookie `HttpOnly` e saiam com segurança.

## Escopo

- **Backend (`codebase/backend`):**
  - Decorators `@Public()` e `@CurrentUser()`, `JwtAuthGuard` global e middleware/guard de verificação CSRF (`Origin`/`Referer` contra `FRONTEND_ORIGIN` para métodos `POST` e `DELETE`, em complemento ao `SameSite=Lax`).
  - Módulo `auth` (`POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`) com hash `Argon2id`, emissão de JWT HS256 (`24h`) em cookie `shorter_session` (`HttpOnly`, `Path=/`, `MaxAge=86400`, `SameSite=Lax`, `Secure=COOKIE_SECURE`), tradução de `P2002` para `409` com `fieldErrors`, retorno genérico `401` (`"E-mail ou senha incorretos"`) no login sem bloqueio por tentativas e mitigação de timing quando o e-mail não existe.
- **Frontend (`codebase/frontend`):**
  - `AuthService` consumindo `/api/v1/auth/*` e mantendo usuário atual em memória (signals).
  - `credentialsInterceptor` enviando `withCredentials: true` e tratando `401` em rotas privadas (limpa sessão em memória e redireciona para `/acesso?reason=expired` exibindo `"Sua sessão expirou. Entre novamente."`).
  - `authGuard` (protege `/dashboard`) e `guestGuard` (redireciona usuário já autenticado de `/acesso` para `/dashboard`).
  - Integração real da tela de Acesso (Entrar e Criar conta) e do botão **Sair** no cabeçalho do Dashboard (com exibição real de `"Olá, {username}"` preservando a grafia original).

## Fora do escopo

- Endpoints reais de encurtar, listar e excluir links no backend (Sprint 4).
- Redirecionamento `GET /:slug`, `LoggingInterceptor` JSON e telas `/500` e `/offline` via interceptor (Sprint 5).

## Dependências

- Sprint 2 validada e tagueada (`v0.2.0`), com tabela `users`, índices únicos `LOWER(email)` / `LOWER(username)` e telas de Acesso e Dashboard prontas.

## Regras cobertas

- **Cadastro:** `RN-01`, `RN-02`, `RN-03`, `RN-04`, `RN-05`, `RN-06`, `RN-07`, `RN-08`.
- **Login:** `RN-09`, `RN-10`, `RN-11`, `RN-12`, `RN-13`.
- **Sessão e Logout:** `RN-14`, `RN-15`, `RN-16`, `RN-17`.

## Entregáveis

1. **Cadastro e entrada automática:** Visitante cria conta com `username`, `e-mail`, `senha` e `confirmPassword`, recebe cookie `shorter_session` (`HttpOnly`, `24h`) e entra direto no Dashboard vendo `"Olá, {username}"` com a grafia original (`RN-01` a `RN-08`).
2. **Login e unicidade:** Login aceita exclusivamente e-mail (`trim` + *case-insensitive*) e senha, recusa credenciais inválidas com `"E-mail ou senha incorretos"` sem bloqueio por tentativas e impede duplicidade de `username` ou `e-mail` *case-insensitive* (`RN-02`, `RN-04`, `RN-09` a `RN-13`).
3. **Proteção de rotas, expiração e logout:** Visitante sem sessão não acessa `/dashboard`, usuário autenticado em `/acesso` é direcionado a `/dashboard`, expiração da sessão leva a `/acesso?reason=expired` com aviso fixo e clicar em **Sair** remove o cookie (`RN-14` a `RN-17`).

## Validação humana

- [ ] Criar conta com `username` `Luis_Dev` e e-mail `Luis@Exemplo.com` → redireciona direto para `/dashboard` exibindo `"Olá, Luis_Dev"` sem tela de confirmação de e-mail; inspecionar cookie `shorter_session` no DevTools (`HttpOnly` marcado, não acessível via `document.cookie`).
- [ ] Sair e tentar cadastrar outro usuário com `luis_dev` ou `luis@exemplo.com` → API retorna `409` e formulário exibe `"Esse nome de usuário já está em uso."` ou `"Já existe uma conta com este e-mail. Tente entrar."`.
- [ ] Tentar login com e-mail inexistente ou senha errada 6 vezes seguidas → todas retornam HTTP `401` com alerta `"E-mail ou senha incorretos"`, sem bloqueio; entrar com `luis@exemplo.com` e senha correta funciona.
- [ ] Abrir `/acesso` já autenticado → redireciona para `/dashboard`; clicar em **Sair** e tentar acessar `/dashboard` → redireciona para `/acesso`.
- [ ] Remover/expirar o cookie `shorter_session` no DevTools e acionar uma chamada autenticada → usuário é redirecionado para `/acesso?reason=expired` com o alerta `"Sua sessão expirou. Entre novamente."`.

**Após a validação: commit, tag `v0.3.0` e push.**
