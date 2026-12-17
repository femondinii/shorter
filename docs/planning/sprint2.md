# Sprint 2: Interface e telas (Acesso, Dashboard e Erros)

## Objetivo

Construir todas as telas e componentes visuais no Angular SPA fiéis ao `layout-details.md` e ao protótipo `Shorter.html` (com estado simulado temporário em memória), permitindo validar fluxos, responsividade e tema escuro/claro antes da integração com o backend.

## Escopo

- Componentes compartilhados (`codebase/frontend/src/app/shared/`): logotipo (`34x34px` no Acesso e `28x28px` no header), botão de tema (`40x40px` com rotação `.sh-theme-ico`), componente de paginação (`← Anterior` / `Página X de Y` / `Próxima →`), modal de confirmação (`"Excluir link?"`) e toast curto (`"Link /{slug} excluído"` por `3s`, sem botão `"Desfazer"`).
- Tela **Acesso** (`/acesso`, com redirecionamento de `/login` para `/acesso`): abas **Entrar** (E-mail + Senha com mostrar/ocultar) e **Criar conta** (Usuário + E-mail + Senha + Confirmar senha com ícone check `.sh-pop`), validações reativas por campo no cliente, alerta de erro geral (`.sh-shake`), estado de aviso por query param `?reason=expired` e botões com spinner de carregamento.
- Tela **Dashboard** (`/dashboard`): cabeçalho (`"Olá, {username}"` oculto em `<= 720px`, botão de tema e `"Sair"`), card `"Encurte um novo link"` (higienização amigável do slug removendo `/` inicial e trocando espaços por `-`, spinner `"Encurtando…"`), lista `"Seus links"` com contador global (`"{N} link ativo"` / `"{N} links ativos"`), cards de link com destaque `.is-new` (`1800ms`), cópia de URL com feedback `"Copiado!"` (`2000ms`), estado vazio ilustrado, skeleton inicial e paginação (`10` por página).
- Telas de erro: **404 — Link não encontrado** (`/404` e curinga `**`), **500 — Erro no servidor** (`/500` com cópia do `errorId`) e **Sem conexão** (`/offline` com indicador pulsante `--warn`).
- Responsividade (`<= 720px` e `<= 640px`), animações (`shIn`, `shPop`, `shShake`, `shSpin`, `shPulse`) e respeito a `@media (prefers-reduced-motion: reduce)`.
- Remoção estrita dos elementos do `Shorter.html` fora do escopo (`Q-L06`: sem login por `Usuário`, sem medidor de força de senha, sem aviso de código de confirmação, sem contador/bloqueio de tentativas, sem toast `"Desfazer"`, sem barra `"Visão"`).

## Fora do escopo

- Chamadas reais à API REST (`/api/v1/*`), cookies de sessão, Argon2id e proteção CSRF (Sprint 3).
- Persistência real de links no PostgreSQL e geração criptográfica de slugs (Sprint 4).
- Redirecionamento real `GET /:slug` e interceptors HTTP reais de `401` / `500` / `offline` (Sprints 3 e 5).

## Dependências

- Sprint 1 validada e tagueada (`v0.1.0`), com shell Angular, fontes locais e tokens CSS funcionando.

## Regras cobertas

- `—` (camada visual e validações de formulário preparatórias para `RN-01` a `RN-45`, utilizando estado simulado temporário em memória).

## Entregáveis

1. **Telas fiéis ao `layout-details.md`:** Acesso (`/acesso`, `/login`), Dashboard (`/dashboard`), `/404`, `/500` e `/offline` navegáveis e consistentes nos temas escuro e claro.
2. **Responsividade e componentes interativos:** Layout adaptado em `<= 720px` e `<= 640px`, com abas, confirmação antes de excluir, paginação e cópia funcionando em estado simulado.
3. **Aderência de escopo:** Nenhum elemento fora de escopo listado em `Q-L06` presente na interface.

## Validação humana

- [ ] Acessar `/acesso` → alternar entre abas **Entrar** e **Criar conta**, testar validações de campos vazios/inválidos, mostrar/ocultar senha e confirmação de senha coincidente com ícone check verde.
- [ ] Simular acesso a `/acesso?reason=expired` → exibe o alerta fixo `"Sua sessão expirou. Entre novamente."` no topo do formulário de login.
- [ ] No `/dashboard` (estado simulado), criar um link com e sem apelido, verificar o destaque `.is-new`, clicar em **Copiar** (exibe `"Copiado!"` por ~2s) e acionar **Excluir** → abre o modal `"Excluir link?"` e, ao confirmar, exibe toast sem botão `"Desfazer"`.
- [ ] Redimensionar a janela para `<= 720px` no Dashboard e `<= 640px` nas telas `/404`, `/500` e `/offline` → formulário, cards e botões empilham sem quebra horizontal e `"Olá, {username}"` fica oculto no mobile.
- [ ] Alternar o tema claro/escuro nas diferentes telas e recarregar a página → o tema escolhido permanece aplicado.

**Após a validação: commit, tag `v0.2.0` e push.**
