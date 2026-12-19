# Tarefas da Sprint 2: Interface e telas (Acesso, Dashboard e Erros)

> Cada task tem um resultado verificável e cita arquivo, rota ou regra. O Programador marca cada item ao concluir.

## 1. Componentes compartilhados (`codebase/frontend/src/app/shared/`)

- [x] Criar componente `LogoComponent` com variações `md` (`34x34px`, `radius 10px`, wordmark `22px`) para Acesso e `sm` (`28x28px`, `radius 8px`, wordmark `17px`) para o cabeçalho (`layout-details.md` §1.2–1.3).
- [x] Criar componente `ThemeToggleComponent` (`40x40px`, ícones SVG lua/sol `18x18px`, rotação `.sh-theme-ico`, `aria-label` dinâmico `"Mudar para tema claro"` / `"Mudar para tema escuro"`).
- [x] Criar componente `PaginationComponent` exibido apenas quando `totalPages > 1`, com botões `.sh-secondary` (`"← Anterior"` e `"Próxima →"`) e indicador mono `"Página {page} de {totalPages}"` (`Q-L02`).
- [x] Criar componente `ConfirmDeleteModalComponent` (`max-width: 400px`, `--surface`, `radius 16px`, overlay escuro) com título `"Excluir link?"`, botões `"Cancelar"` e `"Excluir definitivamente"` e fechamento via tecla `Escape` (`Q-L03`, `layout-details.md` §4).
- [x] Criar componente/serviço `ToastComponent` para feedback temporário de exclusão (`"Link /{slug} excluído"`, `3000ms`, sem botão `"Desfazer"`, `Q-L03`).

## 2. Telas e rotas (`codebase/frontend/src/app/features/` e `app.routes.ts`)

- [x] Configurar rotas em `codebase/frontend/src/app/app.routes.ts`: `/acesso`, `/login` (redirect para `/acesso`), `/dashboard`, `/404`, `/500`, `/offline`, raiz `/` e curinga `**` (para `/404`).
- [x] Implementar `AuthPageComponent` em `codebase/frontend/src/app/features/auth/` com abas **Entrar** e **Criar conta** (`role="tablist"`, `role="tab"`, `aria-selected`), campo **E-mail** (não `Usuário`) no login, campo **Confirmar senha** com ícone check `.sh-pop`, toggles de visibilidade da senha com `aria-label`, mensagens de erro por campo abaixo do input, alerta `.sh-shake` no topo e leitura de `?reason=expired` exibindo `"Sua sessão expirou. Entre novamente."` (`Q-L01`, `Q-L06`).
- [x] Criar serviço temporário de estado em memória (para uso exclusivo até as Sprints 3 e 4) permitindo navegar entre Acesso e Dashboard, criar/listar/paginar/excluir links simulados e exibir estado vazio durante a validação visual desta sprint.
- [x] Implementar `DashboardComponent` em `codebase/frontend/src/app/features/dashboard/` com header `64px` (`max-width: 1024px`, `"Olá, {username}"` oculto em `<= 720px`, tema e `"Sair"`), card `"Encurte um novo link"` (label oculto `"URL longa"`, label oculto `"Apelido opcional"`, prefixo `"/"`, `maxlength="32"`, auto-higienização removendo `/` inicial e trocando espaços por `-`, spinner `"Encurtando…"`), seção `"Seus links"` (pill contador `"{N} link ativo"` / `"{N} links ativos"`, cards com host sem protocolo + slug, URL truncada com `title`, cliques formatados em `pt-BR`, data relativa + `title` completo, botão Copiar `112x40px` com `"Copiado!"` por `2000ms`, Excluir abrindo modal, destaque `.is-new` por `1800ms`), skeleton inicial, estado vazio tracejado e paginação de `10` itens por página.
- [x] Implementar `NotFoundPageComponent` (`/404`), `ServerErrorPageComponent` (`/500` com botões `"Tentar novamente"` e `"Voltar ao início"`, box `"ID do erro"` com botão de cópia `32x32px` por `2s`) e `OfflinePageComponent` (`/offline` com badge `"Offline"` pulsante `--warn`, ícone Wi-Fi `88x88px`, `"ERR_INTERNET_DISCONNECTED"`, botão `"Tentar reconectar"` e contador de tentativas) conforme `layout-details.md` §3.3–3.5.
- [x] Implementar todas as regras responsivas (`<= 720px` e `<= 640px`), animações (`shIn`, `shPop`, `shShake`, `shSpin`, `shPulse`), foco visível (`:focus-visible` com `var(--ring)`) e `@media (prefers-reduced-motion: reduce)` (`layout-details.md` §4).

## 3. Infra

- [x] Confirmar que `nginx.conf` e o build de produção do Angular (`docker compose up --build -d`) servem todas as rotas diretas `/acesso`, `/login`, `/dashboard`, `/404`, `/500` e `/offline` sem conflito com `/:slug`.

## 4. Testes

- [x] Escrever testes unitários em `codebase/frontend/` (`Angular TestBed`) cobrindo: abas e validações de formulário de `AuthPageComponent` (incluindo exibição do aviso `?reason=expired` e ausência do medidor de força de senha), higienização do slug e estado `"Copiado!"` no `DashboardComponent`, e abertura/fechamento via `Escape` do `ConfirmDeleteModalComponent`.

## 5. Finalização

- [x] Build e testes passando: `npm test` e `npm run build` em `codebase/frontend`, além de `docker compose up --build -d` servindo as telas em `http://localhost:8080`.
- [x] Conferência do checklist `Q-L06` garantindo que nenhum item fora do escopo do `Shorter.html` foi implementado.
- [x] `docs/tech-debts.md` atualizado (registrar explicitamente que o estado em memória do Dashboard/Auth é temporário até as Sprints 3 e 4).
- [x] `docs/planning/sprint2_logs.md` preenchido com o que foi feito, saída dos testes e roteiro de validação humana.
